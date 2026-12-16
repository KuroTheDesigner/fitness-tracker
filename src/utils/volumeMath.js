// Count a muscle only once per set, even if two equipment labels map to the same group.
export function muscleCredits(primary, secondary = []) {
  const credits = new Map()
  if (primary) credits.set(primary, 1)
  for (const muscle of secondary) {
    if (muscle && muscle !== primary) credits.set(muscle, 0.5)
  }
  return credits
}

export function breakdown(sessions) {
  const result = new Map()
  for (const session of sessions) {
    for (const set of session.sets) {
      for (const [muscle, credit] of muscleCredits(set.muscle, set.secondary)) {
        if (!result.has(muscle)) result.set(muscle, { volume: 0, sources: new Map() })
        const group = result.get(muscle)
        const key = session.id + '-' + set.name
        const source = group.sources.get(key) || {
          name: set.name,
          session: session.name,
          date: session.completedAt,
          credit,
          sets: 0,
        }
        source.sets++
        group.sources.set(key, source)
        group.volume += credit
      }
    }
  }
  return result
}
