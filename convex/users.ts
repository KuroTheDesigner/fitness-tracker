import { internalMutation, mutation, type MutationCtx, type QueryCtx } from './_generated/server'
import type { Id } from './_generated/dataModel'
import { v } from 'convex/values'

const SESSION_MS = 365 * 86400000
const LOCK_MS = 15 * 60000
const MAX_FAILURES = 10

const encoder = new TextEncoder()
const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const randomHex = (size: number) => toHex(crypto.getRandomValues(new Uint8Array(size)))

async function hashToken(token: string) {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(token))))
}

async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 210000, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(new Uint8Array(bits))
}

function sameHash(a: string, b: string) {
  let difference = a.length ^ b.length
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return difference === 0
}

async function findSession(ctx: QueryCtx, token: string) {
  const tokenHash = await hashToken(token)
  return ctx.db
    .query('credentialAuthSessions')
    .withIndex('by_tokenHash', (q) => q.eq('tokenHash', tokenHash))
    .unique()
}

export async function account(ctx: QueryCtx, token: string) {
  const session = await findSession(ctx, token)
  return session && session.expiresAt > Date.now() ? ctx.db.get(session.userId) : null
}

async function issueSession(ctx: MutationCtx, userId: Id<'users'>) {
  const token = randomHex(32)
  const createdAt = Date.now()
  await ctx.db.insert('credentialAuthSessions', {
    userId,
    tokenHash: await hashToken(token),
    createdAt,
    expiresAt: createdAt + SESSION_MS,
  })
  return token
}

// Failures return a message instead of throwing, because a throw would also undo the failure count.
export const signIn = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, { username, password }) => {
    const error = 'Wrong username or password.'
    const user = await ctx.db
      .query('users')
      .withIndex('by_username', (q) => q.eq('username', username.trim().toLowerCase()))
      .unique()
    if (!user?.passwordHash || !user.passwordSalt || password.length > 128) return { error }
    if ((user.lockedUntil ?? 0) > Date.now()) return { error: 'Too many tries. Wait 15 minutes.' }
    if (!sameHash(await hashPassword(password, user.passwordSalt), user.passwordHash)) {
      const failures = (user.failedSignIns ?? 0) + 1
      await ctx.db.patch(user._id, {
        failedSignIns: failures % MAX_FAILURES,
        lockedUntil: failures >= MAX_FAILURES ? Date.now() + LOCK_MS : undefined,
      })
      return { error }
    }
    await ctx.db.patch(user._id, { failedSignIns: undefined, lockedUntil: undefined })
    return { token: await issueSession(ctx, user._id) }
  },
})

// Returns the fields to store, or the reason the login is not allowed.
async function newLogin(ctx: QueryCtx, name: string, password: string, owner?: Id<'users'>) {
  const username = name.trim().toLowerCase()
  if (!/^[a-z0-9._-]{3,24}$/.test(username))
    return { error: 'Use 3 to 24 letters, numbers, dots, dashes or underscores.' }
  if (password.length < 8 || password.length > 128)
    return { error: 'Use a password of 8 or more characters.' }
  const taken = await ctx.db
    .query('users')
    .withIndex('by_username', (q) => q.eq('username', username))
    .first()
  if (taken && taken._id !== owner) return { error: 'That username is taken.' }
  const passwordSalt = randomHex(16)
  return { login: { username, passwordSalt, passwordHash: await hashPassword(password, passwordSalt) } }
}

export const signUp = mutation({
  args: { name: v.string(), username: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    const name = args.name.trim()
    if (!name || name.length > 40) return { error: 'Enter a name of 1 to 40 letters.' }
    const { login, error } = await newLogin(ctx, args.username, args.password)
    if (!login) return { error }
    return { token: await issueSession(ctx, await ctx.db.insert('users', { name, ...login })) }
  },
})

// A signed-in phone may set a new password without the old one.
export const setLogin = mutation({
  args: { sessionToken: v.string(), username: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    const user = await account(ctx, args.sessionToken)
    if (!user) return { error: 'Sign in again.' }
    const { login, error } = await newLogin(ctx, args.username, args.password, user._id)
    if (!login) return { error }
    await ctx.db.patch(user._id, { ...login, failedSignIns: undefined, lockedUntil: undefined })
    return {}
  },
})

// Convex verifies the signature, audience and issuer. Only the website uses Shoo.
async function googleIdentity(ctx: QueryCtx, web = false) {
  const identity = await ctx.auth.getUserIdentity()
  if (!identity?.subject || identity.issuer !== (web ? 'https://shoo.dev' : 'https://accounts.google.com')) return
  const field = web ? 'webGoogleSubject' : 'androidGoogleSubject'
  const user = await ctx.db.query('users')
    .withIndex(`by_${field}`, (q) => q.eq(field, identity.subject))
    .unique()
  return { identity, field, user }
}

export const linkGoogle = mutation({
  args: { sessionToken: v.string(), web: v.optional(v.boolean()) },
  handler: async (ctx, { sessionToken, web }) => {
    const user = await account(ctx, sessionToken)
    const google = await googleIdentity(ctx, web)
    if (!user || !google) return { error: 'Sign in again.' }
    if (google.user && google.user._id !== user._id) return { error: 'Another account uses that Google account.' }
    await ctx.db.patch(user._id, { [google.field]: google.identity.subject })
    return {}
  },
})

export const signInWithGoogle = mutation({
  args: { signUp: v.optional(v.boolean()), web: v.optional(v.boolean()) },
  handler: async (ctx, { signUp, web }) => {
    const google = await googleIdentity(ctx, web)
    if (!google) return { error: 'Google sign-in did not finish.' }
    let userId = google.user?._id
    if (!userId && signUp)
      userId = await ctx.db.insert('users', {
        name: google.identity.name,
        [google.field]: google.identity.subject,
      })
    if (!userId) return { error: 'No account uses that Google account. Sign up, or sign in with your password and link it in Account.' }
    return { token: await issueSession(ctx, userId) }
  },
})

// Admin only. Verify password access first and match both identifiers before removing the old mobile link.
export const unlinkLegacyMobileGoogle = internalMutation({
  args: { userId: v.id('users'), username: v.string() },
  handler: async (ctx, { userId, username }) => {
    const user = await ctx.db.get(userId)
    if (!user || user.username !== username || !user.passwordHash || !user.passwordSalt ||
        (user.lockedUntil ?? 0) > Date.now() || !user.googleSubject || user.androidGoogleSubject)
      throw new Error('Expected a matching account with password access and only a legacy mobile link.')
    await ctx.db.patch(userId, { googleSubject: undefined })
  },
})

export const signOutSession = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const session = await findSession(ctx, sessionToken)
    if (session) await ctx.db.delete(session._id)
  },
})
