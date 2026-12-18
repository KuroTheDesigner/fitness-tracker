// Assign positions before skipping unrated exercises so B never turns into A.
export function positions(items: { group?: string }[]) {
  const groups = new Map<string, { block: number, size: number }>()
  return items.map(({ group }, index) => {
    if (!group) return { block: index }
    const card = groups.get(group) ?? { block: index, size: 0 }
    groups.set(group, card)
    return { block: card.block, slot: card.size++ }
  })
}
