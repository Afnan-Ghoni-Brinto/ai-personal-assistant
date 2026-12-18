import { useMemo, useState } from 'react'
import Icon from '../components/Icon'

export default function Notes({ data }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({ title: '', content: '' })

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? data.notes.filter(n => `${n.title} ${n.content}`.toLowerCase().includes(q)) : data.notes
  }, [data.notes, query])

  function add(event) {
    event.preventDefault()
    if (!title.trim()) return
    data.addNote({ title: title.trim(), content: body.trim() })
    setTitle('')
    setBody('')
  }

  function startEdit(note) {
    setEditing(note.id)
    setDraft({ title: note.title, content: note.content })
  }

  async function saveEdit(event) {
    event.preventDefault()
    if (!draft.title.trim()) return
    await data.saveNote(editing, { title: draft.title.trim(), content: draft.content.trim() })
    setEditing(null)
  }

  return (
    <>
      <header className="page-head">
        <h1>Notes</h1>
        <p className="sub">{data.notes.length ? `${data.notes.length} saved` : 'Keep ideas and useful information in one place.'}</p>
      </header>

      <form className="panel note-form" onSubmit={add}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title" aria-label="Note title" />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your note…" rows="3" aria-label="Note text" />
        <button className="btn primary" disabled={!title.trim()}><Icon name="plus" size={16} /> Save note</button>
      </form>

      {data.notes.length > 0 && (
        <label className="search">
          <Icon name="search" size={16} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search notes" aria-label="Search notes" />
        </label>
      )}

      {data.loading ? <p className="muted pad">Loading your notes…</p> :
        shown.length === 0 ? <p className="empty-line">{data.notes.length === 0 ? 'No notes yet. Save your first one above.' : `No notes match "${query}".`}</p> :
          <div className="sticky-grid">
            {shown.map(note => editing === note.id ? (
              <form key={note.id} className={`sticky c${note.id % 5}`} onSubmit={saveEdit}>
                <input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} aria-label="Note title" autoFocus />
                <textarea value={draft.content} onChange={e => setDraft({ ...draft, content: e.target.value })} rows="5" aria-label="Note text" />
                <div className="row">
                  <button className="btn primary small-btn" disabled={!draft.title.trim()}>Save</button>
                  <button type="button" className="btn small-btn" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <article key={note.id} className={`sticky c${note.id % 5}`}>
                <h3>{note.title}</h3>
                <p>{note.content || 'No text'}</p>
                <div className="sticky-actions">
                  <button className="icon-btn quiet" onClick={() => startEdit(note)} aria-label={`Edit "${note.title}"`}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn quiet" onClick={() => data.removeNote(note.id)} aria-label={`Delete "${note.title}"`}><Icon name="trash" size={16} /></button>
                </div>
              </article>
            ))}
          </div>}
    </>
  )
}
