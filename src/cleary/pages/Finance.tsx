import { useState } from "react";
import { Btn, Card, Chip, Empty, Menu, SectionHead } from "../../components/ui";
import {
  accountRent, allocatePartial, approveInvoice, approveReminder, confirmMatch, contractor, day, eligibility, escalateReminder, eur, holdInvoice,
  inDivision, markReview, occ, openRef, pct, ratePct, prop, received, rejectMatch, rent, rentInView, unitLabel, useCleary, visibleProps, where,
} from "../store";
import type { Invoice, State, Txn } from "../types";
import { AgentStrip, Bar, BizHead, Demo, Fig, Ico, IC, KV, LABEL, LogList, RefLink, toneOf, useFocus } from "../ui";

/* Rent & Finance. Every figure is derived from obligations, bank credits and allocations,
   so confirming one match moves Home, the dashboards and the balances together. */

export default function Finance({ tab }: { tab: string }) {
  const s = useCleary();
  const r = rentInView(s);
  const sub = r.count
    ? `December rent ${eur(r.allocated)} of ${eur(r.expected)} allocated across three accounts. ${eur(r.outstanding)} outstanding.`
    : "No rent-bearing properties in this division. Contractor invoices still apply.";
  return (
    <div className="ui-page cg-page">
      <BizHead title="Rent & Finance" sub={sub} />
      {tab === "collection" && <Collection />}
      {tab === "recon" && <Recon />}
      {tab === "balances" && <Balances />}
      {tab === "invoices" && <Invoices />}
      {tab === "cash" && <Cash />}
    </div>
  );
}

const visibleAccounts = (s: State) => s.accounts.filter((a) => visibleProps(s).some((p) => p.account === a.id && p.stage === "occupied"));

/* ── Rent collection ─────────────────────────────────────────────────── */
function Collection() {
  const s = useCleary();
  const r = rentInView(s);
  const props = visibleProps(s).filter((p) => p.stage === "occupied");
  if (!r.count) return <Empty title="No rent due in this division" sub="Rent is collected by Kobe Living. Switch to All businesses or Kobe Living." />;
  return (
    <div className="cg-stack">
      <div className="cg-figs">
        <Fig label="Expected this month" value={eur(r.expected)} note={`${r.count} agreements, due 1 December`} />
        <Fig label="Allocated" value={eur(r.allocated)} tone="ok" note="Matched to a named obligation" />
        <Fig label="Outstanding" value={eur(r.outstanding)} tone={r.outstanding ? "warn" : "ok"} note={`${r.open.length} occupant${r.open.length === 1 ? "" : "s"}`} />
        <Fig label="Collected" value={ratePct(r.rate)} note="Allocated ÷ expected" />
      </div>
      <div className="cg-acct">
        {visibleAccounts(s).map((a) => {
          const ar = accountRent(s, a.id);
          return (
            <Card key={a.id} title={a.label} meta={`${a.vehicle} · ${a.iban}`} actions={<Demo>Simulated feed</Demo>}>
              <div className="cg-stack" style={{ gap: 10 }}>
                <Bar value={ar.expected ? ar.allocated / ar.expected : 0} tone={ar.outstanding ? "warn" : "ok"} />
                <KV rows={[
                  ["Expected", eur(ar.expected)],
                  ["Allocated", eur(ar.allocated)],
                  ["Outstanding", eur(ar.outstanding)],
                  ["Credits not yet allocated", ar.unallocated ? <RefLink r={{ kind: "txn", id: s.txns.find((t) => t.account === a.id && t.status !== "matched" && t.status !== "rejected")!.id }}>{eur(ar.unallocated)}</RefLink> : "None"],
                ]} />
              </div>
            </Card>
          );
        })}
      </div>
      <Card pad={false} title="By property" meta="Each row opens its balances">
        <div className="cg-scroll">
          <table className="cg-table">
            <thead><tr><th>Property</th><th>Account</th><th className="is-num">Expected</th><th className="is-num">Allocated</th><th className="is-num">Outstanding</th><th style={{ width: 160 }}>Collected</th></tr></thead>
            <tbody>
              {props.map((p) => {
                const pr = rent(s, (o) => o.propertyId === p.id);
                return (
                  <tr key={p.id} className="is-click" onClick={() => openRef({ kind: "obligation", id: pr.open[0]?.id || "" })}>
                    <td><b>{p.name}</b><small>{p.town} · {p.units} {p.id === "p-oak" || p.id === "p-mews" ? "rooms" : "apartments"}</small></td>
                    <td>{s.accounts.find((a) => a.id === p.account)?.label}</td>
                    <td className="is-num">{eur(pr.expected)}</td>
                    <td className="is-num">{eur(pr.allocated)}</td>
                    <td className="is-num">{pr.outstanding ? <b>{eur(pr.outstanding)}</b> : "None"}</td>
                    <td><div className="cg-row" style={{ flexWrap: "nowrap" }}><Bar value={pr.rate / 100} tone={pr.outstanding ? "warn" : "ok"} /><span className="cg-num">{ratePct(pr.rate)}</span></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <AgentStrip id="rent" />
    </div>
  );
}

/* ── Bank reconciliation ─────────────────────────────────────────────── */
function Recon() {
  const s = useCleary();
  const accs = visibleAccounts(s);
  const txns = s.txns.filter((t) => accs.some((a) => a.id === t.account));
  const open = txns.filter((t) => t.status === "unmatched" || t.status === "review");
  const recent = txns.filter((t) => t.status === "matched" || t.status === "rejected").slice(-8).reverse();
  const [sel, setSel] = useState<string | null>(null);
  useFocus("txn", (id) => setSel(id));
  const tx = txns.find((t) => t.id === sel) || open[0] || recent[0];
  if (!accs.length) return <Empty title="No rent accounts in this division" sub="Switch to All businesses or Kobe Living." />;
  const row = (t: Txn) => (
    <li key={t.id} className={"is-click" + (t.id === tx?.id ? " is-on" : "")} data-rec={t.id} onClick={() => setSel(t.id)}>
      <span className="cg-li-main">
        <b>{t.ref}</b>
        <span>{s.accounts.find((a) => a.id === t.account)!.label} · {day(t.date)} · {t.payer}</span>
      </span>
      <span className="cg-li-amt">{eur(t.amount)}</span>
      <Chip tone={toneOf(t.status)}>{LABEL[t.status] || t.status}</Chip>
    </li>
  );
  return (
    <div className="cg-stack">
      <div className="cg-recon">
        <div className="cg-stack">
          <Card pad={false} title="Needs a decision" meta={`${open.length} credit${open.length === 1 ? "" : "s"}`}>
            {open.length ? <ul className="cg-list">{open.map(row)}</ul> : <div style={{ padding: 16 }}><Empty title="Every credit is allocated" sub="Nothing waiting in any of the three accounts." /></div>}
          </Card>
          <Card pad={false} title="Recently matched" meta={`${txns.filter((t) => t.status === "matched").length} matched this month`}>
            <ul className="cg-list">{recent.map(row)}</ul>
          </Card>
        </div>
        {tx && <TxnDetail tx={tx} />}
      </div>
      <AgentStrip id="rent" />
    </div>
  );
}

function TxnDetail({ tx }: { tx: Txn }) {
  const s = useCleary();
  const [partial, setPartial] = useState<string>("");
  const acc = s.accounts.find((a) => a.id === tx.account)!;
  const before = rentInView(s);
  const preview = (obId: string) => {
    const ob = s.obligations.find((o) => o.id === obId)!;
    const add = Math.min(tx.amount, ob.amount - received(s, obId));
    return { allocated: before.allocated + add, outstanding: before.outstanding - add, rate: ((before.allocated + add) / before.expected) * 100 };
  };
  const top = tx.suggestions?.[0];
  return (
    <Card title={`${eur(tx.amount)} credit · ${acc.label}`} meta={`${day(tx.date)} · reference "${tx.ref}" · payer ${tx.payer}`} actions={<Chip tone={toneOf(tx.status)}>{LABEL[tx.status] || tx.status}</Chip>}>
      <div className="cg-stack" data-rec={tx.id}>
        {tx.status === "matched" ? (
          <>
            {tx.allocations.map((a) => {
              const ob = s.obligations.find((o) => o.id === a.obligationId)!;
              return (
                <div key={a.obligationId} className="cg-band is-ok">
                  <span className="cg-band-ico"><Ico d={IC.check} /></span>
                  <p>Allocated <b>{eur(a.amount)}</b> to <b>{occ(s, ob.occupantId).name}</b>, {where(s, ob.propertyId, ob.unitId)}, December rent.</p>
                  <RefLink r={{ kind: "occupant", id: ob.occupantId }}>Occupant</RefLink>
                </div>
              );
            })}
          </>
        ) : tx.status === "rejected" ? (
          <p className="cg-muted">Kept out of rent. Accounts can reopen it from the audit trail.</p>
        ) : (
          <>
            {tx.warning && (
              <div className="cg-band is-warn">
                <span className="cg-band-ico"><Ico d={IC.warn} /></span>
                <p>{tx.warning}</p>
              </div>
            )}
            <SectionHead title="Suggested matches" meta="Pulse suggests. A person confirms." />
            {(tx.suggestions || []).map((sg, i) => {
              const ob = s.obligations.find((o) => o.id === sg.obligationId)!;
              const o = occ(s, ob.occupantId);
              const out = ob.amount - received(s, ob.id);
              const pv = preview(ob.id);
              return (
                <div key={sg.obligationId} className={"cg-sugg" + (i === 0 ? " is-top" : "")}>
                  <div className="cg-sugg-head">
                    <b>{o.name} · {where(s, ob.propertyId, ob.unitId)}</b>
                    <span className="cg-sugg-score" style={{ color: sg.confidence >= 80 ? "var(--ok)" : "var(--bad)" }}>{sg.confidence}%</span>
                  </div>
                  <ul>{sg.reason.split(". ").filter(Boolean).map((x) => <li key={x}>{x.replace(/\.$/, "")}</li>)}</ul>
                  <KV rows={[
                    ["Outstanding on this agreement", out ? eur(out) : "Already paid in full"],
                    ["If confirmed, collected", `${eur(pv.allocated)} · ${ratePct(pv.rate)}`],
                    ["Outstanding after", eur(pv.outstanding)],
                  ]} />
                  <div className="cg-row is-end">
                    {i === 0 ? (
                      <>
                        <Menu label="More" align="end" trigger={(op, t) => <Btn size="sm" variant="ghost" onClick={t} aria-expanded={op}>More</Btn>}
                          items={[
                            { label: "Mark for Accounts review", onSelect: () => markReview(tx.id) },
                            { label: "Reject all suggestions", onSelect: () => rejectMatch(tx.id) },
                          ]} />
                        <Btn size="sm" variant="primary" disabled={!out} onClick={() => confirmMatch(tx.id, ob.id)}>Confirm match</Btn>
                      </>
                    ) : (
                      <Btn size="sm" disabled={!out} onClick={() => confirmMatch(tx.id, ob.id)}>Match here instead</Btn>
                    )}
                  </div>
                </div>
              );
            })}
            {top && (
              <div className="cg-row">
                <label className="cg-field cg-grow">
                  Allocate part of the credit to {occ(s, s.obligations.find((o) => o.id === top.obligationId)!.occupantId).name}
                  <input inputMode="decimal" placeholder="Amount in euro, e.g. 400" value={partial} onChange={(e) => setPartial(e.target.value.replace(/[^\d.]/g, ""))} />
                </label>
                <Btn style={{ alignSelf: "flex-end" }} disabled={!Number(partial)} onClick={() => allocatePartial(tx.id, top.obligationId, Number(partial))}>Allocate part</Btn>
              </div>
            )}
          </>
        )}
        <p className="cg-note"><Demo>Simulated</Demo> Bank feeds are not connected. Credits are sample data; confirming moves no money.</p>
        <LogList events={s.log.filter((e) => e.ref?.kind === "txn" && e.ref.id === tx.id)} empty="No decisions yet." />
      </div>
    </Card>
  );
}

/* ── Outstanding balances ────────────────────────────────────────────── */
function Balances() {
  const s = useCleary();
  const r = rentInView(s);
  const [sel, setSel] = useState<string | null>(null);
  useFocus("obligation", (id) => setSel(id));
  if (!r.count) return <Empty title="No balances in this division" sub="Switch to All businesses or Kobe Living." />;
  return (
    <div className="cg-stack">
      <div className="cg-band">
        <span className="cg-band-ico"><Ico d={IC.clock} /></span>
        <p>
          Monthly rhythm: friendly reminder on the 1st, second reminder later, a recheck before anything goes, cancel if paid, then a person reviews. Pulse never sends threats, notices, lockouts or termination messages.
        </p>
      </div>
      {r.open.length === 0 && <Empty title="Every balance is clear" sub="December rent is fully allocated." />}
      {r.open.map((ob) => {
        const o = occ(s, ob.occupantId);
        const paid = received(s, ob.id);
        const rems = s.reminders.filter((x) => x.obligationId === ob.id);
        const on = sel === ob.id;
        return (
          <Card key={ob.id} className={on ? "is-on" : undefined}>
            <div className="cg-split" data-rec={ob.id}>
              <div className="cg-stack">
                <div className="cg-row">
                  <h3 className="cg-h3 cg-grow">{o.name}</h3>
                  {ob.disputed && <Chip tone="warn">Disputed</Chip>}
                  <span className="cg-amt">{eur(ob.amount - paid)}</span>
                </div>
                <p className="cg-muted">{prop(s, ob.propertyId).name} {unitLabel(s, ob.unitId)} · {s.accounts.find((a) => a.id === ob.account)!.label} · due {day(ob.due)} · paid {eur(paid)} of {eur(ob.amount)}</p>
                {ob.disputed && <p className="cg-note">{ob.disputed}</p>}
                <div className="cg-row is-end">
                  <RefLink r={{ kind: "occupant", id: o.id }}>Occupant record</RefLink>
                </div>
              </div>
              <div className="cg-stack">
                <SectionHead title="Reminders" meta={rems.length ? `${rems.length} in the workflow` : "None scheduled"} />
                {rems.map((rm) => (
                  <div key={rm.id} className="cg-sugg">
                    <div className="cg-sugg-head">
                      <b>{rm.stage}</b>
                      <Chip tone={rm.status === "cancelled" ? "ok" : rm.needsApproval ? "warn" : rm.status === "escalated" ? "warn" : "neutral"}>{rm.needsApproval ? "Needs approval" : rm.status[0].toUpperCase() + rm.status.slice(1)}</Chip>
                    </div>
                    <p className="cg-muted">{rm.at} · {rm.note}</p>
                    {(rm.status === "prepared" || rm.status === "scheduled") && (
                      <div className="cg-row is-end">
                        <Btn size="sm" variant="ghost" onClick={() => escalateReminder(rm.id)}>Hand to a person</Btn>
                        {rm.needsApproval && <Btn size="sm" variant="primary" onClick={() => approveReminder(rm.id)}>Approve reminder</Btn>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        );
      })}
      <AgentStrip id="comms" />
    </div>
  );
}

/* ── Contractor invoices: approval follows the evidence ──────────────── */
function Invoices() {
  const s = useCleary();
  const list = s.invoices.filter((i) => inDivision(s, prop(s, i.propertyId)) || s.division === "all");
  const [sel, setSel] = useState<string | null>(null);
  useFocus("invoice", (id) => setSel(id));
  const inv = list.find((i) => i.id === sel) || list.find((i) => i.status === "blocked") || list[0];
  if (!list.length) return <Empty title="No contractor invoices in this division" sub="Invoices belong to refurbishment projects." />;
  return (
    <div className="cg-recon">
      <Card pad={false} title="Contractor invoices" meta={`${list.filter((i) => i.status === "blocked" || i.status === "held" || i.status === "ready").length} waiting`}>
        <ul className="cg-list">
          {list.map((i) => (
            <li key={i.id} className={"is-click" + (i.id === inv.id ? " is-on" : "")} onClick={() => setSel(i.id)} data-rec={i.id}>
              <span className="cg-li-main">
                <b>{i.number} · {contractor(s, i.contractorId)!.name}</b>
                <span>{prop(s, i.propertyId).name} · received {day(i.received)}{i.final ? " · final invoice" : ""}</span>
              </span>
              <span className="cg-li-amt">{eur(i.amount)}</span>
              <Chip tone={toneOf(i.status)}>{LABEL[i.status] || i.status}</Chip>
            </li>
          ))}
        </ul>
      </Card>
      {inv && <InvoiceDetail inv={inv} />}
    </div>
  );
}

function InvoiceDetail({ inv }: { inv: Invoice }) {
  const s = useCleary();
  const e = eligibility(s, inv);
  const [reason, setReason] = useState("");
  const con = contractor(s, inv.contractorId)!;
  const proj = s.projects.find((p) => p.id === inv.projectId);
  const signedValue = e.lines.filter((l) => l.ok).reduce((t, l) => t + l.line.amount, 0);
  const done = inv.status === "approved" || inv.status === "paid";
  return (
    <Card title={`${inv.number} · ${eur(inv.amount)}`} meta={`${con.name} · ${prop(s, inv.propertyId).name}${proj ? " · " + proj.name : ""}`} actions={<Chip tone={toneOf(inv.status)}>{LABEL[inv.status] || inv.status}</Chip>}>
      <div className="cg-stack" data-rec={inv.id}>
        <div className="cg-figs">
          <Fig label="Invoiced" value={eur(inv.amount)} />
          <Fig label="Backed by signed-off works" value={eur(signedValue)} tone={signedValue === inv.amount ? "ok" : "warn"} />
          <Fig label="Not yet evidenced" value={eur(inv.amount - signedValue)} tone={inv.amount - signedValue ? "bad" : "ok"} />
        </div>
        <SectionHead title="Lines against the works" meta="Each line needs a project manager sign-off" />
        <div style={{ border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
          {e.lines.map(({ line, task, ok }) => (
            <div key={line.id} className="cg-line">
              <div className="cg-line-main">
                <b>{line.label}</b>
                {task ? (
                  <>
                    <div className="cg-ev">
                      {task.evidence.map((f) => <span key={f}><Ico d={IC.doc} size={11} />{f}</span>)}
                      {task.needsEvidence && <span className="is-missing"><Ico d={IC.warn} size={11} />Missing: {task.needsEvidence}</span>}
                    </div>
                    <small>{task.signedOff ? `Signed off by ${task.signedOff.by}, ${task.signedOff.at}` : task.needsEvidence ? "Cannot be signed off until the evidence is attached" : "Complete, waiting for project manager sign-off"}</small>
                  </>
                ) : <small>No linked task</small>}
              </div>
              <span className="cg-amt">{eur(line.amount)}</span>
              {ok ? <Chip tone="ok">Signed off</Chip> : task ? <Btn size="sm" onClick={() => openRef({ kind: "task", id: task.id })}>Open task</Btn> : <Chip tone="bad">Unlinked</Chip>}
            </div>
          ))}
        </div>
        {e.certs.length > 0 && (
          <>
            <SectionHead title="Certificates this invoice depends on" />
            <ul className="cg-list" style={{ border: "1px solid var(--border)", borderRadius: 14 }}>
              {e.certs.map((c) => (
                <li key={c.id} className="is-click" onClick={() => openRef({ kind: "cert", id: c.id })}>
                  <span className="cg-li-main"><b>{c.type}</b><span>{prop(s, c.propertyId).name} · reviewer {c.reviewer}</span></span>
                  <Chip tone={toneOf(c.status)}>{LABEL[c.status]}</Chip>
                </li>
              ))}
            </ul>
          </>
        )}
        {!done && (
          e.ok ? (
            <div className="cg-band is-ok">
              <span className="cg-band-ico"><Ico d={IC.check} /></span>
              <p><b>Eligible for approval.</b> Every line has signed-off works{e.certs.length ? " and every certificate is accepted" : ""}.</p>
            </div>
          ) : (
            <div className="cg-band is-bad">
              <span className="cg-band-ico"><Ico d={IC.lock} /></span>
              <p><b>Approval blocked.</b> {e.missing.join("; ")}.</p>
            </div>
          )
        )}
        {done ? (
          <div className="cg-band is-ok">
            <span className="cg-band-ico"><Ico d={IC.check} /></span>
            <p>Approved by {inv.approval?.by} on {inv.approval?.at}{inv.approval?.reason ? `: ${inv.approval.reason}` : ""}. Simulated payment, nothing was paid.</p>
          </div>
        ) : (
          <>
            <label className="cg-field">
              Approval note
              <input value={reason} onChange={(ev) => setReason(ev.target.value)} placeholder="Optional, kept with the approval" />
            </label>
            <div className="cg-row is-end">
              <Btn variant="ghost" onClick={() => holdInvoice(inv.id, e.missing.length ? e.missing.join("; ") : "Query on amount")}>Query contractor</Btn>
              <Btn variant="primary" disabled={!e.ok} onClick={() => approveInvoice(inv.id, reason || "Works evidenced and signed off.")}>Approve for payment</Btn>
            </div>
          </>
        )}
        <SectionHead title="History" />
        <ol className="cg-timeline">
          {inv.history.slice().reverse().map((h, i) => <li key={i}><b>{h.by}</b><span>{h.at}</span><p>{h.text}</p></li>)}
        </ol>
      </div>
    </Card>
  );
}

/* ── Cash overview ───────────────────────────────────────────────────── */
function Cash() {
  const s = useCleary();
  const r = rent(s);
  const approved = s.invoices.filter((i) => i.status === "approved" || i.status === "paid").reduce((t, i) => t + i.amount, 0);
  const waiting = s.invoices.filter((i) => i.status !== "approved" && i.status !== "paid" && i.status !== "rejected").reduce((t, i) => t + i.amount, 0);
  const maint = s.jobs.filter((j) => j.status === "completed").reduce((t, j) => t + (j.cost || 0), 0);
  const maintWaiting = s.jobs.filter((j) => j.approvalNeeded).reduce((t, j) => t + (j.cost ?? j.estimate), 0);
  return (
    <div className="cg-stack">
      <div className="cg-figs">
        <Fig label="Rent allocated, December" value={eur(r.allocated)} tone="ok" note={`of ${eur(r.expected)} expected`} />
        <Fig label="Invoices approved" value={eur(approved)} note="Simulated payments" />
        <Fig label="Invoices waiting" value={eur(waiting)} tone={waiting ? "warn" : undefined} note="Blocked, held or ready" />
        <Fig label="Maintenance spend" value={eur(maint)} note={maintWaiting ? `${eur(maintWaiting)} awaiting approval` : "Nothing awaiting approval"} />
      </div>
      <Card pad={false} title="By account" meta="Vehicles keep separate accounts">
        <div className="cg-scroll">
          <table className="cg-table">
            <thead><tr><th>Account</th><th>Vehicle</th><th className="is-num">Rent expected</th><th className="is-num">Rent allocated</th><th className="is-num">Unallocated credits</th><th className="is-num">Invoices waiting</th></tr></thead>
            <tbody>
              {s.accounts.map((a) => {
                const ar = accountRent(s, a.id);
                const inv = s.invoices.filter((i) => prop(s, i.propertyId).account === a.id && i.status !== "approved" && i.status !== "paid").reduce((t, i) => t + i.amount, 0);
                return (
                  <tr key={a.id} className="is-click" onClick={() => openRef({ kind: "account", id: a.id })}>
                    <td><b>{a.label}</b><small>{a.iban}</small></td>
                    <td>{a.vehicle}</td>
                    <td className="is-num">{eur(ar.expected)}</td>
                    <td className="is-num">{eur(ar.allocated)}</td>
                    <td className="is-num">{ar.unallocated ? eur(ar.unallocated) : "None"}</td>
                    <td className="is-num">{inv ? eur(inv) : "None"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <Card pad={false} title="Refurbishment budgets">
        <div className="cg-scroll">
          <table className="cg-table">
            <thead><tr><th>Project</th><th className="is-num">Budget</th><th className="is-num">Committed</th><th className="is-num">Approved</th><th style={{ width: 180 }}>Approved of budget</th></tr></thead>
            <tbody>
              {s.projects.map((p) => (
                <tr key={p.id} className="is-click" onClick={() => openRef({ kind: "project", id: p.id })}>
                  <td><b>{p.name}</b><small>{prop(s, p.propertyId).name}</small></td>
                  <td className="is-num">{eur(p.budget)}</td>
                  <td className="is-num">{eur(p.committed)}</td>
                  <td className="is-num">{eur(p.approved)}</td>
                  <td><Bar value={p.budget ? p.approved / p.budget : 0} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="cg-note"><Demo>Simulated</Demo> No bank or accounting system is connected. These figures come from the demo records only.</p>
    </div>
  );
}
