import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { RunSalesOpsDialog } from '../components/RunSalesOpsDialog'
import { useRecentRuns, useRunDetail } from '../api/hooks'
import type { RecentRun, RunDetail } from '../api/client'

const STAGES = ['qualify', 'research', 'analyze', 'propose', 'approve', 'execute'] as const
type Stage = (typeof STAGES)[number]
type StageState = 'done' | 'active' | 'todo' | 'failed'

const STAGE_LABEL: Record<Stage, string> = {
  qualify: 'Qualify',
  research: 'Research',
  analyze: 'Analyze',
  propose: 'Propose',
  approve: 'Approve',
  execute: 'Execute',
}
const STAGE_WHO: Record<Stage, string> = {
  qualify: 'supervisor',
  research: 'researcher',
  analyze: 'analyzer',
  propose: 'executor',
  approve: 'human',
  execute: 'executor',
}

function stageStates(run: RunDetail | undefined, status: string): Record<Stage, StageState> {
  const s = status.toLowerCase()
  const out = {} as Record<Stage, StageState>
  if (s === 'completed' || s === 'done' || s === 'success') {
    for (const st of STAGES) out[st] = 'done'
    return out
  }
  let activeIdx = 4 // approve
  if (s === 'pending_approval' || s === 'awaiting_approval') activeIdx = 4
  else {
    const cur = (run?.current_stage ?? '').toLowerCase()
    const idx = STAGES.indexOf(cur as Stage)
    activeIdx = idx >= 0 ? idx : s === 'failed' || s === 'error' ? 1 : 0
  }
  STAGES.forEach((st, i) => {
    if (i < activeIdx) out[st] = 'done'
    else if (i === activeIdx) out[st] = s === 'failed' || s === 'error' || s === 'rejected' ? 'failed' : 'active'
    else out[st] = 'todo'
  })
  return out
}

function statusBadge(status: string) {
  const s = status.toLowerCase()
  if (s === 'completed' || s === 'done' || s === 'success') return <span className="badge emerald">● completed</span>
  if (s === 'pending_approval' || s === 'awaiting_approval') return <span className="badge amber">● awaiting approval</span>
  if (s === 'failed' || s === 'error') return <span className="badge red">● failed</span>
  if (s === 'rejected') return <span className="badge red">● rejected</span>
  if (s === 'running' || s === 'in_progress') return <span className="badge blue">● running</span>
  return <span className="badge">● {status}</span>
}

function shortId(id: string) {
  return id.split('-')[0]
}

function fmtTime(iso: string | null) {
  if (!iso) return '-'
  const d = new Date(iso)
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function duration(a: string | null, b: string | null) {
  if (!a) return '-'
  const end = b ? new Date(b).getTime() : Date.now()
  const ms = Math.max(0, end - new Date(a).getTime())
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`
  return `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`
}

function companyOf(run: RunDetail | undefined) {
  const c = run?.lead_data && (run.lead_data as Record<string, unknown>).company_name
  return typeof c === 'string' && c ? c : null
}

export function LiveRunsView() {
  const qc = useQueryClient()
  const runsQ = useRecentRuns(25)
  const runs = useMemo(() => runsQ.data ?? [], [runsQ.data])
  const [selected, setSelected] = useState<string | null>(null)
  const [runOpen, setRunOpen] = useState(false)

  useEffect(() => {
    if (!selected && runs.length > 0) setSelected(runs[0].run_id)
  }, [runs, selected])

  const detailQ = useRunDetail(selected)
  const selectedRun = runs.find((r) => r.run_id === selected)
  const live = runs.filter((r) => ['running', 'in_progress', 'pending_approval'].includes(r.status.toLowerCase())).length

  return (
    <section className="view active" data-screen-label="Live runs">
      <div className="page-head">
        <div className="row">
          <div>
            <h1>Live runs</h1>
            <p className="sub">
              Every run of every workflow, newest first. Refreshes on its own every few seconds.
            </p>
          </div>
          <div className="actions">
            <button className="btn sm" onClick={() => qc.invalidateQueries({ queryKey: ['metrics', 'runs'] })}>
              Refresh
            </button>
            <button className="btn sm primary" onClick={() => setRunOpen(true)}>
              + Start a run
            </button>
          </div>
        </div>
      </div>

      <div className="page-body">
        <div className="kpi-strip runs-kpis">
          <Kpi label="Runs" value={String(runs.length)} hint="in the recent window" />
          <Kpi label="Live now" value={String(live)} hint="running or waiting for a decision" tone={live > 0 ? 'amber' : undefined} />
          <Kpi label="Completed" value={String(runs.filter((r) => r.status.toLowerCase() === 'completed').length)} hint="reached execute" tone="emerald" />
          <Kpi label="Spend" value={`$${runs.reduce((a, r) => a + Number(r.total_cost_usd ?? 0), 0).toFixed(3)}`} hint="across listed runs" />
          <Kpi label="Tokens" value={runs.reduce((a, r) => a + Number(r.total_tokens ?? 0), 0).toLocaleString()} hint="input plus output" />
        </div>

        <div className="runs-layout">
          <div className="panel">
            <div className="panel-head">
              <div className="title">Runs</div>
              <div className="actions">{runsQ.isFetching ? 'refreshing' : `${runs.length} shown`}</div>
            </div>
            <div className="panel-body flush">
              {runsQ.isError && (
                <div className="runs-empty">Sign in to load runs. The API needs a bearer token.</div>
              )}
              {!runsQ.isError && runs.length === 0 && (
                <div className="runs-empty">No runs yet. Start one with the button above.</div>
              )}
              {runs.length > 0 && (
                <ul className="run-list">
                  {runs.map((r) => (
                    <RunRow key={r.run_id} run={r} active={r.run_id === selected} onSelect={() => setSelected(r.run_id)} />
                  ))}
                </ul>
              )}
            </div>
          </div>

          <RunDetailPanel run={selectedRun} detail={detailQ.data} loading={detailQ.isLoading} />
        </div>
      </div>

      <RunSalesOpsDialog open={runOpen} onClose={() => setRunOpen(false)} />
    </section>
  )
}

function Kpi({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: 'amber' | 'emerald' }) {
  const color = tone === 'amber' ? 'var(--blue-5)' : tone === 'emerald' ? 'var(--emerald-4)' : undefined
  return (
    <div className="kpi">
      <span className="label">{label}</span>
      <span className="val" style={color ? { color } : undefined}>{value}</span>
      <span className="delta">{hint}</span>
    </div>
  )
}

function RunRow({ run, active, onSelect }: { run: RecentRun; active: boolean; onSelect: () => void }) {
  return (
    <li>
      <button className={`run-row${active ? ' active' : ''}`} onClick={onSelect}>
        <div className="run-row-main">
          <span className="run-id mono">{shortId(run.run_id)}</span>
          <span className="run-wf">{run.workflow_type}</span>
          {statusBadge(run.status)}
        </div>
        <div className="run-row-meta mono">
          <span>{fmtTime(run.created_at)}</span>
          <span>{duration(run.created_at, run.completed_at)}</span>
          <span>${Number(run.total_cost_usd ?? 0).toFixed(3)}</span>
        </div>
      </button>
    </li>
  )
}

function RunDetailPanel({ run, detail, loading }: { run?: RecentRun; detail?: RunDetail; loading: boolean }) {
  if (!run) {
    return (
      <div className="panel">
        <div className="panel-body runs-empty">Select a run to see its stages.</div>
      </div>
    )
  }
  const states = stageStates(detail, detail?.status ?? run.status)
  const company = companyOf(detail)
  const proposal = detail?.proposal ?? null
  const summary =
    proposal && typeof proposal.executive_summary === 'string' ? (proposal.executive_summary as string) : null
  const errors = detail?.errors ?? []

  return (
    <div className="panel run-detail">
      <div className="panel-head">
        <div className="title">
          <span className="run-title">{company ?? run.workflow_type}</span>
          <span className="mono text-muted">{shortId(run.run_id)}</span>
        </div>
        <div className="actions">{statusBadge(detail?.status ?? run.status)}</div>
      </div>
      <div className="panel-body">
        <div className="run-facts">
          <Fact k="Workflow" v={run.workflow_type} />
          <Fact k="Started" v={fmtTime(run.created_at)} />
          <Fact k="Duration" v={duration(run.created_at, detail?.completed_at ?? run.completed_at)} />
          <Fact k="Cost" v={`$${Number(detail?.total_cost_usd ?? run.total_cost_usd ?? 0).toFixed(4)}`} gold />
          <Fact k="Tokens" v={Number(detail?.total_tokens ?? run.total_tokens ?? 0).toLocaleString()} />
        </div>

        <div className="stage-track" aria-label="Pipeline stages">
          {STAGES.map((st, i) => (
            <div key={st} className={`stage ${states[st]}`}>
              <div className="stage-dot">{states[st] === 'done' ? '✓' : states[st] === 'failed' ? '!' : i + 1}</div>
              <div className="stage-name">{STAGE_LABEL[st]}</div>
              <div className="stage-who mono">{STAGE_WHO[st]}</div>
            </div>
          ))}
        </div>

        {loading && <div className="runs-empty">Loading run detail</div>}

        {states.approve === 'active' && (
          <div className="run-note amber">
            This run is waiting at the approval gate. Open Approvals to approve or reject the proposal.
          </div>
        )}
        {summary && (
          <div className="run-note">
            <div className="run-note-k">Proposal summary</div>
            <p>{summary}</p>
          </div>
        )}
        {errors.length > 0 && (
          <div className="run-note red">
            <div className="run-note-k">Errors</div>
            <ul>
              {errors.map((e, i) => (
                <li key={i} className="mono">{String(e)}</li>
              ))}
            </ul>
          </div>
        )}
        {detail && (
          <details className="run-raw">
            <summary>Raw run record</summary>
            <pre className="mono">{JSON.stringify(detail, null, 2)}</pre>
          </details>
        )}
      </div>
    </div>
  )
}

function Fact({ k, v, gold }: { k: string; v: string; gold?: boolean }) {
  return (
    <div className="fact">
      <div className="fact-k">{k}</div>
      <div className={`fact-v${gold ? ' gold' : ''}`}>{v}</div>
    </div>
  )
}
