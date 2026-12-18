import { canReplace } from '../../convex/revisions'
import { positions } from '../../convex/layout'
import { exercises, describe } from './exercises'
import { startOfWeek, startOfDay, addDays, isSameDay } from 'date-fns'

export const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
export const monday = (date) => startOfWeek(date, { weekStartsOn: 1 })
export const dayIndex = (date) => (new Date(date).getDay() + 6) % 7
export const dateOf = (today, i) => addDays(monday(today), i)
export const todaySession = (history, date) => history.find((s) => isSameDay(s.completedAt, date))
export const minutes = (seconds) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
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

// web-final's rotation starts on Sunday. Volte keeps its Monday-first display and A–G labels.
const rotation = [
  ['Neutral Grip Dumbbell Press', 'W3M3pIsN_8k'],
  ['3 Point Dumbbell Row', '6KOclUM8D3A'],
  ['Dumbbell Romanian Deadlift', 'JCX81Pbcid8'],
  ['Dumbbell Lateral Raises', 'PzsziW-H-6Y'],
]

export function firstWeek(chosen, today = new Date()) {
  const selected = ['SUN', ...days.slice(0, 6)].filter((d) => chosen.includes(d))
  if (!selected.length) throw new Error('Choose at least one day.')
  const order = [...days.filter((d) => selected.includes(d)), ...days.filter((d) => !selected.includes(d))]
  const week = days.map((day) => ({
    day,
    name: 'Workout ' + 'ABCDEFG'[order.indexOf(day)],
    active: selected.includes(day),
  }))
  const plans = Object.fromEntries(
    days.map((day) => {
      const i = selected.indexOf(day)
      return [
        day,
        i < 0
          ? []
          : [0, 1, 2].map((j) => {
              const [name, video] = rotation[(i + j) % rotation.length]
              return describe({
                name,
                video: 'https://www.youtube.com/watch?v=' + video,
                count: j === 2 ? 2 : 3,
                target: j === 2 ? '10-15' : '8-12',
                rest: j === 2 ? 75 : 90,
              })
            }),
      ]
    }),
  )
  const day = [...days.slice(dayIndex(today)), ...days].find((d) => selected.includes(d))
  return { week, plans, active: {}, day }
}

export function dailyGuide(guide, now = new Date()) {
  const date = now.toISOString().slice(0, 10)
  return guide.date === date ? guide : { day: guide.day, date, steps: [] }
}

export function planFromDraft(plans, draft) {
  return {
    ...plans,
    [draft.day]: draft.items.map(({ sets, ...e }) => ({ ...e, count: sets.length })),
  }
}

export function catalog(snapshot, personal) {
  const all = [...exercises, ...Object.values(personal.plans).flat(), ...snapshot.library,
    ...(personal.custom || [])].map(describe)
  return Array.from(new Map(all.map((e) => [e.name.toLowerCase(), e])).values())
}

export function schedule(personal) {
  const plans = { ...personal.plans }
  for (const p of personal.pending || [])
    if (p.version && p.day) plans[p.day] = p.items.map(({ sets: _sets, ...e }) => e)
  const week =
    personal.week ||
    days.map((day, i) => ({
      day,
      name: 'Workout ' + 'ABCDEFG'[i],
      active: false,
    }))
  return week.map((p) => ({
    ...p,
    active: personal.active[p.day] ?? p.active,
    items: (plans[p.day] || []).map(describe),
  }))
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
    day: draft.day,
    version: draft.version || nextVersion(draft),
    base: draft.base,
    name: draft.name,
    clientId: draft.clientId,
    completedAt,
    duration: Math.max(0, Math.floor((completedAt - draft.started) / 1000)),
    items: draft.items.map(({ id, name, muscle, secondary, video, equipment, body, group, sets, target, rest }) => ({
      equipment,
      target,
      rest,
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
      const layout = positions(p.items)
      const sets = p.items.flatMap((e, i) =>
        e.sets.map((s) => ({
          ...s,
          ...layout[i],
          ...describe({ name: e.name, muscle: e.muscle, secondary: e.secondary, body: e.body, video: e.video, equipment: e.equipment }),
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

export function slotLetter(slot) {
  if (slot == null) return ''
  return (slot >= 26 ? String.fromCharCode(64 + Math.floor(slot / 26)) : '') +
    String.fromCharCode(65 + (slot % 26))
}

export function replayGroups(sets) {
  const cards = new Map()
  // Older logs have no recorded positions. Keep their original exercise order.
  for (const row of [...sets].sort((a, b) =>
    (a.block ?? 0) - (b.block ?? 0) || (a.slot ?? 0) - (b.slot ?? 0))) {
    const key = row.block ?? row.exerciseId ?? row.name
    if (!cards.has(key)) cards.set(key, { names: new Map(), sets: [] })
    const card = cards.get(key)
    const letter = slotLetter(row.slot)
    card.names.set(letter, row.name)
    card.sets.push({ ...row, letter })
  }
  for (const card of cards.values()) card.sets.sort((a, b) => a.number - b.number)
  return [...cards.values()]
}

export function repTrend(last, older) {
  if (!last || !older || last === older) return 0
  const change = (last - older) * 100 / older
  return Math.sign(change) * (Math.abs(change) > 10 ? 3 : Math.abs(change) > 5 ? 2 : 1)
}

export const rollingStart = (today) => addDays(startOfDay(today), -6)

export const recentRecords = (history) =>
  history.flatMap(({ completedAt, sets }) =>
    sets.filter((s) => s.pr).map((s) => ({ ...s, completedAt })),
  ).slice(0, 5)

export function dailyMax(history, name) {
  const days = new Map()
  for (const session of history) {
    const day = +startOfDay(session.completedAt)
    for (const row of session.sets)
      if (row.name === name && row.weight > (days.get(day) || 0)) days.set(day, row.weight)
  }
  return Array.from(days, ([day, weight]) => ({ day, weight })).sort((a, b) => a.day - b.day)
}

export function guideDetails(exercise, library) {
  const match = library.find((e) => exercise.id && e.id === exercise.id) ||
    library.find((e) => e.name.toLowerCase() === exercise.name.toLowerCase())
  return {
    ...exercise,
    video: exercise.video || match?.video,
    equipment: exercise.equipment || match?.equipment,
  }
}

export function formVideo(link) {
  if (!link || !URL.canParse(link)) return {}
  const { protocol, hostname, pathname, searchParams, href } = new URL(link)
  if (protocol !== 'https:') return {}
  let id
  if (hostname === 'youtu.be') id = pathname.slice(1)
  if (/^(www\.|m\.)?youtube(-nocookie)?\.com$/.test(hostname))
    id = pathname === '/watch' ? searchParams.get('v') : pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
  if (id && /^[\w-]{11}$/.test(id)) return { href, embed: 'https://www.youtube-nocookie.com/embed/' + id }
  return { href, file: /\.(mp4|webm|m4v)$/i.test(pathname) }
}

// A new command ID distinguishes a local button press from an island update.
export function restCommand(duration, left = duration, paused = false, now = Date.now()) {
  return {
    restId: crypto.randomUUID(),
    restTotal: duration,
    restPaused: paused ? Math.max(0, left) : 0,
    restUntil: !paused && left > 0 ? now + left : 0,
  }
}

// Unrated inputs and live timer state belong to this phone. Send only completed rows
// and their original positions so gaps and supersets survive recovery.
export function draftWrite(draft) {
  const { clientId, base, version, started, day, name } = draft
  const { items } = finishSession(draft)
  return { clientId, base, version, draft: { day, started, name, items } }
}

export function recoverDraft({ clientId, version, draft }) {
  return {
    ...draft, clientId, version, base: version,
    items: draft.items.map(({ sets, ...entry }) => {
      const rows = Array.from({ length: entry.count }, () => ({}))
      for (const { number, weight, reps, effort } of sets)
        rows[number - 1] = { weight: weight ? String(weight) : '', reps: String(reps), effort }
      return { ...describe(entry), sets: rows }
    }),
  }
}

export const hasRatedSets = (draft) => draft.items.some((e) => e.sets.some((s) => s.effort))
export const needsBackup = (p) =>
  !!(p?.custom?.length || p?.discarded?.length ||
    (p?.draft?.version && p.draft.version !== p.draft.base && !p.conflict))

export function nextVersion(draft) {
  if (draft.version && draft.version !== draft.base && draft.version.includes(':')) {
    const [writer, seq] = draft.version.split(':')
    return writer + ':' + (Number(seq) + 1)
  }
  return crypto.randomUUID() + ':1'
}

export function finishStatus(session, data) {
  const { clientId, version, base } = session
  const saved = data.history.find((s) => s.id === clientId)
  if (saved) return saved.version === version ? 'saved' : 'conflict'
  const remote = data.drafts?.find((d) => d.clientId === clientId)
  if (data.discarded?.includes(clientId) || (remote && (!version ||
      !canReplace(remote.version, base, version)))) return 'conflict'
  return 'pending'
}

export function reconcileDraft(local, data, sent) {
  if (!data.drafts) return {}
  const { draft, pending, discarded = [] } = local
  const available = data.drafts.filter((d) =>
    ![...pending, ...discarded].some((s) => s.clientId === d.clientId))
  if (!draft) {
    if (local.guide || !available.length) return {}
    return { draft: recoverDraft(available.at(-1)) }
  }
  if (!draft.version) return hasRatedSets(draft) ? { draft: { ...draft, version: nextVersion(draft) } } : {}
  const remote = available.find((d) => d.clientId === draft.clientId)
  if (remote && (remote.version === draft.version || remote.version === sent?.draft?.version))
    return { draft: { ...draft, base: remote.version }, conflict: null }
  if (!remote && !draft.base && !data.discarded?.includes(draft.clientId) && !data.history.some((s) => s.id === draft.clientId)) return {}
  if (remote && canReplace(remote.version, draft.base, draft.version)) return {}
  if (!remote && draft.version === draft.base &&
      !draft.items.some((e) => e.sets.some((s) => !s.effort && (s.weight || s.reps))))
    return { draft: null, conflict: null }
  if (remote) return { conflict: remote }
  // A different phone already finished or discarded this ID. Keep even partially
  // typed rows for reference without re-opening it or counting any sets twice.
  const items = draft.items.map((e) => ({
    ...e, sets: e.sets.filter((s) => s.weight || s.reps || s.effort),
  }))
  return { draft: null, conflict: null, rejected: [...(local.rejected || []), { ...draft, items }] }
}
