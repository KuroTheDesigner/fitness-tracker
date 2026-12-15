import { exercises, describe } from './exercises'
import { startOfWeek, startOfDay, addDays, isSameDay } from 'date-fns'

export const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
export const monday = (date) => startOfWeek(date, { weekStartsOn: 1 })
export const dayIndex = (date) => (new Date(date).getDay() + 6) % 7
export const dateOf = (today, i) => addDays(monday(today), i)
export const todaySession = (history, date) => history.find((s) => isSameDay(s.completedAt, date))
export const minutes = (seconds) =>
  Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
export const volume = (sets) => sets.reduce((sum, s) => sum + (s.weight || 0) * s.reps, 0)
export const score = (s) => (Number(s.weight) || 1) * Number(s.reps)
export const repRanges = ['3-5', '5-8', '8-12', '10-15', '15-20']

// Rest days never break a streak. A missed training day does, but today stays open until it ends.
export function streak(history, plans, today) {
  const trained = new Set(history.map((s) => startOfDay(s.completedAt).getTime()))
  const first = Math.min(...trained)
  let count = 0
  for (let day = startOfDay(today); day.getTime() >= first; day = addDays(day, -1)) {
    if (trained.has(day.getTime())) count++
    else if (plans[dayIndex(day)].active && !isSameDay(day, today)) break
  }
  return count
}
export const muscles = [
  'Chest',
  'Back',
  'Shoulders',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Biceps',
  'Triceps',
  'Calves',
  'Abs',
  'Forearms',
  'Adductors',
  'Abductors',
  'Other',
]

const starter = [
  ['Goblet squat', 'Quads'],
  ['Dumbbell press', 'Chest'],
  ['Dumbbell row', 'Back'],
  ['Push-up', 'Chest', true],
  ['Romanian deadlift', 'Hamstrings'],
  ['Shoulder press', 'Shoulders'],
  ['Pull-up', 'Back', true],
  ['Barbell squat', 'Quads'],
  ['Bench press', 'Chest'],
  ['Biceps curl', 'Biceps'],
  ['Triceps pushdown', 'Triceps'],
  ['Calf raise', 'Calves'],
  ['Lateral raise', 'Shoulders'],
  ['Hip thrust', 'Glutes'],
  ['Crunch', 'Abs', true],
  ['Bodyweight squat', 'Quads', true],
  ['Lat pulldown', 'Back'],
  ['Deadlift', 'Back'],
].map(([name, muscle, body = false]) => ({ name, muscle, body }))

export function catalog(snapshot, personal) {
  const all = [...exercises, ...Object.values(personal.plans).flat(), ...snapshot.library].map(describe)
  return Array.from(new Map(all.map((e) => [e.name.toLowerCase(), e])).values())
}

export function schedule(personal) {
  if (personal.week)
    return personal.week.map((p) => ({
      ...p,
      active: personal.active[p.day] ?? p.active,
      items: personal.plans[p.day].map(describe),
    }))
  // A new account trains Monday, Wednesday and Friday as workouts A, B and C.
  return days.map((day, i) => {
    const index = [0, 3, 1, 4, 2, 5, 6][i]
    const items = Array.from({ length: 3 }, (_, j) => ({
      ...starter[(index * 3 + j) % starter.length],
      count: 3,
    }))
    return { day, name: 'Workout ' + 'ABCDEFG'[index], items, active: index < 3 }
  })
}

export function startSession(plan) {
  return {
    day: plan.day,
    name: plan.name,
    started: Date.now(),
    clientId: crypto.randomUUID(),
    items: plan.items.map((e) => ({ ...e, sets: Array.from({ length: e.count }, () => ({})) })),
  }
}

export function finishSession(draft, owner) {
  const completedAt = Date.now()
  return {
    owner,
    name: draft.name,
    clientId: draft.clientId,
    completedAt,
    duration: Math.max(0, Math.floor((completedAt - draft.started) / 1000)),
    items: draft.items.map(({ id, name, muscle, secondary, video, body, group, sets }) => ({
      secondary,
      video,
      id,
      name,
      muscle,
      body,
      group,
      count: sets.length,
      sets: sets.flatMap((s, i) =>
        s.effort
          ? [{ number: i + 1, weight: Number(s.weight || 0), reps: Number(s.reps), effort: s.effort }]
          : [],
      ),
    })),
  }
}

export function historyWithPending(snapshot, pending) {
  const lookup = new Map(snapshot.library.map((e) => [e.id, e]))
  const cloud = snapshot.history.map((session) => ({
    ...session,
    sets: session.sets.map((s) => ({
      ...s,
      ...describe(lookup.get(s.exerciseId) || { name: 'Previous exercise' }),
    })),
  }))
  const local = pending
    .filter((p) => !cloud.some((s) => s.id === p.clientId))
    .map((p) => {
      const sets = p.items.flatMap((e) =>
        e.sets.map((s) => ({
          ...s,
          ...describe({ name: e.name, muscle: e.muscle, secondary: e.secondary, body: e.body }),
        })),
      )
      return { ...p, id: p.clientId, sets, completedSets: sets.length, pending: true }
    })
  const history = [...local, ...cloud].sort((a, b) => a.completedAt - b.completedAt)
  const best = new Map()
  for (const session of history) {
    const records = new Map()
    for (const row of session.sets) {
      row.pr = false
      const top = records.get(row.name)
      if (score(row) > (top ? score(top) : best.get(row.name) || 0)) records.set(row.name, row)
    }
    // The first session with an exercise sets the mark. A record has to beat an earlier one.
    for (const [name, row] of records) {
      row.pr = best.has(name)
      best.set(name, score(row))
    }
  }
  return history.reverse()
}
