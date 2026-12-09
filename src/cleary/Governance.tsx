import { Btn, Card, Chip } from "../components/ui";
import { BIZ_MODULES } from "./modules";
import { DIVISIONS, PEOPLE } from "./fixtures";
import { AGENTS, eur, resetDemo, ROLES, setPolicy, useCleary } from "./store";
import { Demo, KV, LogList } from "./ui";
import "./cleary.css";
import "./pages/hero.css";

/* Cleary governance, shown inside the matching Settings area. Everything here is a
   frontend demonstration of intended rules, not production security. */

const INTEGRATIONS: { name: string; status: "Confirmed" | "Proposed" | "Simulated"; what: string; last: string; onError: string }[] = [
  { name: "Bank feeds, Accounts A to C", status: "Simulated", what: "Credits for rent reconciliation", last: "Sample data loaded 7 Dec, 07:40", onError: "A failed or late feed would be shown here with the time of the last good read, and no match would be suggested from stale data." },
  { name: "Accounting system", status: "Proposed", what: "Approved invoices and rent journals", last: "Not connected", onError: "If posting failed, the invoice would stay approved in Pulse and be listed for Accounts to post by hand." },
  { name: "WhatsApp Business messaging", status: "Proposed", what: "Occupant and contractor updates", last: "Not connected. No messages are sent in this demo", onError: "Undelivered messages would fall back to email and be flagged to the sender. Formal notices are never sent from Pulse." },
  { name: "Email (inbound documents)", status: "Simulated", what: "Contractor certificates received by email", last: "Sample documents only", onError: "Unreadable attachments go to the Certification Agent's queue for a person to review." },
  { name: "Building control registration system", status: "Proposed", what: "Completion pack submission and registration", last: "Not connected. Submission and registration are recorded by hand", onError: "Pulse never infers registration. Evidence is entered by a person from the official confirmation." },
  { name: "Document storage", status: "Confirmed", what: "Pulse's own record store for this demo", last: "Session storage in this browser", onError: "Reloading the page resets the demo to its starting data." },
];

const statusTone = (s: string) => (s === "Confirmed" ? "ok" : s === "Simulated" ? "warn" : "neutral") as "ok" | "warn" | "neutral";

export default function ClearySettings({ title }: { title: string }) {
  const s = useCleary();
  if (/roles/i.test(title))
    return (
      <Card pad={false} title="Who can see and do what" meta="Matches the Change view menu" actions={<Demo>Intended permissions</Demo>}>
        <div className="cg-scroll">
          <table className="cg-table">
            <thead><tr><th>Role</th><th>Person</th>{BIZ_MODULES.map((m) => <th key={m.id}>{m.label}</th>)}<th>Scope</th></tr></thead>
            <tbody>
              {ROLES.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.label}</b>{r.portal && <small>Portal</small>}</td>
                  <td>{r.who}</td>
                  {BIZ_MODULES.map((m) => <td key={m.id}>{r.modules.includes(m.id) ? <Chip tone="ok">Yes</Chip> : <span className="cg-muted">No</span>}</td>)}
                  <td>{r.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="cg-note" style={{ padding: "10px 16px 14px" }}>Role switching in this demo shows intended permissions. It is not production security enforcement.</p>
      </Card>
    );
  if (/workflow/i.test(title))
    return (
      <Card title="Approval rules" meta="Changes apply straight away in this session">
        <KV rows={[
          ["Routine repair limit", (
            <span className="cg-row" style={{ justifyContent: "flex-end" }}>
              {[50, 100, 250].map((n) => (
                <Btn key={n} size="sm" variant={s.policy.autoLimit === n ? "primary" : "ghost"} onClick={() => setPolicy({ autoLimit: n }, `Routine repair limit set to ${eur(n)}.`)}>{eur(n)}</Btn>
              ))}
            </span>
          )],
          ["Safety-critical repairs", (
            <Btn size="sm" variant={s.policy.safetyEscalates ? "primary" : "ghost"} onClick={() => setPolicy({ safetyEscalates: !s.policy.safetyEscalates }, `Safety escalation ${s.policy.safetyEscalates ? "turned off" : "turned on"}.`)}>
              {s.policy.safetyEscalates ? "Always escalate" : "Follow the limit"}
            </Btn>
          )],
          ["Certificates that fail the checks", (
            <Btn size="sm" variant={s.policy.autoReturn ? "primary" : "ghost"} onClick={() => setPolicy({ autoReturn: !s.policy.autoReturn }, `Failed certificates ${s.policy.autoReturn ? "now wait for a person" : "now go back to the contractor automatically"}.`)}>
              {s.policy.autoReturn ? "Return to contractor automatically" : "Wait for a person"}
            </Btn>
          )],
          ["New maintenance jobs", (
            <Btn size="sm" variant={s.policy.autoDispatch ? "primary" : "ghost"} onClick={() => setPolicy({ autoDispatch: !s.policy.autoDispatch }, `New maintenance jobs ${s.policy.autoDispatch ? "now go to the job box" : "are now assigned automatically"}.`)}>
              {s.policy.autoDispatch ? "Assign and notify automatically" : "Job box: team takes them"}
            </Btn>
          )],
          ["Contractor invoices against contracts", "Checked against the agreed stage payments; anything above what is left on the contract is blocked"],
          ["Review windows", s.policy.reviewWindows.join(" and ")],
          ["Contractor invoices", "Every line needs signed-off works; final invoices also need accepted certificates"],
          ["Occupant reminders", "Recheck before sending, cancel if paid, disputed balances go to a person"],
          ["Never automated", "Eviction, lockout, threatening messages, formal termination"],
          ["Operations manager limit", `${eur(2500)} (${PEOPLE.ops.name})`],
        ]} />
      </Card>
    );
  if (/integrations/i.test(title))
    return (
      <Card pad={false} title="Cleary Group connections" meta="What is real, what is proposed, what is simulated">
        <ul className="cg-list">
          {INTEGRATIONS.map((i) => (
            <li key={i.name} style={{ alignItems: "flex-start" }}>
              <span className="cg-li-main">
                <b>{i.name}</b>
                <span>{i.what} · {i.last}</span>
                <span style={{ color: "var(--faint)" }}>If it fails: {i.onError}</span>
              </span>
              <Chip tone={statusTone(i.status)}>{i.status}</Chip>
            </li>
          ))}
        </ul>
        <p className="cg-note" style={{ padding: "10px 16px 14px" }}>No bank, accounting, WhatsApp or building control connection has been verified. Proposed connections need confirmation before any build.</p>
      </Card>
    );
  if (/agents|ai/i.test(title))
    return (
      <Card pad={false} title="AI controls" meta="Each agent proposes; people decide">
        <ul className="cg-list">
          {AGENTS.map((a) => (
            <li key={a.id} style={{ alignItems: "flex-start" }}>
              <span className="cg-li-main"><b>{a.name}</b><span>{a.trigger}. {a.does}</span><span style={{ color: "var(--faint)" }}>Human approval: {a.human}</span></span>
              <Chip tone="ok">On</Chip>
            </li>
          ))}
        </ul>
        <p className="cg-note" style={{ padding: "10px 16px 14px" }}>Agents flag potential problems. They do not certify technical or legal compliance, sign on anyone's behalf, or send formal notices.</p>
      </Card>
    );
  if (/structure/i.test(title))
    return (
      <Card title="Cleary Group structure" meta="Fictional vehicle identifiers for the demo">
        <KV rows={[
          ["Divisions", DIVISIONS.filter((d) => d.id !== "all").map((d) => d.label).join(", ")],
          ["Ownership vehicles", "Vehicle A, Vehicle B, Vehicle C (placeholders, not legal entities)"],
          ["Rent accounts", s.accounts.map((a) => `${a.label} (${a.vehicle})`).join(", ")],
          ["Teams", "Operations, Projects, Accounts, Kobe Living, Maintenance"],
          ["Brand", "Provisional CG monogram. Not an official logo."],
        ]} />
      </Card>
    );
  if (/audit/i.test(title))
    return (
      <Card title="Operations audit trail" meta={`${s.log.length} events this session`}>
        <LogList events={s.log.slice(0, 20)} />
      </Card>
    );
  if (/data management/i.test(title))
    return (
      <Card title="Demo data" meta="Everything lasts for this browser session">
        <div className="cg-row">
          <p className="cg-muted cg-grow">Put every record back to the morning of 7 December 2026: Carlow blocked, NE-2291 held, €800 unmatched.</p>
          <Btn variant="primary" onClick={resetDemo}>Reset demo</Btn>
        </div>
      </Card>
    );
  return null;
}
