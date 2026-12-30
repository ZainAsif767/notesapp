const commands = {
  Heading: ['## ', '', 'Heading'],
  Bold: ['**', '**', 'bold text'],
  Italic: ['*', '*', 'italic text'],
  Strikethrough: ['~~', '~~', 'removed text'],
  Link: ['[', '](https://)', 'link text'],
  Image: ['![', '](https://)', 'image description'],
  Quote: ['> ', '', 'Quote'],
  Code: ['`', '`', 'code'],
  'Bullet list': ['- ', '', 'Item'],
  'Numbered list': ['1. ', '', 'Item'],
  Checklist: ['- [ ] ', '', 'Task'],
  'Horizontal rule': ['\n---\n', '', ''],
}
export type Command = keyof typeof commands

export function format(command: Command, value: string, start: number, end: number) {
  const [left, right, sample] = commands[command]
  if (!right) {
    start = value.slice(0, start).lastIndexOf('\n') + 1
    if (command === 'Horizontal rule') end = start
  }
  const selected = value.slice(start, end) || sample
  if (right && value.slice(0, start).endsWith(left) && value.slice(end).startsWith(right)) {
    return {
      start: start - left.length,
      end: end + right.length,
      insert: selected,
      offset: 0,
      length: selected.length,
    }
  }
  const lines = selected.split('\n')
  const insert = right
    ? left + selected + right
    : lines.map((line, i) => (command === 'Numbered list' ? i + 1 + '. ' : left) + line).join('\n')
  return { start, end, insert, offset: left.length, length: insert.length - left.length - right.length }
}
