import { useState } from "react";
import { Btn, Card } from "../../components/ui";
import { DEMO_DAY, DIVISIONS, PEOPLE } from "../fixtures";
import {
  ACQ_STAGES, approvals, approveInvoice, approveJob, blocked, contractor, day, delayDays, eligibility, eur, foregone, gates, navigate,
  occ, openRef, pct, ratePct, propCerts, received, rentInView, unmatched, useCleary, visibleProps, where, type Approval,
} from "../store";
import type { Ref, State } from "../types";
import { AgentStrip, DivisionSeg, Ico, IC, LABEL, LogList, RefLink, Tag, toneOf } from "../ui";
import "./dashboards.css";

/* A. Executive. Damien's question each morning: what needs me today? A compact
   snapshot, then the decision queue with its evidence inline, then what is
   holding revenue back and where the group is off plan. Every figure follows
   the business filter. */

type Tone = "ok" | "warn" | "bad" | "neutral";
type Exception = { id: string; tone: Tone; area: string; text: string; sub: string; ref: Ref };

const Chev = () => (
  <span className="cgd-q-chev">
    <Ico d="M9 6l6 6-6 6" size={14} sw={2} />
  </span>
);

export default function Executive() {
  const s = useCleary();
  const vis = visibleProps(s);
  const visIds = new Set(vis.map((p) => p.id));
  const inView = (pid?: string) => s.division === "all" || (!!pid && visIds.has(pid));
  const divLabel = DIVISIONS.find((d) => d.id === s.division)?.label || "All businesses";

  const r = rentInView(s);
  const showBank = s.division === "all" || s.division === "kobe";
  const unm = showBank ? unmatched(s) : [];
  const blk = blocked(s).filter((p) => visIds.has(p.id));
  const blkForecast = blk.reduce((t, p) => t + (p.forecastMonthly || 0), 0);
  const blkForegone = blk.reduce((t, p) => t + foregone(p), 0);

  const decisions = approvals(s)
    .filter((a) => a.owner === PEOPLE.owner.name && inView(a.propertyId))
    .map((a) => ({ a, ok: canApprove(s, a) }))
    .sort((x, y) => Number(y.ok) - Number(x.ok));
  const ready = decisions.filter((d) => d.ok).length;
  const [open, setOpen] = useState<string | null>(null);

  const toQueue = () => document.getElementById("cgd-decisions")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="cgd">
      <div className="cgd-bar">
        <DivisionSeg value={s.division} />
        <p>
          {DEMO_DAY}. Showing {divLabel.toLowerCase()}.
        </p>
      </div>

      <div className="cgd-strip" role="group" aria-label="Snapshot">
        <button type="button" onClick={() => navigate({ page: "Biz", biz: "fin", tab: "collection" })}>
          <span>Rent collected, December</span>
          <b>{r.expected ? eur(r.allocated) : "None due"}</b>
          <small>{r.expected ? `${ratePct(r.rate)} of ${eur(r.expected)} expected` : "No occupied rent in this business"}</small>
        </button>
        <button type="button" className={r.outstanding > 0 ? "is-warn" : undefined} onClick={() => navigate({ page: "Biz", biz: "fin", tab: "balances" })}>
          <span>Outstanding</span>
          <b>{eur(r.outstanding)}</b>
          <small>
            {r.open.length} balance{r.open.length === 1 ? "" : "s"} open{showBank ? `, ${unm.length} credit${unm.length === 1 ? "" : "s"} unmatched` : ""}
          </small>
        </button>
        <button type="button" className={blk.length ? "is-bad" : undefined} onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" })}>
          <span>Forecast revenue blocked</span>
          <b>{blk.length ? `${eur(blkForecast)} a month` : "None"}</b>
          <small>{blk.length ? `${blk.map((p) => p.name).join(", ")}, about ${eur(blkForegone)} foregone so far` : "Nothing blocked in this view"}</small>
        </button>
        <button type="button" className={decisions.length ? "is-warn" : undefined} onClick={toQueue}>
          <span>Decisions waiting</span>
          <b>{decisions.length}</b>
          <small>{decisions.length ? `${ready} ready to approve, ${decisions.length - ready} blocked` : "Nothing waiting for you"}</small>
        </button>
      </div>

      <div className="cgd-main">
        <div id="cgd-decisions">
          <Card pad={false} title="Decisions waiting for you" meta={decisions.length ? `${decisions.length} in ${divLabel.toLowerCase()}. Open one to see the evidence behind it.` : "Every decision in this view is made."}>
            {decisions.length ? (
              <ul className="cgd-q">
                {decisions.map(({ a, ok }) => {
                  const isOpen = open === a.id;
                  return (
                    <li key={a.id} className={isOpen ? "is-open" : undefined}>
                      <button type="button" className="cgd-q-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.id)}>
                        <span className="cgd-q-kind">
                          <Tag>{a.kind}</Tag>
                        </span>
                        <span className="cgd-q-main">
                          <b>{a.title}</b>
                          <span>
                            {a.where}. {a.why}
                          </span>
                        </span>
                        <span className="cgd-q-amt">{a.amount !== undefined ? eur(a.amount) : ""}</span>
                        <Tag tone={ok ? "ok" : "bad"}>{ok ? "Ready" : a.blocked ? `Blocked, ${a.blocked.length}` : "Blocked"}</Tag>
                        <Chev />
                      </button>
                      {isOpen && <Evidence s={s} a={a} ok={ok} />}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="cgd-empty">Nothing needs your approval here. Switch business above to check the others.</p>
            )}
          </Card>
        </div>

        <div className="cgd-col">
          <RevenueAtRisk s={s} />
          <Lifecycle s={s} />
        </div>
      </div>

      <div className="cgd-main">
        <Exceptions s={s} inView={inView} showBank={showBank} />
        <div className="cgd-col">
          <AgentStrip id="briefing" />
          <AgentStrip id="ops" />
          <Card title="Decided this session" meta="Every approval leaves an entry in the activity log.">
            <LogList events={s.log.filter((e) => e.kind === "Approval").slice(0, 3)} empty="No approvals yet today." />
          </Card>
        </div>
      </div>
    </div>
  );
}

function canApprove(s: State, a: Approval) {
  if (a.ref.kind === "invoice") {
    const inv = s.invoices.find((i) => i.id === a.ref.id);
    return !!inv && eligibility(s, inv).ok;
  }
  return a.ref.kind === "job";
}

/* The evidence behind one decision, and the one action it allows. */
function Evidence({ s, a, ok }: { s: State; a: Approval; ok: boolean }) {
  if (a.ref.kind === "invoice") {
    const inv = s.invoices.find((i) => i.id === a.ref.id)!;
    const e = eligibility(s, inv);
    const pr = s.projects.find((p) => p.id === inv.projectId);
    const firstTask = e.lines.find((l) => !l.ok)?.task;
    const firstCert = e.certs.find((c) => c.status !== "accepted");
    return (
      <div className="cgd-q-body">
        <p className="cgd-note">
          {contractor(s, inv.contractorId)?.name}, {pr?.name}. Received {inv.received}.{inv.final ? " Final payment." : ""}
        </p>
        <div>
          <p className="cgd-h">Invoice lines against signed-off works</p>
          <ul className="cgd-ev">
            {e.lines.map(({ line, task, ok: lineOk }) => (
              <li key={line.id} className={lineOk ? "is-ok" : "is-bad"}>
                <i>
                  <Ico d={lineOk ? IC.check : IC.x} size={13} sw={2.2} />
                </i>
                <div>
                  <b>{line.label}</b>
                  <small>
                    {task?.signedOff
                      ? `Signed off by ${task.signedOff.by}, ${task.signedOff.at}. ${task.evidence.length} piece${task.evidence.length === 1 ? "" : "s"} of evidence.`
                      : task
                        ? `No sign-off. ${LABEL[task.status] || task.status}${task.needsEvidence ? `, ${task.needsEvidence.toLowerCase()} missing` : ""}.`
                        : "Not linked to a task."}
                    {task && (
                      <>
                        {" "}
                        <RefLink r={{ kind: "task", id: task.id }}>Open task</RefLink>
                      </>
                    )}
                  </small>
                </div>
                <em>{eur(line.amount)}</em>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="cgd-h">Certificate status</p>
          {e.certs.length ? (
            <ul className="cgd-ev">
              {e.certs.map((c) => {
                const v = c.versions[c.versions.length - 1];
                const t = toneOf(c.status);
                return (
                  <li key={c.id} className={t === "ok" ? "is-ok" : t === "bad" ? "is-bad" : "is-warn"}>
                    <i>
                      <Ico d={c.status === "accepted" ? IC.check : IC.warn} size={13} sw={2} />
                    </i>
                    <div>
                      <b>{c.type}</b>
                      <small>
                        {LABEL[c.status]}. {v ? `Version ${v.v}, ${v.issues.length} problem${v.issues.length === 1 ? "" : "s"} flagged.` : "No version received."}
                        {c.promised ? ` Promised ${day(c.promised)}.` : ""} <RefLink r={{ kind: "cert", id: c.id }}>Open certificate</RefLink>
                      </small>
                    </div>
                    <em />
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="cgd-note">No certificate condition on this invoice.</p>
          )}
        </div>
        {!e.ok && (
          <ul className="cg-issues">
            {e.missing.map((m) => (
              <li key={m}>
                <Ico d={IC.warn} size={13} />
                {m}
              </li>
            ))}
          </ul>
        )}
        <div className="cgd-act">
          <p className="cgd-note">{inv.history[inv.history.length - 1]?.text}</p>
          {ok ? (
            <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => approveInvoice(inv.id, "Lines, sign-offs and certificates reviewed on the executive dashboard.")}>
              Approve {eur(inv.amount)}
            </Btn>
          ) : (
            <>
              {firstTask && (
                <Btn onClick={() => openRef({ kind: "task", id: firstTask.id })} icon={<Ico d={IC.arrow} size={13} />}>
                  Fix: open sign-off
                </Btn>
              )}
              {firstCert && (
                <Btn onClick={() => openRef({ kind: "cert", id: firstCert.id })} icon={<Ico d={IC.arrow} size={13} />}>
                  Fix: open certificate
                </Btn>
              )}
            </>
          )}
          <Btn variant="ghost" onClick={() => openRef({ kind: "invoice", id: inv.id })}>
            Open invoice
          </Btn>
        </div>
      </div>
    );
  }

  const j = s.jobs.find((x) => x.id === a.ref.id);
  if (!j) return null;
  const cost = j.cost ?? j.estimate;
  const quote = j.quoteFrom ? contractor(s, j.quoteFrom)?.name : undefined;
  const reasons = [
    cost > s.policy.autoLimit ? `${eur(cost)} is above the ${eur(s.policy.autoLimit)} routine repair limit` : "",
    j.priority === "Safety" && s.policy.safetyEscalates ? "safety work always goes to a manager" : "",
  ].filter(Boolean);
  return (
    <div className="cgd-q-body">
      <p className="cgd-note">
        {where(s, j.propertyId, j.unitId)}. {j.priority} {j.trade.toLowerCase()}, reported {j.reportedAt}.
      </p>
      <div>
        <p className="cgd-h">Job quote</p>
        <ul className="cgd-ev">
          <li className="is-warn">
            <i>
              <Ico d={IC.doc} size={13} />
            </i>
            <div>
              <b>{quote ? `Quotation from ${quote}` : "Recorded cost"}</b>
              <small>{j.report}</small>
            </div>
            <em>{eur(cost)}</em>
          </li>
          {j.evidence.map((f) => (
            <li key={f} className="is-ok">
              <i>
                <Ico d={IC.check} size={13} sw={2.2} />
              </i>
              <div>
                <b>{f}</b>
                <small>Attached to the job</small>
              </div>
              <em />
            </li>
          ))}
        </ul>
      </div>
      {j.comms.length > 0 && (
        <p className="cgd-note">
          Latest: {j.comms[j.comms.length - 1].who}, {j.comms[j.comms.length - 1].at}: {j.comms[j.comms.length - 1].text}
        </p>
      )}
      <div className="cgd-act">
        <p className="cgd-note">Needs a manager because {reasons.join(" and ") || "the policy says so"}.</p>
        <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => approveJob(j.id)}>
          Approve {eur(cost)}
        </Btn>
        <Btn variant="ghost" onClick={() => openRef({ kind: "job", id: j.id })}>
          Open job
        </Btn>
      </div>
    </div>
  );
}

function RevenueAtRisk({ s }: { s: State }) {
  const vis = visibleProps(s).filter((p) => p.forecastMonthly && p.stage !== "occupied");
  return (
    <Card title="Revenue blocked or at risk" meta="Forecast rent from buildings not yet occupied">
      {vis.length === 0 && <p className="cgd-note">No forecast rent in this view.</p>}
      {vis.map((p, i) => {
        const late = delayDays(p);
        const g = gates(s, p.id);
        const pr = s.projects.find((x) => x.propertyId === p.id);
        const slip = pr && p.plannedOccupation ? pr.planned > p.plannedOccupation : false;
        const outstanding = propCerts(s, p.id).filter((c) => c.status !== "accepted");
        return (
          <div key={p.id} className={i ? "cgd-panel-sec" : undefined} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="cg-row">
              <b className="cg-grow" style={{ fontSize: 13.5, color: "var(--ink)" }}>
                {p.name}
              </b>
              <Tag tone={late > 0 ? "bad" : slip ? "warn" : "ok"}>{late > 0 ? `${late} days late` : slip ? "Programme slipping" : "On track"}</Tag>
            </div>
            <div className="cgd-pair">
              <span>Forecast rent</span>
              <em>{eur(p.forecastMonthly || 0)} a month</em>
            </div>
            <div className="cgd-pair">
              <span>Planned occupation</span>
              <em>{p.plannedOccupation ? day(p.plannedOccupation) : "Not set"}</em>
            </div>
            {late > 0 ? (
              <>
                <div className="cgd-pair">
                  <span>Illustrative rent foregone so far</span>
                  <em style={{ color: "var(--bad)" }}>{eur(foregone(p))}</em>
                </div>
                <div className="cgd-pair">
                  <span>Gates met</span>
                  <em>
                    {g.done} of {g.list.length}
                  </em>
                </div>
                {outstanding.length > 0 && (
                  <p className="cgd-note">
                    Waiting on{" "}
                    {outstanding.map((c, k) => (
                      <span key={c.id}>
                        {k ? ", " : ""}
                        <RefLink r={{ kind: "cert", id: c.id }}>{c.type.replace(/ (completion certificate|commissioning record)$/i, "").toLowerCase()}</RefLink> ({LABEL[c.status].toLowerCase()})
                      </span>
                    ))}
                    .
                  </p>
                )}
                <div className="cg-row">
                  <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" }, { kind: "property", id: p.id })}>
                    Open readiness
                  </Btn>
                </div>
              </>
            ) : (
              pr && (
                <div className="cgd-pair">
                  <span>Works planned to finish</span>
                  <em>
                    <RefLink r={{ kind: "project", id: pr.id }}>{day(pr.planned)}</RefLink>
                  </em>
                </div>
              )
            )}
          </div>
        );
      })}
      {vis.some((p) => delayDays(p) > 0) && (
        <p className="cgd-note" style={{ marginTop: 12 }}>
          Assumption: forecast monthly rent pro rata over a 28-day rental month, counted from the planned occupation date. Illustrative, not booked revenue.
        </p>
      )}
    </Card>
  );
}

function Lifecycle({ s }: { s: State }) {
  const vis = visibleProps(s);
  const showAcq = s.division === "all" || s.division === "acq";
  const pipeline = showAcq ? s.acqs.filter((a) => a.stage !== "Acquired") : [];
  const at = (st: string) => vis.filter((p) => p.stage === st);
  const units = (st: string) => at(st).reduce((t, p) => t + p.units, 0);
  const steps: { id: string; label: string; n: number; sub: string; bad?: boolean; go: () => void }[] = [
    { id: "acq", label: "Acquisition", n: pipeline.length, sub: `${pipeline.reduce((t, a) => t + a.units, 0)} units`, go: () => navigate({ page: "Biz", biz: "acq", tab: "pipeline" }) },
    { id: "refurbishment", label: "Refurbishment", n: at("refurbishment").length, sub: `${units("refurbishment")} units`, go: () => navigate({ page: "Biz", biz: "refurb", tab: "projects" }) },
    { id: "certification", label: "Certification", n: at("certification").length, sub: `${units("certification")} units`, bad: at("certification").length > 0, go: () => navigate({ page: "Biz", biz: "certs", tab: "readiness" }) },
    { id: "handover", label: "Handover", n: at("handover").length, sub: `${units("handover")} units`, go: () => navigate({ page: "Biz", biz: "props", tab: "handover" }) },
    { id: "occupied", label: "Occupied", n: at("occupied").length, sub: `${units("occupied")} units`, go: () => navigate({ page: "Biz", biz: "props", tab: "portfolio" }) },
  ];
  const byStage = ACQ_STAGES.filter((st) => st !== "Acquired").map((st) => ({ st, n: pipeline.filter((a) => a.stage === st).length })).filter((x) => x.n);
  return (
    <Card title="Property lifecycle" meta="Buildings at each stage, pipeline included">
      <div className="cgd-life">
        {steps.map((st) => (
          <button key={st.id} type="button" className={st.bad ? "is-bad" : st.n === 0 ? "is-zero" : undefined} onClick={st.go}>
            <span>{st.label}</span>
            <b>{st.n}</b>
            <small>{st.sub}</small>
          </button>
        ))}
      </div>
      {byStage.length > 0 && (
        <div className="cgd-pipe">
          {byStage.map((x) => (
            <button key={x.st} type="button" className="cgd-btn-link" onClick={() => navigate({ page: "Biz", biz: "acq", tab: "pipeline" })}>
              <Tag>
                {x.st}: {x.n}
              </Tag>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

function Exceptions({ s, inView, showBank }: { s: State; inView: (pid?: string) => boolean; showBank: boolean }) {
  const out: Exception[] = [];
  blocked(s)
    .filter((p) => inView(p.id))
    .forEach((p) => {
      const g = gates(s, p.id);
      out.push({ id: "b-" + p.id, tone: "bad", area: "Handover", text: `${p.name} is ${delayDays(p)} days past planned occupation`, sub: `${g.total - g.accepted} of ${g.total} certificates outstanding. Owner ${PEOPLE.pm.name}.`, ref: { kind: "property", id: p.id } });
    });
  s.certs
    .filter((c) => (c.status === "missing" || c.status === "correction") && inView(c.propertyId))
    .forEach((c) =>
      out.push({ id: "c-" + c.id, tone: c.status === "missing" ? "bad" : "warn", area: "Certificate", text: `${c.type}: ${LABEL[c.status].toLowerCase()}`,
        sub: `${contractor(s, c.contractorId)?.name}${c.promised ? `, promised ${day(c.promised)}` : ""}${c.nextFollowUp ? `. Next follow-up ${c.nextFollowUp}` : ""}.`, ref: { kind: "cert", id: c.id } }),
    );
  s.tasks
    .filter((t) => t.needsEvidence && inView(s.projects.find((p) => p.id === t.projectId)?.propertyId))
    .forEach((t) => out.push({ id: "t-" + t.id, tone: "warn", area: "Works", text: `${t.label} marked complete without ${t.needsEvidence?.toLowerCase()}`, sub: `${contractor(s, t.contractorId)?.name}. Blocks sign-off and the invoice behind it.`, ref: { kind: "task", id: t.id } }));
  if (showBank)
    unmatched(s).forEach((t) =>
      out.push({ id: "x-" + t.id, tone: "warn", area: "Bank", text: `${eur(t.amount)} credit in ${s.accounts.find((a) => a.id === t.account)?.label} not matched`, sub: t.warning || "No confident match.", ref: { kind: "txn", id: t.id } }),
    );
  rentInView(s).open.forEach((o) =>
    out.push({ id: "o-" + o.id, tone: o.disputed ? "warn" : "neutral", area: "Rent", text: `${occ(s, o.occupantId).name}, ${where(s, o.propertyId, o.unitId)}: ${eur(o.amount - received(s, o.id))} overdue`,
      sub: o.disputed || `Due ${day(o.due)}.`, ref: { kind: "obligation", id: o.id } }),
  );
  return (
    <Card pad={false} title="Exceptions across the businesses" meta={out.length ? `${out.length} open. Each opens the record it comes from.` : "Nothing off plan in this view."}>
      {out.length ? (
        <ul className="cgd-rows">
          {out.map((x) => (
            <li key={x.id} className="is-click" onClick={() => openRef(x.ref)}>
              <Tag tone={x.tone}>{x.area}</Tag>
              <span className="cgd-q-main">
                <b>{x.text}</b>
                <span>{x.sub}</span>
              </span>
              <Ico d={IC.arrow} size={14} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="cgd-empty">No exceptions.</p>
      )}
    </Card>
  );
}

