import { useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon'
import Markdown from '../components/Markdown'
import { ask } from '../lib/api'
import { plainText } from '../lib/text'

const starters = ['Plan my day from my open tasks', 'Explain photosynthesis simply', 'Give me 5 tips to focus while studying', 'Summarize my notes']

export default function Chat({ messages, setMessages, prompt, clearPrompt, data, toast, aiStatus }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [useContext, setUseContext] = useState(true)
  const end = useRef(null)
  const used = useRef(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, sending])

  async function send(raw) {
    const content = raw.trim()
    if (!content || sending) return
    const userMsg = { id: Date.now(), role: 'user', content }
    const history = [...messages.filter(m => !m.error), userMsg].slice(-30)
    setMessages(current => [...current, userMsg])
    setText('')
    setSending(true)
    try {
      const reply = await ask(history, { mode: 'chat', context: useContext })
      setMessages(current => [...current, { id: Date.now() + 1, role: 'assistant', content: reply.reply }])
    } catch (error) {
      setMessages(current => [...current, { id: Date.now() + 1, role: 'assistant', content: error.message, error: true }])
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    if (!prompt) { used.current = null; return }
    if (used.current === prompt) return
    used.current = prompt
    send(prompt)
    clearPrompt()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prompt])

  async function copy(content) {
    try { await navigator.clipboard.writeText(content); toast('Copied') } catch { toast("Couldn't copy. Select the text and copy it instead.") }
  }

  function saveAsNote(index) {
    const before = messages.slice(0, index).reverse().find(m => m.role === 'user')
    const title = (before?.content || 'AI reply').slice(0, 60)
    data.addNote({ title, content: plainText(messages[index].content).slice(0, 4000) })
  }

  return (
    <div className="chat-page">
      <header className="page-head tight">
        <div>
          <h1>Ask AI</h1>
          <p className="sub">{aiStatus.configured ? `Using ${aiStatus.model}` : 'Not connected yet. Add AI_API_KEY to backend/.env and restart.'}</p>
        </div>
        {messages.length > 0 && <button className="btn" onClick={() => { setMessages([]); toast('Chat cleared') }}>Clear chat</button>}
      </header>

      <div className="thread" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <h2>What are you working on?</h2>
            <p className="muted">Ask a question, or start with one of these.</p>
            <div className="chips">{starters.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>
          </div>
        ) : messages.map((m, i) => (
          <div key={m.id} className={`msg ${m.role} ${m.error ? 'error' : ''}`}>
            {m.role === 'assistant' && <span className="avatar" aria-hidden="true">N</span>}
            <div className="msg-body">
              {m.role === 'assistant' && !m.error ? <Markdown text={m.content} /> : <p>{m.content}</p>}
              {m.role === 'assistant' && !m.error && (
                <div className="msg-actions">
                  <button className="link" onClick={() => copy(m.content)}><Icon name="copy" size={14} /> Copy</button>
                  <button className="link" onClick={() => saveAsNote(i)}><Icon name="note" size={14} /> Save as note</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {sending && <div className="msg assistant"><span className="avatar" aria-hidden="true">N</span><div className="msg-body"><p className="typing"><i /><i /><i /><span className="sr">NEXORA is thinking</span></p></div></div>}
        <div ref={end} />
      </div>

      <form className="composer" onSubmit={e => { e.preventDefault(); send(text) }}>
        <textarea value={text} onChange={e => setText(e.target.value)} rows="2" placeholder="Message NEXORA. Enter to send, Shift+Enter for a new line." aria-label="Message"
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text) } }} />
        <div className="composer-row">
          <label className="switch"><input type="checkbox" checked={useContext} onChange={e => setUseContext(e.target.checked)} /><span /> Use my tasks and notes</label>
          <button className="btn primary" disabled={sending || !text.trim()}><Icon name="send" size={16} /> {sending ? 'Sending…' : 'Send'}</button>
        </div>
      </form>
    </div>
  )
}
