// A small, safe renderer for the formatting AI replies commonly use.
// It builds React elements (never raw HTML), so replies cannot inject markup.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}

const bullet = /^\s*[-*]\s+/
const numbered = /^\s*\d+[.)]\s+/
const heading = /^(#{1,4})\s+(.*)/

function Item({ text }) {
  const box = text.match(/^\[( |x|X)\]\s+(.*)/)
  if (box) {
    return <li className="check-item"><span className={`mini-box ${box[1] !== ' ' ? 'on' : ''}`} />{inline(box[2])}</li>
  }
  return <li>{inline(text)}</li>
}

export default function Markdown({ text }) {
  const lines = text.replace(/\r/g, '').split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.startsWith('```')) {
      const code = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++])
      i++
      out.push(<pre key={out.length}><code>{code.join('\n')}</code></pre>)
    } else if (heading.test(line)) {
      out.push(<h4 key={out.length}>{inline(line.match(heading)[2])}</h4>)
      i++
    } else if (bullet.test(line)) {
      const items = []
      while (i < lines.length && bullet.test(lines[i])) items.push(lines[i++].replace(bullet, ''))
      out.push(<ul key={out.length}>{items.map((t, k) => <Item key={k} text={t} />)}</ul>)
    } else if (numbered.test(line)) {
      const items = []
      while (i < lines.length && numbered.test(lines[i])) items.push(lines[i++].replace(numbered, ''))
      out.push(<ol key={out.length}>{items.map((t, k) => <li key={k}>{inline(t)}</li>)}</ol>)
    } else if (!line.trim()) {
      i++
    } else {
      const para = []
      while (i < lines.length && lines[i].trim() && !lines[i].startsWith('```') && !heading.test(lines[i]) && !bullet.test(lines[i]) && !numbered.test(lines[i])) para.push(lines[i++])
      out.push(<p key={out.length}>{inline(para.join(' '))}</p>)
    }
  }
  return <div className="md">{out}</div>
}
