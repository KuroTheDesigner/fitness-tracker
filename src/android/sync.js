import { Capacitor, registerPlugin } from '@capacitor/core'
import { ConvexHttpClient } from 'convex/browser'
import { draftWrite } from './model'
import { api } from '../../convex/_generated/api'

const native = registerPlugin('WorkoutSync')
let resolvedConfig
try {
  resolvedConfig = await native.configuration()
} catch {
  resolvedConfig = { url: 'https://offline.local', debug: true }
}
export const config = resolvedConfig
const client = new ConvexHttpClient(config.url)
const sessionKey = 'vigor.phone.session'
const cacheKey = 'vigor.phone.snapshot'
const lockKey = 'vigor.lock'
const bioSessionKey = 'vigor.bio.session'
const bioAccountKey = 'vigor.bio.account'
const session = () => localStorage.getItem(sessionKey)
export const cached = () => JSON.parse(localStorage.getItem(cacheKey))

// Shows the fingerprint prompt. Rejects when the person cancels it.
export const unlock = (title) => native.unlock(title ? { title } : undefined)

export const biometricEnabled = () => localStorage.getItem(lockKey) === '1'
export const biometricReady = () => biometricEnabled() && !!localStorage.getItem(bioSessionKey)
export const biometricAccount = () => (biometricReady() ? localStorage.getItem(bioAccountKey) || '' : '')

export function setBiometricSignIn(enabled, accountLabel = '') {
  if (enabled) {
    const token = session()
    localStorage.setItem(lockKey, '1')
    if (token) localStorage.setItem(bioSessionKey, token)
    if (accountLabel) localStorage.setItem(bioAccountKey, accountLabel)
  } else {
    localStorage.removeItem(lockKey)
    localStorage.removeItem(bioSessionKey)
    localStorage.removeItem(bioAccountKey)
  }
}

export async function signInWithBiometrics() {
  if (!biometricReady())
    return 'Turn on Fingerprint sign-in in Account → Security after signing in once.'
  try {
    await unlock('Sign in to Volte')
  } catch {
    return 'Fingerprint verification was cancelled.'
  }
  const saved = localStorage.getItem(bioSessionKey)
  if (!saved) return 'No saved fingerprint session on this device.'
  localStorage.setItem(sessionKey, saved)
  return undefined
}

// Counts down in a notification and alerts at the end, even with the app closed.
export const rest = ({ restId, restUntil, restPaused, restTotal } = {}) =>
  native.rest({ id: restId || '', until: restUntil || 0, paused: restPaused || 0, total: restTotal || 0 })
    .catch(() => {})
export const onRestChanged = (listener) =>
  Capacitor.isNativePlatform() ? native.addListener('restChanged', listener) : Promise.resolve({ remove() {} })

function begin({ token, error }) {
  if (token) {
    // A fresh password or Google sign-in replaces any prior biometric enrollment until re-enabled.
    if (localStorage.getItem(bioSessionKey) && localStorage.getItem(bioSessionKey) !== token) {
      localStorage.removeItem(lockKey)
      localStorage.removeItem(bioSessionKey)
      localStorage.removeItem(bioAccountKey)
    }
    localStorage.setItem(sessionKey, token)
  }
  return error
}

async function withGoogle(mutation, args) {
  const choice = await native.google().catch(() => null)
  if (!choice) return { error: 'Google sign-in failed. Check Google Play services and try again.' }
  if (!choice.idToken) return { error: 'Google sign-in cancelled.' }
  const google = new ConvexHttpClient(config.url)
  google.setAuth(choice.idToken)
  return google.mutation(mutation, args)
}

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
  const keepBiometric = biometricEnabled()
  const activeToken = session()
  if (keepBiometric && activeToken) {
    // Seal the session token for fingerprint sign-in instead of revoking it server-side.
    localStorage.setItem(bioSessionKey, activeToken)
  } else {
    await client.mutation(api.users.signOutSession, { sessionToken: activeToken })
    localStorage.removeItem(lockKey)
    localStorage.removeItem(bioSessionKey)
    localStorage.removeItem(bioAccountKey)
  }
  localStorage.removeItem(sessionKey)
  localStorage.removeItem(cacheKey)
  // A provider error must not keep a revoked Vigor session open.
  await native.clearGoogle().catch(() => {})
}

export const saveState = (state, onboarding) =>
  client.mutation(api.mobile.saveState, { sessionToken: session(), state, onboarding })

export async function refresh() {
  const sessionToken = session()
  if (!sessionToken) return null
  const snapshot = await client.query(api.mobile.snapshot, { sessionToken })
  if (sessionToken !== session()) return null
  if (!snapshot) {
    localStorage.removeItem(sessionKey)
    localStorage.removeItem(cacheKey)
    if (localStorage.getItem(bioSessionKey) === sessionToken) {
      localStorage.removeItem(lockKey)
      localStorage.removeItem(bioSessionKey)
      localStorage.removeItem(bioAccountKey)
    }
    return null
  }
  if (snapshot.username) localStorage.setItem('vigor.lastUsername', snapshot.username)
  else localStorage.removeItem('vigor.lastUsername')
  // Never acknowledge an upload until the cloud copy is cached.
  localStorage.setItem(cacheKey, JSON.stringify(snapshot))
  return snapshot
}

export const enqueue = (workout) =>
  native.enqueue({ args: { ...workout, sessionToken: session() } })

export async function backup(personal) {
  const { userId: owner, draft, discarded = [], custom = [], conflict } = personal
  const auth = { sessionToken: session(), owner }
  if (draft?.version && draft.version !== draft.base && !conflict)
    await client.mutation(api.mobile.saveDraft, { ...auth, ...draftWrite(draft) })
  for (const change of discarded)
    await client.mutation(api.mobile.saveDraft, { ...auth, ...change })
  for (const exercise of custom)
    await client.mutation(api.mobile.saveExercise, { ...auth, exercise })
}
