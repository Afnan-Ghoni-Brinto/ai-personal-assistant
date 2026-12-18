import { useState } from 'react'
import Icon from '../components/Icon'
import TaskRow from '../components/TaskRow'

const filters = [['all', 'All'], ['open', 'To do'], ['done', 'Done']]

export default function Tasks({ data }) {
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all')
  const open = data.tasks.filter(t => !t.completed).length
  const done = data.tasks.length - open
  const shown = data.tasks.filter(t => filter === 'all' || (filter === 'open' ? !t.completed : t.completed))

  function add(event) {
    event.preventDefault()
    if (!text.trim()) return
    data.addTask(text.trim())
    setText('')
  }

  return (
    <>
      <header className="page-head">
        <h1>Tasks</h1>
        <p className="sub">{data.tasks.length ? `${open} to do, ${done} done` : 'Write down what you need to get done.'}</p>
      </header>
      <form className="inline-add big" onSubmit={add}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="What do you need to do?" aria-label="New task" />
        <button className="btn primary" disabled={!text.trim()}><Icon name="plus" size={16} /> Add task</button>
      </form>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="Filter tasks">
          {filters.map(([key, label]) => <button key={key} className={filter === key ? 'on' : ''} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
        </div>
        {done > 0 && <button className="link" onClick={data.clearDone}>Clear {done} completed</button>}
      </div>
      <section className="panel flush">
        {data.loading ? <p className="muted pad">Loading your tasks…</p> :
          shown.length === 0 ? <p className="empty-line">{data.tasks.length === 0 ? 'No tasks yet. Add your first one above.' : filter === 'open' ? 'Nothing left to do.' : 'No completed tasks yet.'}</p> :
            <ul className="task-list">{shown.map(t => <TaskRow key={t.id} task={t} onToggle={data.toggleTask} onDelete={data.removeTask} />)}</ul>}
      </section>
    </>
  )
}
