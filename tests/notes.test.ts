import test from 'node:test'
import assert from 'node:assert/strict'
import { excerpt, readNotes, removeNote, titleFor, countWords } from '../src/notes.ts'
import { format } from '../src/format.ts'

const a = { id: 1, body: '# First note' }
const b = { id: 'b', body: '# Other note' }
const c = { id: 'c', body: 'Pinned', pinned: true }

test('seeds only a missing notebook and preserves existing notes', () => {
  assert.deepEqual(readNotes(null, [a]), [a])
  assert.deepEqual(readNotes('[]', [a]), [])
  assert.deepEqual(readNotes(JSON.stringify([a, b]), [c]), [a, b])
  assert.throws(() => readNotes('bad', [a]))
  assert.throws(() => readNotes('[{}]', [a]))
})
test('selection tracks the adjacent visible note when deleting', () => {
  assert.deepEqual(removeNote([a, b, c], c), { notes: [a, b], id: 1 })
  assert.equal(removeNote([a, b, c], b).id, 1)
  assert.equal(removeNote([a], a).id, undefined)
})
test('summarizes Markdown without counting markup or image paths', () => {
  assert.equal(excerpt({ ...a, body: '# Todo\n- [ ] Wake up' }), 'Wake up')
  assert.equal(titleFor(a), 'First note')
  assert.equal(countWords('# Hi\n![Trees](/trees.svg) [Grove](url)'), 2)
})
test('format selected text and toggle it off', () => {
  assert.equal(format('Bold', 'abcd', 1, 3).insert, '**bc**')
  assert.equal(format('Bold', '**bc**', 2, 4).insert, 'bc')
  assert.equal(format('Numbered list', 'a\nb', 0, 3).insert, '1. a\n2. b')
})
