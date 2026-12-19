import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Movement from './Movement'
import { exercises } from './exercises'
import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { muscleCredits } from '@/utils/volumeMath'
import {
  dailyGuide,
  dailyMax,
  draftWrite,
  formVideo,
  needsBackup,
  personalBests,
  replayGroups,
  repTrend,
  reconcileDraft,
  recoverDraft,
  restCommand,
  rollingStart,
  finishSession,
  finishStatus,
  guideDetails,
  nextVersion,
  firstWeek,
  historyWithPending,
  planFromDraft,
  schedule,
  startSession,
  streak,
} from './model'

const plans = schedule(firstWeek(['MON', 'WED', 'FRI'], new Date(2026, 11, 14), { name: 'Bench press' }))
const on = (day) => ({ completedAt: new Date(2026, 11, day, 18).getTime() })
const wednesday = new Date(2026, 11, 16, 9)

test('replay keeps round order, gaps and original letters before and after upload', () => {
  const items = ['Press', 'Row', 'Fly', 'Curl'].map((name, i) => ({
    name, group: i < 3 ? 'pair' : undefined,
    sets: [[1, 3], [], [1, 2], [1]][i].map((number) => ({ number, reps: 9, weight: 10 })),
  }))
  const [local] = historyWithPending({ library: [], history: [] }, [{ items, clientId: 'one' }])
  const labels = (sets) => replayGroups(sets).map((group) =>
    group.sets.map((s) => s.name + ' ' + s.number + s.letter))
  expect(labels(local.sets)).toEqual([['Press 1A', 'Fly 1C', 'Fly 2C', 'Press 3A'], ['Curl 1']])
  const snapshot = {
    library: items.map(({ name }) => ({ id: name, name })),
    history: [{ id: 'one', sets: local.sets.map(({ name, number, block, slot, reps, weight }) =>
      ({ exerciseId: name, number, block, slot, reps, weight })).reverse() }],
  }
  const synced = historyWithPending(snapshot, [{ items, clientId: 'one' }])
  expect(synced).toHaveLength(1)
  expect(synced[0].pending).toBeFalsy()
  expect(labels(synced[0].sets)).toEqual(labels(local.sets))
  expect(labels([{ name: 'Row', number: 2 }, { name: 'Fly', number: 1 }]))
    .toEqual([['Row 2'], ['Fly 1']])
})

test('rep changes grade at 5 and 10 percent in either direction', () => {
  expect([17, 18, 19, 20, 21, 22, 23].map((n) => repTrend(n, 20))).toEqual([-3, -2, -1, 0, 1, 2, 3])
  expect(repTrend(10)).toBe(0)
  expect(dailyMax([{ ...on(16), sets: [{ name: 'Dip', weight: 0 }] }], 'Dip')).toEqual([])
})

test('no training or exercises are assigned before the user confirms days', () => {
  const blank = schedule({ plans: {}, active: {} })
  expect(blank).toHaveLength(7)
  expect(blank.every((p) => !p.active && !p.items.length)).toBe(true)
  expect(() => firstWeek([])).toThrow()
  expect(() => firstWeek(['INVALID'])).toThrow()
})

test('the balanced preset only schedules three days when selected', () => {
  expect(plans.filter((p) => p.active).map((p) => p.day + p.name)).toEqual([
    'MONWorkout A',
    'WEDWorkout B',
    'FRIWorkout C',
  ])
  expect(new Set(plans.map((p) => p.name)).size).toBe(7)
})

test('only the next selected day receives the exercise picked by the user', () => {
  const week = firstWeek(['TUE', 'SUN', 'SUN'], wednesday, { name: 'Crunch' })
  expect(week.day).toBe('SUN')
  expect(firstWeek(['TUE'], wednesday).day).toBe('TUE')
  expect(firstWeek(['WED', 'FRI'], wednesday).day).toBe('WED')
  expect(week.plans.SUN).toEqual([{ name: 'Crunch', count: 3 }])
  expect(Object.values(week.plans).flat()).toHaveLength(1)
  expect(Object.values(firstWeek(['MON']).plans).flat()).toEqual([])
  const draft = startSession(schedule(week)[6])
  draft.items[0].sets.push({ reps: 12 })
  const saved = planFromDraft(week.plans, draft)
  expect(saved.SUN[0].count).toBe(4)
  expect(saved.SUN[0]).not.toHaveProperty('sets')
})

test('unfinished checklist resets at UTC midnight without changing the guided day', () => {
  const guide = { day: 'SUN', date: '2026-12-17', steps: ['add'] }
  expect(dailyGuide(guide, new Date('2026-12-17T23:59Z'))).toEqual(guide)
  expect(dailyGuide(guide, new Date('2026-12-18T00:00Z'))).toEqual({
    ...guide,
    steps: [],
    date: '2026-12-18',
  })
})

test('rest days keep a streak and missed training days end it', () => {
  expect(streak([], plans, wednesday)).toBe(0)
  expect(streak([on(14), on(11)], plans, wednesday)).toBe(2)
  expect(streak([on(16), on(14), on(11)], plans, wednesday)).toBe(3)
  expect(streak([on(11), on(9)], plans, wednesday)).toBe(0)
})

test('a finished workout keeps its details and marks one best set once there is a mark to beat', () => {
  const draft = startSession({
    day: 'MON',
    name: 'Workout A',
    items: [
      { name: 'Landmine press', muscle: 'Shoulders', secondary: ['Chest'], video: 'https://x.y', count: 3 },
    ],
  })
  draft.items[0].sets = [
    { weight: '20', reps: '8', effort: 'ideal' },
    { weight: '22.5', reps: '8', effort: 'max' },
    {},
  ]
  const session = finishSession(draft, 'me')
  expect(session.items[0]).toMatchObject({ secondary: ['Chest'], video: 'https://x.y', count: 3 })
  const next = { ...finishSession(draft, 'me'), clientId: 'next', completedAt: session.completedAt + 1 }
  next.items[0].sets[0].weight = 25
  next.items[0].sets[1].weight = 30
  const [second, first] = historyWithPending({ library: [], history: [] }, [session, next])
  expect(first.sets.map((s) => s.pr)).toEqual([false, false])
  expect(second.sets.map((s) => s.pr)).toEqual([false, true])
})

test('a muscle counts once per set', () => {
  expect([...muscleCredits('Chest', ['Triceps', 'Chest'])]).toEqual([
    ['Chest', 1],
    ['Triceps', 0.5],
  ])
})

test('guide videos only embed verified YouTube hosts and IDs', () => {
  const id = 'W3M3pIsN_8k'
  for (const url of ['https://youtu.be/', 'https://www.youtube.com/watch?v=', 'https://m.youtube.com/shorts/'])
    expect(formVideo(url + id).embed).toContain('/embed/' + id)
  expect(formVideo('https://bad.youtube.com/watch?v=' + id).embed).toBeUndefined()
  expect(formVideo('javascript:alert(1)')).toEqual({})
  expect(formVideo('https://example.org/form.mp4').file).toBe(true)
})

test('daily maximum uses weight across sessions', () => {
  const history = Array.from({ length: 8 }, (_, i) => ({
    ...on(16 - i),
    sets: [{ name: 'Press', weight: 10 + i, reps: 8, pr: i < 6 }],
  }))
  history.push({ ...on(16), sets: [{ name: 'Press', weight: 42, reps: 1 }] })
  expect(dailyMax(history, 'Press').at(-1).weight).toBe(42)
  expect(rollingStart(wednesday)).toEqual(new Date(2026, 11, 10))
})

test('pause preserves milliseconds, resume gives a new deadline and reset waits at full duration', () => {
  const start = restCommand(30000, 30000, false, 5000)
  const paused = restCommand(start.restTotal, start.restUntil - 6543, true)
  expect(paused).toMatchObject({ restPaused: 28457, restUntil: 0 })
  expect(restCommand(paused.restTotal, paused.restPaused, false, 50000).restUntil).toBe(78457)
  expect(restCommand(paused.restTotal, paused.restTotal, true).restPaused).toBe(30000)
  expect(restCommand(0)).toMatchObject({ restUntil: 0, restPaused: 0 })
})

test('offline draft recovery preserves gaps, rejects stale edits and ignores queued finishes', () => {
  const draft = startSession(plans[0])
  draft.items[0].sets = [{ reps: '2' }, { weight: '35', reps: '8', effort: 'ideal' }, {}]
  const empty = { pending: [] }
  const data = { history: [], drafts: [] }
  const legacy = reconcileDraft({ ...empty, draft }, data)
  expect(needsBackup(legacy)).toBe(true)
  const row = draftWrite(legacy.draft)
  data.drafts = [row]
  const restored = recoverDraft(row)
  expect(restored.items[0].sets).toEqual([{}, draft.items[0].sets[1], {}])
  expect(needsBackup({ draft: restored })).toBe(false)
  expect(reconcileDraft(empty, data).draft).toEqual(restored)
  expect(reconcileDraft({ pending: [row] }, data)).toEqual({})
  expect(reconcileDraft({ ...empty, discarded: [row] }, data)).toEqual({})
  const newer = { ...empty, draft: { ...legacy.draft, version: 'next' } }
  expect(reconcileDraft(newer, data, legacy).draft).toMatchObject({ base: row.version, version: 'next' })
  expect(reconcileDraft(newer, data).conflict).toBe(row)
  expect(reconcileDraft({ ...empty, draft: restored }, { ...data, drafts: [] }).draft).toBeNull()
})

test('an existing plan picks up library form links without replacing its own', () => {
  const library = [{ name: 'Row', video: 'https://example.org/row.mp4', equipment: 'Bar' }]
  expect(guideDetails({ name: 'Row' }, library)).toEqual(library[0])
  expect(guideDetails({ name: 'Row', video: 'my link' }, library).video).toBe('my link')
})

test('a delayed reply cannot overwrite later work or count a conflicting finish', () => {
  const draft = { ...startSession(plans[0]), version: 'phone:1' }
  const data = { history: [], drafts: [draftWrite(draft)] }
  const newer = { ...draft, version: nextVersion(draft) }
  newer.items[0].sets[0] = { weight: '9', reps: '6', effort: 'ideal' }
  expect(finishStatus(newer, data)).toBe('pending')
  expect(finishStatus({ ...newer, version: 'other:2' }, data)).toBe('conflict')
  const closed = { history: [], drafts: [], discarded: [draft.clientId] }
  expect(finishStatus(newer, closed)).toBe('conflict')
  const local = reconcileDraft({ draft: newer, pending: [] }, closed)
  expect(local.draft).toBeNull()
  expect(local.rejected[0].items[0].sets[0].weight).toBe('9')
  const history = [{ id: draft.clientId, version: 'other:2' }]
  expect(finishStatus(newer, { history })).toBe('conflict')
})

test('finishing an old local draft before reconnecting still keeps the routine', () => {
  const draft = startSession(plans[0])
  draft.items = [draft.items[0]]
  draft.items[0].sets = [{ weight: '15', reps: '8', effort: 'easy' }]
  const session = finishSession(draft, 'owner')
  expect(session.version).toBeTruthy()
  const week = firstWeek(['MON'])
  expect(schedule({ ...week, pending: [session] })[0].items).toMatchObject([{ count: 1 }])
})

test('each built-in exercise shows start and finish stills that exist, and unknown names show none', () => {
  const render = (name) => renderToStaticMarkup(createElement(Movement, { name }))
  for (const { name } of exercises) {
    const stills = [...render(name).matchAll(/src="\/(movements\/[^"]+\.webp)"/g)].map((m) => m[1])
    expect(stills, name).toHaveLength(2)
    for (const file of stills) expect(existsSync('public/' + file), file).toBe(true)
  }
  expect(render('Custom exercise')).toBe('')
})

test('personal bests keep the best set and the best from an earlier workout', () => {
  const history = [
    { ...on(16), sets: [{ name: 'Press', weight: 40, reps: 8 }, { name: 'Press', weight: 45, reps: 8 }] },
    { ...on(14), sets: [{ name: 'Press', weight: 40, reps: 6 }, { name: 'Row', weight: 30, reps: 10 }] },
    { ...on(12), sets: [{ name: 'Press', weight: 40, reps: 8 }] },
  ]
  const [press, row] = personalBests(history)
  expect(press.best).toMatchObject({ weight: 45, reps: 8 })
  expect(press.before).toMatchObject({ weight: 40, reps: 8, completedAt: on(12).completedAt })
  expect(row.before).toBeNull()
})
