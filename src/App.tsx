import { useEffect, useRef, useState } from 'react'
import { WORKFLOWS, PLANT, COUNTS } from './data/workflows'
import type { Msg, Workflow } from './data/workflows'
import { BlockView, Badge, Icon } from './components/Blocks'

type Theme = 'light' | 'dark'

const RUNS = [
  { run: '128', workflow: 'Documents', started: '12:41', step: '3 of 4', status: 'Running', tone: 'info' as const },
  { run: '127', workflow: 'Production', started: '11:20', step: '4 of 4', status: 'Waiting on you', tone: 'warn' as const },
  { run: '126', workflow: 'Stock and dispatch', started: '09:05', step: '4 of 4', status: 'Completed', tone: 'ok' as const },
]

export default function App() {
  const [theme, setTheme] = useState<Theme>(() =>
    new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light',
  )
  const [activeId, setActiveId] = useState<string | null>(() => {
    const h = window.location.hash.replace('#', '')
    return WORKFLOWS.some((w) => w.id === h) ? h : null
  })
  const [extra, setExtra] = useState<Msg[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [decision, setDecision] = useState<string | null>(null)
  const [ask, setAsk] = useState('')
  const timer = useRef<number | null>(null)

  const wf: Workflow | null = WORKFLOWS.find((w) => w.id === activeId) ?? null

  useEffect(() => {
    if (!wf) return
    setStepIndex(0)
    setDecision(null)
    if (timer.current) window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      setStepIndex((i) => {
        if (i >= wf.steps.length) {
          if (timer.current) window.clearInterval(timer.current)
          return i
        }
        return i + 1
      })
    }, 700)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [wf?.id])

  function start(id: string) {
    setExtra([])
    setAsk('')
    setActiveId(id)
  }

  function submitAsk(e: React.FormEvent) {
    e.preventDefault()
    if (!wf || !ask.trim()) return
    const q = ask.trim()
    setAsk('')
    setExtra((m) => [...m, { from: 'md', text: q }])
    const reply = wf.reply
    window.setTimeout(() => setExtra((m) => [...m, { from: 'ai', text: reply }]), 700)
  }

  function decide(kind: 'primary' | 'secondary') {
    if (!wf) return
    setDecision(kind)
    setExtra((m) => [
      ...m,
      {
        from: 'ai',
        text:
          kind === 'primary'
            ? 'Done. ' + wf.approval.primary + ' is recorded against your name at 12:41, and the owners have been told. The run stays open until the record comes back signed.'
            : 'Held. Nothing has moved, and the decision is logged against your name so the plant can see why it is waiting.',
      },
    ])
  }

  const messages: Msg[] = wf ? [...wf.messages, ...extra] : []
  const showProgress = wf ? stepIndex >= 1 : false
  const showApproval = wf ? stepIndex >= wf.steps.length : false

  return (
    <div className={`app ${theme}`}>
      <div className="topbar">
        <div className="mark"><Icon name="leaf" size={17} /></div>
        <div>
          <div className="brandname">{PLANT.brand}</div>
          <div className="brandsub">{PLANT.product}</div>
        </div>
        <div className="search">
          <Icon name="search" size={13} />
          <span>Search batches, materials, invoices…</span>
        </div>
        <div className="fy">
          <div className="chip"><Icon name="grid" size={12} />{PLANT.unit}</div>
          <div className="chip">{PLANT.financialYear}</div>
          <button className="iconbtn" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Switch theme">
            <Icon name={theme === 'light' ? 'moon' : 'sun'} size={15} />
          </button>
          <div className="avatar">{PLANT.initials}</div>
          <div className="who">
            <b>{PLANT.user}</b>
            <span>Ayurvedic manufacturing</span>
          </div>
        </div>
      </div>

      <div className="panes">
        <div className="pane p-left">
          <div className="ph">
            <div>
              <h2>Workflows</h2>
              <div className="sub">Four runs the MD can start</div>
            </div>
            <div className="phr"><Icon name="plus" size={13} /></div>
          </div>
          <div className="pb">
            <div className="lbl2">Available</div>
            {WORKFLOWS.map((w) => (
              <button key={w.id} className={`wf ${activeId === w.id ? 'on' : ''}`} onClick={() => start(w.id)}>
                <div className="wic"><Icon name={w.icon} size={14} /></div>
                <div style={{ minWidth: 0, textAlign: 'left' }}>
                  <div className="t">{w.name}</div>
                  <div className="d">{w.blurb}</div>
                </div>
              </button>
            ))}

            {wf ? (
              <>
                <div className="lbl2" style={{ marginTop: 4 }}>This run</div>
                <div className="steps">
                  {wf.steps.map((s, i) => {
                    const state = i < stepIndex ? 'done' : i === stepIndex ? 'run' : 'todo'
                    return (
                      <div className={`step ${state}`} key={s.id}>
                        <div className="dot">{state === 'done' ? '✓' : ''}</div>
                        <div className="grow">
                          <div className="lbl">{s.label}</div>
                          <div className="note">{s.line}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="lbl2" style={{ marginTop: 4 }}>This run</div>
                <div className="steps">
                  <div className="step todo"><div className="dot" /><div className="grow"><div className="lbl">Pick a workflow to start</div><div className="note">four agents, four steps each</div></div></div>
                </div>
              </>
            )}

            <div className="recent">
              <div className="lbl2" style={{ marginBottom: 2 }}>Recent runs</div>
              <div className="li"><div className="grow"><div className="t">Documents · run 128</div><div className="d">12:41 · waiting on approval</div></div></div>
              <div className="li"><div className="grow"><div className="t">Production · run 127</div><div className="d">11:20 · QC release</div></div></div>
              <div className="li"><div className="grow"><div className="t">Stock and dispatch · run 126</div><div className="d">09:05 · completed</div></div></div>
            </div>
          </div>
        </div>

        <div className="pane p-mid">
          <div className="ph">
            <div>
              <h2>{wf ? wf.name : 'Ask or start a run'}</h2>
              <div className="sub">{wf ? 'Run 128 · ' + wf.blurb : 'The MD talks here; the plant answers from its own records'}</div>
            </div>
            <div className="phr"><div className="chip"><Icon name="clock" size={11} />{PLANT.asOf}</div></div>
          </div>

          <div className="pb">
            {!wf && (
              <>
                <div className="msg a">
                  <div className="av">AI</div>
                  <div className="bub">
                    Good morning. Four workflows are ready. Each one runs on the plant&apos;s own records and stops for your approval before anything is filed, sent or released.
                    <div className="mini">
                      <span>{COUNTS.documents} documents</span>
                      <span>{COUNTS.batches} batches</span>
                      <span>{COUNTS.orders} orders</span>
                      <span>{COUNTS.licences} licences</span>
                    </div>
                  </div>
                </div>
                <div className="card">
                  <div className="chead"><div><h3>Runs in flight</h3><div className="sub">3 today · newest first</div></div></div>
                  <table>
                    <thead><tr><th>Run</th><th>Workflow</th><th>Started</th><th>Step</th><th>Status</th></tr></thead>
                    <tbody>
                      {RUNS.map((r) => (
                        <tr key={r.run}>
                          <td>{r.run}</td><td>{r.workflow}</td><td>{r.started}</td><td>{r.step}</td>
                          <td><Badge text={r.status} tone={r.tone} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="card">
                  <div className="chead"><div><h3>Start a workflow</h3><div className="sub">The flow behind each one is a data file, so it can change</div></div></div>
                  <div>
                    {WORKFLOWS.map((w) => (
                      <div className="li" key={w.id}>
                        <div className="thumb"><Icon name={w.icon} size={12} /></div>
                        <div className="grow"><div className="t">{w.name}</div><div className="d">{w.blurb}</div></div>
                        <button className="btn" onClick={() => start(w.id)}>Start</button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {wf && (
              <>
                {messages.map((m, i) => (
                  <div className={`msg ${m.from === 'md' ? 'u' : 'a'}`} key={i}>
                    <div className="av">{m.from === 'md' ? PLANT.initials : 'AI'}</div>
                    <div className="bub">
                      {m.text}
                      {m.chips ? (
                        <div className="mini">{m.chips.map((c) => <span key={c}>{c}</span>)}</div>
                      ) : null}
                    </div>
                  </div>
                ))}

                {showProgress && (
                  <div className="chk">
                    <div className="t"><Icon name="search" size={12} />{wf.progress.title}</div>
                    <div className="rows">
                      {wf.progress.rows.map((r) => (
                        <div className="row" key={r.label}>
                          <b>{r.label}</b>
                          <span className={r.tone ? `tone-${r.tone}` : ''}>{r.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {showApproval && !decision && (
                  <div className="appr">
                    <div className="h"><Icon name="alert" size={12} />{wf.approval.title}</div>
                    <div className="d">{wf.approval.detail}</div>
                    <div className="row">
                      <button className="btn pri" onClick={() => decide('primary')}>{wf.approval.primary}</button>
                      <button className="btn" onClick={() => decide('secondary')}>{wf.approval.secondary}</button>
                      <span className="fine">{wf.approval.note}</span>
                    </div>
                  </div>
                )}

                {decision && (
                  <div className="appr done">
                    <div className="h"><Icon name="check" size={12} />
                      {decision === 'primary' ? wf.approval.primary : wf.approval.secondary} · recorded at 12:41
                    </div>
                    <div className="d">Logged against the Managing Director. The run stays open until the record comes back signed.</div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="askdock">
            <form className="askbar" onSubmit={submitAsk}>
              <span className="aipill">AI</span>
              <input
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
                placeholder={wf ? wf.askPlaceholder : 'Ask anything, or name a workflow to start…'}
                disabled={!wf}
              />
              <button className="btn pri" type="submit" disabled={!wf}>Ask</button>
            </form>
          </div>
        </div>

        <div className="pane p-right">
          <div className="ph">
            <div>
              <h2>Output</h2>
              <div className="sub">{wf ? wf.output.length + ' blocks · ' + wf.name : 'Approvals, documents and the state of the plant'}</div>
            </div>
            <div className="phr">
              <div className="tabs">
                {(wf ? wf.tabs : ['Approvals', 'Documents', 'Plant']).map((t, i) => (
                  <span key={t} className={i === 0 ? 'on' : ''}>{t}</span>
                ))}
              </div>
              <button className="btn"><Icon name="down" size={12} />Export</button>
            </div>
          </div>
          <div className="pb">
            {wf ? (
              wf.output.map((b, i) => <BlockView key={i} block={b} />)
            ) : (
              <>
                <div className="card">
                  <div className="chead"><div><h3>Waiting on you</h3><div className="sub">2 approvals · nothing is sent until you decide</div></div></div>
                  <div>
                    <div className="li">
                      <div className="thumb warn"><Icon name="alert" size={12} /></div>
                      <div className="grow"><div className="t">Chase the Ashwagandha CoA · GRN/2026/1188</div><div className="d">Blocks release of BATCH/2026/0142 · 1 day late</div></div>
                      <button className="btn pri">Approve</button>
                    </div>
                    <div className="li">
                      <div className="thumb warn"><Icon name="alert" size={12} /></div>
                      <div className="grow"><div className="t">Move 186 bottles of Maha Narayana Taila</div><div className="d">Expires 02-02-2027 · Distributor B</div></div>
                      <button className="btn pri">Approve</button>
                    </div>
                  </div>
                </div>
                <div className="card">
                  <div className="chead"><div><h3>Latest output</h3><div className="sub">From the last three runs</div></div></div>
                  <div>
                    <div className="li"><div className="thumb"><Icon name="file" size={12} /></div><div className="grow"><div className="t">BMR/0142 · batch record</div><div className="d">Opened 12:41 · signed by Production and QA</div></div></div>
                    <div className="li"><div className="thumb"><Icon name="badge" size={12} /></div><div className="grow"><div className="t">QC release note · BATCH/2026/0141</div><div className="d">Released 11:52 · 9 parameters in specification</div></div></div>
                    <div className="li"><div className="thumb"><Icon name="truck" size={12} /></div><div className="grow"><div className="t">Dispatch plan · 6 orders</div><div className="d">Built 09:10 · ₹4,62,900 across three channels</div></div></div>
                  </div>
                </div>
                <div className="card">
                  <div className="chead"><div><h3>What it reads</h3><div className="sub">Every answer names its source</div></div></div>
                  <div className="pad chips">
                    <span className="chip">Controlled documents</span>
                    <span className="chip">Batch records</span>
                    <span className="chip">QC results</span>
                    <span className="chip">Goods receipts</span>
                    <span className="chip">Licences</span>
                    <span className="chip">Orders</span>
                  </div>
                </div>
                <div className="card">
                  <div className="chead"><div><h3>The plant right now</h3><div className="sub">{PLANT.unit} · {PLANT.asOf}</div></div></div>
                  <div className="pad">
                    <div className="kv">
                      <div><div className="k">Batches in process</div><div className="v">6</div></div>
                      <div><div className="k">Awaiting QC</div><div className="v">3</div></div>
                      <div><div className="k">Expiring in 60 days</div><div className="v">6</div></div>
                      <div><div className="k">Open orders</div><div className="v">{COUNTS.orders}</div></div>
                      <div><div className="k">Documents missing</div><div className="v">3</div></div>
                      <div><div className="k">Licences due</div><div className="v">2</div></div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
