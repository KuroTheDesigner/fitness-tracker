import { internalMutation, mutation, query, type QueryCtx } from './_generated/server'
import { v } from 'convex/values'
import { hashToken, issueCredentialSession } from './users'

async function account(ctx: QueryCtx, token: string) {
  const digest = await hashToken(token)
  const session = await ctx.db
    .query('credentialAuthSessions')
    .withIndex('by_tokenHash', (q) => q.eq('tokenHash', digest))
    .unique()
  if (!session || session.expiresAt <= Date.now()) return null
  return ctx.db.get(session.userId)
}

const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

export const snapshot = query({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    const user = await account(ctx, sessionToken)
    if (!user) return null
    const userId = user._id
    const program = await ctx.db
      .query('programs')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .filter((q) => q.eq(q.field('isActive'), true))
      .first()
    const workouts = program
      ? await ctx.db
          .query('workouts')
          .withIndex('by_programId', (q) => q.eq('programId', program._id))
          .collect()
      : []
    const library = (await ctx.db.query('exercises').collect())
      .filter((e) => !e.isCustom || e.userId === userId)
      .map((e) => ({
        id: e._id,
        name: e.name,
        muscle: e.primary_muscle || e.muscleGroups?.[0] || 'Other',
        secondary: e.secondary_muscles || e.muscleGroups?.slice(1) || [],
        body: /body\s*weight/i.test(e.equipment || ''),
      }))
    const plans = await Promise.all(
      workouts.map(async (w) => {
        const entries = await Promise.all(w.exercises.map((id) => ctx.db.get(id)))
        return {
          day: w.dayOfWeek,
          name: w.name,
          items: entries.flatMap((e) => {
            const exercise = library.find((x) => x.id === e?.exerciseId)
            return exercise && e ? [{ ...exercise, count: e.targetSets, group: e.supersetGroup }] : []
          }),
        }
      }),
    )
    const sessions = await ctx.db
      .query('workoutHistory')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect()
    const sets = await ctx.db
      .query('setHistory')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .collect()
    const bySession = new Map<string, typeof sets>()
    for (const row of sets) {
      if (!row.workoutHistoryId) continue
      const list = bySession.get(row.workoutHistoryId) ?? []
      list.push(row)
      bySession.set(row.workoutHistoryId, list)
    }
    const history = sessions.map((s) => ({
      id: s.clientId || s._id,
      name: s.title || workouts.find((w) => w._id === s.workoutId)?.name || 'Workout',
      completedAt: s.completedAt,
      duration: s.duration,
      completedSets: s.completedSets,
      sets: (bySession.get(s._id) ?? []).map((row) => ({
        exerciseId: row.exerciseId,
        weight: row.weight || 0,
        reps: row.reps,
        effort: row.effortLevel,
        number: row.setNumber,
        pr: row.isPR,
      })),
    }))
    // Web sessions created before linking was introduced have no reliable set-to-session key.
    const legacy = sets
      .filter((s) => !s.workoutHistoryId)
      .map((s) => ({
        exerciseId: s.exerciseId,
        weight: s.weight || 0,
        reps: s.reps,
        completedAt: s.completedAt,
        number: s.setNumber,
      }))
    return {
      userId,
      name: user.displayName || user.name || user.username || 'My account',
      plans,
      library,
      history,
      legacy,
    }
  },
})

const item = v.object({
  name: v.string(),
  muscle: v.string(),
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
    day: v.string(),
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
    const { completedAt, duration, clientId, day, name, items } = args
    const completedSets = items.reduce((n, i) => n + i.sets.length, 0)
    if (
      !days.includes(day) ||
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

    const program = await ctx.db
      .query('programs')
      .withIndex('by_userId', (q) => q.eq('userId', userId))
      .filter((q) => q.eq(q.field('isActive'), true))
      .first()
    const programId =
      program?._id ??
      (await ctx.db.insert('programs', {
        name: 'Personal plan',
        description: 'Weekly training',
        weeks: 8,
        isActive: true,
        userId,
      }))
    const workout = await ctx.db
      .query('workouts')
      .withIndex('by_programId', (q) => q.eq('programId', programId))
      .filter((q) => q.eq(q.field('dayOfWeek'), day))
      .first()
    const workoutId =
      workout?._id ??
      (await ctx.db.insert('workouts', {
        programId,
        name,
        dayOfWeek: day,
        weekNumber: 1,
        exercises: [],
      }))
    const workoutHistoryId = await ctx.db.insert('workoutHistory', {
      userId,
      workoutId,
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
    const entries = await ctx.db
      .query('workoutExercises')
      .withIndex('by_workoutId', (q) => q.eq('workoutId', workoutId))
      .collect()
    const template = []
    for (const [index, entry] of items.entries()) {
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
          muscleGroups: [entry.muscle],
          equipment: entry.body ? 'Bodyweight' : 'Weights',
          isCustom: true,
          userId,
        }))
      const workoutExerciseId =
        entries.find((e) => e.exerciseId === exerciseId)?._id ??
        (await ctx.db.insert('workoutExercises', {
          exerciseId,
          workoutId,
          targetSets: entry.count,
          orderIndex: index,
          restSeconds: 90,
          targetReps: '8-12',
          supersetGroup: entry.group,
        }))
      template.push(workoutExerciseId)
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
        const record = await ctx.db
          .query('personalRecords')
          .withIndex('by_userId_exerciseId', (q) => q.eq('userId', userId).eq('exerciseId', exerciseId))
          .first()
        const value = set.weight * set.reps
        const isPR = value > (record?.value ?? 0)
        const setHistoryId = await ctx.db.insert('setHistory', {
          userId,
          workoutHistoryId,
          workoutExerciseId,
          exerciseId,
          setNumber: set.number,
          reps: set.reps,
          weight: set.weight,
          effortLevel: set.effort,
          isPR,
          completedAt,
        })
        if (isPR) {
          const update = { value, achievedAt: completedAt, setHistoryId }
          if (record) await ctx.db.patch(record._id, update)
          else
            await ctx.db.insert('personalRecords', {
              userId,
              exerciseId,
              type: 'MAX_EFFICACY',
              ...update,
            })
        }
      }
    }
    // Offline sessions may be older than edits made on the web. Preserve existing plans.
    if (!workout) await ctx.db.patch(workoutId, { exercises: template })
    const date = new Date(completedAt).toISOString().slice(0, 10)
    if (!user.lastWorkoutDate || date > user.lastWorkoutDate) {
      const consecutive =
        user.lastWorkoutDate && Date.parse(date) - Date.parse(user.lastWorkoutDate) === 86400000
      const streak = consecutive ? (user.currentStreak || 0) + 1 : 1
      await ctx.db.patch(userId, {
        lastWorkoutDate: date,
        currentStreak: streak,
        longestStreak: Math.max(streak, user.longestStreak || 0),
      })
    }
    return { status: 'saved' }
  },
})

// Only the owner of the Convex deployment can approve a device. The phone displays
// a digest and keeps the corresponding 256-bit secret in private app storage.
export const approvePhone = internalMutation({
  args: { userId: v.id('users'), challenge: v.string() },
  handler: async (ctx, { userId, challenge }) => {
    if (!/^[a-f0-9]{24}$/.test(challenge) || !(await ctx.db.get(userId)))
      throw new Error('Invalid pairing')
    const old = await ctx.db.query('phoneLinks').collect()
    for (const link of old) {
      if (link.expiresAt < Date.now() || link.challenge === challenge) await ctx.db.delete(link._id)
    }
    await ctx.db.insert('phoneLinks', { challenge, userId, expiresAt: Date.now() + 300000 })
  },
})

export const pair = mutation({
  args: { secret: v.string() },
  handler: async (ctx, { secret }) => {
    if (!/^[a-f0-9]{64}$/.test(secret)) return null
    const challenge = (await hashToken(secret)).slice(0, 24)
    const link = await ctx.db
      .query('phoneLinks')
      .withIndex('by_challenge', (q) => q.eq('challenge', challenge))
      .unique()
    if (!link || link.expiresAt < Date.now()) return null
    await ctx.db.delete(link._id)
    return issueCredentialSession(ctx, link.userId, 365 * 86400000)
  },
})
