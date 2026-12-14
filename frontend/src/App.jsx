import { useState } from 'react'
import './App.css'

const icons = { Dashboard: '⌂', 'AI Chat': '✧', 'My Tasks': '✓', 'Smart Notes': '▤', 'Study Assistant': '▧', Settings: '⚙' }

function Heading({ eyebrow, title, subtitle }) {
  return <div className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [tasks, setTasks] = useState([{ id: 1, title: 'Review project requirements', done: false }, { id: 2, title: 'Set up development environment', done: true }])
  const [notes, setNotes] = useState([{ id: 1, title: 'Project idea', body: 'Build a personal assistant for learning and productivity.' }])
  const [taskText, setTaskText] = useState('')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteBody, setNoteBody] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [collapsed, setCollapsed] = useState(false)

  const groups = [{ label: 'WORKSPACE', items: ['Dashboard', 'AI Chat', 'My Tasks', 'Smart Notes'] }, { label: 'PERSONAL', items: ['Study Assistant', 'Settings'] }]
  const addTask = e => { e.preventDefault(); if (!taskText.trim()) return; setTasks([...tasks, { id: Date.now(), title: taskText.trim(), done: false }]); setTaskText('') }
  const addNote = e => { e.preventDefault(); if (!noteTitle.trim() || !noteBody.trim()) return; setNotes([...notes, { id: Date.now(), title: noteTitle.trim(), body: noteBody.trim() }]); setNoteTitle(''); setNoteBody('') }
  const sendMessage = e => { e.preventDefault(); if (!message.trim()) return; setMessages([...messages, { id: Date.now(), text: message.trim() }]); setMessage('') }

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
      <header className="topbar"><span><i className="online-dot"/> LOCAL DEMO WORKSPACE</span><b>{page}</b></header>

      {page === 'Dashboard' && <>
        <section className="welcome"><p className="eyebrow">YOUR PERSONAL AI SPACE</p><h1>Hello, Afnan <span>✦</span></h1><p>What would you like to accomplish today?</p></section>
        <section className="hero"><div className="spark">✧</div><h2>How can I help you?</h2><p>Your personal workspace for ideas, learning and productivity.</p><button className="primary" onClick={() => setPage('AI Chat')}>Open AI Chat →</button></section>
        <section className="quick"><div className="section-title"><h2>Quick Actions</h2><span>Choose where to start</span></div><div className="cards">
          <button className="action" onClick={() => setPage('Study Assistant')}><em className="purple">▧</em><h3>Study Assistant</h3><p>Organize learning and study sessions.</p></button>
          <button className="action" onClick={() => setPage('AI Chat')}><em className="blue">⌘</em><h3>AI Chat</h3><p>Open your conversation workspace.</p></button>
          <button className="action" onClick={() => setPage('Smart Notes')}><em className="green">✎</em><h3>Smart Notes</h3><p>Save ideas and useful information.</p></button>
          <button className="action" onClick={() => setPage('My Tasks')}><em className="orange">✓</em><h3>My Tasks</h3><p>Keep track of what you need to do.</p></button>
        </div></section>
        <div className="stats"><div><small>OPEN TASKS</small><strong>{tasks.filter(t => !t.done).length}</strong><button onClick={() => setPage('My Tasks')}>View tasks →</button></div><div><small>SAVED NOTES</small><strong>{notes.length}</strong><button onClick={() => setPage('Smart Notes')}>View notes →</button></div></div>
      </>}

      {page === 'AI Chat' && <section className="page"><Heading eyebrow="CONVERSATION SPACE" title="AI Chat" subtitle="Try the local chat interface. AI responses will be added when we connect the backend."/><div className="panel chat-panel"><div className="messages">{messages.length === 0 ? <div className="empty"><div className="spark">✧</div><h3>Start a conversation</h3><p>Your messages will appear here. AI is not connected yet.</p></div> : messages.map(m => <div className="bubble" key={m.id}>{m.text}</div>)}</div><form className="form-row" onSubmit={sendMessage}><input value={message} onChange={e => setMessage(e.target.value)} placeholder="Type a message..." aria-label="Message"/><button className="primary">Send ↑</button></form><small className="muted">Demo only: messages are temporary and no AI response is generated.</small></div></section>}

      {page === 'My Tasks' && <section className="page"><Heading eyebrow="STAY ORGANIZED" title="My Tasks" subtitle="Add tasks and mark them complete."/><form className="form-row" onSubmit={addTask}><input value={taskText} onChange={e => setTaskText(e.target.value)} placeholder="What do you need to do?" aria-label="New task"/><button className="primary">Add task +</button></form><div className="panel task-list">{tasks.map(t => <label className={`task ${t.done ? 'done' : ''}`} key={t.id}><input type="checkbox" checked={t.done} onChange={() => setTasks(tasks.map(x => x.id === t.id ? {...x, done: !x.done} : x))}/><span>{t.title}</span><small>{t.done ? 'Completed' : 'To do'}</small></label>)}</div></section>}

      {page === 'Smart Notes' && <section className="page"><Heading eyebrow="SAVE YOUR IDEAS" title="Smart Notes" subtitle="Create notes for this session."/><form className="note-form" onSubmit={addNote}><input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Note title" aria-label="Note title"/><textarea value={noteBody} onChange={e => setNoteBody(e.target.value)} placeholder="Write your note..." rows="4" aria-label="Note content"/><button className="primary">Save note +</button></form><div className="note-grid">{notes.map(n => <article className="panel" key={n.id}><h3>{n.title}</h3><p>{n.body}</p></article>)}</div></section>}

      {page === 'Study Assistant' && <section className="page"><Heading eyebrow="LEARNING WORKSPACE" title="Study Assistant" subtitle="A place to organize your study workflow."/><div className="panel feature"><div className="spark">▧</div><h3>Study tools are coming next</h3><p>We'll add study plans, topic explanations and revision tools after the core application is ready.</p><button className="primary" onClick={() => setPage('My Tasks')}>Create a study task</button></div></section>}

      {page === 'Settings' && <section className="page"><Heading eyebrow="PREFERENCES" title="Settings" subtitle="Basic information about this project workspace."/><div className="panel settings"><div><strong>Workspace name</strong><span>NEXORA Personal Assistant</span></div><div><strong>Frontend status</strong><span className="good">Running locally</span></div><div><strong>AI connection</strong><span className="pending">Not connected yet</span></div><div><strong>Data storage</strong><span>Temporary page state</span></div></div></section>}

      <footer><span>✦ NEXORA</span><span>Personal productivity workspace · Development version</span></footer>
    </main>
  </div>
}
