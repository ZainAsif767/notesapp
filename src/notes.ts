export type Note = { id: string | number; body: string; pinned?: boolean; updated?: number }

export function readNotes(raw: string | null, defaults: Note[]): Note[] {
  if (raw === null) return defaults
  const entries = JSON.parse(raw)
  const ids = new Set()
  if (
    !Array.isArray(entries) ||
    !entries.every((note) => {
      if (
        !note ||
        !['number', 'string'].includes(typeof note.id) ||
        typeof note.body !== 'string' ||
        ids.has(note.id)
      )
        return false
      ids.add(note.id)
      return true
    })
  )
    throw new Error('Invalid notebook')
  return entries
}

export function titleFor(note: Note) {
  return (
    note.body
      .trimStart()
      .split('\n', 1)[0]
      .replace(/^#+\s*/, '')
      .trim() || 'Untitled note'
  )
}

export function excerpt(note: Note) {
  return (
    note.body
      .trimStart()
      .split('\n')
      .slice(1)
      .map((line) =>
        line
          .replace(/^\s*(?:[-+*]|\d+\.)\s+(?:\[[ xX]\]\s+)?/, '')
          .replace(/!\[.*?\]\(.*?\)/g, '')
          .replace(/[*#_>`]/g, '')
          .trim(),
      )
      .find(Boolean) ?? ''
  )
}

export function ordered(notes: Note[]) {
  return [...notes.filter((n) => n.pinned), ...notes.filter((n) => !n.pinned)]
}

export function removeNote(notes: Note[], current: Note) {
  const list = ordered(notes)
  const index = list.indexOf(current)
  const next = list[index + 1] ?? list[index - 1]
  return { notes: notes.filter((n) => n.id !== current.id), id: next?.id }
}

export function countWords(text: string) {
  return (
    text
      .replace(/!\[.*?\]\(.*?\)/g, '')
      .replace(/\]\([^)]+\)/g, ']')
      .match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  )
}
