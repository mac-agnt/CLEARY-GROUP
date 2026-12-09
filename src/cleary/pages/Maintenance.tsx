import { useState } from "react";
import { Btn, Card, Chip, Drawer, Empty, Menu, SectionHead } from "../../components/ui";
import {
  acceptJob, addJobEvidence, approveJob, assignJob, canComplete, completeJob, contractor, eur, inDivision, needsManager, occ, pickWorker, prop, recordCost, setPolicy, setRole, startJob,
  useCleary, where, WORKERS,
} from "../store";
import type { Job, JobStatus, State } from "../types";
import { AgentStrip, BizHead, Demo, Fig, Gates, Ico, IC, KV, LogList, toneOf, useFocus } from "../ui";

/* Maintenance with no middleman: occupant reports, the coordinator routes it, the worker
   accepts and records cost, the policy approves routine spend, the manager sees only what
   is above the limit or safety-critical. */

const COLS: { id: JobStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "assigned", label: "Assigned" },
  { id: "accepted", label: "Accepted" },
  { id: "in-progress", label: "In progress" },
  { id: "awaiting-approval", label: "Awaiting approval" },
  { id: "completed", label: "Completed" },
];
const STATUS: Record<JobStatus, string> = { new: "New", assigned: "Assigned", accepted: "Accepted", "in-progress": "In progress", "awaiting-approval": "Awaiting approval", completed: "Completed" };

const PLANNED = [
  { id: "pm-1", title: "Fire alarm quarterly service", where: "Riverside House", due: "14 Dec 2026", who: "Brightwater Fire Systems", cycle: "Quarterly" },
  { id: "pm-2", title: "Emergency lighting test", where: "Oak Court", due: "18 Dec 2026", who: "Paddy Walsh", cycle: "Monthly" },
  { id: "pm-3", title: "Gutter clearing before January", where: "Mill House", due: "21 Dec 2026", who: "Paddy Walsh", cycle: "Twice a year" },
  { id: "pm-4", title: "Boiler service", where: "The Mews", due: "12 Jan 2027", who: "Tomás Byrne", cycle: "Annual" },
  { id: "pm-5", title: "Smoke alarm check in every room", where: "Oak Court", due: "19 Jan 2027", who: "Paddy Walsh", cycle: "Quarterly" },
  { id: "pm-6", title: "Legionella flush, unused outlets", where: "Riverside House", due: "26 Jan 2027", who: "Tomás Byrne", cycle: "Monthly" },
];

const jobsInView = (s: State) => s.jobs.filter((j) => inDivision(s, prop(s, j.propertyId)));

export default function Maintenance({ tab }: { tab: string }) {
  const s = useCleary();
  const jobs = jobsInView(s);
  const open = jobs.filter((j) => j.status !== "completed");
  const waiting = jobs.filter((j) => j.approvalNeeded);
  const sub = jobs.length
    ? `${open.length} open job${open.length === 1 ? "" : "s"}. ${waiting.length ? `${waiting.length} above the ${eur(s.policy.autoLimit)} routine limit wait${waiting.length === 1 ? "s" : ""} for you.` : "Nothing above the routine limit."}`
    : "No maintenance in this division.";
  const [sel, setSel] = useState<string | null>(null);
  useFocus("job", (id) => setSel(id));
  const job = s.jobs.find((j) => j.id === sel) || null;
  return (
    <div className="ui-page cg-page">
      <BizHead title="Maintenance" sub={sub} actions={<Btn variant="primary" onClick={() => setRole("occupant")}>Report as an occupant</Btn>} />
      {!jobs.length ? (
        <Empty title="No maintenance in this division" sub="Maintenance belongs to occupied buildings. Switch to All businesses or Kobe Living." />
      ) : (
        <>
          {tab === "live" && <Live onOpen={setSel} />}
          {tab === "dispatch" && <Dispatch onOpen={setSel} />}
          {tab === "approvals" && <Approvals onOpen={setSel} />}
          {tab === "planned" && <Planned />}
        </>
      )}
      <Drawer open={!!job} onClose={() => setSel(null)} title={job?.title || ""} sub={job ? `${where(s, job.propertyId, job.unitId)} · ${job.trade} · ${job.priority}` : ""} width={600}>
        {job && <JobDetail job={job} />}
      </Drawer>
    </div>
  );
}

function Tile({ j, onOpen }: { j: Job; onOpen: (id: string) => void }) {
  const s = useCleary();
  return (
    <button type="button" className="cg-tile" onClick={() => onOpen(j.id)} data-rec={j.id}>
      <b>{j.title}</b>
      <span>{where(s, j.propertyId, j.unitId)}</span>
      <div className="cg-row" style={{ gap: 6 }}>
        {j.priority !== "Routine" && <Chip tone={j.priority === "Safety" ? "bad" : "warn"}>{j.priority}</Chip>}
        <span>{j.worker || "Unassigned"}</span>
        <span style={{ marginLeft: "auto" }} className="cg-num">{eur(j.cost ?? j.estimate)}</span>
      </div>
    </button>
  );
}

/* ── Live jobs board ─────────────────────────────────────────────────── */
function Live({ onOpen }: { onOpen: (id: string) => void }) {
  const s = useCleary();
  const jobs = jobsInView(s);
  const done = jobs.filter((j) => j.status === "completed");
  const policy = done.filter((j) => j.approval?.mode === "policy");
  return (
    <div className="cg-stack">
      <div className="cg-figs">
        <Fig label="Open jobs" value={jobs.length - done.length} />
        <Fig label="Resolved without a manager" value={`${policy.length} of ${done.length}`} tone="ok" note={`Routine policy up to ${eur(s.policy.autoLimit)}`} />
        <Fig label="Awaiting approval" value={jobs.filter((j) => j.approvalNeeded).length} tone={jobs.some((j) => j.approvalNeeded) ? "warn" : undefined} />
        <Fig label="Spend this month" value={eur(done.reduce((t, j) => t + (j.cost || 0), 0))} />
      </div>
      <div className="cg-board">
        {COLS.map((c) => {
          const list = jobs.filter((j) => j.status === c.id);
          return (
            <div key={c.id} className="cg-col">
              <div className="cg-col-head"><span>{c.label}</span><span>{list.length}</span></div>
              {list.map((j) => <Tile key={j.id} j={j} onOpen={onOpen} />)}
            </div>
          );
        })}
      </div>
      <AgentStrip id="maint" />
    </div>
  );
}

/* ── Dispatch ────────────────────────────────────────────────────────── */
function Dispatch({ onOpen }: { onOpen: (id: string) => void }) {
  const s = useCleary();
  const [who, setWho] = useState("all");
  const [trade, setTrade] = useState("all");
  const jobs = jobsInView(s).filter((j) => j.status !== "completed" && (who === "all" || (who === "none" ? !j.worker : j.worker === who)) && (trade === "all" || j.trade === trade));
  const trades = Array.from(new Set(jobsInView(s).map((j) => j.trade)));
  const auto = s.policy.autoDispatch;
  return (
    <div className="cg-stack">
      <Card title="How jobs reach the team" meta={auto ? "Automatic" : "Job box"}
        actions={<Btn size="sm" variant="ghost" onClick={() => setPolicy({ autoDispatch: !auto }, `New maintenance jobs ${auto ? "now go to the job box" : "are now assigned automatically"}.`)}>{auto ? "Switch to job box" : "Switch to automatic"}</Btn>}>
        <p className="cg-muted" style={{ margin: 0 }}>
          {auto
            ? "Every new job is assigned the moment it is reported: the right trade first, then whoever has the fewest open jobs. It goes straight to their phone with the address, the occupant and the photo. They accept, start and mark it complete from there, and each step updates here and the occupant."
            : "New jobs wait in the job box. Whoever on the team takes one first gets it, from their phone. Anything left in the box by 10:00 is assigned automatically."}
        </p>
      </Card>
      <div className="cg-split is-even">
        {WORKERS.map((w) => {
          const mine = jobsInView(s).filter((j) => j.worker === w.name && j.status !== "completed");
          return (
            <Card key={w.name} title={w.name} meta={w.trades.join(", ")} actions={<Btn size="sm" variant="ghost" onClick={() => setRole("maint")}>Open their phone view</Btn>}>
              <KV rows={[["Open jobs", String(mine.length)], ["Next", mine[0] ? `${mine[0].title}, ${prop(s, mine[0].propertyId).name}` : "Nothing waiting"]]} />
            </Card>
          );
        })}
      </div>
      <Card pad={false} title="Jobs to dispatch" meta={`${jobs.length} shown`}
        actions={<div className="cg-row">
          <select className="cg-select" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Worker">
            <option value="all">Everyone</option>
            <option value="none">Unassigned</option>
            {WORKERS.map((w) => <option key={w.name} value={w.name}>{w.name}</option>)}
          </select>
          <select className="cg-select" value={trade} onChange={(e) => setTrade(e.target.value)} aria-label="Trade">
            <option value="all">All trades</option>
            {trades.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>}>
        {jobs.length ? (
          <ul className="cg-list">
            {jobs.map((j) => (
              <li key={j.id} data-rec={j.id}>
                <span className="cg-li-main is-click" style={{ cursor: "pointer" }} onClick={() => onOpen(j.id)}>
                  <b>{j.title}</b>
                  <span>{where(s, j.propertyId, j.unitId)} · {j.trade} · {j.worker || "Unassigned"} · {STATUS[j.status]}</span>
                </span>
                {j.status === "new" ? (
                  <Menu label="Assign" align="end" trigger={(o, t) => <Btn size="sm" variant="primary" onClick={t} aria-expanded={o}>Assign</Btn>}
                    items={WORKERS.map((w) => ({ label: `${w.name} (${w.trades.join(", ")})`, onSelect: () => assignJob(j.id, w.name) }))} />
                ) : (
                  <>
                    {j.status === "assigned" && (
                      <Menu label="Reassign" align="end" trigger={(o, t) => <Btn size="sm" variant="ghost" onClick={t} aria-expanded={o}>Reassign</Btn>}
                        items={WORKERS.filter((w) => w.name !== j.worker).map((w) => ({ label: `${w.name} (${w.trades.join(", ")})`, onSelect: () => assignJob(j.id, w.name) }))} />
                    )}
                    <Btn size="sm" onClick={() => onOpen(j.id)}>Open</Btn>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : <div style={{ padding: 16 }}><Empty title="Nothing to dispatch" sub="Change the filters to see more." /></div>}
      </Card>
    </div>
  );
}

/* ── Approvals ───────────────────────────────────────────────────────── */
function Approvals({ onOpen }: { onOpen: (id: string) => void }) {
  const s = useCleary();
  const jobs = jobsInView(s);
  const waiting = jobs.filter((j) => j.approvalNeeded);
  const byPolicy = jobs.filter((j) => j.approval?.mode === "policy");
  return (
    <div className="cg-stack">
      <Card title="Approval policy" meta="Set in Settings › Approval rules">
        <Gates items={[
          { id: "r", label: `Routine repairs up to ${eur(s.policy.autoLimit)}: approved by the policy, worker proceeds`, done: true, owner: "No manager involvement" },
          { id: "a", label: `Anything above ${eur(s.policy.autoLimit)}: management approval before work or spend`, done: true, owner: "Damien Cleary or Aoife Brennan" },
          { id: "s", label: "Safety-critical issues: always escalated, whatever the cost", done: s.policy.safetyEscalates, owner: "Operations manager" },
        ]} />
      </Card>
      <SectionHead title="Waiting for a manager" meta={`${waiting.length}`} />
      {!waiting.length && <Empty title="Nothing waiting" sub="Every job is within the routine limit or already approved." />}
      {waiting.map((j) => (
        <Card key={j.id}>
          <div className="cg-split" data-rec={j.id}>
            <div className="cg-stack">
              <div className="cg-row">
                <h3 className="cg-h3 cg-grow">{j.title}</h3>
                <Chip tone={j.priority === "Safety" ? "bad" : "warn"}>{j.priority}</Chip>
                <span className="cg-amt">{eur(j.cost ?? j.estimate)}</span>
              </div>
              <p className="cg-muted">{where(s, j.propertyId, j.unitId)}{j.quoteFrom ? ` · quotation from ${contractor(s, j.quoteFrom)?.name || j.quoteFrom}` : j.worker ? ` · ${j.worker}` : ""}</p>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--body)", lineHeight: 1.5 }}>{j.report}</p>
              <div className="cg-band is-warn">
                <span className="cg-band-ico"><Ico d={IC.warn} /></span>
                <p>{needsManager(s, j) && (j.cost ?? j.estimate) > s.policy.autoLimit ? `${eur(j.cost ?? j.estimate)} is above the ${eur(s.policy.autoLimit)} routine limit.` : "Safety-critical, so it always comes to a manager."} Approving here records who approved and why.</p>
              </div>
              <div className="cg-row is-end">
                <Btn variant="ghost" onClick={() => onOpen(j.id)}>Details</Btn>
                <Btn variant="primary" onClick={() => approveJob(j.id)}>{j.quoteFrom ? "Approve quotation" : "Approve spend"}</Btn>
              </div>
            </div>
            <LogList events={s.log.filter((e) => e.ref?.kind === "job" && e.ref.id === j.id)} />
          </div>
        </Card>
      ))}
      <Card pad={false} title="Approved by the policy" meta="No manager was involved">
        {byPolicy.length ? (
          <ul className="cg-list">
            {byPolicy.map((j) => (
              <li key={j.id} className="is-click" onClick={() => onOpen(j.id)}>
                <span className="cg-li-main"><b>{j.title}</b><span>{where(s, j.propertyId, j.unitId)} · {j.worker} · {j.approval?.at}</span></span>
                <span className="cg-li-amt">{eur(j.cost || 0)}</span>
                <Chip tone={toneOf(j.status)}>{STATUS[j.status]}</Chip>
              </li>
            ))}
          </ul>
        ) : <div style={{ padding: 16 }}><Empty title="None yet" sub="Routine jobs approved by the policy show here." /></div>}
      </Card>
    </div>
  );
}

/* ── Planned maintenance ─────────────────────────────────────────────── */
function Planned() {
  const s = useCleary();
  const names = s.properties.filter((p) => inDivision(s, p)).map((p) => p.name);
  const list = PLANNED.filter((p) => names.includes(p.where));
  return (
    <Card pad={false} title="Planned maintenance" meta="Scheduled checks keep reactive jobs down" actions={<Demo>Sample schedule</Demo>}>
      {list.length ? (
        <table className="cg-table">
          <thead><tr><th>Check</th><th>Property</th><th>Due</th><th>Cycle</th><th>Who</th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}><td><b>{p.title}</b></td><td>{p.where}</td><td>{p.due}</td><td>{p.cycle}</td><td>{p.who}</td></tr>
            ))}
          </tbody>
        </table>
      ) : <div style={{ padding: 16 }}><Empty title="No planned checks here" sub="Switch to All businesses or Kobe Living." /></div>}
    </Card>
  );
}

/* ── One job: every step, in place ───────────────────────────────────── */
export function JobDetail({ job }: { job: Job }) {
  const s = useCleary();
  const [cost, setCost] = useState(job.cost !== undefined ? String(job.cost) : "");
  const [mat, setMat] = useState(job.materials || "");
  const o = job.occupantId ? occ(s, job.occupantId) : null;
  return (
    <div className="cg-stack">
      <div className="cg-row">
        <Chip tone={toneOf(job.status)}>{STATUS[job.status]}</Chip>
        {job.approval && <Chip tone="ok">{job.approval.mode === "policy" ? "Approved by policy" : `Approved by ${job.approval.by}`}</Chip>}
      </div>
      <KV rows={[
        ["Reported", `${job.reportedAt}${o ? " by " + o.name : ""}`],
        ["Worker", job.worker || "Not assigned"],
        ["Estimate", eur(job.estimate)],
        ["Cost recorded", job.cost !== undefined ? `${eur(job.cost)}${job.materials ? " · " + job.materials : ""}` : "Not yet"],
        ["Evidence", job.evidence.length ? job.evidence.join(", ") : "None yet"],
      ]} />
      <p style={{ margin: 0, fontSize: 13.5, color: "var(--body)", lineHeight: 1.5 }}>{job.report}</p>
      {job.status === "new" && (
        <div className="cg-row is-end">
          {WORKERS.map((w) => <Btn key={w.name} size="sm" variant={w.name === pickWorker(s, job.trade) ? "primary" : "secondary"} onClick={() => assignJob(job.id, w.name)}>Assign {w.name.split(" ")[0]}</Btn>)}
        </div>
      )}
      {job.status === "assigned" && <div className="cg-row is-end"><Btn variant="primary" onClick={() => acceptJob(job.id)}>Accept as {job.worker?.split(" ")[0]}</Btn></div>}
      {job.status === "accepted" && <div className="cg-row is-end"><Btn variant="primary" onClick={() => startJob(job.id)}>Start job</Btn></div>}
      {job.status === "in-progress" && (
        <>
          {job.cost === undefined && (
            <div className="cg-fields">
              <label className="cg-field">Cost (€)<input inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value.replace(/[^\d.]/g, ""))} placeholder="15" /></label>
              <label className="cg-field">Materials<input value={mat} onChange={(e) => setMat(e.target.value)} placeholder="What was used" /></label>
            </div>
          )}
          <div className="cg-row is-end">
            {job.cost === undefined && <Btn disabled={!cost} onClick={() => recordCost(job.id, Number(cost), mat || "Labour only")}>Record cost</Btn>}
            {job.evidence.length === 0 && <Btn onClick={() => addJobEvidence(job.id, "after-photo.jpg")}>Add completion photo</Btn>}
            <Btn variant="primary" disabled={!canComplete(s, job)} onClick={() => completeJob(job.id)}>Mark complete</Btn>
          </div>
          {!canComplete(s, job) && <p className="cg-note">To complete: record the cost (the policy approves routine spend), and add a completion photo.</p>}
        </>
      )}
      {job.status === "awaiting-approval" && (
        <div className="cg-row is-end"><Btn variant="primary" onClick={() => approveJob(job.id)}>{job.quoteFrom ? "Approve quotation" : "Approve spend"}</Btn></div>
      )}
      <SectionHead title="Updates" />
      <ol className="cg-timeline">
        {job.comms.map((c, i) => <li key={i}><b>{c.who}</b><span>{c.at}</span><p>{c.text}</p></li>)}
      </ol>
      <p className="cg-note"><Demo>Simulated</Demo> Messages to occupants and workers are shown here only; nothing is sent.</p>
    </div>
  );
}
