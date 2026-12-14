import './App.css'

function App() {
  return (
    <div className="app" id="home">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">✦</span>
          <h2>NEXORA</h2>
        </div>

        <p className="menu-label">WORKSPACE</p>
        <nav className="navigation">
          <a className="nav-item active" href="#home">⌂ <span>Dashboard</span></a>
          <a className="nav-item" href="#chat">✧ <span>AI Chat</span></a>
          <a className="nav-item" href="#tasks">✓ <span>My Tasks</span></a>
          <a className="nav-item" href="#notes">▤ <span>Smart Notes</span></a>
        </nav>

        <p className="menu-label">PERSONAL</p>
        <nav className="navigation">
          <a className="nav-item" href="#study">▧ <span>Study Assistant</span></a>
          <a className="nav-item" href="#settings">⚙ <span>Settings</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-copy">
              <strong>Afnan</strong>
              <span>Personal Workspace</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="status"><span className="status-dot" /> DEMO INTERFACE</span>
          <button className="profile-button" aria-label="User profile">A</button>
        </header>

        <section className="welcome">
          <p className="eyebrow">YOUR PERSONAL AI SPACE</p>
          <h1>Hello, Afnan <span>✦</span></h1>
          <p>What would you like to accomplish today?</p>
        </section>

        <section className="chat-card" id="chat">
          <div className="ai-icon">✧</div>
          <h2>How can I help you?</h2>
          <p>Your personal workspace for ideas, learning and productivity.</p>
          <form className="chat-form" onSubmit={(event) => event.preventDefault()}>
            <input
              type="text"
              aria-label="Message"
              placeholder="Ask your AI assistant anything..."
            />
            <button type="submit" aria-label="Send message">↑</button>
          </form>
          <div className="chat-hint">Chat will be connected to the AI backend in a later stage.</div>
        </section>

        <section className="quick-section">
          <div className="section-heading">
            <h2>Quick Actions</h2>
            <span>Choose where to start</span>
          </div>
          <div className="action-grid">
            <article className="action-card" id="study">
              <span className="action-icon purple">▧</span>
              <h3>Study Assistant</h3>
              <p>Understand difficult topics and prepare for exams.</p>
            </article>
            <article className="action-card">
              <span className="action-icon blue">⌘</span>
              <h3>Code Assistant</h3>
              <p>Understand code and improve your programming.</p>
            </article>
            <article className="action-card" id="notes">
              <span className="action-icon green">✎</span>
              <h3>Writing Assistant</h3>
              <p>Improve writing, messages and documents.</p>
            </article>
            <article className="action-card" id="tasks">
              <span className="action-icon orange">▤</span>
              <h3>Summarizer</h3>
              <p>Turn lengthy information into useful summaries.</p>
            </article>
          </div>
        </section>

        <footer id="settings">
          <span>✦ NEXORA AI</span>
          <span>Your ideas. Your productivity. Your assistant.</span>
        </footer>
      </main>
    </div>
  )
}

export default App
