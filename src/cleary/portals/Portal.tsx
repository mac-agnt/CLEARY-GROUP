import { useState } from "react";
import { Btn, Chip, Empty } from "../../components/ui";
import { PEOPLE } from "../fixtures";
import { JobDetail } from "../pages/Maintenance";
import { acceptJob, claimJob, contractor, day, eur, occ, prop, received, reportIssue, roleOf, setRole, unitLabel, uploadCertVersion, useCleary, where, WORKERS } from "../store";
import type { Job, RoleId } from "../types";
import { Demo, Ico, IC, KV, LABEL, Paper, toneOf } from "../ui";
import { EngineerPortal } from "./EngineerPortal";
import "./portal.css";

/* Portals: the same records, seen from outside. Each is a small phone-first app with its
   own scope. Role switching here demonstrates intended permissions; it is not security. */

const OCCUPANT = "o-3"; // Emma Kelly, Riverside House Apt 3
const CONTRACTOR = "c-bright"; // Brightwater Fire Systems

export default function Portal({ role, theme, toggleTheme }: { role: RoleId; theme?: string; toggleTheme?: () => void }) {
  const r = roleOf(role);
  const dark = theme !== "light";
  return (
    <div className={"pt-wrap" + (role === "occupant" ? " is-kobe" : "")}>
      <aside className="pt-aside">
        <b>{r.label}</b>
        <p>{r.scope}</p>
        <p className="pt-small">Frontend demonstration of intended permissions. Not production security.</p>
        <Btn variant="primary" onClick={() => setRole("owner")} icon={<Ico d="M15 6l-6 6 6 6" size={14} />}>Return to workspace</Btn>
      </aside>
      <div className="pt-phone">
        <header className="pt-bar">
          <button type="button" className="pt-back" onClick={() => setRole("owner")} aria-label="Return to workspace">
            <Ico d="M15 6l-6 6 6 6" size={16} />
          </button>
          {role === "occupant" ? (
            <span className="pt-brand"><i>K</i>Kobe Living</span>
          ) : (
            <span className="pt-brand"><i>CG</i>{role === "contractor" ? "Contractor portal" : role === "engineer" ? "Engineer portal" : "Maintenance"}</span>
          )}
          <button type="button" className="pt-back" onClick={toggleTheme} aria-label={dark ? "Light theme" : "Dark theme"}>
            <Ico d={dark ? "M12 4v1.5 M12 18.5V20 M4 12h1.5 M18.5 12H20 M6.3 6.3l1 1 M16.7 16.7l1 1 M6.3 17.7l1-1 M16.7 7.3l1-1 M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" : "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"} size={16} />
          </button>
        </header>
        <main className="pt-body">
          {role === "occupant" && <Occupant />}
          {role === "maint" && <MaintMobile />}
          {role === "contractor" && <ContractorPortal />}
          {role === "engineer" && <EngineerPortal />}
        </main>
      </div>
    </div>
  );
}

/* ── Occupant (Kobe Living) ───────────────────────────────────────────── */
const STEPS: { id: Job["status"]; label: string }[] = [
  { id: "assigned", label: "Reported and assigned" },
  { id: "accepted", label: "Accepted by the maintenance team" },
  { id: "in-progress", label: "Being fixed" },
  { id: "completed", label: "Fixed" },
];
const stepIndex = (st: Job["status"]) => (st === "new" ? 0 : st === "awaiting-approval" ? 2 : STEPS.findIndex((x) => x.id === st));

function Occupant() {
  const s = useCleary();
  const o = occ(s, OCCUPANT);
  const p = prop(s, o.propertyId);
  const ob = s.obligations.find((x) => x.occupantId === o.id)!;
  const paid = received(s, ob.id);
  const ag = s.agreements.find((a) => a.id === o.agreementId)!;
  const jobs = s.jobs.filter((j) => j.occupantId === o.id);
  const [tab, setTab] = useState<"home" | "repairs" | "rent" | "docs">("home");
  const [form, setForm] = useState(false);
  const [title, setTitle] = useState("Kitchen tap dripping");
  const [trade, setTrade] = useState("General");
  const [text, setText] = useState("The kitchen tap drips constantly, even when fully closed. Started at the weekend.");
  const [photo, setPhoto] = useState(true);
  const [sent, setSent] = useState(false);
  const submit = () => {
    reportIssue(o.id, title, text, trade);
    setForm(false);
    setSent(true);
    setTab("repairs");
  };
  const open = jobs.filter((j) => j.status !== "completed");
  return (
    <>
      {tab === "home" && (
        <div className="pt-stack">
          <h1 className="pt-h1">Hi {o.name.split(" ")[0]}</h1>
          <p className="pt-sub">{p.name}, {unitLabel(s, o.unitId)} · {p.town}</p>
          <button type="button" className="pt-card is-click" onClick={() => setTab("rent")}>
            <span>December rent</span>
            <b>{paid >= ob.amount ? "Paid" : `${eur(ob.amount - paid)} due`}</b>
            <small>{paid >= ob.amount ? `${eur(paid)} received, thank you` : `Due ${day(ob.due)}`}</small>
          </button>
          <button type="button" className="pt-card is-click" onClick={() => setTab("repairs")}>
            <span>Repairs</span>
            <b>{open.length ? `${open.length} in progress` : "Nothing open"}</b>
            <small>{open[0] ? `${open[0].title}: ${STEPS[Math.max(0, stepIndex(open[0].status))].label.toLowerCase()}` : "Report anything that needs fixing"}</small>
          </button>
          <Btn variant="primary" className="pt-wide" onClick={() => { setTab("repairs"); setForm(true); }}>Report a repair</Btn>
          <div className="pt-card">
            <span>Messages with Kobe Living</span>
            {o.messages.concat(jobs.flatMap((j) => j.comms.filter((c) => c.who === "Pulse").map((c) => ({ at: c.at, from: "Kobe Living", text: c.text })))).slice(-3).reverse().map((m, i) => (
              <p key={i} className="pt-msg"><b>{m.from}</b> {m.text}<small>{m.at}</small></p>
            ))}
          </div>
        </div>
      )}
      {tab === "repairs" && (
        <div className="pt-stack">
          <h1 className="pt-h1">Repairs</h1>
          {sent && !form && <div className="pt-ok"><Ico d={IC.check} size={14} sw={2.2} />Sent. The maintenance team has it; you'll see each step here.</div>}
          {form ? (
            <div className="pt-card">
              <label className="cg-field">What needs fixing<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
              <label className="cg-field">Type
                <select value={trade} onChange={(e) => setTrade(e.target.value)}>
                  <option>General</option><option>Plumbing</option><option>Electrical</option><option>Heating</option>
                </select>
              </label>
              <label className="cg-field">Tell us more<textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
              <button type="button" className={"pt-photo" + (photo ? " is-on" : "")} onClick={() => setPhoto(!photo)}>
                <Ico d="M4 8h3l2-2.5h6L17 8h3v11H4z M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" size={16} />
                {photo ? "tap-photo.jpg attached (sample)" : "Add a photo"}
              </button>
              <p className="pt-small">If there is a risk to safety (gas, fire, flooding, electrics), phone the emergency line as well.</p>
              <div className="cg-row is-end">
                <Btn variant="ghost" onClick={() => setForm(false)}>Cancel</Btn>
                <Btn variant="primary" disabled={!title.trim()} onClick={submit}>Send report</Btn>
              </div>
            </div>
          ) : (
            <Btn variant="primary" className="pt-wide" onClick={() => setForm(true)}>Report a repair</Btn>
          )}
          {jobs.length === 0 && !form && <Empty title="No repairs" sub="Anything you report shows here with its progress." />}
          {jobs.map((j) => {
            const at = stepIndex(j.status);
            return (
              <div key={j.id} className="pt-card">
                <div className="cg-row"><b className="cg-grow">{j.title}</b><Chip tone={j.status === "completed" ? "ok" : "neutral"}>{j.status === "completed" ? "Fixed" : j.status === "in-progress" ? "Being fixed" : j.status === "accepted" ? "Accepted" : j.status === "awaiting-approval" ? "Awaiting approval" : "Reported"}</Chip></div>
                <small>Reported {j.reportedAt}{j.worker ? ` · ${j.worker}` : ""}</small>
                <ol className="pt-steps">
                  {STEPS.map((st, i) => <li key={st.id} className={i <= at ? "is-done" : ""}>{st.label}</li>)}
                </ol>
              </div>
            );
          })}
        </div>
      )}
      {tab === "rent" && (
        <div className="pt-stack">
          <h1 className="pt-h1">Rent</h1>
          <div className="pt-card">
            <span>December 2026</span>
            <b>{paid >= ob.amount ? "Paid in full" : `${eur(ob.amount - paid)} outstanding`}</b>
            <KV rows={[["Monthly rent", eur(ob.amount)], ["Due", day(ob.due)], ["Received", eur(paid)], ["Paid into", s.accounts.find((a) => a.id === ob.account)!.label]]} />
          </div>
          <div className="pt-card">
            <span>Your payment reference</span>
            <b style={{ letterSpacing: ".04em" }}>{o.payRef}</b>
            <small>Put this on every transfer so your rent finds your room straight away, whoever pays it.</small>
          </div>
          <p className="pt-small">Pay by bank transfer. Pulse never takes card or bank details. <Demo>Sample data</Demo></p>
        </div>
      )}
      {tab === "docs" && (
        <div className="pt-stack">
          <h1 className="pt-h1">Documents</h1>
          {[ag.doc, "House guide, " + p.name + ".pdf", "Fire safety and escape routes.pdf", "Move-in inventory, " + day(ag.start) + ".pdf"].map((d) => (
            <div key={d} className="pt-card pt-doc"><Ico d={IC.doc} size={16} /><span>{d}</span></div>
          ))}
          <KV rows={[["Agreement", `${ag.type}, from ${day(ag.start)}`], ["Next review", day(ag.review)], ["Deposit", `${eur(ag.depositAmount)} · ${ag.deposit}`]]} />
        </div>
      )}
      <nav className="pt-nav">
        {([["home", "Home", "M4 11l8-6.5 8 6.5V20h-5v-5h-6v5H4z"], ["repairs", "Repairs", "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.4-.6-.6-2.4 2.4-2.4Z"], ["rent", "Rent", "M3.5 7h17v10h-17z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"], ["docs", "Documents", IC.doc]] as const).map(([id, label, d]) => (
          <button key={id} type="button" className={tab === id ? "is-on" : ""} onClick={() => { setTab(id); setForm(false); }}>
            <Ico d={d} size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

/* ── Maintenance mobile ──────────────────────────────────────────────── */
function MaintMobile() {
  const s = useCleary();
  const open = s.jobs.filter((j) => j.status !== "completed" && WORKERS.some((w) => w.name === j.worker));
  const latest = open.find((j) => j.status === "assigned") || open[0];
  const [who, setWho] = useState(latest?.worker || PEOPLE.maint.name);
  const mine = s.jobs.filter((j) => j.worker === who).sort((a, b) => Number(a.status === "completed") - Number(b.status === "completed"));
  const box = s.jobs.filter((j) => j.status === "new" && !j.worker && !j.quoteFrom);
  const [sel, setSel] = useState<string | null>(null);
  const job = mine.find((j) => j.id === sel);
  if (job)
    return (
      <div className="pt-stack">
        <button type="button" className="pt-link" onClick={() => setSel(null)}><Ico d="M15 6l-6 6 6 6" size={13} />All jobs</button>
        <h1 className="pt-h1">{job.title}</h1>
        <p className="pt-sub">{where(s, job.propertyId, job.unitId)}{job.occupantId ? ` · ${occ(s, job.occupantId).name}` : ""}</p>
        <JobDetail job={job} />
      </div>
    );
  return (
    <div className="pt-stack">
      <h1 className="pt-h1">Today</h1>
      <label className="cg-field">Signed in as
        <select value={who} onChange={(e) => setWho(e.target.value)}>
          {WORKERS.map((w) => <option key={w.name} value={w.name}>{w.name} · {w.trades.join(", ")}</option>)}
        </select>
      </label>
      {mine.filter((j) => j.status === "assigned").map((j) => (
        <div key={"n" + j.id} className="pt-card" style={{ borderColor: "var(--accent-line, var(--accent))" }}>
          <span>New job assigned to you{j.comms.length ? ` · ${j.comms[j.comms.length - 1].at}` : ""}</span>
          <b>{j.title}</b>
          <small>{where(s, j.propertyId, j.unitId)}{j.occupantId ? ` · ${occ(s, j.occupantId).name}` : ""} · {j.trade}</small>
          <div className="cg-row is-end">
            <Btn size="sm" variant="ghost" onClick={() => setSel(j.id)}>Details</Btn>
            <Btn size="sm" variant="primary" onClick={() => acceptJob(j.id)}>Accept</Btn>
          </div>
        </div>
      ))}
      {box.length > 0 && (
        <>
          <span className="pt-label">Job box · first to take it gets it</span>
          {box.map((j) => (
            <div key={"b" + j.id} className="pt-card">
              <b style={{ fontSize: 15 }}>{j.title}</b>
              <small>{where(s, j.propertyId, j.unitId)} · {j.trade} · est. {eur(j.estimate)}</small>
              <div className="cg-row is-end"><Btn size="sm" variant="primary" onClick={() => claimJob(j.id, who)}>Take this job</Btn></div>
            </div>
          ))}
        </>
      )}
      <p className="pt-small">Routine repairs up to {eur(s.policy.autoLimit)} are approved by policy when you record the cost. Anything more, or anything safety-critical, goes to a manager.</p>
      {mine.length === 0 && <Empty title="No jobs" sub="New jobs routed to you show here." />}
      {mine.map((j) => (
        <button key={j.id} type="button" className="pt-card is-click" onClick={() => setSel(j.id)}>
          <div className="cg-row"><b className="cg-grow">{j.title}</b><Chip tone={toneOf(j.status)}>{LABEL[j.status] || j.status.replace("-", " ")}</Chip></div>
          <small>{where(s, j.propertyId, j.unitId)} · {j.trade} · {j.cost !== undefined ? eur(j.cost) : "est. " + eur(j.estimate)}</small>
        </button>
      ))}
    </div>
  );
}

/* ── Contractor portal (Brightwater only) ────────────────────────────── */
function ContractorPortal() {
  const s = useCleary();
  const con = contractor(s, CONTRACTOR)!;
  const certs = s.certs.filter((c) => c.contractorId === CONTRACTOR);
  const invoices = s.invoices.filter((i) => i.contractorId === CONTRACTOR);
  const [cover, setCover] = useState<string | null>(null);
  const by = `${con.contact}, ${con.name}`;
  return (
    <div className="pt-stack">
      <h1 className="pt-h1">{con.name}</h1>
      <p className="pt-sub">Signed in as {con.contact}. You only see work for {con.name}.</p>
      {certs.map((c) => {
        const v = c.versions[c.versions.length - 1];
        const outstanding = c.status !== "accepted";
        return (
          <div key={c.id} className="pt-card">
            <div className="cg-row"><b className="cg-grow">{c.type}</b><Chip tone={toneOf(c.status)}>{LABEL[c.status]}</Chip></div>
            <small>{prop(s, c.propertyId).name} · due {day(c.due)}</small>
            {c.status === "correction" && (
              <div className="pt-feedback">
                <b>{c.correction?.auto ? "Sent back automatically" : "Correction requested"}{c.correction ? ` on ${c.correction.at}` : ""}</b>
                {c.correction ? <p>{c.correction.note}</p> : (v?.issues || []).map((x) => <p key={x}>{x}</p>)}
              </div>
            )}
            {c.status === "submitted" && <div className="pt-ok"><Ico d={IC.clock} size={14} />Received. Waiting for {c.reviewer}'s review.</div>}
            {c.status === "accepted" && <div className="pt-ok"><Ico d={IC.check} size={14} sw={2.2} />Accepted{c.acceptedAt ? ` on ${c.acceptedAt}` : ""}.</div>}
            {outstanding && (
              <>
                <span className="pt-label">What the document must show</span>
                <ul className="pt-req">{c.requirements.map((x) => <li key={x}>{x}</li>)}</ul>
              </>
            )}
            {c.versions.length > 0 && (
              <>
                <span className="pt-label">Versions</span>
                <ul className="pt-req">{c.versions.slice().reverse().map((x) => <li key={x.v}>v{x.v} · {x.fileName} · {x.uploadedAt}</li>)}</ul>
              </>
            )}
            {(c.status === "correction" || c.status === "missing" || c.status === "requested") && (
              <div className="cg-row is-end">
                <Btn variant="ghost" size="sm" onClick={() => setCover(cover === c.id ? null : c.id)}>{cover === c.id ? "Hide cover sheet" : "Cover sheet"}</Btn>
                <Btn variant="primary" size="sm" onClick={() => uploadCertVersion(c.id, by)}>Upload corrected document</Btn>
              </div>
            )}
            {cover === c.id && (
              <>
                <p className="pt-small">A checklist to attach to your own document. It is not a certificate and Cleary Group never signs on your behalf.</p>
                <Paper title={"Cover sheet: " + c.type} lines={[["Property", prop(s, c.propertyId).name], ["Contractor", con.name], ...c.requirements.map((r, i) => ["Item " + (i + 1), r, "ok"] as [string, string, "ok"])]} />
              </>
            )}
          </div>
        );
      })}
      {invoices.map((i) => (
        <div key={i.id} className="pt-card">
          <div className="cg-row"><b className="cg-grow">Invoice {i.number}</b><Chip tone={toneOf(i.status)}>{LABEL[i.status] || i.status}</Chip></div>
          <small>{eur(i.amount)} · {prop(s, i.propertyId).name}</small>
          <p className="pt-small">
            {i.status === "held" ? "Held until the required certificate is accepted. It moves to approval automatically when it is." : i.status === "ready" ? "Certificate accepted. With Cleary Group for approval." : i.status === "approved" ? "Approved for payment." : ""}
          </p>
        </div>
      ))}
      <p className="pt-small"><Demo>Simulated</Demo> Uploads use a sample file. Nothing leaves this browser.</p>
    </div>
  );
}
