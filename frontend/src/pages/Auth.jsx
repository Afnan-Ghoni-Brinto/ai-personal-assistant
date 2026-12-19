import { useEffect, useState } from 'react'
import { api, signIn, signUp } from '../lib/api'

const notes = [
  ['Chemistry quiz on Friday', 'c0'],
  ['Ask: explain osmosis in simple words', 'c1'],
  ['Read chapter 4 before class', 'c3'],
]

export default function Auth({ onDone }) {
  const [mode, setMode] = useState('in')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [invite, setInvite] = useState('')
  const [needInvite, setNeedInvite] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { api('/api/auth/config').then(c => setNeedInvite(c.invite_required)).catch(() => {}) }, [])

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = mode === 'in' ? await signIn(username, password) : await signUp(username, password, invite)
      onDone({ token: result.token, username: result.username })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <aside className="auth-side" aria-hidden="true">
        <div className="brand"><span className="mark">N</span><span className="brand-name">NEXORA</span></div>
        <h2>Your tasks, notes and study help in one place.</h2>
        <div className="auth-notes">
          {notes.map(([text, color], i) => <div key={text} className={`sticky mini ${color} n${i}`}><strong>{text}</strong></div>)}
        </div>
      </aside>

      <main className="auth-main">
        <form className="auth-card" onSubmit={submit}>
          <div className="brand only-mobile"><span className="mark">N</span><span className="brand-name">NEXORA</span></div>
          <h1>{mode === 'in' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="muted">{mode === 'in' ? 'Sign in to see your tasks and notes.' : 'Your tasks and notes stay private to you.'}</p>

          <div className="segmented wide" role="tablist" aria-label="Sign in or create account">
            <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'on' : ''} onClick={() => { setMode('in'); setError('') }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'on' : ''} onClick={() => { setMode('up'); setError('') }}>Create account</button>
          </div>

          <label className="field">Username
            <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck="false" required />
          </label>
          <label className="field">Password
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required />
            {mode === 'up' && <small className="hint">At least 8 characters.</small>}
          </label>
          {mode === 'up' && needInvite && (
            <label className="field">Invite code
              <input value={invite} onChange={e => setInvite(e.target.value)} autoComplete="off" required />
              <small className="hint">Ask the person who shared NEXORA with you.</small>
            </label>
          )}

          {error && <div className="notice" role="alert">{error}</div>}
          <button className="btn primary wide-btn" disabled={busy || !username.trim() || !password}>
            {busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </main>
    </div>
  )
}
