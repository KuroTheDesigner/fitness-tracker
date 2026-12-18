import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const workoutGuide = v.object({
  day: v.string(),
  date: v.string(),
  steps: v.array(v.union(v.literal('add'), v.literal('pair'), v.literal('split'))),
})

export const exercise = v.object({
  name: v.string(),
  muscle: v.string(),
  secondary: v.optional(v.array(v.string())),
  video: v.optional(v.string()),
  body: v.boolean(),
  equipment: v.optional(v.string()),
})

export const item = v.object({
  ...exercise.fields,
  rest: v.optional(v.number()),
  target: v.optional(v.string()),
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

export const draft = v.object({
  day: v.string(),
  started: v.number(),
  name: v.string(),
  items: v.array(item),
})

export default defineSchema({
  users: defineTable({
    // Only new accounts opt in. A missing field also covers pre-Volte users without a plan.
    setup: v.optional(v.union(v.literal('choose'), workoutGuide)),
    name: v.optional(v.string()),
    username: v.optional(v.string()), // Stored in lower case
    passwordHash: v.optional(v.string()),
    passwordSalt: v.optional(v.string()),
    failedSignIns: v.optional(v.number()),
    lockedUntil: v.optional(v.number()),
    androidGoogleSubject: v.optional(v.string()), // Google's sub
    webGoogleSubject: v.optional(v.string()), // Shoo's website ID
  })
    .index('by_username', ['username'])
    .index('by_androidGoogleSubject', ['androidGoogleSubject'])
    .index('by_webGoogleSubject', ['webGoogleSubject']),

  credentialAuthSessions: defineTable({
    userId: v.id('users'),
    tokenHash: v.string(),
    expiresAt: v.number(),
    createdAt: v.number(),
  }).index('by_tokenHash', ['tokenHash']),

  // One row per setting, such as the weekly plan or muscle targets. The value is JSON.
  phoneState: defineTable({
    userId: v.id('users'),
    key: v.string(),
    value: v.string(),
  }).index('by_user_key', ['userId', 'key']),

  // Leave a small marker on discard so delayed saves cannot reopen the workout.
  workoutDrafts: defineTable({
    userId: v.id('users'),
    clientId: v.string(),
    version: v.string(),
    draft: v.union(draft, v.null()),
  }).index('by_user_client', ['userId', 'clientId']),

  exercises: defineTable({
    body: v.optional(v.boolean()),
    name: v.string(),
    primary_muscle: v.optional(v.string()),
    secondary_muscles: v.optional(v.array(v.string())),
    muscleGroups: v.array(v.string()),
    equipment: v.optional(v.string()),
    youtubeUrl: v.optional(v.string()),
    isCustom: v.boolean(),
    userId: v.optional(v.id('users')),
  }),

  workoutHistory: defineTable({
    clientId: v.optional(v.string()),
    version: v.optional(v.string()),
    title: v.optional(v.string()),
    userId: v.id('users'),
    completedAt: v.number(),
    duration: v.number(),
    completedSets: v.number(),
    totalSets: v.number(),
  })
    .index('by_userId', ['userId'])
    .index('by_user_client', ['userId', 'clientId']),

  setHistory: defineTable({
    userId: v.id('users'),
    workoutHistoryId: v.id('workoutHistory'),
    exerciseId: v.id('exercises'),
    block: v.optional(v.number()),
    slot: v.optional(v.number()),
    setNumber: v.number(),
    weight: v.number(),
    reps: v.number(),
    effortLevel: v.string(),
    completedAt: v.number(),
  }).index('by_userId', ['userId']),
}, { schemaValidation: false })
