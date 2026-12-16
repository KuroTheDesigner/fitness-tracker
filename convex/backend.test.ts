/// <reference types="vite/client" />
import { convexTest } from 'convex-test'
import { expect, test } from 'vitest'
import { api, internal } from './_generated/api'
import schema from './schema'

const modules = import.meta.glob('./**/*.*s')
const androidIssuer = 'https://accounts.google.com'
const webIssuer = 'https://shoo.dev'
const login = { username: 'Lifter', password: 'correct horse' }

// Start from a phone that is already signed in, like the one this app shipped on.
async function phone() {
  const t = convexTest(schema, modules)
  const userId = await t.run((ctx) => ctx.db.insert('users', { name: 'Test' }))
  const google = t.withIdentity({ issuer: androidIssuer, subject: 'google-1' })
  await t.run((ctx) => ctx.db.patch(userId, { androidGoogleSubject: 'google-1' }))
  const { token } = await google.mutation(api.users.signInWithGoogle, {})
  return { t, google, userId, sessionToken: token! }
}

test('a signed-in phone can set and reset its password', async () => {
  const { t, sessionToken } = await phone()
  expect(await t.mutation(api.users.setLogin, { sessionToken, username: 'x', password: 'long enough' })).toHaveProperty('error')
  expect(await t.mutation(api.users.setLogin, { sessionToken, username: 'lifter', password: 'short' })).toHaveProperty('error')
  expect(await t.mutation(api.users.setLogin, { sessionToken: 'bad', ...login })).toHaveProperty('error')
  expect(await t.mutation(api.users.setLogin, { sessionToken, ...login })).toEqual({})
  const { token } = await t.mutation(api.users.signIn, login)
  expect((await t.query(api.mobile.snapshot, { sessionToken: token! }))?.username).toBe('lifter')
  await t.mutation(api.users.setLogin, { sessionToken, username: 'lifter', password: 'another one' })
  expect(await t.mutation(api.users.signIn, login)).toHaveProperty('error')
  await t.mutation(api.users.signOutSession, { sessionToken: token! })
  expect(await t.query(api.mobile.snapshot, { sessionToken: token! })).toBeNull()
})

test('ten wrong passwords lock the account, even for the right one', async () => {
  const { t, sessionToken } = await phone()
  await t.mutation(api.users.setLogin, { sessionToken, ...login })
  for (let i = 0; i < 10; i++)
    expect(await t.mutation(api.users.signIn, { ...login, password: 'wrong guess' })).toHaveProperty('error')
  expect((await t.mutation(api.users.signIn, login)).error).toMatch('Too many')
})

test('an unlinked Google account cannot sign in until it is linked', async () => {
  const { t, sessionToken } = await phone()
  const other = t.withIdentity({ issuer: androidIssuer, subject: 'google-2' })
  expect(await other.mutation(api.users.signInWithGoogle, {})).toHaveProperty('error')
  expect(await t.mutation(api.users.signInWithGoogle, {})).toHaveProperty('error')
  expect(await t.mutation(api.users.linkGoogle, { sessionToken })).toHaveProperty('error')
  expect(await other.mutation(api.users.linkGoogle, { sessionToken })).toEqual({})
  expect(await other.mutation(api.users.signInWithGoogle, {})).toHaveProperty('token')
})

test('settings come back on a new phone', async () => {
  const { t, sessionToken } = await phone()
  await t.mutation(api.mobile.saveState, { sessionToken, state: { rest: '90', targets: '{"Chest":8}' } })
  await t.mutation(api.mobile.saveState, { sessionToken, state: { rest: '60' } })
  const snapshot = await t.query(api.mobile.snapshot, { sessionToken })
  expect(snapshot?.state).toEqual({ rest: '60', targets: '{"Chest":8}' })
  await expect(t.mutation(api.mobile.saveState, { sessionToken, state: { draft: '{}' } })).rejects.toThrow()
  await t.mutation(api.mobile.saveState, { sessionToken: 'bad', state: { rest: '1' } })
  expect((await t.query(api.mobile.snapshot, { sessionToken }))?.state.rest).toBe('60')
})

test('a workout uploads once and keeps a custom exercise', async () => {
  const { t, sessionToken, userId } = await phone()
  const session = {
    sessionToken, owner: userId, clientId: 'one', completedAt: Date.now(), duration: 60, name: 'Workout A',
    items: [{
      name: 'Landmine press', muscle: 'Shoulders', secondary: ['Chest'], video: 'https://youtu.be/abc',
      body: false, count: 2, sets: [{ number: 1, weight: 20, reps: 8, effort: 'ideal' as const }],
    }],
  }
  expect(await t.mutation(api.mobile.upload, session)).toEqual({ status: 'saved' })
  expect(await t.mutation(api.mobile.upload, session)).toEqual({ status: 'saved' })
  expect(await t.mutation(api.mobile.upload, { ...session, sessionToken: 'bad' })).toEqual({ status: 'login' })
  const snapshot = await t.query(api.mobile.snapshot, { sessionToken })
  expect(snapshot?.history).toHaveLength(1)
  expect(snapshot?.history[0].sets).toMatchObject([{ weight: 20, reps: 8, effort: 'ideal', number: 1 }])
  expect(snapshot?.library).toMatchObject([
    { name: 'Landmine press', muscle: 'Shoulders', secondary: ['Chest'], video: 'https://youtu.be/abc' },
  ])
})

test('the website signs up an account that the app can open', async () => {
  const t = convexTest(schema, modules)
  expect(await t.mutation(api.users.signUp, { name: ' ', ...login })).toHaveProperty('error')
  expect(await t.mutation(api.users.signUp, { name: 'Ada', username: 'ada', password: 'short' })).toHaveProperty('error')
  const { token } = await t.mutation(api.users.signUp, { name: 'Ada', ...login })
  expect(await t.query(api.mobile.snapshot, { sessionToken: token! })).toMatchObject({ name: 'Ada', username: 'lifter', state: {} })
  expect(await t.mutation(api.users.signUp, { name: 'Eve', ...login })).toEqual({ error: 'That username is taken.' })
  expect(await t.mutation(api.users.signIn, login)).toHaveProperty('token')
})

test('the website and the app keep separate Google links to one account', async () => {
  const { t, google, userId, sessionToken } = await phone()
  const web = t.withIdentity({ issuer: webIssuer, subject: 'google-1-on-web' })
  expect(await web.mutation(api.users.signInWithGoogle, {})).toHaveProperty('error')
  expect(await web.mutation(api.users.linkGoogle, { sessionToken, web: true })).toEqual({})
  for (const client of [google, web]) {
    const { token } = await client.mutation(api.users.signInWithGoogle, { signUp: true, web: client === web })
    expect((await t.query(api.mobile.snapshot, { sessionToken: token! }))?.userId).toBe(userId)
  }
  const stranger = t.withIdentity({ issuer: webIssuer, subject: 'google-3' })
  expect(await stranger.mutation(api.users.signInWithGoogle, { signUp: true, web: true })).toHaveProperty('token')
  expect(await stranger.mutation(api.users.linkGoogle, { sessionToken, web: true })).toHaveProperty('error')
})

test('Google sign-up makes one account, linked where you signed up', async () => {
  const t = convexTest(schema, modules)
  for (const web of [false, true]) {
    const person = t.withIdentity({ issuer: web ? webIssuer : androidIssuer, subject: 'same-id' })
    expect(await person.mutation(api.users.signInWithGoogle, { web })).toHaveProperty('error')
    const { token } = await person.mutation(api.users.signInWithGoogle, { signUp: true, web })
    const account = await t.query(api.mobile.snapshot, { sessionToken: token! })
    expect(account).toMatchObject({ google: !web, webGoogle: web, state: {} })
    const again = await person.mutation(api.users.signInWithGoogle, { signUp: true, web })
    expect((await t.query(api.mobile.snapshot, { sessionToken: again.token! }))?.userId).toBe(account?.userId)
    expect(await person.mutation(api.users.signInWithGoogle, { web })).toHaveProperty('token')
  }
  expect(await t.run((ctx) => ctx.db.query('users').collect())).toHaveLength(2)
})

test('only the verified issuer for each platform can sign in, sign up or link', async () => {
  const { t, sessionToken, userId } = await phone()
  await t.run((ctx) => ctx.db.patch(userId, { googleSubject: 'legacy' }))
  for (const [issuer, web] of [[webIssuer, false], [androidIssuer, true], ['https://example.com', false]] as const) {
    const wrong = t.withIdentity({ issuer, subject: 'google-1' })
    expect(await wrong.mutation(api.users.signInWithGoogle, { web, signUp: true })).toHaveProperty('error')
    expect(await wrong.mutation(api.users.linkGoogle, { web, sessionToken })).toHaveProperty('error')
  }
  const legacy = t.withIdentity({ issuer: androidIssuer, subject: 'legacy' })
  expect(await legacy.mutation(api.users.signInWithGoogle, {})).toHaveProperty('error')
  const other = t.withIdentity({ issuer: androidIssuer, subject: 'new' })
  await other.mutation(api.users.signInWithGoogle, { signUp: true })
  expect(await other.mutation(api.users.linkGoogle, { sessionToken })).toHaveProperty('error')
  expect(await t.run((ctx) => ctx.db.get(userId))).toMatchObject({ androidGoogleSubject: 'google-1' })
  expect(await t.run((ctx) => ctx.db.query('users').collect())).toHaveLength(2)
})

test('retiring a legacy mobile link checks the user and password fallback and preserves both sessions', async () => {
  const { t, sessionToken, userId, google } = await phone()
  await t.run((ctx) => ctx.db.patch(userId, {
    androidGoogleSubject: undefined, googleSubject: 'old', webGoogleSubject: 'website',
  }))
  const args = { userId, username: 'lifter' }
  const unlink = internal.users.unlinkLegacyMobileGoogle
  await expect(t.mutation(unlink, args)).rejects.toThrow()
  await t.mutation(api.users.setLogin, { sessionToken, ...login })
  const { token } = await t.mutation(api.users.signIn, login)
  await expect(t.mutation(unlink, { ...args, username: 'someone-else' })).rejects.toThrow()
  const before = await t.run((ctx) => ctx.db.get(userId))
  await t.mutation(unlink, args)
  expect(await t.run((ctx) => ctx.db.get(userId))).toEqual({ ...before, googleSubject: undefined })
  expect(await t.query(api.mobile.snapshot, { sessionToken })).toMatchObject({ google: false, webGoogle: true })
  expect(await google.mutation(api.users.linkGoogle, { sessionToken })).toEqual({})
  await expect(t.mutation(unlink, args)).rejects.toThrow()
  expect(await t.query(api.mobile.snapshot, { sessionToken: token! })).toMatchObject({ userId, google: true })
  expect(await google.mutation(api.users.signInWithGoogle, {})).toHaveProperty('token')
})
