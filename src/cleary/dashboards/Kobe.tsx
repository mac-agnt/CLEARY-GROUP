import { useState } from "react";
import { Btn, Card, Check } from "../../components/ui";
import { PEOPLE } from "../fixtures";
import {
  APPLICANT_STAGES, WORKERS, approvals, approveJob, approveReminder, assignJob, canComplete, completeJob, confirmMoveIn, escalateReminder, eur,
  moveApplicant, moveInGate, navigate, needsManager, openRef, prop, received, rent, toggleHandover, useCleary, where,
} from "../store";
import type { Job, State } from "../types";
import { Bar, Ico, IC, LABEL, RefLink, Tag, toneOf } from "../ui";
import "./dashboards.css";

/* C. Kobe Living operations. The homes people live in today: the repair queue is
   the spine of the page, with what occupants are saying, who is moving in and
   how full each house is beside it. */

const RANK: Record<string, number> = { "awaiting-approval": 0, new: 1, assigned: 2, accepted: 3, "in-progress": 4, completed: 9 };
const prioTone = (p: Job["priority"]) => (p === "Safety" ? "bad" : p === "Urgent" ? "warn" : "neutral");
const suggest = (j: Job) => WORKERS.find((w) => w.trades.includes(j.trade))?.name || PEOPLE.maint.name;

export default function Kobe() {
  const s = useCleary();
  const homes = s.properties.filter((p) => p.division === "kobe");
  const homeIds = new Set(homes.map((p) => p.id));
  const jobs = s.jobs.filter((j) => homeIds.has(j.propertyId)).sort((a, b) => (RANK[a.status] ?? 5) - (RANK[b.status] ?? 5));
  const live = jobs.filter((j) => j.status !== "completed");
  const done = jobs.filter((j) => j.status === "completed");
  const units = s.units.filter((u) => homeIds.has(u.propertyId));
  const filled = units.filter((u) => u.occupantId).length;
  const [open, setOpen] = useState<string | null>(live.find((j) => j.status === "new")?.id || null);

  return (
    <div className="cgd">
      <div className="cgd-bar">
        <p>
          {filled} of {units.length} rooms occupied across {homes.length} homes. {live.length} repair{live.length === 1 ? "" : "s"} open, {live.filter((j) => j.approvalNeeded).length} waiting for a manager, {live.filter((j) => !j.worker).length} unassigned.
        </p>
        <Btn size="sm" variant="ghost" onClick={() => navigate({ page: "Biz", biz: "maint", tab: "dispatch" })}>
          Open dispatch
        </Btn>
      </div>

      <div className="cgd-main">
        <div className="cgd-col">
          <Card pad={false} title="Live maintenance queue" meta="Newest problems and anything waiting on a decision first">
            {live.length ? (
              <ul className="cgd-q">
                {live.map((j) => {
                  const isOpen = open === j.id;
                  return (
                    <li key={j.id} className={isOpen ? "is-open" : undefined}>
                      <button type="button" className="cgd-q-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : j.id)}>
                        <span className="cgd-q-kind">
                          <Tag tone={prioTone(j.priority)}>{j.priority}</Tag>
                        </span>
                        <span className="cgd-q-main">
                          <b>{j.title}</b>
                          <span>
                            {where(s, j.propertyId, j.unitId)}. {j.worker ? `With ${j.worker}` : "Unassigned"}. Reported {j.reportedAt}.
                          </span>
                        </span>
                        <span className="cgd-q-amt">{eur(j.cost ?? j.estimate)}</span>
                        <Tag tone={j.status === "new" ? "warn" : toneOf(j.status)}>{LABEL[j.status === "accepted" ? "accepted_job" : j.status]}</Tag>
                        <span className="cgd-q-chev">
                          <Ico d="M9 6l6 6-6 6" size={14} sw={2} />
                        </span>
                      </button>
                      {isOpen && <JobBody s={s} j={j} />}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="cgd-empty">No open repairs.</p>
            )}
            {done.length > 0 && (
              <p className="cgd-empty" style={{ borderTop: "1px solid var(--border)" }}>
                Resolved:{" "}
                {done.map((j, i) => (
                  <span key={j.id}>
                    {i ? ", " : ""}
                    <RefLink r={{ kind: "job", id: j.id }}>{j.title.toLowerCase()}</RefLink> ({where(s, j.propertyId, j.unitId)}, {eur(j.cost || 0)})
                  </span>
                ))}
                .
              </p>
            )}
          </Card>
          <ManagementActions s={s} homeIds={homeIds} />
        </div>

        <div className="cgd-col">
          <Inbox s={s} />
          <MoveIns s={s} />
          <Occupancy s={s} />
        </div>
      </div>
    </div>
  );
}

function JobBody({ s, j }: { s: State; j: Job }) {
  const [worker, setWorker] = useState(j.worker && WORKERS.some((w) => w.name === j.worker) ? j.worker : suggest(j));
  const mgr = needsManager(s, j);
  const finish = canComplete(s, j);
  const missing = [j.cost === undefined ? "cost not recorded" : "", !j.evidence.length ? "no completion photo" : "", j.approvalNeeded ? "spend not approved" : ""].filter(Boolean);
  const contractorQuote = !!j.quoteFrom;
  return (
    <div className="cgd-q-body">
      <p className="cgd-note">
        {j.trade}. {j.report}
      </p>
      {j.comms.length > 0 && (
        <ul className="cgd-audit">
          {j.comms.slice(-3).map((c, i) => (
            <li key={i}>
              <small>{c.at}</small>
              <b style={{ fontWeight: 600, color: "var(--ink)" }}>{c.who}</b> {c.text}
            </li>
          ))}
        </ul>
      )}
      <div className="cgd-act">
        <p className="cgd-note">
          {j.approvalNeeded
            ? `${eur(j.cost ?? j.estimate)} is above the ${eur(s.policy.autoLimit)} routine limit. A manager decides.`
            : finish
              ? "Cost, approval and evidence are in. Ready to close."
              : j.status === "new"
                ? `Suggested: ${suggest(j)}, who covers ${j.trade.toLowerCase()}.`
                : `${mgr ? "Will need a manager. " : "Within the routine policy. "}Before it closes: ${missing.join(", ") || "nothing"}.`}
        </p>
        {j.approvalNeeded && (
          <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => approveJob(j.id)}>
            Approve {eur(j.cost ?? j.estimate)}
          </Btn>
        )}
        {!contractorQuote && !j.approvalNeeded && (
          <>
            <select className="cgd-select" value={worker} onChange={(e) => setWorker(e.target.value)} aria-label="Worker">
              {WORKERS.map((w) => (
                <option key={w.name} value={w.name}>
                  {w.name}, {w.trades.join(", ").toLowerCase()}
                </option>
              ))}
            </select>
            <Btn variant={j.worker ? "secondary" : "primary"} disabled={j.worker === worker} onClick={() => assignJob(j.id, worker)}>
              {j.worker ? "Reassign" : "Assign"}
            </Btn>
          </>
        )}
        {finish && (
          <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => completeJob(j.id)}>
            Mark resolved
          </Btn>
        )}
        {mgr && !j.approvalNeeded && (
          <Btn onClick={() => navigate({ page: "Biz", biz: "maint", tab: "approvals" }, { kind: "job", id: j.id })}>Escalate to approvals</Btn>
        )}
        <Btn variant="ghost" onClick={() => openRef({ kind: "job", id: j.id })}>
          Open job
        </Btn>
      </div>
    </div>
  );
}

function Inbox({ s }: { s: State }) {
  type Msg = { key: string; who: string; at: string; text: string; occupantId?: string; jobId?: string; where: string };
  const msgs: Msg[] = [];
  s.occupants.forEach((o) => o.messages.forEach((m, i) => msgs.push({ key: o.id + i, who: m.from, at: m.at, text: m.text, occupantId: o.id, where: where(s, o.propertyId, o.unitId) })));
  s.jobs.forEach((j) => {
    const o = j.occupantId ? s.occupants.find((x) => x.id === j.occupantId) : undefined;
    if (!o) return;
    j.comms.filter((c) => c.who === o.name).forEach((c, i) => msgs.push({ key: j.id + i, who: c.who, at: c.at, text: c.text, occupantId: o.id, jobId: j.id, where: where(s, j.propertyId, j.unitId) }));
  });
  return (
    <Card pad={false} title="Occupant messages" meta={`${msgs.length} from occupants this week`}>
      {msgs.length ? (
        <ul className="cgd-msg">
          {msgs.map((m) => {
            const ob = s.obligations.find((o) => o.occupantId === m.occupantId && received(s, o.id) < o.amount);
            const rem = ob ? s.reminders.find((r) => r.obligationId === ob.id && r.status !== "cancelled") : undefined;
            const job = m.jobId ? s.jobs.find((j) => j.id === m.jobId) : s.jobs.find((j) => j.occupantId === m.occupantId && j.status !== "completed");
            return (
              <li key={m.key}>
                <div>
                  <div className="cgd-msg-head">
                    <b>{m.who}</b>
                    <small>{m.at}</small>
                  </div>
                  <p>{m.text}</p>
                  <small>
                    {m.where}
                    {ob ? `. ${eur(ob.amount - received(s, ob.id))} open for ${ob.period}${ob.disputed ? ", payment disputed" : ""}` : ""}.
                  </small>
                  <div className="cg-row" style={{ marginTop: 4 }}>
                    {rem && rem.status !== "escalated" && ob?.disputed && (
                      <Btn size="sm" variant="primary" onClick={() => escalateReminder(rem.id)}>
                        Escalate to Accounts
                      </Btn>
                    )}
                    {rem?.status === "escalated" && <Tag tone="warn">Escalated for human review</Tag>}
                    {ob && (
                      <Btn size="sm" onClick={() => openRef({ kind: "obligation", id: ob.id })}>
                        Open balance
                      </Btn>
                    )}
                    {job && (
                      <Btn size="sm" onClick={() => openRef({ kind: "job", id: job.id })}>
                        Open repair
                      </Btn>
                    )}
                    {!ob && !job && m.occupantId && (
                      <Btn size="sm" variant="ghost" onClick={() => openRef({ kind: "occupant", id: m.occupantId! })}>
                        Open occupant
                      </Btn>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="cgd-empty">No messages.</p>
      )}
    </Card>
  );
}

function MoveIns({ s }: { s: State }) {
  const order = [...APPLICANT_STAGES].reverse();
  const list = s.applicants.filter((a) => a.stage !== "Moved in").sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  return (
    <Card pad={false} title="Viewings and move-ins" meta={`${list.filter((a) => a.viewing && a.stage === "Viewing").length} viewing booked, ${list.filter((a) => a.stage === "Approved").length} approved to move in`}>
      <ul className="cgd-rows">
        {list.map((a) => {
          const g = a.stage === "Approved" ? moveInGate(s, a.id) : null;
          const p = prop(s, a.propertyId);
          const next = APPLICANT_STAGES[APPLICANT_STAGES.indexOf(a.stage) + 1];
          return (
            <li key={a.id}>
              <span className="cgd-q-main">
                <b>
                  <RefLink r={{ kind: "applicant", id: a.id }}>{a.name}</RefLink>
                </b>
                <span>
                  {p.name} {a.unit}. {a.stage === "Viewing" && a.viewing ? `Viewing ${a.viewing}.` : a.viewing ? `Viewed ${a.viewing}.` : `Via ${a.source}.`}
                  {g && !g.ok ? ` Waiting on ${[!g.checks ? `${a.checks.filter((c) => !c.done).length} checks` : "", !g.ready ? `${p.name} handover` : ""].filter(Boolean).join(" and ")}.` : ""}
                </span>
              </span>
              {g ? (
                <Btn size="sm" variant="primary" disabled={!g.ok} onClick={() => confirmMoveIn(a.id)}>
                  Confirm move-in
                </Btn>
              ) : (
                <Btn size="sm" onClick={() => moveApplicant(a.id, 1)}>
                  To {next?.toLowerCase()}
                </Btn>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Occupancy({ s }: { s: State }) {
  const homes = s.properties.filter((p) => p.division === "kobe" || p.stage === "handover" || p.stage === "certification");
  return (
    <Card pad={false} title="Occupancy by home" meta="Rooms let, December rent in, open repairs">
      <ul className="cgd-occ">
        {homes.map((p) => {
          const us = s.units.filter((u) => u.propertyId === p.id);
          const occ = us.filter((u) => u.occupantId).length;
          const r = rent(s, (o) => o.propertyId === p.id);
          const jobs = s.jobs.filter((j) => j.propertyId === p.id && j.status !== "completed").length;
          const incoming = p.stage !== "occupied";
          return (
            <li key={p.id} onClick={() => openRef({ kind: "property", id: p.id })}>
              <span>
                <b>{p.name}</b> {p.town}
              </span>
              <em>
                {occ} of {us.length}
              </em>
              <span>{incoming ? `${LABEL[p.stage]}. ${s.applicants.filter((a) => a.propertyId === p.id && a.stage !== "Enquiry").length} applicants in progress.` : `${eur(r.allocated)} of ${eur(r.expected)} rent in. ${jobs} open repair${jobs === 1 ? "" : "s"}.`}</span>
              <span />
              <span className="cgd-bar-row">
                <Bar value={incoming ? 0 : r.expected ? r.allocated / r.expected : 0} tone={r.allocated < r.expected ? "warn" : "ok"} />
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function ManagementActions({ s, homeIds }: { s: State; homeIds: Set<string> }) {
  const items = approvals(s).filter((a) => a.kind === "Placement" || a.kind === "Communication" || (a.kind === "Maintenance" && !!a.propertyId && homeIds.has(a.propertyId)));
  const handover = Object.entries(s.handover).flatMap(([pid, list]) => list.filter((h) => !h.done && h.owner === PEOPLE.kobe.name).map((h) => ({ pid, h })));
  return (
    <Card pad={false} title="Outstanding management actions" meta={`${items.length + handover.length} for the Kobe Living team`}>
      <ul className="cgd-rows">
        {items.map((a) => {
          const rem = a.kind === "Communication" ? s.reminders.find((r) => "ap-" + r.id === a.id) : undefined;
          const appId = a.kind === "Placement" ? a.ref.id : undefined;
          return (
            <li key={a.id}>
              <Tag tone={a.kind === "Communication" ? "warn" : "neutral"}>{a.kind}</Tag>
              <span className="cgd-q-main">
                <b>{a.title}</b>
                <span>
                  {a.where}. {a.why}
                </span>
              </span>
              <span className="cg-row" style={{ flexWrap: "nowrap" }}>
                {a.kind === "Maintenance" && (
                  <Btn size="sm" variant="primary" onClick={() => approveJob(a.ref.id)}>
                    Approve
                  </Btn>
                )}
                {appId && (
                  <Btn size="sm" variant="primary" onClick={() => moveApplicant(appId, 1)}>
                    Approve placement
                  </Btn>
                )}
                {rem && (
                  <>
                    <Btn size="sm" onClick={() => escalateReminder(rem.id)}>
                      Escalate
                    </Btn>
                    <Btn size="sm" variant="ghost" onClick={() => approveReminder(rem.id)}>
                      Approve send
                    </Btn>
                  </>
                )}
              </span>
            </li>
          );
        })}
        {handover.map(({ pid, h }) => (
          <li key={pid + h.id}>
            <Check checked={h.done} onChange={() => toggleHandover(pid, h.id)} label={h.label} />
            <span className="cgd-q-main">
              <b>{h.label}</b>
              <span>Handover preparation, {prop(s, pid).name}</span>
            </span>
          </li>
        ))}
        {items.length + handover.length === 0 && <li className="cgd-note">Nothing outstanding.</li>}
      </ul>
    </Card>
  );
}
