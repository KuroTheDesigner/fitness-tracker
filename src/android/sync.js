import { App } from '@capacitor/app'
import { registerPlugin } from '@capacitor/core'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../../convex/_generated/api'

const native = registerPlugin('WorkoutSync')
export const config = await native.configuration()
const client = new ConvexHttpClient(config.url)
const sessionKey = 'vigor.phone.session'
const cacheKey = 'vigor.phone.snapshot'
const session = () => localStorage.getItem(sessionKey)
export const cached = () => JSON.parse(localStorage.getItem(cacheKey))

// Shows the fingerprint prompt. Rejects when the person cancels it.
export const unlock = () => native.unlock()

// Counts down in a notification and alerts at the end, even with the app closed.
export const rest = (until) => native.rest({ until: until || 0 }).catch(() => {})
export const onRestSkipped = (listener) => native.addListener('restSkipped', listener)

function begin({ token, error }) {
  if (token) localStorage.setItem(sessionKey, token)
  return error
}

const base64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_' })[c] || '')
const random = () => base64url(crypto.getRandomValues(new Uint8Array(32)))

// Opens Shoo in a browser sheet, then runs a mutation as the Google account picked there.
async function withGoogle(mutation, args) {
  const state = random()
  const verifier = random()
  const app = { client_id: `origin:${new URL(config.callback).origin}`, redirect_uri: config.callback }
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  const ask = new URLSearchParams({ ...app, state, code_challenge: base64url(hash), code_challenge_method: 'S256' })
  let listener
  const answer = new Promise((resolve) => {
    listener = App.addListener('appUrlOpen', ({ url }) => resolve(new URL(url).searchParams))
  })
  // The sheet also closes when the answer arrives, so give the answer a moment to get here first.
  const closed = native
    .browse({ url: `https://shoo.dev/authorize?${ask}` })
    .then(() => new Promise((resolve) => setTimeout(resolve, 1000)))
  const reply = await Promise.race([answer, closed]).finally(async () => (await listener).remove())
  if (!reply?.get('code') || reply.get('state') !== state) return { error: 'Google sign-in did not finish.' }
  const response = await fetch('https://shoo.dev/token', {
    method: 'POST',
    body: new URLSearchParams({
      ...app,
      grant_type: 'authorization_code',
      code: reply.get('code'),
      code_verifier: verifier,
    }),
  })
  if (!response.ok) return { error: 'Google sign-in did not finish.' }
  const google = new ConvexHttpClient(config.url)
  google.setAuth((await response.json()).id_token)
  return google.mutation(mutation, args)
}

// Shoo remembers the last Google account, and only its own page can log out. This link of theirs always
// shows Google's account list. Resolves when the person closes the sheet, with or without a choice.
export const pickGoogle = () => native.browse({ url: 'https://shoo.dev/auth/google' })

// Each of these returns an error message, or undefined when it worked.
export const signIn = async (username, password) =>
  begin(await client.mutation(api.users.signIn, { username, password }))
export const signUp = async (name, username, password) =>
  begin(await client.mutation(api.users.signUp, { name, username, password }))
// Only a sign-up may create an account.
export const signInWithGoogle = async (signUp) =>
  begin(await withGoogle(api.users.signInWithGoogle, { signUp }))
export const linkGoogle = async () =>
  (await withGoogle(api.users.linkGoogle, { sessionToken: session() })).error
export const setLogin = async (username, password) =>
  (await client.mutation(api.users.setLogin, { sessionToken: session(), username, password })).error

export async function signOut() {
  await client.mutation(api.users.signOutSession, { sessionToken: session() })
  localStorage.removeItem(sessionKey)
  localStorage.removeItem(cacheKey)
  localStorage.removeItem('vigor.lock')
}

export const saveState = (state) =>
  client.mutation(api.mobile.saveState, { sessionToken: session(), state })

export async function refresh() {
  const sessionToken = session()
  if (!sessionToken) return null
  const snapshot = await client.query(api.mobile.snapshot, { sessionToken })
  if (sessionToken !== session()) return null
  if (!snapshot) {
    localStorage.removeItem(sessionKey)
    localStorage.removeItem(cacheKey)
    return null
  }
  // Never acknowledge an upload until the cloud copy is cached.
  localStorage.setItem(cacheKey, JSON.stringify(snapshot))
  return snapshot
}

export const enqueue = (workout) =>
  native.enqueue({ args: { ...workout, sessionToken: session() } })
