import type { QueryCtx } from './_generated/server'
import type { Id } from './_generated/dataModel'

// A Google account must also be protected when reached through the original web API.
// Mobile requests go through mobile.ts and verify their separate device session.
export async function checkOwner(ctx: QueryCtx, id: Id<'users'>) {
  const user = await ctx.db.get(id)
  if (!user) throw new Error('Unknown account')
  if (user.authProviders?.includes('google')) {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity || identity.subject !== user.shooSubject) throw new Error('Sign in to this account')
  }
}

export async function checkProgram(ctx: QueryCtx, id: Id<'programs'>) {
  const program = await ctx.db.get(id)
  if (!program) throw new Error('Unknown program')
  await checkOwner(ctx, program.userId)
}

export async function checkWorkout(ctx: QueryCtx, id: Id<'workouts'>) {
  const workout = await ctx.db.get(id)
  if (!workout) throw new Error('Unknown workout')
  await checkProgram(ctx, workout.programId)
}

export async function checkEntry(ctx: QueryCtx, id: Id<'workoutExercises'>) {
  const entry = await ctx.db.get(id)
  if (!entry) throw new Error('Unknown exercise')
  await checkWorkout(ctx, entry.workoutId)
}

export async function visibleExercises(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity()
  const owner =
    identity &&
    (await ctx.db
      .query('users')
      .withIndex('by_shooSubject', (q) => q.eq('shooSubject', identity.subject))
      .first())
  const exercises = await ctx.db.query('exercises').collect()
  return exercises.filter((e) => !e.isCustom || (owner && e.userId === owner._id))
}
