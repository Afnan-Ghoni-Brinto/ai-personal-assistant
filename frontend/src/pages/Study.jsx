import { useState } from 'react'
import Icon from '../components/Icon'
import Markdown from '../components/Markdown'
import { ask } from '../lib/api'
import { plainText } from '../lib/text'

const tabs = [['plan', 'Study plan'], ['explain', 'Explain a topic'], ['quiz', 'Practice quiz']]
const levels = ['Beginner', 'Intermediate', 'Advanced']

function buildPrompt(tab, f) {
  if (tab === 'plan') {
    return `Create a study plan for "${f.topic}". I have ${f.days} days and ${f.hours} hours per day. My level is ${f.level}.\n` +
      `Write one short intro sentence. Then list every study session as a checklist line in exactly this form: "- [ ] Day 1: what to study (45 min)". ` +
      `Use only checklist lines for sessions. Finish with 3 short study tips.`
  }
  if (tab === 'explain') {
    return `Explain "${f.topic}" to a ${f.level.toLowerCase()} student in simple words. Use one real-life example, then end with a 3-point summary.`
  }
  return `Write ${f.count} multiple-choice questions about "${f.topic}" for a ${f.level.toLowerCase()} student. ` +
    `Number the questions and give four options (A to D) for each. After all questions, add a heading "Answers" with the correct option and a one-line reason for each.`
}

export default function Study({ data, toast }) {
  const [tab, setTab] = useState('plan')
  const [form, setForm] = useState({ topic: '', days: 7, hours: 1, level: 'Beginner', count: 5 })
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = key => e => setForm({ ...form, [key]: e.target.value })

  const steps = tab === 'plan' ? [...result.matchAll(/^\s*-\s*\[ \]\s+(.+)$/gm)].map(m => m[1].trim()) : []

  async function generate(event) {
    event.preventDefault()
    if (!form.topic.trim() || busy) return
    setBusy(true)
    setError('')
    setResult('')
    try {
      const reply = await ask([{ role: 'user', content: buildPrompt(tab, { ...form, topic: form.topic.trim() }) }], { mode: 'study', context: false })
      setResult(reply.reply)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function addSteps() {
    for (const step of steps) await data.addTask(step.slice(0, 190), { quiet: true })
    toast(`Added ${steps.length} tasks`)
  }

  async function copy() {
    try { await navigator.clipboard.writeText(result); toast('Copied') } catch { toast("Couldn't copy. Select the text and copy it instead.") }
  }

  return (
    <>
      <header className="page-head">
        <h1>Study</h1>
        <p className="sub">Turn a topic into a plan, an explanation or a quiz.</p>
      </header>

      <div className="segmented wide" role="tablist" aria-label="Study tools">
        {tabs.map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'on' : ''} onClick={() => { setTab(key); setResult(''); setError('') }}>{label}</button>)}
      </div>

      <form className="panel study-form" onSubmit={generate}>
        <label className="field span2">Topic
          <input value={form.topic} onChange={set('topic')} placeholder={tab === 'plan' ? 'For example: Chapter 5 Chemistry, or Python basics' : 'What do you want to learn?'} />
        </label>
        {tab === 'plan' && <>
          <label className="field">Days available<input type="number" min="1" max="60" value={form.days} onChange={set('days')} /></label>
          <label className="field">Hours per day<input type="number" min="0.5" max="12" step="0.5" value={form.hours} onChange={set('hours')} /></label>
        </>}
        {tab === 'quiz' && <label className="field">Questions<select value={form.count} onChange={set('count')}>{[3, 5, 8, 10].map(n => <option key={n}>{n}</option>)}</select></label>}
        <label className="field">Your level<select value={form.level} onChange={set('level')}>{levels.map(l => <option key={l}>{l}</option>)}</select></label>
        <div className="span2"><button className="btn primary" disabled={busy || !form.topic.trim()}><Icon name="spark" size={16} /> {busy ? 'Working on it…' : tab === 'plan' ? 'Make my plan' : tab === 'explain' ? 'Explain it' : 'Make the quiz'}</button></div>
      </form>

      {error && <div className="notice" role="alert">{error}</div>}
      {busy && <p className="muted pad">This takes a few seconds…</p>}
      {result && (
        <section className="panel result" aria-live="polite">
          <Markdown text={result} />
          <div className="result-actions">
            {steps.length > 0 && <button className="btn primary" onClick={addSteps}><Icon name="plus" size={16} /> Add {steps.length} steps to Tasks</button>}
            <button className="btn" onClick={() => data.addNote({ title: form.topic.trim().slice(0, 60), content: plainText(result).slice(0, 4000) })}><Icon name="note" size={16} /> Save as note</button>
            <button className="btn" onClick={copy}><Icon name="copy" size={16} /> Copy</button>
          </div>
        </section>
      )}
    </>
  )
}
