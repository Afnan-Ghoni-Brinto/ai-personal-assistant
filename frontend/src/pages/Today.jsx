import { useState } from 'react'
import Icon from '../components/Icon'
import TaskRow from '../components/TaskRow'

const prompts = ['Plan my day from my open tasks', 'Explain a topic I find hard', 'Help me write a short email']

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Today({ data, name, go, askAI }) {
  const [text, setText] = useState('')
  const [question, setQuestion] = useState('')
  const open = data.tasks.filter(t => !t.completed)
  const done = data.tasks.length - open.length
  const pct = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  function addTask(event) {
    event.preventDefault()
    if (!text.trim()) return
    data.addTask(text.trim())
    setText('')
  }

  function submitQuestion(event) {
    event.preventDefault()
    if (question.trim()) askAI(question.trim())
  }

  return (
    <>
      <header className="page-head">
        <h1>{greeting()}, {name}</h1>
        <p className="sub">{date}</p>
      </header>

      <div className="today-grid">
        <div className="col">
        <section className="panel up-next" aria-labelledby="up-next">
          <div className="panel-head">
            <h2 id="up-next">Up next</h2>
            <span className="muted small">{data.tasks.length ? `${done} of ${data.tasks.length} done` : 'No tasks yet'}</span>
          </div>
          <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Tasks completed"><i style={{ width: `${pct}%` }} /></div>
          <form className="inline-add" onSubmit={addTask}>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a task and press Enter" aria-label="New task" />
            <button className="btn primary" disabled={!text.trim()}><Icon name="plus" size={16} /> Add</button>
          </form>
          {data.loading ? <p className="muted pad">Loading your tasks…</p> :
            open.length === 0 ? <p className="empty-line">{data.tasks.length ? 'Everything is done. Nice work.' : 'Nothing planned yet. Add your first task above.'}</p> :
              <ul className="task-list">{open.slice(0, 6).map(t => <TaskRow key={t.id} task={t} onToggle={data.toggleTask} onDelete={data.removeTask} />)}</ul>}
          {open.length > 6 && <button className="link" onClick={() => go('Tasks')}>See all {open.length} open tasks</button>}
        </section>

        <section className="panel study-card" aria-labelledby="study-h">
          <h2 id="study-h">Studying for something?</h2>
          <p className="muted small">Get a day-by-day plan, a simple explanation or a practice quiz, then add the steps to your tasks.</p>
          <button className="btn" onClick={() => go('Study')}><Icon name="study" size={16} /> Open Study</button>
        </section>
        </div>
        <div className="col">
        <section className="panel ask" aria-labelledby="ask-h">
          <h2 id="ask-h">Ask NEXORA</h2>
          <p className="muted small">It can see your tasks and notes, so you can ask things like "what should I do first?".</p>
          <form onSubmit={submitQuestion}>
            <textarea value={question} onChange={e => setQuestion(e.target.value)} rows="3" placeholder="What do you want help with?" aria-label="Your question"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitQuestion(e) } }} />
            <button className="btn primary" disabled={!question.trim()}><Icon name="send" size={16} /> Ask</button>
          </form>
          <div className="chips">{prompts.map(p => <button key={p} className="chip" onClick={() => askAI(p)}>{p}</button>)}</div>
        </section>

        <section className="panel peek" aria-labelledby="peek-h">
          <div className="panel-head">
            <h2 id="peek-h">Recent notes</h2>
            <button className="link" onClick={() => go('Notes')}>All notes</button>
          </div>
          {data.notes.length === 0 ? <p className="empty-line">Notes you save will show up here.</p> :
            <div className="peek-grid">{data.notes.slice(0, 3).map(n => (
              <button key={n.id} className={`sticky mini c${n.id % 5}`} onClick={() => go('Notes')}>
                <strong>{n.title}</strong><span>{n.content || 'No text'}</span>
              </button>))}</div>}
        </section>

        </div>
      </div>
    </>
  )
}
