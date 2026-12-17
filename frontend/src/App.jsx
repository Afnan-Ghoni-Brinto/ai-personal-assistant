import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
const icons = { Dashboard: '⌂', 'AI Chat': '✧', 'My Tasks': '✓', 'Smart Notes': '▤', 'Study Assistant': '▧', Settings: '⚙' }

function Heading({ eyebrow, title, subtitle }) {
  return <div className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>
}

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  })
  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const body = await response.json()
      detail = body.detail || detail
    } catch {}
    throw new Error(detail)
  }
  if (response.status === 204) return null
  return response.json()
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [tasks, setTasks] = useState([])
  const [notes, setNotes] = useState([])
  const [taskText, setTaskText] = useState('')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [collapsed, setCollapsed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sending, setSending] = useState(false)
  const [aiStatus, setAiStatus] = useState({ configured: false, model: '' })
  const [useContext, setUseContext] = useState(true)
  const chatEnd = useRef(null)

  const openTasks = useMemo(() => tasks.filter(task => !task.completed).length, [tasks])

  async function loadData() {
    setLoading(true)
    setApiError('')
    try {
      const [taskData, noteData] = await Promise.all([api('/api/tasks/'), api('/api/notes/')])
      setTasks(taskData)
      setNotes(noteData)
    } catch (error) {
      setApiError(`${error.message}. Check that the backend is running and PostgreSQL is connected.`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadData() }, [])
  useEffect(() => { api('/api/chat/status').then(setAiStatus).catch(() => {}) }, [])
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, sending])

  async function addTask(event) {
    event.preventDefault()
    if (!taskText.trim() || busy) return
    setBusy(true)
    try {
      const created = await api('/api/tasks/', { method: 'POST', body: JSON.stringify({ title: taskText.trim() }) })
      setTasks(current => [created, ...current])
      setTaskText('')
      setApiError('')
    } catch (error) { setApiError(error.message) }
    finally { setBusy(false) }
  }

  async function toggleTask(task) {
    try {
      const updated = await api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) })
      setTasks(current => current.map(item => item.id === task.id ? updated : item))
      setApiError('')
    } catch (error) { setApiError(error.message) }
  }

  async function deleteTask(id) {
    try {
      await api(`/api/tasks/${id}`, { method: 'DELETE' })
      setTasks(current => current.filter(item => item.id !== id))
    } catch (error) { setApiError(error.message) }
  }

  async function addNote(event) {
    event.preventDefault()
    if (!noteTitle.trim() || busy) return
    setBusy(true)
    try {
      const created = await api('/api/notes/', { method: 'POST', body: JSON.stringify({ title: noteTitle.trim(), content: noteBody.trim() }) })
      setNotes(current => [created, ...current])
      setNoteTitle('')
      setNoteBody('')
      setApiError('')
    } catch (error) { setApiError(error.message) }
    finally { setBusy(false) }
  }

  async function deleteNote(id) {
    try {
      await api(`/api/notes/${id}`, { method: 'DELETE' })
      setNotes(current => current.filter(item => item.id !== id))
    } catch (error) { setApiError(error.message) }
  }

  async function sendMessage(event) {
    event.preventDefault()
    const text = message.trim()
    if (!text || sending) return
    const userMsg = { id: Date.now(), role: 'user', content: text }
    const history = [...messages.filter(m => !m.error), userMsg].slice(-30)
    setMessages(current => [...current, userMsg])
    setMessage('')
    setSending(true)
    try {
      const data = await api('/api/chat/', {
        method: 'POST',
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
          use_workspace_context: useContext,
        }),
      })
      setMessages(current => [...current, { id: Date.now() + 1, role: 'assistant', content: data.reply }])
    } catch (error) {
      setMessages(current => [...current, { id: Date.now() + 1, role: 'assistant', content: error.message, error: true }])
    } finally {
      setSending(false)
    }
  }

  function clearChat() { setMessages([]) }

  const groups = [
    { label: 'WORKSPACE', items: ['Dashboard', 'AI Chat', 'My Tasks', 'Smart Notes'] },
    { label: 'PERSONAL', items: ['Study Assistant', 'Settings'] },
  ]

  return <div className="app">
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <button className="brand" onClick={() => setPage('Dashboard')}><span>✦</span>{!collapsed && 'NEXORA'}</button>
      <button className="collapse" onClick={() => setCollapsed(!collapsed)}>{collapsed ? '»' : '« Collapse menu'}</button>
      {groups.map(group => <div className="nav-group" key={group.label}>
        {!collapsed && <p className="menu-label">{group.label}</p>}
        <nav>{group.items.map(item => <button title={item} key={item} className={`nav-item ${page === item ? 'active' : ''}`} onClick={() => setPage(item)}><span className="nav-icon">{icons[item]}</span>{!collapsed && item}</button>)}</nav>
      </div>)}
      <div className="profile"><div className="avatar">A</div>{!collapsed && <div><strong>Afnan</strong><small>Personal Workspace</small></div>}</div>
    </aside>

    <main className="main">
      <header className="topbar"><span><i className="online-dot"/> LOCAL WORKSPACE</span><b>{page}</b></header>
      {apiError && <div className="api-alert" role="alert"><span>{apiError}</span><button onClick={loadData}>Retry</button></div>}

      {page === 'Dashboard' && <>
        <section className="welcome"><p className="eyebrow">YOUR PERSONAL AI SPACE</p><h1>Hello, Afnan <span>✦</span></h1><p>What would you like to accomplish today?</p></section>
        <section className="hero"><div className="spark">✧</div><h2>How can I help you?</h2><p>Your personal workspace for ideas, learning and productivity.</p><button className="primary" onClick={() => setPage('AI Chat')}>Open AI Chat →</button></section>
        <section className="quick"><div className="section-title"><h2>Quick Actions</h2><span>Choose where to start</span></div><div className="cards">
          <button className="action" onClick={() => setPage('Study Assistant')}><em className="purple">▧</em><h3>Study Assistant</h3><p>Organize learning and study sessions.</p></button>
          <button className="action" onClick={() => setPage('AI Chat')}><em className="blue">⌘</em><h3>AI Chat</h3><p>Open your conversation workspace.</p></button>
          <button className="action" onClick={() => setPage('Smart Notes')}><em className="green">✎</em><h3>Smart Notes</h3><p>Save ideas and useful information.</p></button>
          <button className="action" onClick={() => setPage('My Tasks')}><em className="orange">✓</em><h3>My Tasks</h3><p>Keep track of what you need to do.</p></button>
        </div></section>
        <div className="stats"><div><small>OPEN TASKS</small><strong>{loading ? '—' : openTasks}</strong><button onClick={() => setPage('My Tasks')}>View tasks →</button></div><div><small>SAVED NOTES</small><strong>{loading ? '—' : notes.length}</strong><button onClick={() => setPage('Smart Notes')}>View notes →</button></div></div>
      </>}

      {page === 'AI Chat' && <section className="page"><Heading eyebrow="CONVERSATION SPACE" title="AI Chat" subtitle={aiStatus.configured ? `Connected to ${aiStatus.model}.` : 'AI is not configured yet. Add ANTHROPIC_API_KEY to backend/.env and restart the backend.'}/><div className="panel chat-panel">
        <div className="chat-tools"><label><input type="checkbox" checked={useContext} onChange={e => setUseContext(e.target.checked)}/> Let the assistant see my tasks and notes</label>{messages.length > 0 && <button type="button" className="link-btn" onClick={clearChat}>Clear chat</button>}</div>
        <div className="messages">{messages.length === 0 ? <div className="empty"><div className="spark">✧</div><h3>Start a conversation</h3><p>Ask for a study plan, help with your tasks, or ideas for your notes.</p></div> : messages.map(item => <div className={`bubble ${item.role === 'assistant' ? 'assistant' : ''} ${item.error ? 'error' : ''}`} key={item.id}>{item.content}</div>)}{sending && <div className="bubble assistant typing">Thinking…</div>}<div ref={chatEnd}/></div>
        <form className="form-row" onSubmit={sendMessage}><input value={message} onChange={e => setMessage(e.target.value)} placeholder="Type a message..." aria-label="Chat message" disabled={sending}/><button className="primary" disabled={sending || !message.trim()}>{sending ? 'Sending…' : 'Send'}</button></form></div></section>}

      {page === 'My Tasks' && <section className="page"><Heading eyebrow="STAY ORGANIZED" title="My Tasks" subtitle="Tasks are saved in your PostgreSQL database."/><form className="form-row" onSubmit={addTask}><input value={taskText} onChange={e => setTaskText(e.target.value)} placeholder="What do you need to do?" aria-label="New task"/><button className="primary" disabled={busy}>Add task +</button></form><div className="panel task-list">{loading ? <p className="muted">Loading tasks...</p> : tasks.length === 0 ? <p className="muted">No tasks yet. Add your first task above.</p> : tasks.map(task => <div className={`task ${task.completed ? 'done' : ''}`} key={task.id}><input type="checkbox" checked={task.completed} onChange={() => toggleTask(task)} aria-label={`Complete ${task.title}`}/><span>{task.title}</span><small>{task.completed ? 'Completed' : 'To do'}</small><button className="delete" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}>×</button></div>)}</div></section>}

      {page === 'Smart Notes' && <section className="page"><Heading eyebrow="SAVE YOUR IDEAS" title="Smart Notes" subtitle="Notes are saved in your PostgreSQL database."/><form className="note-form" onSubmit={addNote}><input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Note title" aria-label="Note title" required/><textarea value={noteBody} onChange={e => setNoteBody(e.target.value)} placeholder="Write your note..." rows="4" aria-label="Note content"/><button className="primary" disabled={busy}>Save note +</button></form><div className="note-grid">{loading ? <p className="muted">Loading notes...</p> : notes.length === 0 ? <p className="muted">No notes yet. Create your first note above.</p> : notes.map(note => <article className="panel" key={note.id}><div className="note-card-head"><h3>{note.title}</h3><button className="delete" onClick={() => deleteNote(note.id)} aria-label={`Delete ${note.title}`}>×</button></div><p>{note.content}</p></article>)}</div></section>}

      {page === 'Study Assistant' && <section className="page"><Heading eyebrow="LEARNING WORKSPACE" title="Study Assistant" subtitle="A place to organize your study workflow."/><div className="panel feature"><div className="spark">▧</div><h3>Study tools are coming next</h3><p>We'll add study plans, topic explanations and revision tools in a later development phase.</p><button className="primary" onClick={() => setPage('My Tasks')}>Create a study task</button></div></section>}

      {page === 'Settings' && <section className="page"><Heading eyebrow="PREFERENCES" title="Settings" subtitle="Basic information about this project workspace."/><div className="panel settings"><div><strong>Workspace name</strong><span>NEXORA Personal Assistant</span></div><div><strong>Frontend</strong><span className="good">React / Vite</span></div><div><strong>Backend</strong><span className="good">FastAPI</span></div><div><strong>Database</strong><span className="good">PostgreSQL</span></div><div><strong>AI connection</strong>{aiStatus.configured ? <span className="good">Connected · {aiStatus.model}</span> : <span className="pending">Not configured (add ANTHROPIC_API_KEY)</span>}</div></div></section>}

      <footer><span>✦ NEXORA</span><span>Personal productivity workspace · Development version</span></footer>
    </main>
  </div>
}
