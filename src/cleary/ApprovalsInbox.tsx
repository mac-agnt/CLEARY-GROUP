import { useState } from "react";
import { Btn, Chip, Empty, PageHead, Seg } from "../components/ui";
import {
  approvals, approveInvoice, approveJob, approveReminder, eligibility, eur, moveApplicant, nextWindow, occ, openRef, roleOf, useCleary, where,
  type Approval,
} from "./store";
import type { State } from "./types";
import { Demo, Ico, IC, LogList } from "./ui";
import "./cleary.css";
import "./pages/hero.css";

/* One group inbox. Decisions are batched into two review windows (10:00 and 15:30) so
   nobody is interrupted all day; each item carries its evidence, and nothing is approved
   until its prerequisites are met. */

function Evidence({ a, s }: { a: Approval; s: State }) {
  if (a.ref.kind === "invoice") {
    const inv = s.invoices.find((i) => i.id === a.ref.id)!;
    const e = eligibility(s, inv);
    return (
      <ul className="cg-issues is-ok" style={{ marginTop: 4 }}>
        {e.lines.map(({ line, ok, task }) => (
          <li key={line.id} style={ok ? undefined : { background: "var(--bad-soft)" }}>
            <Ico d={ok ? IC.check : IC.warn} size={13} />
            {line.label} · {eur(line.amount)} · {ok ? `signed off by ${task?.signedOff?.by}` : task?.needsEvidence ? `missing ${task.needsEvidence.toLowerCase()}` : "not signed off"}
          </li>
        ))}
        {e.certs.map((c) => (
          <li key={c.id} style={c.status === "accepted" ? undefined : { background: "var(--bad-soft)" }}>
            <Ico d={c.status === "accepted" ? IC.check : IC.warn} size={13} />
            {c.type}: {c.status === "accepted" ? "accepted" : "not accepted yet"}
          </li>
        ))}
      </ul>
    );
  }
  if (a.ref.kind === "job") {
    const j = s.jobs.find((x) => x.id === a.ref.id)!;
    return <p className="cg-muted">{j.report} Evidence: {j.evidence.join(", ") || "none yet"}.</p>;
  }
  if (a.ref.kind === "obligation") {
    const r = s.reminders.find((x) => x.obligationId === a.ref.id && x.needsApproval);
    const ob = s.obligations.find((o) => o.id === a.ref.id)!;
    return <p className="cg-muted">{ob.disputed || ""} Draft: {r?.note}</p>;
  }
  if (a.ref.kind === "txn") {
    const t = s.txns.find((x) => x.id === a.ref.id)!;
    return (
      <p className="cg-muted">
        Reference "{t.ref}". Suggestions: {(t.suggestions || []).map((sg) => { const ob = s.obligations.find((o) => o.id === sg.obligationId)!; return `${occ(s, ob.occupantId).name}, ${where(s, ob.propertyId, ob.unitId)} (${sg.confidence}%)`; }).join("; ")}.
      </p>
    );
  }
  if (a.ref.kind === "applicant") {
    const ap = s.applicants.find((x) => x.id === a.ref.id)!;
    return <p className="cg-muted">Source {ap.source}{ap.viewing ? `, viewed ${ap.viewing}` : ""}. Checks start once approved.</p>;
  }
  return null;
}

function act(a: Approval): { label: string; run: () => void } | null {
  if (a.blocked) return null;
  if (a.ref.kind === "invoice") return { label: "Approve for payment", run: () => approveInvoice(a.ref.id, "Approved in the review window.") };
  if (a.ref.kind === "job") return { label: "Approve", run: () => approveJob(a.ref.id) };
  if (a.ref.kind === "obligation") return null;
  if (a.ref.kind === "applicant") return { label: "Approve application", run: () => moveApplicant(a.ref.id, 1) };
  return null;
}

export default function ApprovalsInbox() {
  const s = useCleary();
  const me = roleOf(s.role).who;
  const all = approvals(s);
  const [view, setView] = useState<"mine" | "all" | "blocked">(s.role === "owner" || s.role === "accounts" || s.role === "kobe" ? "mine" : "all");
  const [open, setOpen] = useState<string | null>(null);
  const list = all.filter((a) => (view === "mine" ? a.owner === me : view === "blocked" ? !!a.blocked : true));
  const windows = ["10:00", "15:30"];
  const decided = s.log.filter((e) => e.kind === "Approval").slice(0, 6);
  return (
    <div className="ui-page cg-page">
      <PageHead
        title="Approvals"
        sub={`${all.length} decision${all.length === 1 ? "" : "s"} across the group. ${all.filter((a) => a.owner === me).length} for ${me.split(" ")[0]}. Next review window ${nextWindow()}.`}
      >
        <Seg label="Show" value={view} onPick={(id) => setView(id as typeof view)} items={[
          { id: "mine", label: "For me", count: all.filter((a) => a.owner === me).length },
          { id: "all", label: "Everyone", count: all.length },
          { id: "blocked", label: "Blocked", count: all.filter((a) => a.blocked).length },
        ]} />
      </PageHead>
      <div className="cg-split">
        <div className="cg-stack">
          {list.length === 0 && <Empty title="Nothing waiting" sub={view === "mine" ? "No decisions for you. Everyone shows the rest of the group." : "No decisions in this view."} />}
          {windows.map((w) => {
            const items = list.filter((a) => a.window === w);
            if (!items.length) return null;
            return (
              <section key={w} className="cg-stack" style={{ gap: 8 }}>
                <h2 className="cg-h3">Review window {w} <span className="cg-muted" style={{ fontWeight: 400 }}>· {items.length}</span></h2>
                <div style={{ border: "1px solid var(--border)", borderRadius: 18, background: "var(--surface)", overflow: "hidden" }}>
                  {items.map((a) => {
                    const go = act(a);
                    const on = open === a.id;
                    return (
                      <div key={a.id} className="cg-line" style={{ gridTemplateColumns: "minmax(0,1fr) auto auto" }}>
                        <div className="cg-line-main">
                          <div className="cg-row" style={{ gap: 8 }}>
                            <Chip tone={a.blocked ? "bad" : "neutral"}>{a.kind}</Chip>
                            <b style={{ cursor: "pointer" }} onClick={() => setOpen(on ? null : a.id)}>{a.title}</b>
                          </div>
                          <small>{a.where} · {a.why} · owner {a.owner}</small>
                          {on && <Evidence a={a} s={s} />}
                          {a.blocked && !on && <small style={{ color: "var(--bad)" }}>Blocked: {a.blocked.join("; ")}</small>}
                        </div>
                        <span className="cg-amt">{a.amount ? eur(a.amount) : ""}</span>
                        <div className="cg-row" style={{ gap: 6, flexWrap: "nowrap" }}>
                          <Btn size="sm" variant="ghost" onClick={() => setOpen(on ? null : a.id)}>{on ? "Hide" : "Evidence"}</Btn>
                          {go ? <Btn size="sm" variant="primary" onClick={go.run}>{go.label}</Btn> : <Btn size="sm" onClick={() => openRef(a.ref)}>{a.blocked ? "Fix" : a.ref.kind === "obligation" ? "Review" : "Open"}</Btn>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <p className="cg-note"><Demo>Simulated</Demo> Approving records who decided and when. No payment or message leaves Pulse.</p>
        </div>
        <div className="cg-stack">
          <div style={{ border: "1px solid var(--border)", borderRadius: 18, background: "var(--surface)", padding: "14px 16px" }}>
            <h3 className="cg-h3">How approvals work</h3>
            <ul className="cg-issues is-ok" style={{ marginTop: 10 }}>
              <li><Ico d={IC.clock} size={13} />Two review windows a day, 10:00 and 15:30. Safety issues never wait for one.</li>
              <li><Ico d={IC.lock} size={13} />Invoices unlock only when every line has signed-off works and certificates are accepted.</li>
              <li><Ico d={IC.check} size={13} />Routine repairs up to {eur(s.policy.autoLimit)} are approved by policy and never reach this inbox.</li>
            </ul>
          </div>
          <h3 className="cg-h3">Recently decided</h3>
          <LogList events={decided} empty="Nothing decided yet today." />
        </div>
      </div>
    </div>
  );
}
