/// <reference types="vite/client" />
import { convexTest } from 'convex-test'
import { expect, test } from 'vitest'
import { api } from './_generated/api'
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

test('snapshot retains the workout order and superset slots even with unrated exercises', async () => {
  const { t, sessionToken, userId } = await phone()
  const items = ['Press', 'Row', 'Fly', 'Curl'].map((name, i) => ({
    name, muscle: 'Chest', body: false, count: 3, group: i < 3 ? 'pair' : undefined,
    sets: [[1, 3], [], [1, 2], [1]][i].map((number) => ({ number, reps: 9, weight: 10, effort: 'ideal' as const })),
  }))
  await t.mutation(api.mobile.upload, {
    sessionToken, owner: userId, clientId: 'pair', completedAt: Date.now(), duration: 60, name: 'A', items,
  })
  const snapshot = await t.query(api.mobile.snapshot, { sessionToken })
  expect(snapshot?.history[0].sets).toMatchObject([
    { block: 0, slot: 0, number: 1 }, { block: 0, slot: 0, number: 3 },
    { block: 0, slot: 2, number: 1 }, { block: 0, slot: 2, number: 2 }, { block: 3, number: 1 },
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
    expect(account).toMatchObject({ google: !web, webGoogle: web, state: {}, setup: 'choose' })
    const again = await person.mutation(api.users.signInWithGoogle, { signUp: true, web })
    expect((await t.query(api.mobile.snapshot, { sessionToken: again.token! }))?.userId).toBe(account?.userId)
    expect(await person.mutation(api.users.signInWithGoogle, { web })).toHaveProperty('token')
  }
  expect(await t.run((ctx) => ctx.db.query('users').collect())).toHaveLength(2)
})

test('a pre-existing account without a schedule never enters setup, even on Google sign-up', async () => {
  const { t, google } = await phone()
  const { token } = await google.mutation(api.users.signInWithGoogle, { signUp: true })
  const sessionToken = token!
  expect(await t.query(api.mobile.snapshot, { sessionToken })).toMatchObject({ setup: null, state: {} })
  expect(await t.mutation(api.mobile.saveState, { sessionToken, state: { plans: '{}' },
    onboarding: { action: 'start', guide: { day: 'MON', date: '', steps: [] } } })).toBe(false)
  expect((await t.query(api.mobile.snapshot, { sessionToken }))?.state).toEqual({})
})

test('first week and guided edits survive sign-in, reset daily and cannot reopen after completion', async () => {
  const t = convexTest(schema, modules)
  const { token } = await t.mutation(api.users.signUp, { name: 'New', ...login })
  const sessionToken = token!
  const snapshot = () => t.query(api.mobile.snapshot, { sessionToken })
  expect(await snapshot()).toMatchObject({ setup: 'choose', state: {} })
  const guide = { day: 'THU', date: new Date().toISOString().slice(0, 10), steps: [] }
  const state = { week: '[{"day":"THU","active":true}]', plans: '{"THU":[{"name":"Press"}]}' }
  const start = () => t.mutation(api.mobile.saveState, { sessionToken, state, onboarding: { action: 'start', guide } })
  await expect(t.mutation(api.mobile.saveState, { sessionToken, state: { ...state, week: '[]' },
    onboarding: { action: 'start', guide } })).rejects.toThrow()
  expect(await start()).toBe(true)
  expect(await start()).toBe(false)
  const update = (action: 'progress' | 'finish', steps: ('add' | 'pair' | 'split')[], date = guide.date) =>
    t.mutation(api.mobile.saveState, { sessionToken, state: { plans: state.plans },
      onboarding: { action, guide: { ...guide, steps, date } } })
  await update('progress', ['add'], '2020-01-01')
  expect((await snapshot())?.setup).toEqual(guide)
  await update('progress', ['add'])
  const other = await t.mutation(api.users.signIn, login)
  expect((await t.query(api.mobile.snapshot, { sessionToken: other.token! }))?.setup).toEqual({ ...guide, steps: ['add'] })
  const userId = (await snapshot())!.userId
  await t.run((ctx) => ctx.db.patch(userId, { setup: { ...guide, date: '2020-01-01', steps: ['add'] } }))
  expect((await snapshot())?.setup).toEqual(guide)
  await expect(update('finish', ['pair', 'split'])).rejects.toThrow()
  await update('progress', ['add'])
  await expect(update('finish', ['pair', 'pair'])).rejects.toThrow()
  await update('finish', ['pair', 'split'])
  expect(await snapshot()).toMatchObject({ setup: null, history: [], state })
  expect(await update('progress', ['add'])).toBe(false)
  expect(await start()).toBe(false)
})

test('a web-created plan bypasses the Android questionnaire', async () => {
  const t = convexTest(schema, modules)
  const { token } = await t.mutation(api.users.signUp, { name: 'Web', ...login })
  const sessionToken = token!
  const state = { week: '[{"day":"TUE","active":true}]', plans: '{"TUE":[]}' }
  await t.mutation(api.mobile.saveState, { sessionToken, state })
  expect(await t.query(api.mobile.snapshot, { sessionToken })).toMatchObject({ setup: null, state })
})

test('only the verified issuer for each platform can sign in, sign up or link', async () => {
  const { t, sessionToken, userId } = await phone()
  for (const [issuer, web] of [[webIssuer, false], [androidIssuer, true], ['https://example.com', false]] as const) {
    const wrong = t.withIdentity({ issuer, subject: 'google-1' })
    expect(await wrong.mutation(api.users.signInWithGoogle, { web, signUp: true })).toHaveProperty('error')
    expect(await wrong.mutation(api.users.linkGoogle, { web, sessionToken })).toHaveProperty('error')
  }
  const other = t.withIdentity({ issuer: androidIssuer, subject: 'new' })
  await other.mutation(api.users.signInWithGoogle, { signUp: true })
  expect(await other.mutation(api.users.linkGoogle, { sessionToken })).toHaveProperty('error')
  expect(await t.run((ctx) => ctx.db.get(userId))).toMatchObject({ androidGoogleSubject: 'google-1' })
  expect(await t.run((ctx) => ctx.db.query('users').collect())).toHaveLength(2)
})

test('drafts and equipment follow the account, with no history until Finish', async () => {
  const { t, sessionToken, userId } = await phone()
  const auth = { sessionToken, owner: userId }
  const exercise = { name: 'Floor row', equipment: 'Bench and dumbbells', body: false, muscle: 'Back' }
  const item = { ...exercise, count: 2, sets: [{ number: 2, weight: 10, reps: 8, effort: 'ideal' as const }] }
  const draft = { day: 'WED', started: Date.now(), name: 'Workout A', items: [item] }
  const first = { ...auth, clientId: 'one', version: 'a', draft }
  const read = () => t.query(api.mobile.snapshot, { sessionToken })
  await t.mutation(api.mobile.saveExercise, { ...auth, exercise })
  await t.mutation(api.mobile.saveExercise, { ...auth, exercise })
  expect((await read())?.library).toMatchObject([exercise])
  expect(await t.mutation(api.mobile.saveDraft, first)).toBe(true)
  expect(await t.mutation(api.mobile.saveDraft, first)).toBe(true)
  expect(await t.mutation(api.mobile.saveDraft, { ...first, sessionToken: 'bad' })).toBe(false)
  await t.mutation(api.users.setLogin, { sessionToken, ...login })
  const other = (await t.mutation(api.users.signIn, login)).token!
  const second = await t.query(api.mobile.snapshot, { sessionToken: other })
  expect(second?.history).toEqual([])
  expect(second?.drafts).toMatchObject([{ clientId: 'one', version: 'a', draft }])
  const undo = { ...draft, items: [{ ...item, sets: [] }] }
  expect(await t.mutation(api.mobile.saveDraft, { ...first, base: 'a', version: 'b', draft: undo })).toBe(true)
  expect(await t.mutation(api.mobile.saveDraft, { ...first, base: 'a', version: 'c' })).toBe(false)
  expect((await read())?.drafts[0].draft?.items[0].sets).toEqual([])
  const upload = { ...auth, day: 'WED', version: 'c', base: 'b', clientId: 'one', name: draft.name, items: [item], completedAt: Date.now(), duration: 2 }
  expect(await t.mutation(api.mobile.upload, { ...upload, base: 'a' })).toEqual({ status: 'conflict' })
  await t.mutation(api.mobile.upload, upload)
  expect(await t.mutation(api.mobile.upload, {
    ...upload, version: 'other', items: [{ ...item, name: 'Rejected row' }],
  })).toEqual({ status: 'conflict' })
  expect(JSON.parse((await read())!.state.plans).WED[0].name).toBe('Floor row')
  await t.mutation(api.mobile.upload, upload)
  expect(await t.mutation(api.mobile.saveDraft, first)).toBe(false)
  expect((await read())?.history).toHaveLength(1)
  expect((await read())?.drafts).toEqual([])
  expect((await read())?.library).toMatchObject([exercise])
  const discarded = { ...first, clientId: 'two' }
  await t.mutation(api.mobile.saveDraft, discarded)
  await t.mutation(api.mobile.saveDraft, { ...discarded, draft: null, version: 'd', base: 'a' })
  expect(await t.mutation(api.mobile.saveDraft, discarded)).toBe(false)
  expect(await t.mutation(api.mobile.upload, { ...upload, clientId: 'two' })).toEqual({ status: 'conflict' })
  const rapid = { ...first, clientId: 'rapid', version: 'phone:1' }
  await t.mutation(api.mobile.saveDraft, rapid)
  expect(await t.mutation(api.mobile.saveDraft, { ...rapid, version: 'phone:3', draft: null })).toBe(true)
  expect(await t.mutation(api.mobile.saveDraft, { ...rapid, version: 'phone:2' })).toBe(false)
  expect((await read())?.drafts).toEqual([])
  await expect(t.mutation(api.mobile.saveDraft, {
    ...first, clientId: 'invalid', draft: { ...draft, items: [{ ...item, count: 1 }] },
  })).rejects.toThrow()
  const stranger = await t.mutation(api.users.signUp, { ...login, name: 'Other', username: 'other' })
  expect((await t.query(api.mobile.snapshot, { sessionToken: stranger.token! }))?.library).toEqual([])
  expect(await t.mutation(api.mobile.saveDraft, { ...first, sessionToken: stranger.token! })).toBe(false)
})
