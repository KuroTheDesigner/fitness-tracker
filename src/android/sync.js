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
  await client.mutation(api.users.signOutSession, { sessionToken: session() })
  localStorage.removeItem(sessionKey)
  localStorage.removeItem(cacheKey)
  localStorage.removeItem('vigor.lock')
  // A provider error must not keep a revoked Vigor session open.
  await native.clearGoogle().catch(() => {})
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
