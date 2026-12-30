import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  PenLine,
  Pin,
  Download,
  Trash2,
  PanelLeft,
  Plus,
  Search,
  X,
  HardDrive,
  CheckCheck,
  FileText,
} from 'lucide-react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { samples } from './content'
import { readNotes, ordered, titleFor, excerpt, removeNote, countWords, type Note } from './notes'
import Editor from './components/Editor'

function load() {
  try {
    const raw = localStorage.getItem('notes')
    return { raw, notes: readNotes(raw, samples), error: '' }
  } catch {
    return {
      raw: null,
      notes: [],
      error: 'Cannot read stored notes. Changes are temporary. Download your work.',
    }
  }
}

function download(note: Note) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([note.body], { type: 'text/markdown;charset=utf-8' }))
  a.download =
    titleFor(note)
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .trim()
      .slice(0, 90) + '.md'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export default function App() {
  const [initial] = useState(load)
  const [notes, setNotes] = useState(initial.notes)
  const [id, select] = useState<Note['id'] | undefined>(ordered(notes)[0]?.id)
  const [error, setError] = useState(initial.error)
  const [preview, setPreview] = useState(id === 'observations')
  const [query, search] = useState('')
  const [deleted, remember] = useState<{ note: Note; index: number }>()
  const drawer = useRef<HTMLDialogElement>(null)
  const lastSaved = useRef(initial.raw)
  const current = notes.find((n) => n.id === id)
  const seen = notes.filter((n) => n.body.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    if (initial.error) return
    try {
      if (lastSaved.current !== localStorage.getItem('notes')) {
        setError('Notes changed in another tab. Download your edits before reloading.')
        return
      }
      const raw = JSON.stringify(notes)
      localStorage.setItem('notes', raw)
      lastSaved.current = raw
      setError('')
    } catch {
      setError('Cannot save changes in this browser. Download your work.')
    }
  }, [notes, initial])

  useEffect(() => {
    const close = () => {
      if (innerWidth > 820) drawer.current?.close()
    }
    window.addEventListener('resize', close)
    return () => window.removeEventListener('resize', close)
  }, [])

  function create() {
    const next = {
      id: crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
      body: '',
      updated: Date.now(),
    }
    search('')
    setNotes([next, ...notes])
    select(next.id)
    setPreview(false)
    drawer.current?.close()
  }

  function library(mobile = false) {
    return (
      <div className="library">
        <header>
          <strong>
            <img src="/folio.svg" width="42" alt="" />
            Folio
          </strong>
          {mobile && (
            <button aria-label="Close notebook" onClick={() => drawer.current?.close()}>
              <X />
            </button>
          )}
        </header>
        <button className="primary" onClick={create}>
          <Plus />
          New note
        </button>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Search notes"
            value={query}
            placeholder="Search notes"
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="index">
          {[true, false].map((pinned) => {
            const group = seen.filter((n) => !!n.pinned === pinned)
            return (
              group.length > 0 && (
                <section key={String(pinned)}>
                  <h2>
                    {pinned ? (
                      <>
                        <Pin /> Pinned
                      </>
                    ) : (
                      <>
                        <FileText /> Notes
                      </>
                    )}{' '}
                    <span>{group.length}</span>
                  </h2>
                  {group.map((n) => (
                    <button
                      key={typeof n.id + n.id}
                      aria-current={n === current}
                      onClick={() => {
                        select(n.id)
                        drawer.current?.close()
                      }}
                    >
                      <span>{titleFor(n)}</span>
                      <small>
                        {n.updated && (
                          <time>
                            {new Date(n.updated).toLocaleDateString('en', {
                              month: 'short',
                              day: 'numeric',
                            })}{' '}
                            ·{' '}
                          </time>
                        )}
                        {excerpt(n) || 'No additional text'}
                      </small>
                    </button>
                  ))}
                </section>
              )
            )
          })}
          {!seen.length && <p>{query ? 'No matching notes' : 'No notes yet'}</p>}
        </div>
        <footer>
          <HardDrive />
          {error ? 'Storage unavailable' : 'Stored in this browser'}
        </footer>
      </div>
    )
  }

  const words = countWords(current?.body ?? '')
  return (
    <>
      <h1 className="sr">Folio Markdown notebook</h1>
      <a className="skip" href="#workspace">
        Skip to note
      </a>
      <aside aria-label="Notebook">{library()}</aside>
      <dialog
        aria-label="Notebook"
        ref={drawer}
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close()
        }}
      >
        {library(true)}
      </dialog>
      <main id="workspace" tabIndex={-1}>
        <header className="actions">
          <button className="open" aria-label="Open notebook" onClick={() => drawer.current?.showModal()}>
            <PanelLeft />
          </button>
          {current && (
            <>
              <div className="modes" data-preview={preview}>
                <button aria-pressed={!preview} onClick={() => setPreview(false)}>
                  <PenLine />
                  Write
                </button>
                <button aria-pressed={preview} onClick={() => setPreview(true)}>
                  <BookOpen />
                  Preview
                </button>
              </div>
              <div className="tools">
                <button
                  title={current.pinned ? 'Unpin note' : 'Pin note'}
                  aria-pressed={!!current.pinned}
                  onClick={() =>
                    setNotes(notes.map((n) => (n === current ? { ...n, pinned: !n.pinned } : n)))
                  }
                >
                  <Pin />
                </button>
                <button title="Download Markdown" onClick={() => download(current)}>
                  <Download />
                </button>
                <button
                  title="Delete note"
                  onClick={() => {
                    remember({ note: current, index: notes.indexOf(current) })
                    const next = removeNote(notes, current)
                    setNotes(next.notes)
                    select(next.id)
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </>
          )}
        </header>
        {error && <div role="alert">{error}</div>}
        {!current ? (
          <div className="empty">
            <img src="/folio.svg" width="64" alt="" />
            <h2>Start a new page</h2>
            <button className="primary" onClick={create}>
              <Plus />
              New note
            </button>
          </div>
        ) : (
          <>
            <Editor
              key={typeof current.id + current.id}
              hidden={preview}
              value={current.body}
              update={(body) =>
                setNotes([{ ...current, body, updated: Date.now() }, ...notes.filter((n) => n !== current)])
              }
            />
            {preview && (
              <div className="reading" tabIndex={0} key={'preview-' + typeof current.id + current.id}>
                <article>
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: (props) => <h2 className="title">{props.children}</h2>,
                      h2: (props) => <h3>{props.children}</h3>,
                    }}
                  >
                    {current.body || '*This page is blank. Choose Write to begin.*'}
                  </Markdown>
                </article>
              </div>
            )}
            <footer>
              <span>
                {words} {words === 1 ? 'word' : 'words'} <b>·</b> {current.body.length} characters
              </span>
              {!error && (
                <span>
                  <CheckCheck />
                  Saved locally
                </span>
              )}
            </footer>
          </>
        )}
        {deleted && (
          <div className="notice" role="status">
            Note deleted
            <button
              onClick={() => {
                const restored = [...notes]
                restored.splice(deleted.index, 0, deleted.note)
                setNotes(restored)
                select(deleted.note.id)
                search('')
                remember(undefined)
              }}
            >
              Undo
            </button>
            <button aria-label="Dismiss" onClick={() => remember(undefined)}>
              <X />
            </button>
          </div>
        )}
      </main>
    </>
  )
}
