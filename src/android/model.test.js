import { expect, test } from 'vitest'
import { muscleCredits } from '@/utils/volumeMath'
import { finishSession, historyWithPending, schedule, startSession, streak } from './model'

const plans = schedule({ plans: {}, active: {} }) // Monday, Wednesday, Friday
const on = (day) => ({ completedAt: new Date(2026, 11, day, 18).getTime() })
const wednesday = new Date(2026, 11, 16, 9)

test('a new account trains three days a week', () => {
  expect(plans.filter((p) => p.active).map((p) => p.day + p.name)).toEqual([
    'MONWorkout A',
    'WEDWorkout B',
    'FRIWorkout C',
  ])
  expect(new Set(plans.map((p) => p.name)).size).toBe(7)
})

test('rest days keep a streak and missed training days end it', () => {
  expect(streak([], plans, wednesday)).toBe(0)
  expect(streak([on(14), on(11)], plans, wednesday)).toBe(2)
  expect(streak([on(16), on(14), on(11)], plans, wednesday)).toBe(3)
  expect(streak([on(11), on(9)], plans, wednesday)).toBe(0)
})

test('a finished workout keeps its details and marks one best set', () => {
  const draft = startSession({
    day: 'MON',
    name: 'Workout A',
    items: [{ name: 'Landmine press', muscle: 'Shoulders', secondary: ['Chest'], video: 'https://x.y', count: 3 }],
  })
  draft.items[0].sets = [
    { weight: '20', reps: '8', effort: 'ideal' },
    { weight: '22.5', reps: '8', effort: 'max' },
    {},
  ]
  const session = finishSession(draft, 'me')
  expect(session.items[0]).toMatchObject({ secondary: ['Chest'], video: 'https://x.y', count: 3 })
  const [saved] = historyWithPending({ library: [], history: [] }, [session])
  expect(saved.sets.map((s) => s.pr)).toEqual([false, true])
})

test('a muscle counts once per set', () => {
  expect([...muscleCredits('Chest', ['Triceps', 'Chest'])]).toEqual([['Chest', 1], ['Triceps', 0.5]])
})
