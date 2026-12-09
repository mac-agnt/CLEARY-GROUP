import { useMemo, useState, type ReactNode } from "react";
import { Btn, Card, Drawer, Empty, IconBtn, Menu, SectionHead, Seg, type MenuItem, type Tone } from "../../components/ui";
import { DEMO_DATE, DIVISIONS } from "../fixtures";
import {
  attachEvidence, canSignOff, contractor, day, daysBetween, delayDays, eligibility, eur, gates, inDivision, navigate, openRef, pct, prop,
  propCerts, requestContractorAction, setDivision, signOff, useCleary,
} from "../store";
import type { Invoice, InvoiceLine, Project, ProjectTask, State } from "../types";
import { AgentStrip, Bar, BizHead, Fig, IC, Ico, KV, LABEL, Paper, Photo, RefLink, Tag, toneOf, useFocus } from "../ui";
import "./refurb.css";

/* Refurbishments: projects, the works schedule, contractors, budgets and the work
   sign-off that decides whether a contractor invoice can go for approval. Every figure
   comes from the shared store; every button calls a store action or opens a record. */

const PHASES = ["Strip-out", "Structural works", "Electrical works", "Plumbing", "Fire systems", "Finishing", "Inspection", "Certification", "Handover"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOTS = "M5 12h.01 M12 12h.01 M19 12h.01";
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/* ── shared reads ──────────────────────────────────────────────────────── */
const visibleProjects = (s: State) => s.projects.filter((p) => inDivision(s, prop(s, p.propertyId)));
const projectTasks = (s: State, id: string) =>
  s.tasks.filter((t) => t.projectId === id).sort((a, b) => PHASES.indexOf(a.phase) - PHASES.indexOf(b.phase) || a.start.localeCompare(b.start));
const projectOf = (s: State, t: ProjectTask) => s.projects.find((p) => p.id === t.projectId)!;
function lineOf(s: State, t: ProjectTask): { inv: Invoice; line: InvoiceLine } | undefined {
  for (const inv of s.invoices) {
    const line = inv.lines.find((l) => l.taskId === t.id || l.id === t.invoiceLine);
    if (line) return { inv, line };
  }
  return undefined;
}
const awaitingSignOff = (t: ProjectTask) => !t.signedOff && (t.status === "complete" || t.status === "done");
const statusText = (t: ProjectTask) => (t.needsEvidence ? "Complete, evidence missing" : t.status === "done" && t.signedOff ? "Signed off" : LABEL[t.status] || t.status);
const statusTone = (t: ProjectTask): Tone =>
  t.needsEvidence ? "bad" : t.status === "in-progress" ? "accent" : t.status === "done" && !t.signedOff ? "warn" : toneOf(t.status);
const evidenceFile = (t: ProjectTask) => (t.needsEvidence ? t.needsEvidence + ".pdf" : `${t.label} completion photos.pdf`);
const goSignoff = (taskId: string) => navigate({ page: "Biz", biz: "refurb", tab: "signoff" }, { kind: "task", id: taskId });
const goSchedule = (taskId?: string) => navigate({ page: "Biz", biz: "refurb", tab: "schedule" }, taskId ? { kind: "task", id: taskId } : undefined);

function depState(d: ProjectTask): { ok: boolean; text: string } {
  if (d.signedOff) return { ok: true, text: `signed off ${d.signedOff.at.split(",")[0]}` };
  if (d.status === "done") return { ok: true, text: "done" };
  if (d.status === "complete") return { ok: false, text: d.needsEvidence ? `complete, ${d.needsEvidence.toLowerCase()} missing` : "complete, awaiting sign-off" };
  if (d.status === "in-progress") return { ok: false, text: `in progress, due ${day(d.end)}` };
  if (d.status === "blocked") return { ok: false, text: "blocked" };
  return { ok: false, text: `scheduled from ${day(d.start)}` };
}

/** Euros of unpaid invoice lines that are waiting on a sign-off in this project. */
function heldByWorks(s: State, projectId: string) {
  return s.invoices
    .filter((i) => i.projectId === projectId && i.status !== "paid" && i.status !== "approved")
    .flatMap((i) => i.lines)
    .filter((l) => {
      const t = s.tasks.find((x) => x.id === l.taskId);
      return t && !t.signedOff;
    })
    .reduce((n, l) => n + l.amount, 0);
}

function blockers(s: State, p: Project): { tone: "bad" | "warn" | "ok"; text: string }[] {
  const out: { tone: "bad" | "warn" | "ok"; text: string }[] = [];
  const ts = projectTasks(s, p.id);
  const pr = prop(s, p.propertyId);
  ts.filter((t) => t.needsEvidence).forEach((t) => out.push({ tone: "bad", text: `${t.label}: marked complete without ${t.needsEvidence!.toLowerCase()}.` }));
  ts.filter((t) => canSignOff(t)).forEach((t) => out.push({ tone: "warn", text: `${t.label}: complete with evidence, awaiting project manager sign-off.` }));
  if (pr.stage === "certification" || pr.stage === "handover") {
    const g = gates(s, pr.id);
    const open = propCerts(s, pr.id).filter((c) => c.status !== "accepted");
    if (open.length) out.push({ tone: "bad", text: `${open.length} of ${g.total} certificates not accepted: ${open.map((c) => c.type.toLowerCase()).join("; ")}.` });
    ts.filter((t) => t.status === "blocked").forEach((t) => out.push({ tone: "bad", text: `${t.label}: blocked until certification gates are met.` }));
  }
  s.invoices
    .filter((i) => i.projectId === p.id && (i.status === "blocked" || i.status === "held"))
    .forEach((i) => out.push({ tone: "warn", text: `${i.number} (${eur(i.amount)}) ${i.status === "held" ? "held until its certificate is accepted" : "blocked: " + eligibility(s, i).missing.length + " unsupported " + (eligibility(s, i).missing.length === 1 ? "line" : "lines")}.` }));
  return out;
}

function nextAction(s: State, p: Project): { label: string; why: ReactNode; go: () => void } {
  const ts = projectTasks(s, p.id);
  const pr = prop(s, p.propertyId);
  const pending = ts.filter((t) => t.needsEvidence || canSignOff(t));
  if (pending.length) {
    const held = heldByWorks(s, p.id);
    return {
      label: "Review work sign-off",
      why: (
        <>
          <b>{plural(pending.length, "milestone")}</b> complete without sign-off{held ? <>, holding {eur(held)} of invoiced work</> : null}.
        </>
      ),
      go: () => goSignoff(pending[0].id),
    };
  }
  if (pr.stage === "certification") {
    const g = gates(s, pr.id);
    return {
      label: "Open certification readiness",
      why: (
        <>
          <b>
            {g.accepted} of {g.total} certificates
          </b>{" "}
          accepted. Occupation is {plural(delayDays(pr), "day")} past plan.
        </>
      ),
      go: () => navigate({ page: "Biz", biz: "certs", tab: "readiness" }, { kind: "property", id: pr.id }),
    };
  }
  if (pr.stage === "handover") {
    return { label: "Open handover", why: <>Every gate is met. Ready for Kobe Living.</>, go: () => navigate({ page: "Biz", biz: "props", tab: "handover" }, { kind: "property", id: pr.id }) };
  }
  if (!ts.length) {
    const n = propCerts(s, pr.id).length;
    return {
      label: "Review certificate requirements",
      why: (
        <>
          Scoping. <b>{plural(n, "certificate requirement")}</b> set before works start; the schedule follows the scope.
        </>
      ),
      go: () => navigate({ page: "Biz", biz: "certs", tab: "requests" }, { kind: "property", id: pr.id }),
    };
  }
  const live = ts.find((t) => t.status === "in-progress") || ts.find((t) => t.status === "scheduled");
  return { label: "Open schedule", why: live ? <>Next on site: <b>{live.label}</b>, {day(live.start)}.</> : <>No open milestones.</>, go: () => goSchedule(live?.id) };
}

/* ── the page ──────────────────────────────────────────────────────────── */
export default function Refurbishments({ tab }: { tab: string }) {
  const s = useCleary();
  const show = s.division === "all" || s.division === "refurb";
  const projs = visibleProjects(s);
  const tasks = s.tasks.filter((t) => projs.some((p) => p.id === t.projectId));
  const pending = tasks.filter((t) => awaitingSignOff(t)).length;
  const onSite = projs.filter((p) => prop(s, p.propertyId).stage === "refurbishment").length;
  const certBlocked = projs.filter((p) => prop(s, p.propertyId).stage === "certification").length;

  const sub = !show
    ? "Refurbishment projects show under All businesses or Refurbishment."
    : tab === "contractors"
      ? `${plural(s.contractors.length, "contractor")}, ${s.certs.filter((c) => c.status !== "accepted").length} certificates outstanding, ${plural(pending, "milestone")} awaiting sign-off.`
      : tab === "budgets"
        ? `${eur(projs.reduce((n, p) => n + p.committed, 0))} committed of ${eur(projs.reduce((n, p) => n + p.budget, 0))} across ${plural(projs.length, "project")}.`
        : tab === "signoff"
          ? `${plural(pending, "milestone")} awaiting sign-off, ${plural(s.invoices.filter((i) => i.status === "blocked").length, "invoice")} blocked until works are signed off.`
          : `${plural(projs.length, "project")}: ${onSite} on site, ${certBlocked} blocked at certification. ${plural(pending, "milestone")} awaiting sign-off.`;

  let body: ReactNode;
  if (!show) {
    const label = DIVISIONS.find((d) => d.id === s.division)?.label || s.division;
    body = (
      <Card>
        <Empty
          icon={<Ico d={IC.lock} size={18} />}
          title="Refurbishment is filtered out"
          sub={`The business selector is set to ${label}. Market Court, Carlow House and any newly acquired project show under All businesses or Refurbishment.`}
          action={<Btn onClick={() => setDivision("refurb")}>Show Refurbishment</Btn>}
        />
      </Card>
    );
  } else if (tab === "schedule") body = <Schedule projs={projs} />;
  else if (tab === "contractors") body = <Contractors projs={projs} />;
  else if (tab === "budgets") body = <Budgets projs={projs} />;
  else if (tab === "signoff") body = <SignOff projs={projs} />;
  else body = <Projects projs={projs} />;

  return (
    <div className="ui-page cg-page">
      <BizHead title="Refurbishments" sub={sub} />
      {body}
    </div>
  );
}

/* ── projects ──────────────────────────────────────────────────────────── */
function Projects({ projs }: { projs: Project[] }) {
  const s = useCleary();
  const [on, setOn] = useState<string | null>(null);
  useFocus("project", setOn);
  const budget = projs.reduce((n, p) => n + p.budget, 0);
  const committed = projs.reduce((n, p) => n + p.committed, 0);
  const approved = projs.reduce((n, p) => n + p.approved, 0);
  const pendingTasks = s.tasks.filter((t) => projs.some((p) => p.id === t.projectId) && awaitingSignOff(t));
  if (!projs.length) return <Card><Empty title="No refurbishment projects" sub="A project appears here when an acquisition is converted." /></Card>;
  return (
    <div className="cg-stack">
      <div className="cg-figs">
        <Fig label="Refurbishment budget" value={eur(budget)} note={plural(projs.length, "project")} />
        <Fig label="Committed" value={eur(committed)} note={pct((committed / budget) * 100) + " of budget"} />
        <Fig label="Approved for payment" value={eur(approved)} note={pct((approved / budget) * 100) + " of budget"} />
        <Fig label="Awaiting sign-off" value={pendingTasks.length} note={eur(projs.reduce((n, p) => n + heldByWorks(s, p.id), 0)) + " of invoiced work held"} tone={pendingTasks.length ? "warn" : "ok"} />
      </div>
      <div className="rf-projects">
        {projs.map((p) => (
          <ProjectCard key={p.id} p={p} on={on === p.id} />
        ))}
      </div>
      <AgentStrip id="project" />
    </div>
  );
}

function ProjectCard({ p, on }: { p: Project; on: boolean }) {
  const s = useCleary();
  const pr = prop(s, p.propertyId);
  const ts = projectTasks(s, p.id);
  const signed = ts.filter((t) => t.signedOff).length;
  const late = daysBetween(p.planned, DEMO_DATE);
  const bl = blockers(s, p);
  const next = nextAction(s, p);
  const menu: MenuItem[] = [
    { label: "Open schedule", onSelect: () => goSchedule(ts.find((t) => t.status === "in-progress")?.id) },
    { label: "Open budget", onSelect: () => navigate({ page: "Biz", biz: "refurb", tab: "budgets" }, { kind: "project", id: p.id }) },
    { label: "Open property record", onSelect: () => openRef({ kind: "property", id: pr.id }) },
  ];
  return (
    <article className="rf-proj" data-rec={p.id} style={on ? { borderColor: "var(--accent-line)" } : undefined}>
      <Photo src={pr.photo} alt={pr.name} ratio="4 / 3" />
      <div className="rf-proj-body">
        <div className="rf-proj-top">
          <div>
            <h2>{p.name}</h2>
            <p>
              {pr.town}, {pr.units} units · {p.stage} · {p.pm}
            </p>
          </div>
          <Tag tone={toneOf(pr.stage)}>{LABEL[pr.stage]}</Tag>
        </div>
        <KV
          rows={[
            ["Planned completion", <span key="pc">{day(p.planned)}{late > 0 ? <span style={{ color: "var(--bad)" }}> · {plural(late, "day")} late</span> : <span className="cg-muted" style={{ display: "inline" }}> · in {plural(-late, "day")}</span>}</span>],
            ["Milestones signed off", ts.length ? `${signed} of ${ts.length}` : "Schedule not set"],
          ]}
        />
        <div className="rf-money">
          <div>
            <span>Budget</span>
            <b>{eur(p.budget)}</b>
            <small>Contingency {pct(p.contingency * 100)}, {eur(Math.round(p.budget * p.contingency))}</small>
          </div>
          <div>
            <span>Committed</span>
            <b>{eur(p.committed)}</b>
            <Bar value={p.committed / p.budget} tone="accent" />
          </div>
          <div>
            <span>Approved</span>
            <b>{eur(p.approved)}</b>
            <Bar value={p.approved / p.budget} tone="ok" />
          </div>
        </div>
        <div>
          <p className="rf-sub">What is blocking</p>
          <ul className="rf-blockers">
            {bl.length ? (
              bl.map((b, i) => (
                <li key={i} className={"is-" + b.tone}>
                  <Ico d={b.tone === "ok" ? IC.check : IC.warn} size={13} />
                  <span>{b.text}</span>
                </li>
              ))
            ) : (
              <li className="is-ok">
                <Ico d={IC.check} size={13} />
                <span>Nothing blocking.</span>
              </li>
            )}
          </ul>
        </div>
        <div className="rf-next">
          <p>{next.why}</p>
          <Btn variant="primary" size="sm" onClick={next.go} icon={<Ico d={IC.arrow} size={13} />}>
            {next.label}
          </Btn>
          <Menu align="end" label={"More for " + p.name} items={menu} trigger={(_, toggle) => <IconBtn label="More" onClick={toggle}><Ico d={DOTS} size={16} sw={3} /></IconBtn>} />
        </div>
      </div>
    </article>
  );
}

/* ── schedule ──────────────────────────────────────────────────────────── */
function monthsSpan(a: string, b: string) {
  let [y, m] = a.split("-").map(Number);
  const [y2, m2] = b.split("-").map(Number);
  const out: { key: string; label: string; days: number }[] = [];
  while (y < y2 || (y === y2 && m <= m2)) {
    out.push({ key: `${y}-${m}`, label: MONTHS[m - 1] + (y !== 2026 ? " " + y : ""), days: new Date(Date.UTC(y, m, 0)).getUTCDate() });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

function Schedule({ projs }: { projs: Project[] }) {
  const s = useCleary();
  const withTasks = projs.filter((p) => s.tasks.some((t) => t.projectId === p.id));
  const [pid, setPid] = useState<string>(withTasks[0]?.id || projs[0]?.id || "");
  const [sel, setSel] = useState<string | null>(null);
  useFocus("task", (id) => {
    const t = s.tasks.find((x) => x.id === id);
    if (t) {
      setPid(t.projectId);
      setSel(id);
    }
  });
  useFocus("project", (id) => setPid(id));
  const p = projs.find((x) => x.id === pid) || projs[0];
  const ts = p ? projectTasks(s, p.id) : [];

  const range = useMemo(() => {
    if (!ts.length) return null;
    const start = ts.reduce((m, t) => (t.start < m ? t.start : m), ts[0].start);
    const end = ts.reduce((m, t) => (t.end > m ? t.end : m), ts[0].end);
    const months = monthsSpan(start, end);
    const from = start.slice(0, 8) + "01";
    const total = months.reduce((n, x) => n + x.days, 0);
    return { months, from, total };
  }, [ts]);

  if (!p) return <Card><Empty title="No refurbishment projects" /></Card>;
  const defaultSel = ts.find((t) => t.needsEvidence || canSignOff(t)) || ts.find((t) => t.status === "in-progress") || ts[0];
  const cur = ts.find((t) => t.id === sel) || defaultSel;
  const pos = (iso: string) => (range ? (daysBetween(range.from, iso) / range.total) * 100 : 0);
  const todayIn = range && DEMO_DATE >= range.from && pos(DEMO_DATE) <= 100;

  return (
    <div className="cg-stack">
      <div className="cg-row">
        <Seg label="Project" size="sm" value={p.id} onPick={(id) => { setPid(id); setSel(null); }} items={projs.map((x) => ({ id: x.id, label: prop(s, x.propertyId).name }))} />
        <span className="cg-grow" />
        <div className="rf-legend" aria-label="Legend">
          <span><i className="is-done" />Signed off</span>
          <span><i className="is-complete" />Complete, awaiting sign-off</span>
          <span><i className="is-in-progress" />In progress</span>
          <span><i className="is-scheduled" />Scheduled</span>
          <span><i className="is-blocked" />Blocked</span>
          <span><i className="is-today" />Today, {day(DEMO_DATE)}</span>
        </div>
      </div>
      {!ts.length || !range ? (
        <Card>
          <Empty icon={<Ico d={IC.clock} size={18} />} title="No milestones yet" sub={`${p.name} is in ${p.stage.toLowerCase()}. Milestones are set once the scope and contractors are confirmed; works start ${day(p.start)}.`} />
        </Card>
      ) : (
        <div className="cg-split is-wide">
          <Card title={p.name} meta={`${day(p.start)} to ${day(p.planned)} · ${ts.filter((t) => t.signedOff).length} of ${ts.length} milestones signed off`}>
            <div className="rf-tl-wrap">
              <div className="cg-tl" role="list">
                <div className="cg-tl-head">
                  <span />
                  <div className="cg-tl-months" style={{ gridTemplateColumns: range.months.map((m) => m.days + "fr").join(" ") }}>
                    {range.months.map((m) => (
                      <span key={m.key}>{m.label}</span>
                    ))}
                  </div>
                </div>
                {ts.map((t) => {
                  const left = pos(t.start);
                  const width = ((daysBetween(t.start, t.end) + 1) / range.total) * 100;
                  const isOn = cur?.id === t.id;
                  return (
                    <div key={t.id} className="cg-tl-row" role="listitem" data-rec={t.id}>
                      <button type="button" className={"cg-tl-label" + (isOn ? " is-on" : "")} onClick={() => setSel(t.id)}>
                        <b>{t.label}</b>
                        <small>{t.phase}{t.contractorId ? " · " + contractor(s, t.contractorId)?.name : ""}</small>
                      </button>
                      <div className="cg-tl-track">
                        <button
                          type="button"
                          className={`cg-tl-bar is-${t.status}${isOn ? " is-on" : ""}`}
                          style={{ left: left + "%", width: Math.max(width, 1.2) + "%" }}
                          onClick={() => setSel(t.id)}
                          aria-label={`${t.label}, ${day(t.start)} to ${day(t.end)}, ${statusText(t)}`}
                          title={`${t.label}: ${day(t.start)} to ${day(t.end)}`}
                        >
                          {width > 9 ? t.label : ""}
                        </button>
                        {todayIn && <span className="cg-tl-today" style={{ left: pos(DEMO_DATE) + "%" }} aria-hidden="true" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
          {cur && <Milestone t={cur} onPick={setSel} />}
        </div>
      )}
    </div>
  );
}

function Milestone({ t, onPick }: { t: ProjectTask; onPick: (id: string) => void }) {
  const s = useCleary();
  const c = contractor(s, t.contractorId);
  const deps = t.dependsOn.map((id) => s.tasks.find((x) => x.id === id)).filter((x): x is ProjectTask => !!x);
  const holds = s.tasks.filter((x) => x.dependsOn.includes(t.id));
  const link = lineOf(s, t);
  const ready = deps.every((d) => depState(d).ok);
  const menu: MenuItem[] = [];
  if (c) menu.push({ label: "Request contractor action", onSelect: () => requestContractorAction(t.id, t.needsEvidence ? `please upload ${t.needsEvidence.toLowerCase()}` : "please confirm progress and next date") });
  if (!t.signedOff && (t.status === "complete" || t.status === "in-progress") && !t.needsEvidence) menu.push({ label: "Attach site photos", onSelect: () => attachEvidence(t.id, `${t.label} site photos.pdf`) });
  menu.push({ label: "Open in work sign-off", onSelect: () => goSignoff(t.id) });
  if (link) menu.push({ label: `Open invoice ${link.inv.number}`, onSelect: () => openRef({ kind: "invoice", id: link.inv.id }) });

  return (
    <Card title={t.label} meta={`${t.phase} · ${projectOf(s, t).name}`} actions={<Tag tone={statusTone(t)}>{statusText(t)}</Tag>}>
      <div className="cg-stack">
        <KV
          rows={[
            ["Contractor", c ? <RefLink key="c" r={{ kind: "contractor", id: c.id }}>{c.name}</RefLink> : "Project team"],
            ["Dates", `${day(t.start)} to ${day(t.end)}`],
            ["Linked invoice line", link ? <RefLink key="i" r={{ kind: "invoice", id: link.inv.id }}>{link.inv.number}, {link.line.label}, {eur(link.line.amount)}</RefLink> : "None"],
            ["Sign-off", t.signedOff ? `${t.signedOff.by}, ${t.signedOff.at}` : "Not signed off"],
          ]}
        />
        <div>
          <p className="rf-sub">Waits for{deps.length && ready ? ", all satisfied" : ""}</p>
          <ul className="rf-deps">
            {deps.length ? (
              deps.map((d) => {
                const st = depState(d);
                return (
                  <li key={d.id} className={st.ok ? "is-ok" : "is-wait"}>
                    <Ico d={st.ok ? IC.check : IC.clock} size={13} sw={st.ok ? 2.4 : 1.8} />
                    <span>
                      <button type="button" className="cg-ref" onClick={() => onPick(d.id)}>{d.label}</button> <small>({st.text})</small>
                    </span>
                  </li>
                );
              })
            ) : (
              <li className="is-ok"><Ico d={IC.check} size={13} /><span>Nothing. This milestone can start on its own.</span></li>
            )}
          </ul>
        </div>
        {holds.length > 0 && (
          <div>
            <p className="rf-sub">Holds up</p>
            <ul className="rf-deps">
              {holds.map((h) => (
                <li key={h.id}>
                  <Ico d={IC.arrow} size={13} />
                  <span>
                    <button type="button" className="cg-ref" onClick={() => onPick(h.id)}>{h.label}</button> <small>({day(h.start)})</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <p className="rf-sub">Evidence</p>
          <Evidence t={t} />
        </div>
        <div className="rf-actions">
          {t.needsEvidence ? (
            <Btn variant="primary" size="sm" icon={<Ico d={IC.upload} size={13} />} onClick={() => attachEvidence(t.id, evidenceFile(t))}>
              Attach {t.needsEvidence.toLowerCase()}
            </Btn>
          ) : canSignOff(t) ? (
            <Btn variant="primary" size="sm" icon={<Ico d={IC.check} size={13} />} onClick={() => signOff(t.id)}>
              Sign off
            </Btn>
          ) : null}
          <Menu label={"More for " + t.label} items={menu} trigger={(_, toggle) => <Btn size="sm" onClick={toggle}>More</Btn>} />
        </div>
      </div>
    </Card>
  );
}

/* ── evidence chips and the preview drawer ─────────────────────────────── */
function evidenceDoc(s: State, t: ProjectTask, file: string) {
  const c = contractor(s, t.contractorId);
  const pr = prop(s, projectOf(s, t).propertyId);
  const sign = c ? c.contact : undefined;
  const photos = /\((\d+)\)/.exec(file);
  if (/^Lighting layout/i.test(file))
    return {
      sign,
      lines: [["Property", `${pr.name}, ${pr.town}`], ["Drawing", "Lighting layout, as installed"], ["Areas", `Units 1 to ${pr.units}, stairs and hall`], ["Fittings", "Positions marked room by room"], ["Emergency lighting", "Marked on each landing"], ["Circuits", "Referenced to the circuit schedule"], ["Issued", day(t.end)]] as [string, string][],
      shows: ["Every unit and the common areas are drawn.", "Fitting positions agree with the approved layout.", "Circuit references match the distribution schedule already signed off."],
    };
  if (/test results/i.test(file))
    return {
      sign,
      lines: [["Property", `${pr.name}, whole building`], ["Document", "Electrical installation test results"], ["Circuits tested", "Every lighting and power circuit"], ["Insulation resistance", "Recorded per circuit"], ["RCD trip times", "Recorded per device"], ["Tested by", c ? `${c.contact}, ${c.name}` : "Contractor"], ["Test date", day(t.end)]] as [string, string][],
      shows: ["Results recorded for every circuit on the schedule.", "Tester named and signed.", "Test date falls after the installation finished."],
    };
  if (photos || /photos/i.test(file))
    return {
      sign,
      lines: [["Property", `${pr.name}, ${pr.town}`], ["Photo set", photos ? `${photos[1]} photos` : "Site photos"], ["Covers", t.label], ["Taken", `${day(t.start)} to ${day(t.end)}`], ["Location tags", "Unit or room in each caption"], ["Uploaded by", c?.name || "Project team"]] as [string, string][],
      shows: [`${t.label} shown as finished, covers and fittings in place.`, "Each photo tagged to a unit or room.", "Nothing visibly left open or unfinished."],
    };
  return {
    sign,
    lines: [["Property", `${pr.name}, ${pr.town}`], ["Document", file.replace(/\.pdf$/i, "")], ["Supports", t.label], ["From", c?.name || "Project team"], ["Dated", day(t.end)]] as [string, string][],
    shows: [`Supports completion of ${t.label.toLowerCase()}.`],
  };
}

function Evidence({ t, onSign = (x) => signOff(x.id) }: { t: ProjectTask; onSign?: (t: ProjectTask) => void }) {
  const s = useCleary();
  const [open, setOpen] = useState<string | null>(null);
  const doc = open ? evidenceDoc(s, t, open) : null;
  return (
    <>
      {t.evidence.length ? (
        <div className="rf-ev">
          {t.evidence.map((f) => (
            <button key={f} type="button" onClick={() => setOpen(f)} title={"Preview " + f}>
              <Ico d={IC.doc} size={12} />
              {f}
            </button>
          ))}
        </div>
      ) : (
        <span className="rf-missing">{t.needsEvidence ? `Missing: ${t.needsEvidence.toLowerCase()}` : "None attached"}</span>
      )}
      <Drawer
        open={!!open && !!doc}
        onClose={() => setOpen(null)}
        title={open || ""}
        sub={`${t.label}, ${projectOf(s, t).name}`}
        actions={canSignOff(t) ? <Btn variant="primary" size="sm" onClick={() => onSign(t)}>Sign off</Btn> : undefined}
      >
        {doc && open && (
          <div className="cg-stack">
            <Paper title={open.replace(/\.pdf$/i, "")} lines={doc.lines} sign={doc.sign} />
            <div className="rf-shows">
              <SectionHead title="What this evidence shows" meta="Simulated summary of the document" />
              <ul className="cg-issues is-ok">
                {doc.shows.map((x) => (
                  <li key={x}>
                    <Ico d={IC.check} size={13} sw={2.2} />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <KV
              rows={[
                ["Attached to", t.label],
                ["Status", statusText(t)],
                ["Sign-off", t.signedOff ? `${t.signedOff.by}, ${t.signedOff.at}` : canSignOff(t) ? "Ready for project manager sign-off" : "Not yet possible"],
              ]}
            />
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ── contractors ───────────────────────────────────────────────────────── */
function Contractors({ projs }: { projs: Project[] }) {
  const s = useCleary();
  const [open, setOpen] = useState<string | null>(null);
  useFocus("contractor", setOpen);
  const ids = new Set(projs.map((p) => p.id));
  const rows = s.contractors.map((c) => {
    const ts = s.tasks.filter((t) => t.contractorId === c.id && ids.has(t.projectId));
    const projects = [...new Set(ts.map((t) => t.projectId))].map((id) => s.projects.find((p) => p.id === id)!);
    const next = ts.filter((t) => t.status === "scheduled" || t.status === "in-progress").sort((a, b) => a.start.localeCompare(b.start))[0];
    const certs = s.certs.filter((x) => x.contractorId === c.id && x.status !== "accepted");
    const awaiting = ts.filter(awaitingSignOff);
    return { c, ts, projects, next, certs, awaiting };
  });
  const cur = rows.find((r) => r.c.id === open);
  return (
    <>
      <Card pad={false}>
        <div className="cg-scroll">
          <table className="cg-table">
            <thead>
              <tr>
                <th>Contractor</th>
                <th>Trade</th>
                <th>Projects</th>
                <th>Next scheduled work</th>
                <th>Outstanding certificates</th>
                <th>Awaiting sign-off</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, projects, next, certs, awaiting }) => (
                <tr key={c.id} data-rec={c.id} className={"is-click" + (open === c.id ? " is-on" : "")} onClick={() => setOpen(c.id)}>
                  <td>
                    <b>{c.name}</b>
                    <small>{c.contact}</small>
                  </td>
                  <td>{c.trade}</td>
                  <td>{projects.length ? projects.map((p) => prop(s, p.propertyId).name).join(", ") : <span className="cg-muted">None open</span>}</td>
                  <td>
                    {next ? (
                      <>
                        {next.label}
                        <small>{day(next.start)}, {prop(s, projectOf(s, next).propertyId).name}</small>
                      </>
                    ) : (
                      <span className="cg-muted">Nothing scheduled</span>
                    )}
                  </td>
                  <td>{certs.length ? <Tag tone={certs.some((x) => x.status === "missing" || x.status === "correction") ? "bad" : "warn"}>{plural(certs.length, "certificate")}</Tag> : <span className="cg-muted">None</span>}</td>
                  <td>{awaiting.length ? <Tag tone="warn">{plural(awaiting.length, "milestone")}</Tag> : <span className="cg-muted">None</span>}</td>
                  <td>{c.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Drawer open={!!cur} onClose={() => setOpen(null)} title={cur?.c.name || ""} sub={cur ? `${cur.c.trade} · ${cur.c.contact}, ${cur.c.phone}` : ""}>
        {cur && (
          <div className="cg-stack">
            <KV rows={[["Contact", cur.c.contact], ["Phone", cur.c.phone], ["Rating", cur.c.rating], ["Invoices", String(s.invoices.filter((i) => i.contractorId === cur.c.id).length)]]} />
            {s.contracts.filter((k) => k.contractorId === cur.c.id).map((k) => {
              const paid = k.stages.filter((st) => st.status === "paid").reduce((t, st) => t + st.amount, 0);
              const invoiced = k.stages.filter((st) => st.status === "invoiced").reduce((t, st) => t + st.amount, 0);
              const open = s.invoices.filter((i) => i.contractorId === k.contractorId && i.projectId === k.projectId && i.status !== "paid" && i.status !== "approved");
              const billed = open.reduce((t, i) => t + i.amount, 0);
              return (
                <div key={k.id}>
                  <SectionHead title={k.title} meta={`Contract ${eur(k.value)} · signed ${k.signed}`} />
                  <KV rows={[
                    ["Paid", `${eur(paid)} over ${k.stages.filter((st) => st.status === "paid").length} stages`],
                    ["Invoiced, not paid", open.length ? `${eur(billed)} (${open.map((i) => i.number).join(", ")})${billed > invoiced ? `, ${eur(billed - invoiced)} more than the stage agreed` : ""}` : "Nothing"],
                    ["Left on the contract", eur(k.value - paid - invoiced)],
                    ["Contract", k.doc],
                  ]} />
                  {open.map((i) => <div key={i.id} className="cg-row is-end" style={{ marginTop: 6 }}><RefLink r={{ kind: "invoice", id: i.id }}>{i.number} against the contract</RefLink></div>)}
                </div>
              );
            })}
            <div>
              <SectionHead title="Milestones" meta={plural(cur.ts.length, "milestone")} />
              {cur.ts.length ? (
                <ul className="cg-list">
                  {cur.ts.map((t) => (
                    <li key={t.id} className="is-click" onClick={() => goSchedule(t.id)}>
                      <div className="cg-li-main">
                        <b>{t.label}</b>
                        <span>{prop(s, projectOf(s, t).propertyId).name} · {day(t.start)} to {day(t.end)}</span>
                      </div>
                      <Tag tone={statusTone(t)}>{statusText(t)}</Tag>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cg-muted">No milestones on open projects.</p>
              )}
            </div>
            <div>
              <SectionHead title="Outstanding certificates" meta={plural(cur.certs.length, "certificate")} />
              {cur.certs.length ? (
                <ul className="cg-list">
                  {cur.certs.map((x) => (
                    <li key={x.id}>
                      <div className="cg-li-main">
                        <b>{x.type}</b>
                        <span>{prop(s, x.propertyId).name} · due {day(x.due)}{x.promised ? ", promised " + day(x.promised) : ""}</span>
                      </div>
                      <RefLink r={{ kind: "cert", id: x.id }}>{LABEL[x.status]}</RefLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cg-muted">Every certificate from this contractor is accepted.</p>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ── budgets ───────────────────────────────────────────────────────────── */
function Budgets({ projs }: { projs: Project[] }) {
  const s = useCleary();
  const [on, setOn] = useState<string | null>(null);
  useFocus("project", setOn);
  const budget = projs.reduce((n, p) => n + p.budget, 0);
  const committed = projs.reduce((n, p) => n + p.committed, 0);
  const approved = projs.reduce((n, p) => n + p.approved, 0);
  const contingency = projs.reduce((n, p) => n + Math.round(p.budget * p.contingency), 0);
  if (!projs.length) return <Card><Empty title="No refurbishment projects" /></Card>;
  return (
    <div className="cg-stack">
      <div className="cg-figs">
        <Fig label="Budget" value={eur(budget)} note={plural(projs.length, "project")} />
        <Fig label="Committed" value={eur(committed)} note={pct((committed / budget) * 100) + " of budget"} />
        <Fig label="Approved" value={eur(approved)} note={eur(committed - approved) + " committed, not yet approved"} />
        <Fig label="Uncommitted" value={eur(budget - committed)} note={"Contingency " + eur(contingency)} />
      </div>
      <div className="cg-split is-even">
        {projs.map((p) => {
          const pr = prop(s, p.propertyId);
          const cont = Math.round(p.budget * p.contingency);
          const remaining = p.budget - p.committed;
          const invs = s.invoices.filter((i) => i.projectId === p.id);
          return (
            <div key={p.id} data-rec={p.id} style={on === p.id ? { outline: "2px solid var(--accent-line)", borderRadius: "var(--card-r,18px)" } : undefined}>
              <Card title={p.name} meta={`${pr.town} · ${p.stage} · planned ${day(p.planned)}`}>
                <div className="rf-budget">
                  <div className="rf-meter">
                    <div className="rf-meter-row"><span>Committed</span><span><b>{eur(p.committed)}</b> of {eur(p.budget)}</span></div>
                    <Bar value={p.committed / p.budget} tone="accent" />
                  </div>
                  <div className="rf-meter">
                    <div className="rf-meter-row"><span>Approved for payment</span><span><b>{eur(p.approved)}</b> of {eur(p.budget)}</span></div>
                    <Bar value={p.approved / p.budget} tone="ok" />
                  </div>
                  <KV
                    rows={[
                      ["Contingency", `${eur(cont)} (${pct(p.contingency * 100)})`],
                      ["Uncommitted budget", <span key="r" style={{ color: remaining < cont ? "var(--warn)" : undefined }}>{eur(remaining)}</span>],
                      ["Committed, not yet approved", eur(p.committed - p.approved)],
                    ]}
                  />
                  {remaining < cont && <p className="cg-muted">Uncommitted budget is below the contingency allowance. Any further variation draws on contingency.</p>}
                  <div>
                    <SectionHead title="Invoices" meta={invs.length ? `${eur(invs.reduce((n, i) => n + i.amount, 0))} received` : "None received"} />
                    {invs.length ? (
                      <ul className="cg-list">
                        {invs.map((i) => {
                          const e = eligibility(s, i);
                          const signed = e.lines.filter((l) => l.ok).length;
                          return (
                            <li key={i.id}>
                              <div className="cg-li-main">
                                <b><RefLink r={{ kind: "invoice", id: i.id }}>{i.number}</RefLink> · {contractor(s, i.contractorId)?.name}</b>
                                <span>Received {i.received} · {signed} of {i.lines.length} {i.lines.length === 1 ? "line" : "lines"} signed off</span>
                              </div>
                              <span className="cg-li-amt">{eur(i.amount)}</span>
                              <Tag tone={toneOf(i.status)}>{LABEL[i.status]}</Tag>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="cg-muted">No contractor invoices yet.</p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── work sign-off ─────────────────────────────────────────────────────── */
type Change = { taskId: string; kind: "signoff" | "evidence"; file?: string; invId?: string; before?: number };

function SignOff({ projs }: { projs: Project[] }) {
  const s = useCleary();
  const [on, setOn] = useState<string | null>(null);
  const [hist, setHist] = useState<Record<string, boolean>>({});
  const [change, setChange] = useState<Change | null>(null);
  useFocus("task", setOn);
  const ids = new Set(projs.map((p) => p.id));
  const rank = (t: ProjectTask) => (t.needsEvidence ? 0 : canSignOff(t) ? 1 : awaitingSignOff(t) ? 2 : 3);
  const list = s.tasks
    .filter((t) => ids.has(t.projectId) && (t.invoiceLine || t.status === "complete" || t.status === "done"))
    .sort((a, b) => rank(a) - rank(b) || a.projectId.localeCompare(b.projectId) || b.end.localeCompare(a.end));
  const invs = s.invoices.filter((i) => ids.has(i.projectId) && i.status !== "paid" && i.lines.some((l) => l.taskId));

  const signedCount = (inv: Invoice) => eligibility(s, inv).lines.filter((l) => l.ok).length;
  const doSign = (t: ProjectTask) => {
    const link = lineOf(s, t);
    setChange({ taskId: t.id, kind: "signoff", invId: link?.inv.id, before: link ? signedCount(link.inv) : undefined });
    setOn(t.id);
    signOff(t.id);
  };
  const doAttach = (t: ProjectTask) => {
    const file = evidenceFile(t);
    setChange({ taskId: t.id, kind: "evidence", file });
    setOn(t.id);
    attachEvidence(t.id, file);
  };

  if (!list.length) return <Card><Empty title="Nothing to sign off" sub="Milestones appear here once a contractor marks them complete or invoices against them." /></Card>;
  return (
    <div className="cg-stack">
      {change && <ChangeBand c={change} onSign={doSign} />}
      {invs.length > 0 && (
        <Card pad={false} title="Invoices waiting on signed-off works" meta="An invoice goes for approval only when every line has a project manager sign-off." actions={<Btn size="sm" onClick={() => navigate({ page: "Approvals" })}>Go to approvals</Btn>}>
          <ul className="rf-inv">
            {invs.map((i) => {
              const e = eligibility(s, i);
              const n = e.lines.filter((l) => l.ok).length;
              return (
                <li key={i.id}>
                  <div className="rf-inv-main">
                    <b><RefLink r={{ kind: "invoice", id: i.id }}>{i.number}</RefLink> · {eur(i.amount)}</b>
                    <span>{contractor(s, i.contractorId)?.name} · {prop(s, i.propertyId).name}</span>
                  </div>
                  <div className="rf-inv-lines">
                    <span><b>{n} of {i.lines.length}</b> {i.lines.length === 1 ? "line" : "lines"} signed off{e.missing.length ? ". Missing: " + e.missing.join("; ") : ". Every line supported."}</span>
                    <Bar value={n / i.lines.length} tone={e.ok ? "ok" : "warn"} />
                  </div>
                  <Tag tone={toneOf(i.status)}>{LABEL[i.status]}</Tag>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <Card pad={false} title="Completed works" meta={`${list.filter((t) => t.signedOff).length} of ${list.length} signed off`}>
        <ul className="rf-so">
          {list.map((t) => {
            const c = contractor(s, t.contractorId);
            const p = projectOf(s, t);
            const link = lineOf(s, t);
            const open = !!hist[t.id];
            const audit = [...t.audit].reverse();
            const menu: MenuItem[] = [
              { label: open ? "Hide history" : `Show history (${t.audit.length})`, onSelect: () => setHist((h) => ({ ...h, [t.id]: !open })) },
              { label: "Open in schedule", onSelect: () => goSchedule(t.id) },
            ];
            if (c) menu.push({ label: "Open contractor record", onSelect: () => openRef({ kind: "contractor", id: c.id }) });
            if (link) menu.push({ label: `Open invoice ${link.inv.number}`, onSelect: () => openRef({ kind: "invoice", id: link.inv.id }) });
            return (
              <li key={t.id} data-rec={t.id} className={on === t.id ? "is-on" : undefined}>
                <div className="rf-so-grid">
                  <div className="rf-so-main">
                    <div className="cg-row">
                      <b>{t.label}</b>
                      <Tag tone={statusTone(t)}>{statusText(t)}</Tag>
                    </div>
                    <span>{prop(s, p.propertyId).name} · {c?.name || "Project team"}</span>
                    <span>Scheduled {day(t.start)} to {day(t.end)}</span>
                  </div>
                  <div className="rf-cell">
                    <small>Evidence</small>
                    <Evidence t={t} onSign={doSign} />
                  </div>
                  <div className="rf-cell">
                    <small>Invoice line</small>
                    {link ? (
                      <span>
                        <RefLink r={{ kind: "invoice", id: link.inv.id }}>{link.inv.number}</RefLink>, {link.line.label}, <b className="cg-num">{eur(link.line.amount)}</b>
                      </span>
                    ) : (
                      <span className="cg-muted">Not invoiced</span>
                    )}
                  </div>
                  <div className="rf-cell">
                    <small>Project manager sign-off</small>
                    {t.signedOff ? (
                      <span>
                        <span className="is-ok">Confirmed</span> by {t.signedOff.by}
                        <br />
                        <span className="cg-muted" style={{ fontSize: 11.5 }}>{t.signedOff.at}</span>
                      </span>
                    ) : (
                      <span>Waiting for {p.pm}</span>
                    )}
                  </div>
                  <div className="rf-so-act">
                    {t.needsEvidence ? (
                      <Btn variant="primary" size="sm" icon={<Ico d={IC.upload} size={13} />} onClick={() => doAttach(t)}>
                        Attach {t.needsEvidence.toLowerCase()}
                      </Btn>
                    ) : canSignOff(t) ? (
                      <Btn variant="primary" size="sm" icon={<Ico d={IC.check} size={13} />} onClick={() => doSign(t)}>
                        Sign off
                      </Btn>
                    ) : awaitingSignOff(t) && !t.evidence.length ? (
                      <Btn variant="primary" size="sm" icon={<Ico d={IC.upload} size={13} />} onClick={() => doAttach(t)}>
                        Attach evidence
                      </Btn>
                    ) : null}
                    <Menu align="end" label={"More for " + t.label} items={menu} trigger={(_, toggle) => <IconBtn label="More" onClick={toggle}><Ico d={DOTS} size={16} sw={3} /></IconBtn>} />
                  </div>
                </div>
                {open && (
                  <ul className="rf-audit">
                    {audit.length ? audit.map((a, i) => (
                      <li key={i}>
                        <small>{a.at}</small>
                        <span>{a.text}</span>
                      </li>
                    )) : <li><span className="cg-muted">No history recorded.</span></li>}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

/** What the last action changed, read back from the store. */
function ChangeBand({ c, onSign }: { c: Change; onSign: (t: ProjectTask) => void }) {
  const s = useCleary();
  const t = s.tasks.find((x) => x.id === c.taskId);
  if (!t) return null;
  if (c.kind === "evidence") {
    const ok = canSignOff(t);
    return (
      <div className={"cg-band " + (ok ? "is-warn" : "")}>
        <span className="cg-band-ico"><Ico d={IC.doc} size={15} /></span>
        <p>
          Attached <b>{c.file}</b> to {t.label}. {ok ? "It now has the evidence it needs and can be signed off." : t.signedOff ? "Already signed off." : "More is needed before sign-off."}
        </p>
        {ok && <Btn variant="primary" size="sm" onClick={() => onSign(t)}>Sign off</Btn>}
      </div>
    );
  }
  const inv = s.invoices.find((i) => i.id === c.invId);
  if (!inv) {
    return (
      <div className="cg-band is-ok">
        <span className="cg-band-ico"><Ico d={IC.check} size={15} /></span>
        <p>Signed off <b>{t.label}</b>. No invoice line depends on it.</p>
      </div>
    );
  }
  const e = eligibility(s, inv);
  const now = e.lines.filter((l) => l.ok).length;
  const ready = inv.status === "ready";
  return (
    <div className={"cg-band " + (ready ? "is-ok" : "is-warn")}>
      <span className="cg-band-ico"><Ico d={ready ? IC.check : IC.lock} size={15} /></span>
      <p>
        Signed off <b>{t.label}</b>. {inv.number}: {c.before ?? now} of {inv.lines.length} lines signed off before, <b>{now} of {inv.lines.length}</b> now.{" "}
        {ready ? `Ready for approval (${eur(inv.amount)}).` : e.missing.length ? `Approval still blocked: ${e.missing.join("; ")}.` : LABEL[inv.status] + "."}
      </p>
      {ready ? (
        <Btn variant="primary" size="sm" icon={<Ico d={IC.arrow} size={13} />} onClick={() => navigate({ page: "Approvals" })}>Go to approvals</Btn>
      ) : (
        <RefLink r={{ kind: "invoice", id: inv.id }}>Open {inv.number}</RefLink>
      )}
    </div>
  );
}
