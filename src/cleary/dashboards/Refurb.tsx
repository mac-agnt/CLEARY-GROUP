import { useState } from "react";
import { Btn, Card, Seg } from "../../components/ui";
import { DEMO_DATE } from "../fixtures";
import {
  attachEvidence, canSignOff, contractor, day, daysBetween, eligibility, eur, navigate, openRef, prop, propCerts, signOff, useCleary,
} from "../store";
import type { ProjectTask, State } from "../types";
import { Ico, IC, LABEL, RefLink, Tag, toneOf } from "../ui";
import "./dashboards.css";

/* B. Refurbishment operations. The schedule is the page: every task on one
   timeline with today marked. Pick a milestone and the panel beside it says what
   is in the way and offers the action that clears it. */

const MS_DAY = 86400000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STATUSES: ProjectTask["status"][] = ["done", "complete", "in-progress", "scheduled", "blocked"];
const short = (name?: string) => (name || "").replace(/ (Builders|Electrical|Fire Systems|Plumbing & Heating|Roofing|Mechanical)$/, "");

const attention = (t: ProjectTask) => t.status === "blocked" || !!t.needsEvidence || (t.status === "complete" && !t.signedOff);

export default function Refurb() {
  const s = useCleary();
  const [pid, setPid] = useState(s.projects.find((p) => p.id === "pr-market")?.id || s.projects[0]?.id || "");
  const pr = s.projects.find((p) => p.id === pid) || s.projects[0];
  const [sel, setSel] = useState<string | null>(null);
  if (!pr) return <Card title="Refurbishment">No projects on record.</Card>;

  const p = prop(s, pr.propertyId);
  const tasks = s.tasks.filter((t) => t.projectId === pr.id).sort((a, b) => a.start.localeCompare(b.start));
  const selected = tasks.find((t) => t.id === sel) || tasks.find(attention) || tasks.find((t) => t.status === "in-progress") || tasks[0];
  const byId = (id: string) => s.tasks.find((t) => t.id === id);

  // Timeline range: whole months around the work, today always inside it.
  const first = [DEMO_DATE, ...tasks.map((t) => t.start)].sort()[0];
  const last = [DEMO_DATE, ...tasks.map((t) => t.end)].sort().slice(-1)[0];
  const [fy, fm] = first.split("-").map(Number);
  const [ly, lm] = last.split("-").map(Number);
  const t0 = Date.UTC(fy, fm - 1, 1);
  const t1 = Date.UTC(lm === 12 ? ly + 1 : ly, lm === 12 ? 0 : lm, 1);
  const pos = (iso: string, plus = 0) => ((Date.parse(iso) + plus - t0) / (t1 - t0)) * 100;
  const months: { label: string; at: number }[] = [];
  for (let k = 0; Date.UTC(fy, fm - 1 + k, 1) < t1; k++) {
    const d = new Date(Date.UTC(fy, fm - 1 + k, 1));
    const m = d.getUTCMonth();
    months.push({ label: MONTHS[m] + (m === 0 ? " " + d.getUTCFullYear() : ""), at: ((d.getTime() - t0) / (t1 - t0)) * 100 });
  }
  const today = pos(DEMO_DATE);
  const related = new Set(selected ? [...selected.dependsOn, ...tasks.filter((t) => t.dependsOn.includes(selected.id)).map((t) => t.id)] : []);

  return (
    <div className="cgd">
      <div className="cgd-bar">
        <Seg size="sm" label="Project" value={pr.id} onPick={(id) => { setPid(id); setSel(null); }} items={s.projects.map((x) => ({ id: x.id, label: x.name.replace(/ refurbishment$/, "") }))} />
        <div className="cgd-budget">
          <span>
            Stage <b>{pr.stage}</b>
          </span>
          <span>
            Budget <b>{eur(pr.budget)}</b>
          </span>
          <span>
            Committed <b>{eur(pr.committed)}</b>
          </span>
          <span>
            Approved <b>{eur(pr.approved)}</b>
          </span>
          <span>
            Planned finish <b>{day(pr.planned)}</b>
          </span>
        </div>
      </div>

      <div className="cgd-main is-wide">
        <Card
          title={`${p.name} schedule`}
          meta={`${tasks.length} tasks, ${tasks.filter((t) => t.status === "done").length} signed off, ${tasks.filter(attention).length} need attention. Pick a bar to act on it.`}
          actions={
            <Btn size="sm" variant="ghost" onClick={() => openRef({ kind: "project", id: pr.id })}>
              Open project
            </Btn>
          }
        >
          <div className="cgd-gantt" role="list" aria-label="Project schedule">
            <div className="cgd-g-head">
              <span />
              <div className="cgd-g-months">
                {months.map((m) => (
                  <span key={m.label} style={{ left: m.at + "%" }}>
                    {m.label}
                  </span>
                ))}
                <span className="is-today" style={{ left: today + "%" }}>
                  Today
                </span>
              </div>
            </div>
            {tasks.map((t) => {
              const waits = t.dependsOn.map(byId).filter((d) => d && d.status !== "done");
              const after = t.dependsOn.map(byId).filter(Boolean).map((d) => d!.label);
              const left = pos(t.start);
              const width = pos(t.end, MS_DAY) - left;
              const on = selected?.id === t.id;
              return (
                <div key={t.id} role="listitem" className={"cgd-g-row" + (on ? " is-on" : related.has(t.id) ? " is-dep" : "")}>
                  <button type="button" className="cgd-g-label" onClick={() => setSel(t.id)}>
                    <b>{t.label}</b>
                    <small className={waits.length && t.status !== "done" ? "is-wait" : undefined}>
                      {waits.length && t.status !== "done" ? `Waits on ${waits.map((d) => d!.label.toLowerCase()).join(", ")}` : after.length ? `After ${after.join(", ").toLowerCase()}` : short(contractor(s, t.contractorId)?.name) || t.phase}
                    </small>
                  </button>
                  <div className="cgd-g-track">
                    {months.slice(1).map((m) => (
                      <span key={m.label} className="cgd-g-grid" style={{ left: m.at + "%" }} />
                    ))}
                    <button
                      type="button"
                      className={"cgd-g-bar is-" + t.status + (on ? " is-on" : "")}
                      style={{ left: left + "%", width: width + "%" }}
                      onClick={() => setSel(t.id)}
                      title={`${t.label}: ${LABEL[t.status]}, ${day(t.start)} to ${day(t.end)}`}
                      aria-label={`${t.label}, ${LABEL[t.status]}`}
                    >
                      {width > 9 ? short(contractor(s, t.contractorId)?.name) || t.phase : ""}
                    </button>
                    <span className="cgd-g-today" style={{ left: today + "%" }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="cgd-legend" style={{ marginTop: 14 }}>
            {STATUSES.map((st) => (
              <span key={st}>
                <i className={"is-" + st} />
                {LABEL[st]}
              </span>
            ))}
            <span>
              <i className="is-today" />
              Today, {day(DEMO_DATE)}
            </span>
          </div>
        </Card>

        <div className="cgd-panel">{selected && <Milestone s={s} t={selected} pick={setSel} />}</div>
      </div>

      <div className="cgd-four">
        <Contractors s={s} tasks={tasks} />
        <Upcoming tasks={tasks} pick={setSel} />
        <Blocked s={s} tasks={tasks} projectId={pr.id} pick={setSel} />
        <Certificates s={s} propertyId={p.id} tasks={tasks} />
      </div>
    </div>
  );
}

function Milestone({ s, t, pick }: { s: State; t: ProjectTask; pick: (id: string) => void }) {
  const c = contractor(s, t.contractorId);
  const deps = t.dependsOn.map((id) => s.tasks.find((x) => x.id === id)).filter((x): x is ProjectTask => !!x);
  const next = s.tasks.filter((x) => x.dependsOn.includes(t.id));
  const inv = s.invoices.find((i) => i.lines.some((l) => l.taskId === t.id));
  const line = inv?.lines.find((l) => l.taskId === t.id);
  const pid = s.projects.find((x) => x.id === t.projectId)!.propertyId;
  const certsOpen = propCerts(s, pid).filter((x) => x.status !== "accepted");
  const left = daysBetween(DEMO_DATE, t.end);
  const when = t.status === "done" ? `Finished ${day(t.end)}` : left < 0 ? `${-left} days past its end date` : left === 0 ? "Due today" : `${left} days to its end date`;
  const can = canSignOff(t);
  return (
    <Card>
      <div className="cgd-panel-head">
        <div className="cg-row">
          <Tag tone={toneOf(t.status)}>{LABEL[t.status]}</Tag>
          <span className="cgd-note">{t.phase}</span>
        </div>
        <h3>{t.label}</h3>
        <p>
          {day(t.start)} to {day(t.end)}. {when}.
        </p>
        {c && (
          <p>
            <RefLink r={{ kind: "contractor", id: c.id }}>{c.name}</RefLink>, {c.contact}
          </p>
        )}
      </div>

      {(deps.length > 0 || next.length > 0) && (
        <div className="cgd-panel-sec">
          {deps.length > 0 && <p className="cgd-h">Depends on</p>}
          {deps.map((d) => (
            <div key={d.id} className="cgd-pair">
              <button type="button" className="cgd-btn-link cg-ref" onClick={() => pick(d.id)}>
                {d.label}
              </button>
              <Tag tone={toneOf(d.status)}>{LABEL[d.status]}</Tag>
            </div>
          ))}
          {next.length > 0 && <p className="cgd-h">Unlocks</p>}
          {next.map((d) => (
            <div key={d.id} className="cgd-pair">
              <button type="button" className="cgd-btn-link cg-ref" onClick={() => pick(d.id)}>
                {d.label}
              </button>
              <span className="cgd-note">starts {day(d.start)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="cgd-panel-sec">
        <p className="cgd-h">Evidence and sign-off</p>
        {t.evidence.length ? (
          <ul className="cgd-ev">
            {t.evidence.map((f) => (
              <li key={f} className="is-ok">
                <i>
                  <Ico d={IC.doc} size={13} />
                </i>
                <div>
                  <b>{f}</b>
                </div>
                <em />
              </li>
            ))}
          </ul>
        ) : (
          <p className="cgd-note">No evidence attached.</p>
        )}
        {t.needsEvidence && (
          <ul className="cg-issues">
            <li>
              <Ico d={IC.warn} size={13} />
              Marked complete without {t.needsEvidence.toLowerCase()}. Cannot be signed off.
            </li>
          </ul>
        )}
        <p className="cgd-note">{t.signedOff ? `Signed off by ${t.signedOff.by}, ${t.signedOff.at}.` : "Not signed off."}</p>
        {inv && line && (
          <p className="cgd-note">
            Invoice line: <RefLink r={{ kind: "invoice", id: inv.id }}>{inv.number}</RefLink>, {line.label}, {eur(line.amount)}. {eligibility(s, inv).ok ? "Invoice is clear for approval." : `Invoice waits on ${eligibility(s, inv).missing.length} item${eligibility(s, inv).missing.length === 1 ? "" : "s"}.`}
          </p>
        )}
      </div>

      {t.status === "blocked" && certsOpen.length > 0 && (
        <div className="cgd-panel-sec">
          <p className="cgd-h">Certificate requirements in the way</p>
          {certsOpen.map((x) => (
            <div key={x.id} className="cgd-pair">
              <RefLink r={{ kind: "cert", id: x.id }}>{x.type}</RefLink>
              <Tag tone={toneOf(x.status)}>{LABEL[x.status]}</Tag>
            </div>
          ))}
        </div>
      )}

      <div className="cgd-act" style={{ marginTop: 14 }}>
        {t.needsEvidence && (
          <Btn variant="primary" icon={<Ico d={IC.upload} size={13} />} onClick={() => attachEvidence(t.id, `${t.needsEvidence} ${short(c?.name)}.pdf`)}>
            Attach {t.needsEvidence.toLowerCase()}
          </Btn>
        )}
        {can && (
          <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => signOff(t.id)}>
            Sign off
          </Btn>
        )}
        {t.status === "blocked" && (
          <>
            <Btn variant="primary" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "requests" }, { kind: "property", id: pid })}>
              Contractor requests
            </Btn>
            <Btn onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" }, { kind: "property", id: pid })}>Certifications</Btn>
          </>
        )}
        <Btn variant="ghost" onClick={() => openRef({ kind: "task", id: t.id })}>
          Open in sign-off
        </Btn>
      </div>

      {t.audit.length > 0 && (
        <div className="cgd-panel-sec">
          <p className="cgd-h">Audit trail</p>
          <ul className="cgd-audit">
            {t.audit.slice(-3).reverse().map((a, i) => (
              <li key={i}>
                <small>{a.at}</small>
                {a.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function Contractors({ s, tasks }: { s: State; tasks: ProjectTask[] }) {
  const ids = [...new Set(tasks.map((t) => t.contractorId).filter((x): x is string => !!x))];
  return (
    <Card pad={false} title="Contractor assignments" meta={`${ids.length} on this project`}>
      <ul className="cgd-rows">
        {ids.map((id) => {
          const c = contractor(s, id)!;
          const mine = tasks.filter((t) => t.contractorId === id);
          const now = mine.find((t) => t.status !== "done") || mine[mine.length - 1];
          return (
            <li key={id} className="is-click" onClick={() => openRef({ kind: "contractor", id })}>
              <span className="cgd-q-main">
                <b>{c.name}</b>
                <span>
                  {mine.length} task{mine.length === 1 ? "" : "s"}. {now.status === "done" ? "All signed off" : `${now.label}, ${LABEL[now.status].toLowerCase()}`}
                </span>
              </span>
              <Tag tone={toneOf(now.status)}>{now.status === "done" ? "Clear" : day(now.end)}</Tag>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Upcoming({ tasks, pick }: { tasks: ProjectTask[]; pick: (id: string) => void }) {
  const list = tasks.filter((t) => t.status === "scheduled" && (/Inspection|Certification|Handover/.test(t.phase) || daysBetween(DEMO_DATE, t.start) <= 45)).slice(0, 5);
  return (
    <Card pad={false} title="Upcoming inspections and starts" meta="Scheduled work and gates ahead">
      {list.length ? (
        <ul className="cgd-rows">
          {list.map((t) => (
            <li key={t.id} className="is-click" onClick={() => pick(t.id)}>
              <span className="cgd-q-main">
                <b>{t.label}</b>
                <span>
                  {day(t.start)}, in {daysBetween(DEMO_DATE, t.start)} days
                </span>
              </span>
              <Tag>{t.phase}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cgd-empty">Nothing scheduled ahead.</p>
      )}
    </Card>
  );
}

function Blocked({ s, tasks, projectId, pick }: { s: State; tasks: ProjectTask[]; projectId: string; pick: (id: string) => void }) {
  const list = tasks.filter(attention);
  const invs = s.invoices.filter((i) => i.projectId === projectId && (i.status === "blocked" || i.status === "held"));
  return (
    <Card pad={false} title="Blocked and waiting" meta={`${list.length + invs.length} item${list.length + invs.length === 1 ? "" : "s"}`}>
      {list.length + invs.length ? (
        <ul className="cgd-rows">
          {list.map((t) => (
            <li key={t.id} className="is-click" onClick={() => pick(t.id)}>
              <span className="cgd-q-main">
                <b>{t.label}</b>
                <span>{t.status === "blocked" ? "Blocked by certification" : t.needsEvidence ? `Missing ${t.needsEvidence.toLowerCase()}` : "Complete, waiting for sign-off"}</span>
              </span>
              <Tag tone={t.status === "blocked" ? "bad" : "warn"}>{t.status === "blocked" ? "Blocked" : t.needsEvidence ? "Evidence" : "Sign-off"}</Tag>
            </li>
          ))}
          {invs.map((i) => (
            <li key={i.id} className="is-click" onClick={() => openRef({ kind: "invoice", id: i.id })}>
              <span className="cgd-q-main">
                <b>
                  Invoice {i.number}, {eur(i.amount)}
                </b>
                <span>{eligibility(s, i).missing.join("; ") || "Clear"}</span>
              </span>
              <Tag tone={toneOf(i.status)}>{LABEL[i.status]}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cgd-empty">Nothing blocked on this project.</p>
      )}
    </Card>
  );
}

function Certificates({ s, propertyId, tasks }: { s: State; propertyId: string; tasks: ProjectTask[] }) {
  const certs = propCerts(s, propertyId);
  const certTask = tasks.find((t) => t.phase === "Certification");
  const accepted = certs.filter((c) => c.status === "accepted").length;
  return (
    <Card pad={false} title="Certificate requirements" meta={certs.length ? `${accepted} of ${certs.length} accepted` : "None requested yet"}>
      {certs.length ? (
        <ul className="cgd-rows">
          {certs
            .slice()
            .sort((a, b) => Number(a.status === "accepted") - Number(b.status === "accepted"))
            .map((c) => (
              <li key={c.id} className="is-click" onClick={() => openRef({ kind: "cert", id: c.id })}>
                <span className="cgd-q-main">
                  <b>{c.type}</b>
                  <span>{contractor(s, c.contractorId)?.name}</span>
                </span>
                <Tag tone={toneOf(c.status)}>{LABEL[c.status]}</Tag>
              </li>
            ))}
        </ul>
      ) : (
        <div style={{ padding: "4px 20px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
          <p className="cgd-note">{certTask ? `Certification is scheduled from ${day(certTask.start)}. Set the requirements now so they go out with each works order.` : "No certification step on this project."}</p>
          <div>
            <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "register" }, { kind: "property", id: propertyId })}>
              Open certificate register
            </Btn>
          </div>
        </div>
      )}
    </Card>
  );
}
