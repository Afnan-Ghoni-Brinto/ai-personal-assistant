import { api } from '../lib/api'

export default function Settings({ username, name, setName, theme, setTheme, aiStatus, clearChat, toast, logout }) {
  async function deleteAccount() {
    if (!window.confirm('Delete your account and everything in it? This cannot be undone.')) return
    try { await api('/api/auth/me', { method: 'DELETE' }); logout() } catch (e) { toast(e.message) }
  }

  return (
    <>
      <header className="page-head">
        <h1>Settings</h1>
        <p className="sub">Signed in as {username}.</p>
      </header>
      <section className="panel settings">
        <label className="setting">
          <span><strong>Your name</strong><small>Shown in the greeting on Today.</small></span>
          <input value={name} onChange={e => setName(e.target.value)} maxLength="30" aria-label="Your name" />
        </label>
        <div className="setting">
          <span><strong>Appearance</strong><small>System follows your device.</small></span>
          <div className="segmented" role="group" aria-label="Theme">
            {[['light', 'Light'], ['dark', 'Dark'], ['system', 'System']].map(([k, l]) => <button key={k} className={theme === k ? 'on' : ''} aria-pressed={theme === k} onClick={() => setTheme(k)}>{l}</button>)}
          </div>
        </div>
        <div className="setting">
          <span><strong>AI connection</strong><small>{aiStatus.configured ? 'Working' : 'Add AI_API_KEY to backend/.env, then restart the backend.'}</small></span>
          <span className={`status ${aiStatus.configured ? 'ok' : 'warn'}`}>{aiStatus.configured ? aiStatus.model : 'Not connected'}</span>
        </div>
        <div className="setting">
          <span><strong>Chat history</strong><small>Kept on this device so a refresh doesn't lose it.</small></span>
          <button className="btn" onClick={() => { clearChat(); toast('Chat history cleared') }}>Clear history</button>
        </div>
        <div className="setting">
          <span><strong>Sign out</strong><small>You can sign back in any time with your username and password.</small></span>
          <button className="btn" onClick={logout}>Sign out</button>
        </div>
        <div className="setting">
          <span><strong>Delete account</strong><small>Removes your tasks, notes and login for good.</small></span>
          <button className="btn danger" onClick={deleteAccount}>Delete account</button>
        </div>
      </section>
    </>
  )
}
