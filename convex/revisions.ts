// Each phone starts a new sequence after reading a saved version. While offline,
// edits in the same sequence may overtake a reply (e.g. rate, undo, discard).
export function canReplace(current: string | undefined, base: string | undefined, version: string) {
  if (current === base || current === version) return true
  if (!current) return false
  const [writer, seq] = current.split(':')
  const [nextWriter, nextSeq] = version.split(':')
  return writer === nextWriter && Number(nextSeq) > Number(seq)
}
