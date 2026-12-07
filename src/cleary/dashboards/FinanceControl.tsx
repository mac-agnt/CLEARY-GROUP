import { useState } from "react";
import { Btn, Card } from "../../components/ui";
import {
  accountRent, approveInvoice, contractor, day, eligibility, eur, markReview, navigate, occ, openRef, pct, ratePct, prop, received, rent, unmatched, useCleary, where, confirmMatch,
} from "../store";
import type { Invoice, State, Txn } from "../types";
import { Bar, Ico, IC, LABEL, LogList, RefLink, Tag, toneOf } from "../ui";
import "./dashboards.css";

/* D. Financial control. Three bank accounts reconciled against what each
   occupant owes, the credits nobody has claimed yet, and every contractor
   invoice with the evidence that decides whether it can be paid. */

export default function FinanceControl() {
  const s = useCleary();
  const r = rent(s);
  const unm = unmatched(s);
  const queue = s.invoices.filter((i) => i.status === "blocked" || i.status === "ready" || i.status === "held");
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="cgd">
      <div className="cgd-bar">
        <p>
          December rent: {eur(r.allocated)} allocated of {eur(r.expected)} expected ({ratePct(r.rate)}). {unm.length} credit{unm.length === 1 ? "" : "s"} waiting for a match, {queue.length} invoice{queue.length === 1 ? "" : "s"} in the approval queue.
        </p>
        <Btn size="sm" variant="ghost" onClick={() => navigate({ page: "Biz", biz: "fin", tab: "recon" })}>
          Open reconciliation
        </Btn>
      </div>

      <div className="cgd-accs">
        {s.accounts.map((a) => {
          const x = accountRent(s, a.id);
          const receipts = s.txns.filter((t) => t.account === a.id && t.status === "matched").length;
          return (
            <button key={a.id} type="button" className="cgd-acc" onClick={() => openRef({ kind: "account", id: a.id })}>
              <div className="cgd-acc-head">
                <b>{a.label}</b>
                <small>
                  {a.vehicle}, {a.iban}
                </small>
              </div>
              <dl>
                <div>
                  <dt>Expected</dt>
                  <dd>{eur(x.expected)}</dd>
                </div>
                <div>
                  <dt>Allocated</dt>
                  <dd>{eur(x.allocated)}</dd>
                </div>
                <div>
                  <dt>Outstanding</dt>
                  <dd className={x.outstanding ? "is-warn" : undefined}>{eur(x.outstanding)}</dd>
                </div>
                <div>
                  <dt>Unallocated credits</dt>
                  <dd className={x.unallocated ? "is-warn" : undefined}>{eur(x.unallocated)}</dd>
                </div>
              </dl>
              <Bar value={x.expected ? x.allocated / x.expected : 0} tone={x.outstanding ? "warn" : "ok"} />
              <span className="cgd-note">
                {receipts} receipts matched, {x.open.length} balance{x.open.length === 1 ? "" : "s"} open
              </span>
            </button>
          );
        })}
      </div>

      <div className="cgd-main is-rev">
        <div className="cgd-col">
          <ExpectedVsCollected s={s} />
          <Liabilities s={s} />
        </div>

        <div className="cgd-col">
          <Card pad={false} title="Payment matching exceptions" meta={unm.length ? "Credits that do not count as rent until a person confirms them" : "Every credit is matched or rejected."}>
            {unm.length ? unm.map((t) => <Exception key={t.id} s={s} t={t} />) : <p className="cgd-empty">Nothing to match.</p>}
            <div style={{ padding: "4px 20px 14px", borderTop: "1px solid var(--border)" }}>
              <p className="cgd-h" style={{ marginTop: 10 }}>
                Latest reconciliation
              </p>
              <LogList events={s.log.filter((e) => e.kind === "Reconciliation").slice(0, 2)} />
            </div>
          </Card>

          <Card pad={false} title="Contractor invoice approvals" meta="Review the evidence, then approve. Payment is simulated.">
            {queue.length ? (
              <ul className="cgd-q">
                {queue.map((inv) => {
                  const e = eligibility(s, inv);
                  const isOpen = open === inv.id;
                  return (
                    <li key={inv.id} className={isOpen ? "is-open" : undefined}>
                      <button type="button" className="cgd-q-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : inv.id)}>
                        <span className="cgd-q-kind">
                          <Tag tone={toneOf(inv.status)}>{LABEL[inv.status]}</Tag>
                        </span>
                        <span className="cgd-q-main">
                          <b>
                            {contractor(s, inv.contractorId)?.name} {inv.number}
                          </b>
                          <span>
                            {prop(s, inv.propertyId).name}. {e.ok ? "Every line supported." : `${e.missing.length} prerequisite${e.missing.length === 1 ? "" : "s"} missing.`}
                          </span>
                        </span>
                        <span className="cgd-q-amt">{eur(inv.amount)}</span>
                        <Tag tone={e.ok ? "ok" : "bad"}>{e.ok ? "Eligible" : "Not eligible"}</Tag>
                        <span className="cgd-q-chev">
                          <Ico d="M9 6l6 6-6 6" size={14} sw={2} />
                        </span>
                      </button>
                      {isOpen && <InvoiceEvidence s={s} inv={inv} />}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="cgd-empty">No invoices waiting.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* One unclaimed credit. The top suggestion can be confirmed, but only after the
   ambiguity warning has been read. */
function Exception({ s, t }: { s: State; t: Txn }) {
  const [confirming, setConfirming] = useState(false);
  const acc = s.accounts.find((a) => a.id === t.account);
  const sug = t.suggestions || [];
  const top = sug[0];
  const topOb = top ? s.obligations.find((o) => o.id === top.obligationId) : undefined;
  const topName = topOb ? occ(s, topOb.occupantId).name : "";
  return (
    <div style={{ padding: "4px 20px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="cg-row">
        <b className="cg-grow" style={{ fontSize: 13.5, color: "var(--ink)" }}>
          {eur(t.amount)} credit in {acc?.label}, {day(t.date)}
        </b>
        <Tag tone={toneOf(t.status)}>{LABEL[t.status]}</Tag>
      </div>
      <p className="cgd-note">
        Reference "{t.ref}", payer {t.payer}.
      </p>
      {sug.length > 0 && (
        <ul className="cgd-sugg">
          {sug.map((x, i) => {
            const ob = s.obligations.find((o) => o.id === x.obligationId);
            return (
              <li key={x.obligationId} className={i ? "is-low" : undefined}>
                <b>{x.confidence}%</b>
                <span>
                  {ob ? (
                    <RefLink r={{ kind: "obligation", id: ob.id }}>
                      {occ(s, ob.occupantId).name}, {where(s, ob.propertyId, ob.unitId)}
                    </RefLink>
                  ) : null}
                  . {x.reason}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {confirming && top && topOb ? (
        <div className="cgd-confirm" role="alert">
          <p>
            <b>Check before confirming.</b> {t.warning || "This match was suggested, not certain."} Confirming allocates {eur(Math.min(t.amount, topOb.amount - received(s, topOb.id)))} to {topName}, {where(s, topOb.propertyId, topOb.unitId)}, for {topOb.period}, and cancels any reminder still waiting for them.
          </p>
          <div className="cg-row">
            <Btn variant="primary" icon={<Ico d={IC.check} size={13} sw={2.2} />} onClick={() => confirmMatch(t.id, top.obligationId)}>
              Confirm match to {topName}
            </Btn>
            <Btn variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Btn>
          </div>
        </div>
      ) : (
        <div className="cg-row">
          {t.warning && (
            <span className="cgd-note cg-grow" style={{ color: "var(--warn)" }}>
              {t.warning}
            </span>
          )}
          {top && topOb && <Btn onClick={() => setConfirming(true)}>Confirm top match</Btn>}
          {t.status === "unmatched" && !top && <Btn onClick={() => markReview(t.id)}>Mark for review</Btn>}
          <Btn variant="primary" onClick={() => openRef({ kind: "txn", id: t.id })}>
            Review
          </Btn>
        </div>
      )}
    </div>
  );
}

function InvoiceEvidence({ s, inv }: { s: State; inv: Invoice }) {
  const e = eligibility(s, inv);
  return (
    <div className="cgd-q-body">
      <ul className="cgd-ev">
        {e.lines.map(({ line, task, ok }) => (
          <li key={line.id} className={ok ? "is-ok" : "is-bad"}>
            <i>
              <Ico d={ok ? IC.check : IC.x} size={13} sw={2.2} />
            </i>
            <div>
              <b>{line.label}</b>
              <small>
                {task?.signedOff ? `Signed off by ${task.signedOff.by}, ${task.signedOff.at}. Evidence: ${task.evidence.join(", ") || "none"}.` : task ? `No sign-off. ${LABEL[task.status]}${task.needsEvidence ? `, ${task.needsEvidence.toLowerCase()} missing` : ""}.` : "No linked task."}{" "}
                {task && <RefLink r={{ kind: "task", id: task.id }}>Open task</RefLink>}
              </small>
            </div>
            <em>{eur(line.amount)}</em>
          </li>
        ))}
        {e.certs.map((c) => (
          <li key={c.id} className={c.status === "accepted" ? "is-ok" : "is-bad"}>
            <i>
              <Ico d={c.status === "accepted" ? IC.check : IC.lock} size={13} sw={2} />
            </i>
            <div>
              <b>{c.type}</b>
              <small>
                Payment condition. {LABEL[c.status]}. <RefLink r={{ kind: "cert", id: c.id }}>Open certificate</RefLink>
              </small>
            </div>
            <em />
          </li>
        ))}
      </ul>
      <div className="cgd-act">
        <p className="cgd-note">{e.ok ? "Every line has signed-off works and every condition is met." : e.missing.join("; ") + "."}</p>
        <Btn
          variant="primary"
          disabled={!e.ok}
          icon={<Ico d={e.ok ? IC.check : IC.lock} size={13} sw={2.2} />}
          onClick={() => approveInvoice(inv.id, "Lines, sign-offs and certificates reviewed in Financial control.")}
        >
          {e.ok ? `Approve ${eur(inv.amount)}` : "Approval locked"}
        </Btn>
        <Btn variant="ghost" onClick={() => openRef({ kind: "invoice", id: inv.id })}>
          Open invoice
        </Btn>
      </div>
    </div>
  );
}

function ExpectedVsCollected({ s }: { s: State }) {
  const r = rent(s);
  const props = s.properties.filter((p) => s.obligations.some((o) => o.propertyId === p.id));
  return (
    <Card title="Expected and collected" meta="December rent by property">
      <div className="cgd-pair">
        <span>Expected</span>
        <em>{eur(r.expected)}</em>
      </div>
      <div className="cgd-pair">
        <span>Collected and allocated</span>
        <em>{eur(r.allocated)}</em>
      </div>
      <div className="cgd-pair">
        <span>Outstanding</span>
        <em style={{ color: r.outstanding ? "var(--warn)" : undefined }}>{eur(r.outstanding)}</em>
      </div>
      <div className="cgd-panel-sec" style={{ gap: 0 }}>
        {props.map((p) => {
          const x = rent(s, (o) => o.propertyId === p.id);
          return (
            <div key={p.id} className="cgd-pair">
              <span>
                <RefLink r={{ kind: "property", id: p.id }}>{p.name}</RefLink>
              </span>
              <em>
                {eur(x.allocated)} of {eur(x.expected)}
              </em>
              <Bar value={x.expected ? x.allocated / x.expected : 0} tone={x.outstanding ? "warn" : "ok"} />
            </div>
          );
        })}
      </div>
      {r.open.length > 0 && (
        <div className="cgd-panel-sec" style={{ gap: 0 }}>
          <p className="cgd-h">Open balances</p>
          {r.open.map((o) => {
            const rem = s.reminders.find((x) => x.obligationId === o.id && x.status !== "cancelled");
            return (
              <div key={o.id} className="cgd-pair">
                <span>
                  <RefLink r={{ kind: "obligation", id: o.id }}>{occ(s, o.occupantId).name}</RefLink>
                  <span className="cgd-note" style={{ display: "block" }}>
                    {where(s, o.propertyId, o.unitId)}. {rem ? `${rem.stage}, ${rem.status}${rem.needsApproval ? ", needs approval" : ""}.` : "No reminder."}
                  </span>
                </span>
                <em>{eur(o.amount - received(s, o.id))}</em>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function Liabilities({ s }: { s: State }) {
  const groups: { id: Invoice["status"]; label: string; note: string }[] = [
    { id: "approved", label: "Approved, awaiting payment", note: "Simulated payment run" },
    { id: "ready", label: "Ready for approval", note: "Evidence complete" },
    { id: "held", label: "Payment held", note: "Until a certificate is accepted" },
    { id: "blocked", label: "Blocked", note: "Works not signed off" },
  ];
  const owed = s.invoices.filter((i) => i.status !== "paid" && i.status !== "rejected");
  const paid = s.invoices.filter((i) => i.status === "paid");
  return (
    <Card title="Liabilities and payment holds" meta={`${eur(owed.reduce((t, i) => t + i.amount, 0))} owed to contractors across ${owed.length} invoice${owed.length === 1 ? "" : "s"}`}>
      {groups.map((g) => {
        const list = owed.filter((i) => i.status === g.id);
        return (
          <div key={g.id} className="cgd-pair" style={{ alignItems: "start" }}>
            <span>
              <Tag tone={toneOf(g.id)}>{g.label}</Tag>
              <span className="cgd-note" style={{ display: "block", marginTop: 4 }}>
                {list.length
                  ? list.map((i, k) => (
                      <span key={i.id}>
                        {k ? ", " : ""}
                        <RefLink r={{ kind: "invoice", id: i.id }}>{i.number}</RefLink> {contractor(s, i.contractorId)?.name}
                      </span>
                    ))
                  : g.note + ". None."}
              </span>
            </span>
            <em>{eur(list.reduce((t, i) => t + i.amount, 0))}</em>
          </div>
        );
      })}
      <p className="cgd-note" style={{ marginTop: 10 }}>
        Paid this period: {paid.map((i) => `${i.number} ${eur(i.amount)}`).join(", ") || "none"}.
      </p>
    </Card>
  );
}
