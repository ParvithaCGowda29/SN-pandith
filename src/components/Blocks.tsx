import type { Block, Cell, Tone } from '../data/workflows'

export function Icon({ name, size = 14 }: { name: string; size?: number }) {
  const paths: Record<string, JSX.Element> = {
    file: <><path d="M4 1.6h5.2l2.8 2.9v9.9H4z" /><path d="M9.2 1.6v2.9H12M6 8h4.2M6 10.4h4.2" /></>,
    flask: <><path d="M6.5 2h3v4.5l3.2 6A1.6 1.6 0 0111.3 15H4.7a1.6 1.6 0 01-1.4-2.5L6.5 6.5z" /><path d="M5.4 10.5h5.2" /></>,
    truck: <><rect x="1.5" y="4.5" width="8" height="6.5" rx="1" /><path d="M9.5 7h2.8l2.2 2.6v1.4h-5z" /><circle cx="4.2" cy="12.8" r="1.3" /><circle cx="11.6" cy="12.8" r="1.3" /></>,
    badge: <><path d="M8 1.6l5.2 2v4.6c0 3.1-2.1 5.2-5.2 6.8-3.1-1.6-5.2-3.7-5.2-6.8V3.6z" /><path d="M5.8 8l1.6 1.6L10.4 6.4" /></>,
    search: <><circle cx="7" cy="7" r="4.2" /><path d="M10.2 10.2L14 14" /></>,
    clock: <><circle cx="8" cy="8" r="5.6" /><path d="M8 5v3.2l2.2 1.4" /></>,
    alert: <><path d="M8 2.2l6 11H2z" /><path d="M8 6.4v3M8 11.2v.1" /></>,
    plus: <><path d="M8 3.5v9M3.5 8h9" /></>,
    down: <><path d="M8 3v8M4.8 8.2L8 11.4l3.2-3.2" /><path d="M3 13h10" /></>,
    chev: <><path d="M6 4l4 4-4 4" /></>,
    leaf: <><path d="M3.5 12.5c0-5 4-9 9-9 0 5-4 9-9 9z" /><path d="M3.5 12.5L11 5" /></>,
    grid: <><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="9" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="2.5" y="9" width="4.5" height="4.5" rx="1" /><rect x="9" y="9" width="4.5" height="4.5" rx="1" /></>,
    bell: <><path d="M4 11V7.5a4 4 0 018 0V11l1.2 1.5H2.8z" /><path d="M6.6 14a1.6 1.6 0 002.8 0" /></>,
    check: <><path d="M3.5 8.4l3 3 6-6.4" /></>,
    moon: <><path d="M12.5 9.5A5 5 0 116.5 3.5a5.6 5.6 0 006 6z" /></>,
    sun: <><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {paths[name] ?? paths.grid}
    </svg>
  )
}

export function Badge({ text, tone }: { text: string; tone: Tone }) {
  return <span className={`bdg b-${tone}`}><span className="dot" />{text}</span>
}

function cellValue(c: Cell): JSX.Element {
  if (typeof c === 'string') return <>{c}</>
  return <Badge text={c.text} tone={c.badge} />
}

export function BlockView({ block }: { block: Block }) {
  if (block.kind === 'doc') {
    return (
      <div className="card">
        <div className="chead">
          <div>
            <h3>{block.title}</h3>
            <div className="sub">{block.sub}</div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Badge text={block.status.text} tone={block.status.tone} />
            <button className="btn">Open</button>
          </div>
        </div>
        <div className="pad">
          <div className="kv">
            {block.fields.map((f) => (
              <div key={f.k}>
                <div className="k">{f.k}</div>
                <div className="v">{f.v}</div>
              </div>
            ))}
          </div>
          <div className="docpage">
            <div className="h">{block.section.title} <Badge text={block.section.badge.text} tone={block.section.badge.tone} /></div>
            {block.section.body}
            {block.section.lines.map((l) => (
              <div className="sec" key={l.k}>
                <b>{l.k}</b>
                <span>{l.v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (block.kind === 'table') {
    return (
      <div className="card">
        <div className="chead">
          <div>
            <h3>{block.title}</h3>
            {block.sub ? <div className="sub">{block.sub}</div> : null}
          </div>
        </div>
        <table>
          <thead>
            <tr>{block.columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {block.rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => <td key={j}>{cellValue(c)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (block.kind === 'list') {
    return (
      <div className="card">
        <div className="chead">
          <div>
            <h3>{block.title}</h3>
            {block.sub ? <div className="sub">{block.sub}</div> : null}
          </div>
        </div>
        <div>
          {block.items.map((it, i) => (
            <div className="li" key={i}>
              <div className="thumb"><Icon name="file" size={12} /></div>
              <div className="grow">
                <div className="t">{it.title}</div>
                <div className="d">{it.detail}</div>
              </div>
              {it.badge ? <Badge text={it.badge.text} tone={it.badge.tone} /> : null}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (block.kind === 'kv') {
    return (
      <div className="card">
        <div className="chead">
          <div>
            <h3>{block.title}</h3>
            {block.sub ? <div className="sub">{block.sub}</div> : null}
          </div>
        </div>
        <div className="pad">
          <div className="kv">
            {block.items.map((f) => (
              <div key={f.k}>
                <div className="k">{f.k}</div>
                <div className="v">{f.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="chead">
        <div>
          <h3>{block.title}</h3>
          {block.sub ? <div className="sub">{block.sub}</div> : null}
        </div>
      </div>
      <div className="pad chips">
        {block.items.map((c) => <span className="chip" key={c}>{c}</span>)}
      </div>
    </div>
  )
}
