import { afterEach, expect, test, vi } from 'vitest'
import { api } from '../../convex/_generated/api'
import {
  biometricAccount,
  biometricReady,
  linkGoogle,
  setBiometricSignIn,
  signInWithBiometrics,
  signInWithGoogle,
  signOut,
} from './sync'

const { google, clearGoogle, unlock, setAuth, mutation } = vi.hoisted(() => ({
  google: vi.fn(),
  clearGoogle: vi.fn(),
  unlock: vi.fn(),
  setAuth: vi.fn(),
  mutation: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({
  registerPlugin: () => ({ configuration: () => ({}), google, clearGoogle, unlock }),
}))
vi.mock('convex/browser', () => ({
  ConvexHttpClient: class {
    setAuth = setAuth
    mutation = mutation
  },
}))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})

test('cancelling Change after a successful choice never reuses that account', async () => {
  vi.stubGlobal('localStorage', { getItem: () => 'session' })
  google.mockResolvedValueOnce({ idToken: 'first' }).mockResolvedValue({})
  mutation.mockResolvedValue({})
  await linkGoogle()
  expect(mutation).toHaveBeenCalledWith(api.users.linkGoogle, { sessionToken: 'session' })
  expect(await linkGoogle()).toMatch(/cancelled/)
  expect(await signInWithGoogle(false)).toMatch(/cancelled/)
  expect(await signInWithGoogle(true)).toMatch(/cancelled/)
  expect(google).toHaveBeenCalledTimes(4)
  expect(setAuth).toHaveBeenCalledExactlyOnceWith('first')
  expect(mutation).toHaveBeenCalledTimes(1)
})

test('signing out clears provider state and the next sign-in makes a new choice', async () => {
  const storage = { getItem: () => 'session', removeItem: vi.fn(), setItem: vi.fn() }
  vi.stubGlobal('localStorage', storage)
  clearGoogle.mockResolvedValue()
  google.mockResolvedValueOnce({ idToken: 'one' }).mockResolvedValueOnce({ idToken: 'two' })
  mutation.mockResolvedValue({ token: 'session' })
  await signInWithGoogle(true)
  expect(mutation).toHaveBeenLastCalledWith(api.users.signInWithGoogle, { signUp: true })
  await signOut()
  expect(clearGoogle).toHaveBeenCalledOnce()
  expect(storage.removeItem).toHaveBeenCalledWith('vigor.phone.session')
  await signInWithGoogle(false)
  expect(setAuth.mock.calls).toEqual([['one'], ['two']])
  expect(mutation).toHaveBeenLastCalledWith(api.users.signInWithGoogle, { signUp: false })
})

test('fingerprint sign-in toggle preserves sealed session across sign-out and restores on unlock', async () => {
  const map = new Map([['vigor.phone.session', 'tok-123']])
  const storage = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }
  vi.stubGlobal('localStorage', storage)
  clearGoogle.mockResolvedValue()
  unlock.mockResolvedValue()

  setBiometricSignIn(true, 'kuro')
  expect(biometricReady()).toBe(true)
  expect(biometricAccount()).toBe('kuro')

  await signOut()
  expect(map.get('vigor.phone.session')).toBeUndefined()
  expect(biometricReady()).toBe(true)
  expect(mutation).not.toHaveBeenCalledWith(api.users.signOutSession, expect.anything())

  const err = await signInWithBiometrics()
  expect(err).toBeUndefined()
  expect(unlock).toHaveBeenCalledWith({ title: 'Sign in to Volte' })
  expect(map.get('vigor.phone.session')).toBe('tok-123')

  setBiometricSignIn(false)
  expect(biometricReady()).toBe(false)
  expect(biometricAccount()).toBe('')
})
