import { afterEach, expect, test, vi } from 'vitest'
import { api } from '../../convex/_generated/api'
import { linkGoogle, signInWithGoogle, signOut } from './sync'

const { google, clearGoogle, setAuth, mutation } = vi.hoisted(() => ({
  google: vi.fn(),
  clearGoogle: vi.fn(),
  setAuth: vi.fn(),
  mutation: vi.fn(),
}))
vi.mock('@capacitor/core', () => ({
  registerPlugin: () => ({ configuration: () => ({}), google, clearGoogle }),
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
