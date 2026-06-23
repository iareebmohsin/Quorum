import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import '../styles/landing.css'

const CONSOLE_HREF = '/console' as const

export function LandingPage() {
  useDocumentTitle('Agents propose, people approve')
  useEffect(() => {
    document.body.classList.add('landing')
    return () => document.body.classList.remove('landing')
  }, [])

  return (
    <div className="landing">
      <LandingNav />
      <div className="hero-wrap">
        <div className="spotlight" aria-hidden="true" />
        <main className="wrap">
          <Hero />
        </main>
      </div>
      <main className="wrap">
        <Pipeline />
        <Surfaces />
        <Guards />
        <Providers />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}

function LandingNav() {
  return (
    <nav className="top" aria-label="Site">
      <div className="wrap inner">
        <a href="/" className="brand" aria-label="Quorum home">
          <span className="brand-mark" />
          <span className="brand-name">Quorum</span>
        </a>
        <ul>
          <li><a href="#pipeline">How it works</a></li>
          <li><a href="#surfaces">Console</a></li>
          <li><a href="#guards">Safeguards</a></li>
          <li><a href="#providers">Models</a></li>
          <li><Link to="/docs">Docs</Link></li>
        </ul>
        <div className="right">
          <a href={CONSOLE_HREF} className="btn primary sm">Open console</a>
        </div>
      </div>
    </nav>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div>
        <span className="pill"><span className="tag">NEW</span> Runs resume from any checkpoint after a crash</span>
        <h1>
          Agents do the work.
          <br />
          <em>People</em> make the call.
        </h1>
        <p className="lede">
          Quorum runs a team of specialised AI agents through a fixed pipeline, pauses before
          anything irreversible, and waits for a human to approve. Every token, tool call and
          decision lands in an audit log your security team will accept.
        </p>
        <div className="hero-cta">
          <a href={CONSOLE_HREF} className="btn primary">Open the console</a>
          <a href="#pipeline" className="btn">See how a run works</a>
        </div>
        <div className="hero-facts" aria-label="At a glance">
          <div><div className="k">Agents per run</div><div className="v">5</div></div>
          <div><div className="k">Connectors</div><div className="v">8</div></div>
          <div><div className="k">Human gates</div><div className="v">1 per run</div></div>
          <div><div className="k">Licence</div><div className="v">Apache 2.0</div></div>
        </div>
      </div>
      <ConsolePreview />
    </section>
  )
}

/* A run record in the platform's own terms: six stages, one gate, per-stage cost. */
function ConsolePreview() {
  return (
    <div className="preview">
      <div className="ledger" role="figure" aria-label="Example run in the console">
        <div className="chrome">
          <span className="traffic"><i /><i /><i /></span>
          <span className="url">quorum.local/console/runs/8k42n</span>
        </div>
        <div className="head">
          <div className="id">Stripe, expansion lead<small>sales_ops · run 8k42n · checkpoint 14</small></div>
          <span className="badge amber">● awaiting approval</span>
        </div>
        <div className="kpis">
          <div><div className="k">Cost</div><div className="v gold">$0.18</div></div>
          <div><div className="k">Wall time</div><div className="v">12.4s</div></div>
          <div><div className="k">Hops</div><div className="v">8</div></div>
          <div><div className="k">Judge</div><div className="v">9.1</div></div>
        </div>
        <ol className="steps">
          <Step state="done" stage="Qualify" note="Supervisor routed to researcher" cost="$0.004" />
          <Step state="done" stage="Research" note="3 sources fetched through MCP" cost="$0.031" />
          <Step state="done" stage="Analyze" note="ICP score 8.6 of 10, one risk flag" cost="$0.019" />
          <Step state="done" stage="Propose" note="Proposal drafted, CRM upsert prepared" cost="$0.027" />
          <Step state="wait" stage="Approve" note="Waiting for manager-1" cost="" current />
          <Step state="todo" stage="Execute" note="Write to CRM, send email to pinned recipient" cost="" />
        </ol>
        <div className="gate">
          <p>Nothing leaves the system until someone says yes.</p>
          <div className="btns">
            <span className="btn sm">Reject</span>
            <span className="btn sm primary">Approve</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Step({ state, stage, note, cost, current }: { state: 'done' | 'wait' | 'todo'; stage: string; note: string; cost: string; current?: boolean }) {
  return (
    <li className={`step${current ? ' current' : ''}`}>
      <span className={`mark ${state}`} aria-hidden="true">{state === 'done' ? '✓' : ''}</span>
      <span className="stage">{stage}<small>{note}</small></span>
      <span className="cost">{cost}</span>
    </li>
  )
}

function Pipeline() {
  return (
    <section id="pipeline">
      <div className="section-eyebrow">How a run works</div>
      <h2>One fixed pipeline. One place a person can stop it.</h2>
      <p className="intro">
        Every workflow moves through the same stages in the same order. A supervisor decides who
        works next, specialists do one bounded job each, and the run checkpoints to Postgres after
        every step so it can resume anywhere.
      </p>
      <div className="pipeline">
        <div className="stage-card">
          <div className="n">1</div>
          <h3>Route</h3>
          <p>The supervisor emits a structured routing decision. It never calls tools itself, so routing stays deterministic and reviewable.</p>
        </div>
        <div className="stage-card">
          <div className="n">2</div>
          <h3>Work</h3>
          <p>Researcher, analyzer and executor reach the outside world only through the Model Context Protocol, so tools swap without touching agent code.</p>
        </div>
        <div className="stage-card">
          <div className="n">3</div>
          <h3>Gate</h3>
          <p>The run pauses before anything irreversible. A person approves or rejects from the console, a webhook, or a Slack button.</p>
        </div>
        <div className="stage-card">
          <div className="n">4</div>
          <h3>Record</h3>
          <p>The action runs with retries, circuit breakers and a budget ceiling. Tokens, cost and outcomes land in an append-only audit log.</p>
        </div>
      </div>
    </section>
  )
}

function Surfaces() {
  const items: { to: string; title: string; body: string; glyph: string }[] = [
    { to: '/console/runs', title: 'Live runs', body: 'Every run with its stage, status, cost and tokens, refreshed as agents move.', glyph: '▶' },
    { to: '/console/approvals', title: 'Approvals', body: 'The queue of proposals waiting for a decision, with the summary and the evidence.', glyph: '✓' },
    { to: '/console/cost', title: 'Cost', body: 'Spend by workflow, by agent and by run, measured against the budget guard.', glyph: '$' },
    { to: '/console/audit', title: 'Audit log', body: 'Who did what, when, with which tool. Append-only, exportable.', glyph: '≡' },
    { to: '/console/memory', title: 'Memory', body: 'Semantic memory in pgvector, searchable and deletable per entry.', glyph: '◆' },
    { to: '/console/evals', title: 'Evaluations', body: 'LLM-as-judge scores per run, so quality drift shows up before customers notice.', glyph: '★' },
  ]
  return (
    <section id="surfaces">
      <div className="section-eyebrow">The console</div>
      <h2>Operate it, do not just run it.</h2>
      <p className="intro">Thirteen views over the same run data. These are the six you will open every day.</p>
      <div className="surfaces">
        {items.map((it) => (
          <a key={it.to} href={it.to} className="surface">
            <div className="ico" aria-hidden="true">{it.glyph}</div>
            <div className="t">{it.title}</div>
            <p>{it.body}</p>
            <div className="path">{it.to}</div>
          </a>
        ))}
      </div>
    </section>
  )
}

function Guards() {
  const guards = [
    ['PII redaction', 'Emails, phone numbers and identifiers are masked before any text reaches a model.'],
    ['Prompt injection guard', 'Untrusted tool output is quarantined and labelled so it cannot issue instructions.'],
    ['SSRF protection', 'Outbound fetches refuse private ranges, metadata endpoints and redirects to them.'],
    ['Budget guard', 'A dollar ceiling per run. Exceed it and the run stops instead of the invoice growing.'],
    ['Circuit breakers', 'Retry with backoff, then open the breaker, so one flaky CRM cannot stall the fleet.'],
    ['Outbound allowlist', 'Executors only send email to pinned recipients. No surprise messages to real customers.'],
  ]
  return (
    <section id="guards">
      <div className="section-eyebrow">Safeguards</div>
      <h2>Defence in depth, switched on by default.</h2>
      <div className="guards">
        {guards.map(([title, body]) => (
          <div key={title} className="guard">
            <div>
              <b>{title}</b>
              <span>{body}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Providers() {
  return (
    <section id="providers">
      <div className="section-eyebrow">Models</div>
      <h2>Bring the model you already pay for, or none at all.</h2>
      <div className="providers">
        <div>
          <p className="intro" style={{ marginTop: 0 }}>
            One factory builds every agent&apos;s model from configuration. Switch providers with two
            environment variables and no code change.
          </p>
          <ul>
            <li><i>✓</i> Any OpenAI-compatible endpoint, including hosted open-weight models</li>
            <li><i>✓</i> Anthropic Claude</li>
            <li><i>✓</i> A local Ollama daemon for air-gapped sites</li>
            <li><i>✓</i> A fast model for routing and a strong model for analysis</li>
          </ul>
        </div>
        <pre className="codeblock">{`# .env
LLM_PROVIDER=openai
OPENAI_BASE_URL=https://api.groq.com/openai/v1
OPENAI_MODEL=openai/gpt-oss-20b          `}<span className="c"># routing, research</span>{`
OPENAI_MODEL_STRONG=openai/gpt-oss-120b  `}<span className="c"># analysis, proposals</span>{`
BUDGET_LIMIT_USD=5.0`}</pre>
      </div>
    </section>
  )
}

function CallToAction() {
  return (
    <section>
      <div className="cta">
        <div>
          <h2>Start a run and watch it stop for you.</h2>
          <p>Trigger the sales pipeline on any company name, then approve it from the console.</p>
        </div>
        <a href={CONSOLE_HREF} className="btn primary">Open the console</a>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="wrap">
      <div>
        <Link to="/docs">Documentation</Link>
        <Link to="/architecture">Architecture</Link>
        <a href="/api/docs" target="_blank" rel="noopener noreferrer">API reference</a>
      </div>
      <div>Quorum · self-hosted · Apache 2.0</div>
    </footer>
  )
}
