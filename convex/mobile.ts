import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { canReplace } from './revisions'
import { positions } from './layout'
import { account } from './users'
import type { Infer } from 'convex/values'
import type { MutationCtx } from './_generated/server'
import type { Id } from './_generated/dataModel'
import { draft, item, exercise, workoutGuide } from './schema'

const STATE_KEYS = ['week', 'plans', 'active', 'rest', 'targets', 'meals', 'nickname']

export const snapshot = query({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const user = await account(ctx, sessionToken)
    if (!user) return null
    const userId = user._id
    const library = (await ctx.db.query('exercises').collect())
      .filter((e) => !e.isCustom || e.userId === userId)
      .map((e) => ({
        id: e._id,
        name: e.name,
        muscle: e.primary_muscle || e.muscleGroups[0] || 'Other',
        secondary: e.secondary_muscles || e.muscleGroups.slice(1),
        equipment: e.equipment,
        body: e.body ?? /body\s*weight/i.test(e.equipment || ''),
        video: e.youtubeUrl,
      }))
    const drafts = await ctx.db.query('workoutDrafts')
      .withIndex('by_user_client', (q) => q.eq('userId', userId)).collect()
    const sessions = await ctx.db
      .query('workoutHistory')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect()
    const sets = await ctx.db
      .query('setHistory')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect()
    const bySession = new Map<string, typeof sets>()
    for (const row of sets)
      bySession.set(row.workoutHistoryId, [...(bySession.get(row.workoutHistoryId) ?? []), row])
    const state = await ctx.db
      .query('phoneState')
      .withIndex('by_user_key', (q) => q.eq('userId', userId))
      .collect()
    const setup = user.setup
    const today = new Date().toISOString().slice(0, 10)
    return {
      userId,
      setup: setup && setup !== 'choose' && setup.date !== today
        ? { day: setup.day, date: today, steps: [] }
        : setup ?? null,
      name: user.name || user.username || 'My account',
      username: user.passwordHash && user.username,
      google: !!user.androidGoogleSubject,
      webGoogle: !!user.webGoogleSubject,
      state: Object.fromEntries(state.map((row) => [row.key, row.value])),
      library,
      discarded: drafts.filter((d) => !d.draft).map((d) => d.clientId),
      drafts: drafts.flatMap(({ clientId, version, draft }) => draft ? [{ clientId, version, draft }] : []),
      history: sessions.map((s) => ({
        id: s.clientId || s._id,
        version: s.version,
        name: s.title || 'Workout',
        completedAt: s.completedAt,
        duration: s.duration,
        completedSets: s.completedSets,
        sets: (bySession.get(s._id) ?? []).map((row) => ({
          exerciseId: row.exerciseId,
          block: row.block,
          slot: row.slot,
          weight: row.weight,
          reps: row.reps,
          effort: row.effortLevel,
          number: row.setNumber,
        })),
      })),
    }
  },
})

export const saveState = mutation({
  args: {
    sessionToken: v.string(),
    state: v.record(v.string(), v.string()),
    onboarding: v.optional(v.object({
      action: v.union(v.literal('start'), v.literal('progress'), v.literal('finish')),
      guide: workoutGuide,
    })),
  },
  handler: async (ctx, { sessionToken, state, onboarding }) => {
    const user = await account(ctx, sessionToken)
    if (!user) return // The next snapshot sends the phone to the sign-in screen.
    if (onboarding) {
      // Keep the checklist and its exercise changes in the same transaction.
      const { action, guide } = onboarding
      const current = user.setup
      if (!current || !state.plans) return false
      const date = new Date().toISOString().slice(0, 10)
      if (action === 'start') {
        if (current !== 'choose') return false
        const week = JSON.parse(state.week)
        if (!Array.isArray(week) || !week.some((d) => d.day === guide.day && d.active) ||
            !JSON.parse(state.plans)[guide.day]?.length) throw new Error('Choose a training day')
        await ctx.db.patch(user._id, { setup: { day: guide.day, date, steps: [] } })
      } else {
        if (current === 'choose' || current.day !== guide.day || state.week) return false
        const steps = [...new Set([
          ...(current.date === date ? current.steps : []),
          ...(guide.date === date ? guide.steps : []),
        ])]
        if (action === 'finish' && steps.length !== 3) throw new Error('Complete all three steps today')
        await ctx.db.patch(user._id, {
          setup: action === 'finish' ? undefined : { day: guide.day, date, steps },
        })
      }
    } else if (user.setup === 'choose' && state.week) {
      // The website and older phones save their first schedule without a mobile guide.
      await ctx.db.patch(user._id, { setup: undefined })
    }
    for (const [key, value] of Object.entries(state)) {
      if (!STATE_KEYS.includes(key)) throw new Error('Unknown setting')
      const row = await ctx.db
        .query('phoneState')
        .withIndex('by_user_key', (q) => q.eq('userId', user._id).eq('key', key))
        .unique()
      if (row) await ctx.db.patch(row._id, { value })
      else await ctx.db.insert('phoneState', { userId: user._id, key, value })
    }
    return true
  },
})

function validateItem(entry: Infer<typeof item>) {
  if (
    !entry.name.trim() ||
    entry.name.length > 100 ||
    entry.muscle.length > 50 ||
    !Number.isInteger(entry.count) ||
    entry.count < 1 ||
    entry.count > 30 ||
    new Set(entry.sets.map((s) => s.number)).size !== entry.sets.length
  )
    throw new Error('Invalid exercise')
  for (const set of entry.sets) {
    if (
      !Number.isInteger(set.number) ||
      set.number < 1 ||
      set.number > entry.count ||
      !Number.isInteger(set.reps) ||
      set.reps < 1 ||
      set.reps > 9999 ||
      !Number.isFinite(set.weight) ||
      set.weight < 0 ||
      (!entry.body && !set.weight) ||
      set.weight > 9999
    )
      throw new Error('Invalid set')
  }
}

async function ensureExercise(ctx: MutationCtx, userId: Id<'users'>,
  entry: Infer<typeof exercise> & { id?: Id<'exercises'> },
  library: { _id: Id<'exercises'>; name: string }[]) {
  const match = library.find((e) => e._id === entry.id) ??
    library.find((e) => e.name.toLowerCase() === entry.name.toLowerCase())
  if (match) return match._id
  const id = await ctx.db.insert('exercises', {
    name: entry.name,
    muscleGroups: [entry.muscle, ...(entry.secondary ?? [])],
    body: entry.body,
    equipment: entry.equipment || (entry.body ? 'Bodyweight' : 'Weights'),
    youtubeUrl: entry.video,
    isCustom: true,
    userId,
  })
  library.push({ _id: id, name: entry.name })
  return id
}

const ownerArgs = { sessionToken: v.string(), owner: v.id('users') }

export const saveExercise = mutation({
  args: { ...ownerArgs, exercise },
  handler: async (ctx, args) => {
    const user = await account(ctx, args.sessionToken)
    if (user?._id !== args.owner) return false
    const e = args.exercise
    if (!e.name.trim() || e.name.length > 100 || e.muscle.length > 50 ||
        (e.equipment?.length ?? 0) > 120 || (e.secondary?.length ?? 0) > 20 ||
        (e.video && (e.video.length > 300 || !e.video.startsWith('https://'))))
      throw new Error('Invalid exercise')
    const library = (await ctx.db.query('exercises').collect()).filter(
      (row) => !row.isCustom || row.userId === user._id,
    )
    await ensureExercise(ctx, user._id, e, library)
    return true
  },
})

export const saveDraft = mutation({
  args: {
    ...ownerArgs, clientId: v.string(), base: v.optional(v.string()), version: v.string(),
    draft: v.union(draft, v.null()),
  },
  handler: async (ctx, { sessionToken, owner, clientId, base, version, draft }) => {
    const user = await account(ctx, sessionToken)
    if (user?._id !== owner) return false
    if (!clientId || clientId.length > 80 || !version || version.length > 80)
      throw new Error('Invalid draft')
    const finished = await ctx.db.query('workoutHistory')
      .withIndex('by_user_client', (q) => q.eq('userId', owner).eq('clientId', clientId)).unique()
    if (finished) return false
    const row = await ctx.db.query('workoutDrafts')
      .withIndex('by_user_client', (q) => q.eq('userId', owner).eq('clientId', clientId)).unique()
    if (row?.version === version) return true
    if (row?.draft === null || !canReplace(row?.version, base, version)) return false
    if (draft) {
      if (!['MON','TUE','WED','THU','FRI','SAT','SUN'].includes(draft.day) ||
          !Number.isSafeInteger(draft.started) || draft.started < 1 ||
          draft.name.length > 100 || draft.items.length > 60) throw new Error('Invalid draft')
      for (const entry of draft.items) validateItem(entry)
    }
    if (row) await ctx.db.patch(row._id, { version, draft })
    else await ctx.db.insert('workoutDrafts', { userId: owner, clientId, version, draft })
    return true
  },
})

export const upload = mutation({
  args: {
    sessionToken: v.string(),
    owner: v.id('users'),
    clientId: v.string(),
    version: v.optional(v.string()),
    base: v.optional(v.string()),
    completedAt: v.number(),
    duration: v.number(),
    day: v.optional(v.string()), // Sent by 1.2.1 uploads
    name: v.string(),
    items: v.array(item),
  },
  handler: async (ctx, args) => {
    const user = await account(ctx, args.sessionToken)
    if (!user || args.owner !== user._id) return { status: 'login' }
    const userId = user._id
    const exists = await ctx.db
      .query('workoutHistory')
      .withIndex('by_user_client', (q) => q.eq('userId', userId).eq('clientId', args.clientId))
      .unique()
    if (exists) return { status: exists.version === args.version ? 'saved' : 'conflict' }
    const { completedAt, duration, clientId, name, items } = args
    const completedSets = items.reduce((n, i) => n + i.sets.length, 0)
    if (
      !completedSets ||
      items.length > 60 ||
      !clientId ||
      clientId.length > 80 ||
      !Number.isSafeInteger(completedAt) ||
      completedAt < 1 ||
      completedAt > Date.now() + 86400000 ||
      !Number.isSafeInteger(duration) ||
      duration < 0 ||
      name.length > 100
    )
      throw new Error('Invalid session')

    const unfinished = await ctx.db.query('workoutDrafts')
      .withIndex('by_user_client', (q) => q.eq('userId', userId).eq('clientId', clientId)).unique()
    if (unfinished && (!unfinished.draft || !args.version ||
        !canReplace(unfinished.version, args.base, args.version))) return { status: 'conflict' }
    if (unfinished) await ctx.db.delete(unfinished._id)
    // A rejected offline finish must never overwrite the newer phone's routine.
    if (args.version && args.day && ['MON','TUE','WED','THU','FRI','SAT','SUN'].includes(args.day)) {
      const row = await ctx.db.query('phoneState')
        .withIndex('by_user_key', (q) => q.eq('userId', userId).eq('key', 'plans')).unique()
      const plans = row ? JSON.parse(row.value) : {}
      plans[args.day] = items.map(({ sets: _sets, ...e }) => e)
      const value = JSON.stringify(plans)
      if (row) await ctx.db.patch(row._id, { value })
      else await ctx.db.insert('phoneState', { userId, key: 'plans', value })
    }
    const workoutHistoryId = await ctx.db.insert('workoutHistory', {
      userId,
      clientId,
      version: args.version,
      completedAt,
      duration,
      title: name,
      completedSets,
      totalSets: items.reduce((n, i) => n + i.count, 0),
    })
    const library = (await ctx.db.query('exercises').collect()).filter(
      (e) => !e.isCustom || e.userId === userId,
    )
    const layout = positions(items)
    for (const [index, entry] of items.entries()) {
      validateItem(entry)
      const exerciseId = await ensureExercise(ctx, userId, entry, library)
      for (const set of entry.sets) {
        await ctx.db.insert('setHistory', {
          userId,
          workoutHistoryId,
          exerciseId,
          ...layout[index],
          setNumber: set.number,
          reps: set.reps,
          weight: set.weight,
          effortLevel: set.effort,
          completedAt,
        })
      }
    }
    return { status: 'saved' }
  },
})
