import { registerPlugin } from '@capacitor/core'
import { ConvexHttpClient } from 'convex/browser'
import { api } from '../../convex/_generated/api'

const native = registerPlugin('WorkoutSync')
export const config = await native.configuration()
const client = new ConvexHttpClient(config.url)
const sessionKey = 'vigor.phone.session'
const cacheKey = 'vigor.phone.snapshot'
export const cached = () => JSON.parse(localStorage.getItem(cacheKey))

const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
export async function pairingCode() {
  let secret = localStorage.getItem('deviceProof')
  if (!secret) {
    secret = hex(crypto.getRandomValues(new Uint8Array(32)))
    localStorage.setItem('deviceProof', secret)
  }
  return hex(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))),
  ).slice(0, 24)
}

export async function pair() {
  const secret = localStorage.getItem('deviceProof')
  const token = await client.mutation(api.mobile.pair, { secret })
  if (!token) return false
  localStorage.removeItem('deviceProof')
  localStorage.setItem(sessionKey, token)
  return true
}

export async function disconnect() {
  const sessionToken = localStorage.getItem(sessionKey)
  await client.mutation(api.users.signOutSession, { sessionToken })
  localStorage.removeItem(sessionKey)
  localStorage.removeItem(cacheKey)
}

export async function refresh() {
  const sessionToken = localStorage.getItem(sessionKey)
  if (!sessionToken) return null
  const snapshot = await client.query(api.mobile.snapshot, { sessionToken })
  if (sessionToken !== localStorage.getItem(sessionKey)) return null
  if (!snapshot) {
    localStorage.removeItem(sessionKey)
    localStorage.removeItem(cacheKey)
    return null
  }
  // Never acknowledge an upload until the cloud copy is cached.
  localStorage.setItem(cacheKey, JSON.stringify(snapshot))
  return snapshot
}

export const enqueue = (session) =>
  native.enqueue({
    args: {
      ...session,
      items: session.items.map(({ secondary: _local, ...entry }) => entry),
      sessionToken: localStorage.getItem(sessionKey),
    },
  })
