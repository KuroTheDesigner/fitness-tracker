import { mutation, query } from './_generated/server'
import { v } from 'convex/values'
import { account } from './users'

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
        body: /body\s*weight/i.test(e.equipment || ''),
        video: e.isCustom ? e.youtubeUrl : undefined,
      }))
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
    return {
      userId,
      name: user.name || user.username || 'My account',
      username: user.passwordHash && user.username,
      google: !!user.androidGoogleSubject,
      webGoogle: !!user.webGoogleSubject,
      state: Object.fromEntries(state.map((row) => [row.key, row.value])),
      library,
      history: sessions.map((s) => ({
        id: s.clientId || s._id,
        name: s.title || 'Workout',
        completedAt: s.completedAt,
        duration: s.duration,
        completedSets: s.completedSets,
        sets: (bySession.get(s._id) ?? []).map((row) => ({
          exerciseId: row.exerciseId,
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
  args: { sessionToken: v.string(), state: v.record(v.string(), v.string()) },
  handler: async (ctx, { sessionToken, state }) => {
    const user = await account(ctx, sessionToken)
    if (!user) return // The next snapshot sends the phone to the sign-in screen.
    for (const [key, value] of Object.entries(state)) {
      if (!STATE_KEYS.includes(key)) throw new Error('Unknown setting')
      const row = await ctx.db
        .query('phoneState')
        .withIndex('by_user_key', (q) => q.eq('userId', user._id).eq('key', key))
        .unique()
      if (row) await ctx.db.patch(row._id, { value })
      else await ctx.db.insert('phoneState', { userId: user._id, key, value })
    }
  },
})

const item = v.object({
  name: v.string(),
  muscle: v.string(),
  secondary: v.optional(v.array(v.string())),
  video: v.optional(v.string()),
  body: v.boolean(),
  count: v.number(),
  group: v.optional(v.string()),
  id: v.optional(v.id('exercises')),
  sets: v.array(
    v.object({
      number: v.number(),
      weight: v.number(),
      reps: v.number(),
      effort: v.union(v.literal('easy'), v.literal('ideal'), v.literal('max')),
    }),
  ),
})

export const upload = mutation({
  args: {
    sessionToken: v.string(),
    owner: v.id('users'),
    clientId: v.string(),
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
    if (exists) return { status: 'saved' }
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

    const workoutHistoryId = await ctx.db.insert('workoutHistory', {
      userId,
      clientId,
      completedAt,
      duration,
      title: name,
      completedSets,
      totalSets: items.reduce((n, i) => n + i.count, 0),
    })
    const library = (await ctx.db.query('exercises').collect()).filter(
      (e) => !e.isCustom || e.userId === userId,
    )
    for (const entry of items) {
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
      const match =
        library.find((e) => e._id === entry.id) ??
        library.find((e) => e.name.toLowerCase() === entry.name.toLowerCase())
      const exerciseId =
        match?._id ??
        (await ctx.db.insert('exercises', {
          name: entry.name,
          muscleGroups: [entry.muscle, ...(entry.secondary ?? [])],
          equipment: entry.body ? 'Bodyweight' : 'Weights',
          youtubeUrl: entry.video,
          isCustom: true,
          userId,
        }))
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
        await ctx.db.insert('setHistory', {
          userId,
          workoutHistoryId,
          exerciseId,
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
