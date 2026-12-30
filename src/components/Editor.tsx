import { useEffect, useRef } from 'react'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading,
  Link2,
  Quote,
  Code,
  List,
  ListOrdered,
  ListChecks,
  Image,
  Minus,
} from 'lucide-react'
import { format, type Command } from '../format'

const shortcuts: Record<string, Command> = { b: 'Bold', i: 'Italic', k: 'Link' }
const tools = {
  Heading,
  Bold,
  Italic,
  Strikethrough,
  Quote,
  Code,
  Link: Link2,
  Image,
  'Bullet list': List,
  'Numbered list': ListOrdered,
  Checklist: ListChecks,
  'Horizontal rule': Minus,
}
type Props = { hidden: boolean; value: string; update: (body: string) => void }

export default function Editor({ hidden, value, update }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!hidden) ref.current?.focus({ preventScroll: true })
  }, [hidden])

  function apply(command: Command) {
    const node = ref.current!
    const { start, end, insert, offset, length } = format(
      command,
      value,
      node.selectionStart,
      node.selectionEnd,
    )
    node.focus()
    node.setSelectionRange(start, end)
    // Native insertion preserves the textarea undo history where supported.
    if (!document.execCommand?.('insertText', false, insert)) {
      node.setRangeText(insert, start, end)
      update(node.value)
    }
    node.setSelectionRange(start + offset, start + offset + length)
  }

  return (
    <div className="writing" hidden={hidden}>
      <div className="format" role="group" aria-label="Format Markdown">
        {(Object.keys(tools) as Command[]).map((command) => {
          const Icon = tools[command]
          return (
            <button
              key={command}
              title={command}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => apply(command)}
            >
              <Icon />
            </button>
          )
        })}
      </div>
      <textarea
        ref={ref}
        aria-label="Markdown"
        placeholder="Start writing in Markdown…"
        value={value}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          const shortcut = shortcuts[e.key.toLowerCase()]
          if ((e.ctrlKey || e.metaKey) && shortcut) {
            e.preventDefault()
            apply(shortcut)
          }
        }}
      />
    </div>
  )
}
