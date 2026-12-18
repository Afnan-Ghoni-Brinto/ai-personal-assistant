export default function Settings({ name, setName, theme, setTheme, aiStatus, clearChat, toast }) {
  return (
    <>
      <header className="page-head">
        <h1>Settings</h1>
        <p className="sub">Saved in this browser only.</p>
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
          <span><strong>Chat history</strong><small>Kept in this browser so a refresh doesn't lose it.</small></span>
          <button className="btn" onClick={() => { clearChat(); toast('Chat history cleared') }}>Clear history</button>
        </div>
        <div className="setting">
          <span><strong>Your data</strong><small>Tasks and notes are stored in backend/nexora.db on this computer.</small></span>
        </div>
      </section>
    </>
  )
}
