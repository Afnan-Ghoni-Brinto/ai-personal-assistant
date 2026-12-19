import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { api, getSession, setSession, setAuthLostHandler } from './lib/api'
import { load, save } from './lib/storage'
import Icon from './components/Icon'
import Today from './pages/Today'
import Chat from './pages/Chat'
import Tasks from './pages/Tasks'
import Notes from './pages/Notes'
import Study from './pages/Study'
import Settings from './pages/Settings'
import Auth from './pages/Auth'

const nav = [
  ['Today', 'today', 'Today'],
  ['Chat', 'chat', 'Ask AI'],
  ['Tasks', 'tasks', 'Tasks'],
  ['Notes', 'notes', 'Notes'],
  ['Study', 'study', 'Study'],
  ['Settings', 'settings', 'Settings'],
]

function useTheme() {
  const [theme, setTheme] = useState(() => load('nexora.theme', 'system'))
  useEffect(() => {
    save('nexora.theme', theme)
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => { document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  return [theme, setTheme]
}

function isDark(theme) {
  return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

function Workspace({ session, logout }) {
  const username = session.username
  const [page, setPage] = useState('Today')
  const [theme, setTheme] = useTheme()
  const [name, setName] = useState(() => load(`nexora.name.${username}`, username))
  const [tasks, setTasks] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState(() => load(`nexora.chat.${username}`, []))
  const [prompt, setPrompt] = useState('')
  const [aiStatus, setAiStatus] = useState({ configured: false, model: '' })

  useEffect(() => { save(`nexora.name.${username}`, name) }, [name, username])
  useEffect(() => { save(`nexora.chat.${username}`, messages.slice(-60)) }, [messages, username])

  const toast = useCallback(text => {
    setMessage(text)
    setTimeout(() => setMessage(current => (current === text ? '' : current)), 2600)
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [t, n] = await Promise.all([api('/api/tasks/'), api('/api/notes/')])
      setTasks(t)
      setNotes(n)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])
  useEffect(() => { api('/api/chat/status').then(setAiStatus).catch(() => {}) }, [])

  const data = {
    tasks, notes, loading,
    async addTask(title, { quiet } = {}) {
      try {
        const created = await api('/api/tasks/', { method: 'POST', body: JSON.stringify({ title }) })
        setTasks(c => [created, ...c])
        return created
      } catch (e) { if (!quiet) toast(e.message) }
    },
    async toggleTask(task) {
      try {
        const updated = await api(`/api/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) })
        setTasks(c => c.map(t => (t.id === task.id ? updated : t)))
      } catch (e) { toast(e.message) }
    },
    async removeTask(id) {
      try {
        await api(`/api/tasks/${id}`, { method: 'DELETE' })
        setTasks(c => c.filter(t => t.id !== id))
      } catch (e) { toast(e.message) }
    },
    async clearDone() {
      const done = tasks.filter(t => t.completed)
      try {
        await Promise.all(done.map(t => api(`/api/tasks/${t.id}`, { method: 'DELETE' })))
        setTasks(c => c.filter(t => !t.completed))
        toast(`Cleared ${done.length} completed tasks`)
      } catch (e) { toast(e.message); refresh() }
    },
    async addNote({ title, content }) {
      try {
        const created = await api('/api/notes/', { method: 'POST', body: JSON.stringify({ title, content }) })
        setNotes(c => [created, ...c])
        toast('Saved to Notes')
      } catch (e) { toast(e.message) }
    },
    async saveNote(id, changes) {
      try {
        const updated = await api(`/api/notes/${id}`, { method: 'PATCH', body: JSON.stringify(changes) })
        setNotes(c => c.map(n => (n.id === id ? updated : n)))
      } catch (e) { toast(e.message) }
    },
    async removeNote(id) {
      try {
        await api(`/api/notes/${id}`, { method: 'DELETE' })
        setNotes(c => c.filter(n => n.id !== id))
      } catch (e) { toast(e.message) }
    },
  }

  function askAI(text) { setPrompt(text); setPage('Chat') }

  return (
    <div className="app">
      <aside className="sidebar">
        <button className="brand" onClick={() => setPage('Today')} aria-label="NEXORA home"><span className="mark">N</span><span className="brand-name">NEXORA</span></button>
        <nav aria-label="Main">
          {nav.map(([key, icon, label]) => (
            <button key={key} className={`nav-item ${page === key ? 'active' : ''}`} aria-current={page === key ? 'page' : undefined} onClick={() => setPage(key)}>
              <Icon name={icon} /><span>{label}</span>
              {key === 'Tasks' && tasks.some(t => !t.completed) && <em className="count">{tasks.filter(t => !t.completed).length}</em>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <button className="theme-toggle" onClick={() => setTheme(isDark(theme) ? 'light' : 'dark')} aria-label="Switch between light and dark theme">
            <Icon name={isDark(theme) ? 'sun' : 'moon'} size={16} /><span>Theme</span>
          </button>
        </div>
      </aside>

      <main className="main">
        {error && (
          <div className="notice" role="alert">
            <span>{error}</span>
            <button className="btn small-btn" onClick={refresh}>Try again</button>
          </div>
        )}
        {page === 'Today' && <Today data={data} name={name || 'there'} go={setPage} askAI={askAI} />}
        {page === 'Chat' && <Chat messages={messages} setMessages={setMessages} prompt={prompt} clearPrompt={() => setPrompt('')} data={data} toast={toast} aiStatus={aiStatus} />}
        {page === 'Tasks' && <Tasks data={data} />}
        {page === 'Notes' && <Notes data={data} />}
        {page === 'Study' && <Study data={data} toast={toast} />}
        {page === 'Settings' && <Settings username={username} name={name} setName={setName} theme={theme} setTheme={setTheme} aiStatus={aiStatus} clearChat={() => setMessages([])} toast={toast} logout={logout} />}
      </main>

      <div className={`toast ${message ? 'show' : ''}`} role="status" aria-live="polite">{message}</div>
    </div>
  )
}

export default function App() {
  const [session, setSessionState] = useState(() => getSession())

  const logout = useCallback(() => { setSession(null); setSessionState(null) }, [])
  useEffect(() => { setAuthLostHandler(logout) }, [logout])

  function signedIn(next) { setSession(next); setSessionState(next) }

  return session ? <Workspace key={session.username} session={session} logout={logout} /> : <Auth onDone={signedIn} />
}
