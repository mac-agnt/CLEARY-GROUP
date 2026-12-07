import { getPersist, onPersist, setPersist, usePersist } from "../components/usePersist";
import { DEMO_DATE, PEOPLE, seed } from "./fixtures";
import type {
  DivisionId, Focus, Invoice, Job, LogEvent, Obligation, Property, Ref, RefKind, RoleId, State, Txn,
} from "./types";

/* One deterministic store for the whole Cleary demo. Every module reads it through
   useCleary() and changes it only through the actions below, so totals agree across
   pages and every action leaves an entry in the activity log. Session only: a reload
   starts the demo again. */

const KEY = "cleary:state";
export const useCleary = () => usePersist<State>(KEY, seed)[0];
export const getState = () => getPersist<State>(KEY, seed);
export const onChange = (cb: () => void) => onPersist(KEY, cb);
/* Live figures for the template's KPI cards, so they move with the records. */
export function liveKpi(k: string): { value: string; delta: string } | null {
  const s = getState();
  const r = rent(s);
  if (k === "revenue") return { value: eur(r.expected), delta: r.count + " units" };
  if (k === "cash") return { value: eur(r.allocated), delta: ratePct(r.rate) };
  if (k === "overdue") return { value: eur(r.outstanding), delta: r.open.length + (r.open.length === 1 ? " unit" : " units") };
  if (k === "certs") {
    const c = s.certs.filter((x) => x.propertyId === "p-carlow");
    return { value: String(c.filter((x) => x.status !== "accepted").length), delta: "of " + c.length };
  }
  if (k === "maintenance") {
    const open = s.jobs.filter((j) => j.status !== "completed");
    const ap = open.filter((j) => j.approvalNeeded).length;
    return { value: String(open.length), delta: ap ? ap + " needs approval" : "none need approval" };
  }
  return null;
}
const set = (fn: (s: State) => State) => setPersist<State>(KEY, (prev) => fn(prev));

/* ── formatting ────────────────────────────────────────────────────────── */
export const eur = (n: number, dp = 0) =>
  (n < 0 ? "−€" : "€") + Math.abs(n).toLocaleString("en-IE", { minimumFractionDigits: dp, maximumFractionDigits: dp });
/** A collection rate: exact to two places when it is exact (93.75%), otherwise one (89.6%). */
export const ratePct = (n: number) => (Math.abs(n * 100 - Math.round(n * 100)) < 1e-6 ? pct(n, 2) : pct(n, 1));
export const pct = (n: number, dp = 1) => (Number.isInteger(n) && dp === 1 ? n.toFixed(0) : n.toFixed(dp)).replace(/\.0+$/, "") + "%";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const day = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}${y !== 2026 ? " " + y : ""}`;
};
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const clock = () => {
  const d = new Date();
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};
export const stamp = () => `7 Dec 2026, ${clock()}`;

/* ── roles ─────────────────────────────────────────────────────────────── */
export type BizModule = "acq" | "props" | "refurb" | "certs" | "occ" | "fin" | "maint" | "bp";
export const ROLES: { id: RoleId; label: string; who: string; portal?: boolean; modules: BizModule[]; land: NavTarget; scope: string }[] = [
  { id: "owner", label: "Group owner", who: PEOPLE.owner.name, modules: ["acq", "props", "refurb", "certs", "occ", "fin", "maint", "bp"], land: { page: "Home" }, scope: "Every division, property and approval" },
  { id: "ops", label: "Operations manager", who: PEOPLE.ops.name, modules: ["acq", "props", "refurb", "certs", "occ", "maint"], land: { page: "Dashboard", aspect: "executive" }, scope: "All properties; approves up to €2,500" },
  { id: "pm", label: "Project manager", who: PEOPLE.pm.name, modules: ["props", "refurb", "certs"], land: { page: "Biz", biz: "refurb", tab: "signoff" }, scope: "Refurbishment division: Carlow House, Market Court" },
  { id: "accounts", label: "Accounts", who: PEOPLE.accounts.name, modules: ["props", "fin"], land: { page: "Biz", biz: "fin", tab: "recon" }, scope: "Rent, bank accounts A to C, contractor invoices" },
  { id: "kobe", label: "Kobe Living manager", who: PEOPLE.kobe.name, modules: ["props", "occ", "maint"], land: { page: "Dashboard", aspect: "kobe" }, scope: "Kobe Living: four occupied properties and handovers" },
  { id: "contractor", label: "Contractor portal", who: "Declan Ryan, Brightwater Fire Systems", portal: true, modules: [], land: { page: "Home" }, scope: "Own certificates and requirements only" },
  { id: "occupant", label: "Occupant portal", who: "Emma Kelly, Riverside House Apt 3", portal: true, modules: [], land: { page: "Home" }, scope: "Own home, rent and requests only" },
  { id: "maint", label: "Maintenance mobile", who: `${PEOPLE.maint.name}, maintenance`, portal: true, modules: [], land: { page: "Home" }, scope: "Assigned jobs only" },
];
export const roleOf = (id: RoleId) => ROLES.find((r) => r.id === id)!;
export const actorName = (s: State) => roleOf(s.role).who.split(",")[0];

/* ── navigation bridge: PulseLogic registers how to move pages ─────────── */
export type NavTarget =
  | { page: "Home" | "Brief" | "Approvals" | "Activity" | "Settings" | "Records" | "Work" | "Agents" }
  | { page: "Dashboard"; aspect: string }
  | { page: "Biz"; biz: BizModule; tab?: string };
let navigator: ((t: NavTarget) => void) | null = null;
let viewParamRead = false;
export const registerNavigator = (fn: (t: NavTarget) => void) => {
  navigator = fn;
  // `?view=occupant` (or any role id) opens that view directly, so a phone can land on a portal.
  if (viewParamRead || typeof location === "undefined") return;
  viewParamRead = true;
  const want = new URLSearchParams(location.search).get("view");
  if (want && ROLES.some((r) => r.id === want)) setTimeout(() => setRole(want as RoleId), 0);
};
export function navigate(t: NavTarget, focus?: Focus) {
  if (focus !== undefined) set((s) => ({ ...s, focus }));
  navigator?.(t);
}
/* Where each record lives. Opening a reference anywhere goes here. */
export function openRef(ref: Ref) {
  const map: Partial<Record<RefKind, NavTarget>> = {
    property: { page: "Biz", biz: "props", tab: "register" },
    unit: { page: "Biz", biz: "props", tab: "register" },
    cert: { page: "Biz", biz: "certs", tab: "review" },
    invoice: { page: "Biz", biz: "fin", tab: "invoices" },
    txn: { page: "Biz", biz: "fin", tab: "recon" },
    obligation: { page: "Biz", biz: "fin", tab: "balances" },
    account: { page: "Biz", biz: "fin", tab: "collection" },
    task: { page: "Biz", biz: "refurb", tab: "signoff" },
    project: { page: "Biz", biz: "refurb", tab: "projects" },
    job: { page: "Biz", biz: "maint", tab: "live" },
    acq: { page: "Biz", biz: "acq", tab: "pipeline" },
    contractor: { page: "Biz", biz: "refurb", tab: "contractors" },
    occupant: { page: "Biz", biz: "occ", tab: "directory" },
    agreement: { page: "Biz", biz: "occ", tab: "agreements" },
    applicant: { page: "Biz", biz: "occ", tab: "movein" },
    member: { page: "Biz", biz: "bp", tab: "members" },
    session: { page: "Biz", biz: "bp", tab: "mastermind" },
    approval: { page: "Approvals" },
  };
  if (ref.kind === "cert") {
    const c = getState().certs.find((x) => x.id === ref.id);
    const tab = c?.status === "missing" || c?.status === "requested" ? "requests" : "review";
    return navigate({ page: "Biz", biz: "certs", tab }, ref);
  }
  navigate(map[ref.kind] || { page: "Activity" }, ref);
}
export const clearFocus = () => set((s) => (s.focus ? { ...s, focus: null } : s));

/* ── helpers ───────────────────────────────────────────────────────────── */
const log = (s: State, e: Omit<LogEvent, "id" | "at"> & { at?: string }): State => ({
  ...s, seq: s.seq + 1, log: [{ id: "l" + (s.seq + 1), at: e.at || clock(), ...e }, ...s.log],
});
const upd = <T extends { id: string }>(list: T[], id: string, fn: (x: T) => T) => list.map((x) => (x.id === id ? fn(x) : x));
export const prop = (s: State, id: string) => s.properties.find((p) => p.id === id)!;
export const occ = (s: State, id: string) => s.occupants.find((o) => o.id === id)!;
export const unitLabel = (s: State, id?: string) => (id ? s.units.find((u) => u.id === id)?.label || "" : "");
export const contractor = (s: State, id?: string) => s.contractors.find((c) => c.id === id);
export const where = (s: State, propertyId: string, unitId?: string) => prop(s, propertyId).name + (unitId ? " " + unitLabel(s, unitId) : "");

/* ── division filter ───────────────────────────────────────────────────── */
export const inDivision = (s: State, p: Property) => s.division === "all" || s.division === p.division;
export const visibleProps = (s: State) => s.properties.filter((p) => inDivision(s, p));
export const setDivision = (d: DivisionId) => set((s) => ({ ...s, division: d }));

/* ── rent: every figure comes from obligations and allocations ─────────── */
export const received = (s: State, obId: string) =>
  s.txns.reduce((t, x) => t + (x.status === "matched" ? x.allocations.filter((a) => a.obligationId === obId).reduce((u, a) => u + a.amount, 0) : 0), 0);
export function rent(s: State, filter?: (o: Obligation) => boolean) {
  const obs = s.obligations.filter((o) => (!filter || filter(o)));
  const expected = obs.reduce((t, o) => t + o.amount, 0);
  const allocated = obs.reduce((t, o) => t + Math.min(o.amount, received(s, o.id)), 0);
  const outstanding = expected - allocated;
  const open = obs.filter((o) => received(s, o.id) < o.amount);
  return { expected, allocated, outstanding, rate: expected ? (allocated / expected) * 100 : 0, open, count: obs.length };
}
/* Rent in the current division: only Kobe Living (and All) carries occupied rent. */
export const rentInView = (s: State) => rent(s, (o) => inDivision(s, prop(s, o.propertyId)));
export const unmatched = (s: State) => s.txns.filter((t) => t.status === "unmatched" || t.status === "review");
export const accountRent = (s: State, acc: string) => {
  const r = rent(s, (o) => o.account === acc);
  const extra = s.txns.filter((t) => t.account === acc && t.status !== "matched" && t.status !== "rejected").reduce((t, x) => t + x.amount, 0);
  return { ...r, unallocated: extra };
};

export function confirmMatch(txId: string, obId: string) {
  set((s) => {
    const tx = s.txns.find((t) => t.id === txId)!;
    const ob = s.obligations.find((o) => o.id === obId)!;
    const room = ob.amount - received(s, obId);
    const amount = Math.min(tx.amount, room);
    let n: State = { ...s, txns: upd(s.txns, txId, (t) => ({ ...t, status: "matched", allocations: [{ obligationId: obId, amount }], warning: undefined })) };
    const o = occ(s, ob.occupantId);
    n = log(n, { who: actorName(s), kind: "Reconciliation", text: `Matched ${eur(tx.amount)} in ${n.accounts.find((a) => a.id === tx.account)!.label} to ${o.name}, ${where(s, ob.propertyId, ob.unitId)}.`, ref: { kind: "txn", id: txId }, propertyId: ob.propertyId, tone: "ok" });
    return settleReminders(n, obId);
  });
}
export function allocatePartial(txId: string, obId: string, amount: number) {
  set((s) => {
    const tx = s.txns.find((t) => t.id === txId)!;
    const ob = s.obligations.find((o) => o.id === obId)!;
    const amt = Math.max(0, Math.min(amount, tx.amount, ob.amount - received(s, obId)));
    let n: State = { ...s, txns: upd(s.txns, txId, (t) => ({ ...t, status: "matched", allocations: [{ obligationId: obId, amount: amt }], warning: undefined })) };
    n = log(n, { who: actorName(s), kind: "Reconciliation", text: `Allocated ${eur(amt)} of ${eur(tx.amount)} to ${occ(s, ob.occupantId).name}. ${eur(tx.amount - amt)} left for review.`, ref: { kind: "txn", id: txId }, propertyId: ob.propertyId, tone: "warn" });
    return settleReminders(n, obId);
  });
}
export function rejectMatch(txId: string) {
  set((s) => log({ ...s, txns: upd(s.txns, txId, (t) => ({ ...t, status: "rejected", suggestions: [] })) },
    { who: actorName(s), kind: "Reconciliation", text: `Rejected the suggested match for the ${eur(s.txns.find((t) => t.id === txId)!.amount)} credit. Kept out of rent.`, ref: { kind: "txn", id: txId }, tone: "neutral" }));
}
export function markReview(txId: string) {
  set((s) => log({ ...s, txns: upd(s.txns, txId, (t) => ({ ...t, status: "review" })) },
    { who: actorName(s), kind: "Reconciliation", text: "Marked a bank credit for review by Accounts.", ref: { kind: "txn", id: txId }, tone: "warn" }));
}
/* Payment in: any reminder for that obligation stops, before it can go. */
function settleReminders(s: State, obId: string): State {
  const paid = received(s, obId) >= s.obligations.find((o) => o.id === obId)!.amount;
  if (!paid) return s;
  const live = s.reminders.filter((r) => r.obligationId === obId && r.status !== "cancelled" && r.status !== "sent");
  if (!live.length) return s;
  const ob = s.obligations.find((o) => o.id === obId)!;
  const n = { ...s, reminders: s.reminders.map((r) => (r.obligationId === obId && r.status !== "sent" ? { ...r, status: "cancelled" as const, note: "Cancelled: payment received before it was sent." } : r)) };
  return log(n, { who: "Occupant Comms", kind: "Agent", text: `Cancelled the reminder to ${occ(s, ob.occupantId).name}: payment received.`, ref: { kind: "obligation", id: obId }, propertyId: ob.propertyId, tone: "ok" });
}
export function approveReminder(id: string) {
  set((s) => {
    const r = s.reminders.find((x) => x.id === id)!;
    const ob = s.obligations.find((o) => o.id === r.obligationId)!;
    return log({ ...s, reminders: upd(s.reminders, id, (x) => ({ ...x, status: "scheduled", needsApproval: false, note: "Approved. Recheck runs before it goes; nothing is sent if payment lands." })) },
      { who: actorName(s), kind: "Approval", text: `Approved the ${r.stage.toLowerCase()} for ${occ(s, ob.occupantId).name}. Simulated send only.`, ref: { kind: "obligation", id: ob.id }, propertyId: ob.propertyId, tone: "ok" });
  });
}
export function escalateReminder(id: string) {
  set((s) => {
    const r = s.reminders.find((x) => x.id === id)!;
    const ob = s.obligations.find((o) => o.id === r.obligationId)!;
    return log({ ...s, reminders: upd(s.reminders, id, (x) => ({ ...x, status: "escalated", stage: "Human review", needsApproval: false, note: "Passed to Niamh Kavanagh to check with the occupant. No automated follow-up." })) },
      { who: actorName(s), kind: "Reconciliation", text: `Escalated ${occ(s, ob.occupantId).name}'s balance for human review.`, ref: { kind: "obligation", id: ob.id }, propertyId: ob.propertyId, tone: "warn" });
  });
}

/* ── certification gates ───────────────────────────────────────────────── */
export const propCerts = (s: State, pid: string) => s.certs.filter((c) => c.propertyId === pid);
export function gates(s: State, pid: string) {
  const cs = propCerts(s, pid);
  const pack = s.packs[pid] || {};
  const hand = s.handover[pid] || [];
  const docs = cs.length > 0 && cs.every((c) => c.status === "accepted");
  const list = [
    { id: "docs", label: `Ancillary documents accepted (${cs.filter((c) => c.status === "accepted").length} of ${cs.length})`, done: docs, owner: PEOPLE.certifier.name },
    { id: "review", label: "Assigned certifier review recorded", done: !!pack.certifierReview, owner: PEOPLE.certifier.name, can: docs },
    { id: "submit", label: "Completion pack submitted (simulated)", done: !!pack.submitted, owner: PEOPLE.pm.name, can: !!pack.certifierReview },
    { id: "reg", label: "Registration evidence recorded", done: !!pack.registration, owner: PEOPLE.pm.name, can: !!pack.submitted },
    { id: "hand", label: `Kobe Living handover preparation (${hand.filter((h) => h.done).length} of ${hand.length})`, done: hand.length > 0 && hand.every((h) => h.done), owner: PEOPLE.kobe.name, can: true },
  ];
  return { list, ready: list.every((g) => g.done), done: list.filter((g) => g.done).length, accepted: cs.filter((c) => c.status === "accepted").length, total: cs.length, pack };
}
export const delayDays = (p: Property) => (p.plannedOccupation && p.stage !== "occupied" ? Math.max(0, daysBetween(p.plannedOccupation, DEMO_DATE)) : 0);
/* Illustrative foregone gross rent: forecast monthly rent pro rata over a 28-day rental month. */
export const foregone = (p: Property) => Math.round(((p.forecastMonthly || 0) * delayDays(p)) / 28);
export const blocked = (s: State) => s.properties.filter((p) => p.stage === "certification" || (p.stage === "handover" && !gates(s, p.id).ready));

export function requestCorrection(certId: string, note: string) {
  set((s) => {
    const c = s.certs.find((x) => x.id === certId)!;
    const n = { ...s, certs: upd(s.certs, certId, (x) => ({ ...x, correction: { at: stamp(), note }, nextFollowUp: "9 Dec, 10:00", reminders: [...x.reminders, { at: "7 Dec", how: "Email (simulated)", note: "Correction request sent with the four flagged problems." }] })) };
    return log(n, { who: actorName(s), kind: "Certificate", text: `Requested a correction from ${contractor(s, c.contractorId)!.name} for the ${c.type.toLowerCase()}. Simulated, nothing sent.`, ref: { kind: "cert", id: certId }, propertyId: c.propertyId, tone: "warn" });
  });
}
export function remindContractor(certId: string) {
  set((s) => {
    const c = s.certs.find((x) => x.id === certId)!;
    const n = { ...s, certs: upd(s.certs, certId, (x) => ({ ...x, nextFollowUp: "10 Dec, 09:30", reminders: [...x.reminders, { at: "7 Dec", how: "Email (simulated)", note: "Reminder sent with the requirement list and a cover sheet template." }] })) };
    return log(n, { who: actorName(s), kind: "Certificate", text: `Reminded ${contractor(s, c.contractorId)!.name} about the ${c.type.toLowerCase()}. Simulated.`, ref: { kind: "cert", id: certId }, propertyId: c.propertyId, tone: "neutral" });
  });
}
/* A contractor (or Pulse on their behalf, from an email) uploads a new version. The
   Certification Agent reads it; a person still has to accept it. */
export function uploadCertVersion(certId: string, by: string) {
  set((s) => {
    const c = s.certs.find((x) => x.id === certId)!;
    const v = c.versions.length + 1;
    const fire = c.id === "cert-fire";
    const fields: [string, string, "ok"][] = fire
      ? [["Property address", "Carlow House, whole building", "ok"], ["System type", "Fire detection and alarm", "ok"], ["System category", "Stated on page 1", "ok"], ["Commissioning date", "12 Nov 2026", "ok"], ["Signature date", "5 Dec 2026", "ok"], ["Signatory", "Named and signed, page 2", "ok"], ["Device schedule", "Attached, 46 devices", "ok"], ["Registration reference", "Stated", "ok"]]
      : [["Property address", "Carlow House, whole building", "ok"], ["Flow rates", "Recorded for all 10 units", "ok"], ["Signatory", "Named and signed", "ok"], ["Test date", "4 Dec 2026", "ok"]];
    const name = fire ? `BFS fire alarm cert Carlow v${v}.pdf` : `Ventilation commissioning Carlow House.pdf`;
    let n: State = { ...s, certs: upd(s.certs, certId, (x) => ({ ...x, status: "submitted", versions: [...x.versions, { v, fileName: name, uploadedAt: "7 Dec 2026", by, confidence: fire ? 94 : 92, fields, issues: [] }] })) };
    n = log(n, { who: by, kind: "Contractor", text: `Uploaded ${name} for Carlow House.`, ref: { kind: "cert", id: certId }, propertyId: c.propertyId, tone: "neutral" });
    return log(n, { who: "Certification Agent", kind: "Agent", text: `Read version ${v}: every configured requirement found, no conflicts. Waiting for ${c.reviewer}'s review. The agent does not certify compliance.`, ref: { kind: "cert", id: certId }, propertyId: c.propertyId, tone: "ok" });
  });
}
export function reviewCert(certId: string, accept: boolean, note: string) {
  set((s) => {
    const c = s.certs.find((x) => x.id === certId)!;
    let n: State = { ...s, certs: upd(s.certs, certId, (x) => ({ ...x, status: accept ? "accepted" : "correction", acceptedAt: accept ? "7 Dec 2026" : undefined, reviewNote: note, nextFollowUp: accept ? undefined : x.nextFollowUp })) };
    n = log(n, { who: PEOPLE.certifier.name, kind: "Certificate", text: `${accept ? "Accepted" : "Returned"} the ${c.type.toLowerCase()} for ${prop(s, c.propertyId).name} after review.${note ? " " + note : ""}`, ref: { kind: "cert", id: certId }, propertyId: c.propertyId, tone: accept ? "ok" : "bad" });
    if (accept && c.invoiceId) {
      const inv = n.invoices.find((i) => i.id === c.invoiceId);
      if (inv && inv.status === "held") {
        n = { ...n, invoices: upd(n.invoices, inv.id, (i) => ({ ...i, status: "ready", history: [...i.history, { at: stamp(), by: "Project Control", text: "Certificate accepted. Final invoice can now go for approval, subject to contract terms." }] })) };
        n = log(n, { who: "Project Control", kind: "Invoice", text: `${inv.number} (${eur(inv.amount)}) released for approval: its certificate is accepted.`, ref: { kind: "invoice", id: inv.id }, propertyId: inv.propertyId, tone: "ok" });
      }
    }
    return n;
  });
}
export function recordCertifierReview(pid: string) {
  set((s) => log({ ...s, packs: { ...s.packs, [pid]: { ...s.packs[pid], certifierReview: { by: PEOPLE.certifier.name, at: stamp() } } } },
    { who: PEOPLE.certifier.name, kind: "Certificate", text: `Recorded assigned certifier review of the completion pack for ${prop(s, pid).name}.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" }));
}
export function submitPack(pid: string) {
  set((s) => log({ ...s, packs: { ...s.packs, [pid]: { ...s.packs[pid], submitted: { by: actorName(s), at: stamp() } } } },
    { who: actorName(s), kind: "Certificate", text: `Marked the ${prop(s, pid).name} completion pack as submitted. Simulated: no external system was contacted.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" }));
}
export function recordRegistration(pid: string, ref: string) {
  set((s) => {
    let n: State = { ...s, packs: { ...s.packs, [pid]: { ...s.packs[pid], registration: { ref, by: actorName(s), at: stamp() } } } };
    n = log(n, { who: actorName(s), kind: "Certificate", text: `Recorded registration evidence for ${prop(s, pid).name} (ref ${ref}). Entered by a person from the authority's confirmation.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" });
    return promote(n, pid);
  });
}
export function toggleHandover(pid: string, itemId: string) {
  set((s) => {
    const item = s.handover[pid].find((h) => h.id === itemId)!;
    let n: State = { ...s, handover: { ...s.handover, [pid]: s.handover[pid].map((h) => (h.id === itemId ? { ...h, done: !h.done } : h)) } };
    n = log(n, { who: actorName(s), kind: "Handover", text: `${item.done ? "Reopened" : "Completed"}: ${item.label.toLowerCase()} at ${prop(s, pid).name}.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: item.done ? "neutral" : "ok" });
    return promote(n, pid);
  });
}
/* Moves a property to "handover" (ready for Kobe Living) once every gate is met. */
function promote(s: State, pid: string): State {
  const p = prop(s, pid);
  const g = gates(s, pid);
  if (g.ready && p.stage === "certification") {
    const n = { ...s, properties: upd(s.properties, pid, (x) => ({ ...x, stage: "handover" as const, note: "Every gate met. Ready for handover to Kobe Living." })) };
    return log(n, { who: "Ops Watchdog", kind: "Property", text: `${p.name} is ready for handover: every certificate, pack and preparation gate is met. Forecast rent stays separate until occupants move in.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" });
  }
  if (!g.ready && p.stage === "handover") {
    return { ...s, properties: upd(s.properties, pid, (x) => ({ ...x, stage: "certification" as const, note: "A gate was reopened." })) };
  }
  return s;
}

/* ── refurbishment sign-off and invoices ───────────────────────────────── */
export function attachEvidence(taskId: string, file: string) {
  set((s) => {
    const t = s.tasks.find((x) => x.id === taskId)!;
    const n = { ...s, tasks: upd(s.tasks, taskId, (x) => ({ ...x, evidence: [...x.evidence, file], needsEvidence: undefined, audit: [...x.audit, { at: stamp(), text: `${actorName(s)} attached ${file}.` }] })) };
    return log(n, { who: actorName(s), kind: "Evidence", text: `Attached ${file} to ${t.label}.`, ref: { kind: "task", id: taskId }, propertyId: s.projects.find((p) => p.id === t.projectId)!.propertyId, tone: "neutral" });
  });
}
export const canSignOff = (t: { evidence: string[]; status: string; signedOff?: unknown; needsEvidence?: string }) =>
  !t.signedOff && (t.status === "complete" || t.status === "done") && t.evidence.length > 0 && !t.needsEvidence;
export function signOff(taskId: string) {
  set((s) => {
    const t = s.tasks.find((x) => x.id === taskId)!;
    if (!canSignOff(t)) return s;
    const by = s.role === "pm" ? PEOPLE.pm.name : actorName(s);
    let n: State = { ...s, tasks: upd(s.tasks, taskId, (x) => ({ ...x, status: "done", signedOff: { by, at: stamp() }, audit: [...x.audit, { at: stamp(), text: `Signed off by ${by} with ${x.evidence.length} piece${x.evidence.length > 1 ? "s" : ""} of evidence.` }] })) };
    const pid = s.projects.find((p) => p.id === t.projectId)!.propertyId;
    n = log(n, { who: by, kind: "Sign-off", text: `Signed off ${t.label} at ${prop(s, pid).name}.`, ref: { kind: "task", id: taskId }, propertyId: pid, tone: "ok" });
    // Any invoice blocked on this task re-checks.
    n.invoices.filter((i) => i.status === "blocked" && i.lines.some((l) => l.taskId === taskId)).forEach((inv) => {
      const e = eligibility(n, inv);
      if (e.ok) {
        n = { ...n, invoices: upd(n.invoices, inv.id, (i) => ({ ...i, status: "ready", history: [...i.history, { at: stamp(), by: "Project Control", text: "Every line now has signed-off works. Ready for approval." }] })) };
        n = log(n, { who: "Project Control", kind: "Invoice", text: `${inv.number} (${eur(inv.amount)}) is ready for approval: every line has signed-off works.`, ref: { kind: "invoice", id: inv.id }, propertyId: inv.propertyId, tone: "ok" });
      }
    });
    return n;
  });
}
export function eligibility(s: State, inv: Invoice) {
  const lines = inv.lines.map((l) => {
    const t = s.tasks.find((x) => x.id === l.taskId);
    return { line: l, task: t, ok: !!t?.signedOff };
  });
  const certs = inv.certIds.map((id) => s.certs.find((c) => c.id === id)!).filter(Boolean);
  const certsOk = certs.every((c) => c.status === "accepted");
  const missing = [
    ...lines.filter((l) => !l.ok).map((l) => `${l.line.label}: no project manager sign-off`),
    ...certs.filter((c) => c.status !== "accepted").map((c) => `${c.type}: not accepted`),
  ];
  return { lines, certs, certsOk, ok: missing.length === 0, missing };
}
export function approveInvoice(id: string, reason: string) {
  set((s) => {
    const inv = s.invoices.find((i) => i.id === id)!;
    if (!eligibility(s, inv).ok || inv.status === "approved" || inv.status === "paid") return s;
    const by = actorName(s);
    let n: State = { ...s, invoices: upd(s.invoices, id, (i) => ({ ...i, status: "approved", approval: { by, at: stamp(), reason }, history: [...i.history, { at: stamp(), by, text: "Approved for payment (simulated). No payment was made." }] })) };
    n = { ...n, projects: upd(n.projects, inv.projectId, (p) => ({ ...p, approved: p.approved + inv.amount })) };
    return log(n, { who: by, kind: "Approval", text: `Approved ${inv.number} from ${contractor(s, inv.contractorId)!.name} (${eur(inv.amount)}) for simulated payment.`, ref: { kind: "invoice", id }, propertyId: inv.propertyId, tone: "ok" });
  });
}
export function holdInvoice(id: string, reason: string) {
  set((s) => {
    const inv = s.invoices.find((i) => i.id === id)!;
    return log({ ...s, invoices: upd(s.invoices, id, (i) => ({ ...i, history: [...i.history, { at: stamp(), by: actorName(s), text: "Query sent to contractor: " + reason }] })) },
      { who: actorName(s), kind: "Invoice", text: `Queried ${inv.number}: ${reason}`, ref: { kind: "invoice", id }, propertyId: inv.propertyId, tone: "warn" });
  });
}

/* ── maintenance ───────────────────────────────────────────────────────── */
export const WORKERS = [
  { name: PEOPLE.maint.name, trades: ["General", "Electrical", "Carpentry"], today: "3 jobs" },
  { name: PEOPLE.plumber.name, trades: ["Plumbing", "Heating"], today: "2 jobs" },
];
export const needsManager = (s: State, j: Job) => (j.cost ?? j.estimate) > s.policy.autoLimit || (j.priority === "Safety" && s.policy.safetyEscalates);
export function reportIssue(occupantId: string, title: string, report: string, trade: string) {
  set((s) => {
    const o = occ(s, occupantId);
    const id = "mj-" + (s.seq + 1);
    const worker = WORKERS.find((w) => w.trades.includes(trade))?.name || PEOPLE.maint.name;
    const job: Job = { id, title, propertyId: o.propertyId, unitId: o.unitId, occupantId, trade, priority: "Routine", status: "assigned", worker, estimate: 20,
      report, photo: "tap", reportedAt: "7 Dec 2026", evidence: [], comms: [{ at: clock(), who: o.name, text: "Reported through the occupant portal." }, { at: clock(), who: "Pulse", text: `Assigned to ${worker}. You will get an update when it is accepted.` }] };
    let n: State = { ...s, jobs: [job, ...s.jobs], seq: s.seq + 1 };
    n = log(n, { who: o.name, kind: "Occupant", text: `Reported: ${title.toLowerCase()} at ${where(s, o.propertyId, o.unitId)}.`, ref: { kind: "job", id }, propertyId: o.propertyId, tone: "neutral" });
    return log(n, { who: "Maintenance Coordinator", kind: "Agent", text: `Classified as routine ${trade.toLowerCase()} and routed to ${worker}. Estimated under the ${eur(s.policy.autoLimit)} routine limit.`, ref: { kind: "job", id }, propertyId: o.propertyId, tone: "ok" });
  });
}
const jobLog = (s: State, j: Job, text: string, tone: LogEvent["tone"] = "neutral", who?: string) =>
  log(s, { who: who || actorName(s), kind: "Maintenance", text, ref: { kind: "job", id: j.id }, propertyId: j.propertyId, tone });
export function assignJob(id: string, worker: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    const n = { ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, worker, status: "assigned" as const, comms: [...x.comms, { at: clock(), who: "Pulse", text: `Assigned to ${worker}.` }] })) };
    return jobLog(n, j, `Assigned ${j.title.toLowerCase()} at ${where(s, j.propertyId, j.unitId)} to ${worker}.`);
  });
}
export function acceptJob(id: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    const n = { ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, status: "accepted" as const, comms: [...x.comms, { at: clock(), who: x.worker || "", text: "Accepted. On my way today." }] })) };
    return jobLog(n, j, `${j.worker} accepted ${j.title.toLowerCase()}.`, "ok", j.worker);
  });
}
export function startJob(id: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    return jobLog({ ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, status: "in-progress" as const })) }, j, `${j.worker} started ${j.title.toLowerCase()}.`, "neutral", j.worker);
  });
}
/* Recording the cost applies the approval policy: routine work within the limit is approved
   by the policy itself; anything above it, or safety-critical, waits for a manager. */
export function recordCost(id: string, cost: number, materials: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    const over = cost > s.policy.autoLimit || (j.priority === "Safety" && s.policy.safetyEscalates);
    const n: State = { ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, cost, materials, status: over ? "awaiting-approval" as const : "in-progress" as const, approvalNeeded: over,
      approval: over ? undefined : { mode: "policy" as const, by: `Routine repair policy (up to ${eur(s.policy.autoLimit)})`, at: stamp() } })) };
    return jobLog(n, j, over
      ? `${eur(cost)} recorded for ${j.title.toLowerCase()}: above the routine limit, sent for management approval.`
      : `${eur(cost)} recorded for ${j.title.toLowerCase()} (${materials}). Approved by the routine repair policy, no manager needed.`, over ? "warn" : "ok", j.worker);
  });
}
export function approveJob(id: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    const by = actorName(s);
    const quote = !!j.quoteFrom;
    const n: State = { ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, approvalNeeded: false, status: quote ? "assigned" as const : "in-progress" as const, approval: { mode: "manager" as const, by, at: stamp() },
      comms: [...x.comms, { at: clock(), who: by, text: quote ? "Quotation approved. Contractor can schedule the works." : "Spend approved." }] })) };
    return jobLog(n, j, `${by} approved ${eur(j.cost ?? j.estimate)} for ${j.title.toLowerCase()} at ${prop(s, j.propertyId).name}.`, "ok", by);
  });
}
export function addJobEvidence(id: string, file: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    return jobLog({ ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, evidence: [...x.evidence, file] })) }, j, `Completion evidence added: ${file}.`, "neutral", j.worker);
  });
}
export const canComplete = (s: State, j: Job) => j.evidence.length > 0 && j.cost !== undefined && !!j.approval && !j.approvalNeeded;
export function completeJob(id: string) {
  set((s) => {
    const j = s.jobs.find((x) => x.id === id)!;
    if (!canComplete(s, j)) return s;
    const o = j.occupantId ? occ(s, j.occupantId) : null;
    let n: State = { ...s, jobs: upd(s.jobs, id, (x) => ({ ...x, status: "completed" as const, comms: [...x.comms, { at: clock(), who: x.worker || "", text: "Done. Photo attached." }, ...(o ? [{ at: clock(), who: "Pulse", text: `${o.name.split(" ")[0]} told the repair is complete (in the portal).` }] : [])] })) };
    n = jobLog(n, j, `${j.title} at ${where(s, j.propertyId, j.unitId)} resolved by ${j.worker} for ${eur(j.cost || 0)}. No manager involvement needed.`, "ok", j.worker);
    if (o) n = log(n, { who: "Occupant Comms", kind: "Agent", text: `Updated ${o.name} in the occupant portal: repair complete.`, ref: { kind: "job", id }, propertyId: j.propertyId, tone: "ok" });
    return n;
  });
}

/* ── acquisitions ──────────────────────────────────────────────────────── */
export const ACQ_STAGES = ["Identified", "Under Review", "Offer Made", "Sale Agreed", "Legal Review", "Acquired"] as const;
export function moveAcq(id: string, dir: 1 | -1) {
  set((s) => {
    const a = s.acqs.find((x) => x.id === id)!;
    const i = ACQ_STAGES.indexOf(a.stage);
    const next = ACQ_STAGES[Math.max(0, Math.min(ACQ_STAGES.length - 1, i + dir))];
    if (next === a.stage) return s;
    return log({ ...s, acqs: upd(s.acqs, id, (x) => ({ ...x, stage: next })) },
      { who: actorName(s), kind: "Acquisition", text: `${a.name} moved to ${next}.`, ref: { kind: "acq", id }, tone: "neutral" });
  });
}
export function updateAcq(id: string, patch: Partial<{ price: number; costs: number; refurb: number; contingency: number; rent: number; opex: number }>) {
  set((s) => ({ ...s, acqs: upd(s.acqs, id, (x) => ({ ...x, ...patch })) }));
}
export function setDD(acqId: string, label: string, status: "done" | "open" | "n/a") {
  set((s) => {
    const a = s.acqs.find((x) => x.id === acqId)!;
    return log({ ...s, acqs: upd(s.acqs, acqId, (x) => ({ ...x, dd: x.dd.map((d) => (d.label === label ? { ...d, status } : d)) })) },
      { who: actorName(s), kind: "Acquisition", text: `${label} marked ${status === "done" ? "complete" : status === "open" ? "open" : "not applicable"} for ${a.name}.`, ref: { kind: "acq", id: acqId }, tone: status === "done" ? "ok" : "neutral" });
  });
}
export function analysis(a: { price: number; costs: number; refurb: number; contingency: number; rent: number; opex: number }) {
  const cont = a.refurb * a.contingency;
  const capital = a.price + a.costs + a.refurb + cont;
  const gross = a.rent * 12;
  const net = (a.rent - a.opex) * 12;
  return { cont, capital, gross, net, grossYield: capital ? (gross / capital) * 100 : 0, netYield: capital ? (net / capital) * 100 : 0 };
}
/* One step: the acquired building becomes a property, a refurbishment project and a
   certificate checklist, all carrying the same id and figures. Nothing is re-keyed. */
export function convertAcq(id: string) {
  set((s) => {
    const a = s.acqs.find((x) => x.id === id)!;
    if (a.propertyId) return s;
    const pid = "p-" + a.id.slice(4);
    const prId = "pr-" + a.id.slice(4);
    const property: Property = { id: pid, name: a.name, town: a.town, county: a.town === "Thomastown" ? "Kilkenny" : a.town, vehicle: a.vehicle, division: "refurb", stage: "refurbishment",
      units: a.units, account: a.vehicle === "Vehicle A" ? "acc-a" : a.vehicle === "Vehicle B" ? "acc-b" : "acc-c", rentPerUnit: Math.round(a.rent / a.units), forecastMonthly: a.rent,
      plannedOccupation: "2027-09-01", photo: a.photo, manager: PEOPLE.pm.name, acquired: "Dec 2026", note: "Created from the acquisition record. Refurbishment scope to be confirmed." };
    const newUnits = Array.from({ length: a.units }, (_, i) => ({ id: `u-${a.id.slice(4)}-${i + 1}`, propertyId: pid, label: "Unit " + (i + 1), beds: 1 }));
    const reqs = ["Electrical installation completion certificate", "Fire detection and alarm completion certificate", "Emergency lighting completion certificate", "Ventilation commissioning record", "Heating system commissioning record", "Structural engineer's sign-off letter"];
    const certs = reqs.map((type, i) => ({ id: `cert-${a.id.slice(4)}-${i}`, propertyId: pid, type, contractorId: "c-key", requirements: ["Correct building address (whole building)", "Signed by a competent person", "Dates consistent"],
      requested: "2026-12-07", due: "2027-08-01", status: "requested" as const, reviewer: PEOPLE.certifier.name, reminders: [{ at: "7 Dec", how: "Template", note: "Requirement defined before works start. Goes out with each works order." }], versions: [] }));
    const project = { id: prId, propertyId: pid, name: `${a.name} refurbishment`, stage: "Scoping", start: "2027-01-11", planned: "2027-08-20", budget: a.refurb, committed: 0, approved: 0, pm: PEOPLE.pm.name, contingency: a.contingency };
    let n: State = { ...s, acqs: upd(s.acqs, id, (x) => ({ ...x, stage: "Acquired", propertyId: pid })), properties: [...s.properties, property], units: [...s.units, ...newUnits],
      certs: [...s.certs, ...certs], projects: [...s.projects, project],
      handover: { ...s.handover, [pid]: [{ id: "h-clean", label: "Builders' clean signed off", owner: PEOPLE.kobe.name, done: false }, { id: "h-inventory", label: "Inventory and condition photos per unit", owner: PEOPLE.kobe.name, done: false }, { id: "h-keys", label: "Keys and fobs issued to Kobe Living", owner: PEOPLE.pm.name, done: false }] } };
    n = log(n, { who: actorName(s), kind: "Acquisition", text: `${a.name} acquired and converted: property, ${eur(a.refurb)} refurbishment project and ${reqs.length} certificate requirements created from the same record.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" });
    return n;
  });
}

/* ── occupants ─────────────────────────────────────────────────────────── */
export const APPLICANT_STAGES = ["Enquiry", "Application", "Viewing", "Review", "Approved", "Moved in"] as const;
export function moveApplicant(id: string, dir: 1 | -1) {
  set((s) => {
    const a = s.applicants.find((x) => x.id === id)!;
    const i = APPLICANT_STAGES.indexOf(a.stage);
    const next = APPLICANT_STAGES[Math.max(0, Math.min(4, i + dir))];
    if (next === a.stage) return s;
    const checks = a.checks.length ? a.checks : [
      { id: "eligibility", label: "Identity, references and affordability checked", done: false }, { id: "agreement", label: "Agreement approved and signed", done: false },
      { id: "deposit", label: "Deposit received", done: false }, { id: "welcome", label: "Welcome information sent", done: false }, { id: "keys", label: "Key handover booked", done: false }];
    return log({ ...s, applicants: upd(s.applicants, id, (x) => ({ ...x, stage: next, checks })) },
      { who: actorName(s), kind: "Occupant", text: `${a.name} moved to ${next} for ${prop(s, a.propertyId).name}.`, ref: { kind: "applicant", id }, propertyId: a.propertyId, tone: "neutral" });
  });
}
export function toggleCheck(apId: string, checkId: string) {
  set((s) => ({ ...s, applicants: upd(s.applicants, apId, (a) => ({ ...a, checks: a.checks.map((c) => (c.id === checkId ? { ...c, done: !c.done } : c)) })) }));
}
export const moveInGate = (s: State, apId: string) => {
  const a = s.applicants.find((x) => x.id === apId)!;
  const p = prop(s, a.propertyId);
  const ready = p.stage === "handover" || p.stage === "occupied";
  return { checks: a.checks.every((c) => c.done), ready, ok: a.stage === "Approved" && a.checks.every((c) => c.done) && ready };
};
export function confirmMoveIn(apId: string) {
  set((s) => {
    const g = moveInGate(s, apId);
    if (!g.ok) return s;
    const a = s.applicants.find((x) => x.id === apId)!;
    const p = prop(s, a.propertyId);
    const unit = s.units.find((u) => u.propertyId === a.propertyId && u.label === a.unit) || s.units.find((u) => u.propertyId === a.propertyId && !u.occupantId);
    let n: State = { ...s, applicants: upd(s.applicants, apId, (x) => ({ ...x, stage: "Moved in" as const })) };
    if (unit && !unit.occupantId) {
      const oid = "o-" + (s.occupants.length + 1) + "-" + apId;
      const agId = "ag-" + oid.slice(2);
      n = {
        ...n,
        units: upd(n.units, unit.id, (u) => ({ ...u, occupantId: oid })),
        occupants: [...n.occupants, { id: oid, name: a.name, unitId: unit.id, propertyId: p.id, agreementId: agId, phone: "On file", since: "Dec 2026", messages: [] }],
        // The first rent obligation is January's, so December's figures do not move.
        agreements: [...n.agreements, { id: agId, occupantId: oid, type: "Tenancy", start: "2026-12-07", review: "2027-12-01", rent: p.rentPerUnit, dueDay: 1, deposit: "Held", depositAmount: p.rentPerUnit, doc: `Tenancy agreement, ${p.name} ${unit.label}.pdf` }],
      };
    }
    return log(n, { who: actorName(s), kind: "Occupant", text: `${a.name} moved in to ${p.name} ${a.unit}. Agreement recorded; first rent obligation is January's.`, ref: { kind: "applicant", id: apId }, propertyId: a.propertyId, tone: "ok" });
  });
}
/* Handover: once every gate is met, the building passes to Kobe Living to let. */
export function confirmHandover(pid: string) {
  set((s) => {
    const p = prop(s, pid);
    if (p.stage !== "handover" || !gates(s, pid).ready || p.division === "kobe") return s;
    const n: State = { ...s, properties: upd(s.properties, pid, (x) => ({ ...x, division: "kobe" as const, manager: PEOPLE.kobe.name, note: "Handed over to Kobe Living. Letting in progress; forecast rent stays a forecast until occupants pay." })) };
    return log(n, { who: actorName(s), kind: "Handover", text: `${p.name} handed over to Kobe Living (${PEOPLE.kobe.name}). Move-ins can now be confirmed.`, ref: { kind: "property", id: pid }, propertyId: pid, tone: "ok" });
  });
}

/* ── blueprint ─────────────────────────────────────────────────────────── */
export function toggleAttendance(sessionId: string, memberId: string) {
  set((s) => {
    const ses = s.sessions.find((x) => x.id === sessionId)!;
    const was = ses.attended.includes(memberId);
    const m = s.members.find((x) => x.id === memberId);
    return log({ ...s, sessions: upd(s.sessions, sessionId, (x) => ({ ...x, attended: was ? x.attended.filter((y) => y !== memberId) : [...x.attended, memberId] })) },
      { who: actorName(s), kind: "Blueprint", text: `${m?.name || "Member"} marked ${was ? "absent from" : "present at"} ${ses.title}.`, ref: { kind: "session", id: sessionId }, tone: "neutral" });
  });
}
/* A recorded request to a contractor on a task. Shown in Activity; nothing is sent. */
export function requestContractorAction(taskId: string, note: string) {
  set((s) => {
    const t = s.tasks.find((x) => x.id === taskId)!;
    const c = contractor(s, t.contractorId);
    const pid = s.projects.find((p) => p.id === t.projectId)!.propertyId;
    const n: State = { ...s, tasks: upd(s.tasks, taskId, (x) => ({ ...x, audit: [...x.audit, { at: stamp(), text: `${actorName(s)} asked ${c?.name || "the contractor"}: ${note}` }] })) };
    return log(n, { who: actorName(s), kind: "Contractor", text: `Asked ${c?.name || "the contractor"} about ${t.label}: ${note} (simulated message).`, ref: { kind: "task", id: taskId }, propertyId: pid, tone: "neutral" });
  });
}
export function toggleRegistration(sessionId: string, memberId: string) {
  set((s) => ({ ...s, sessions: upd(s.sessions, sessionId, (x) => ({ ...x, registered: x.registered.includes(memberId) ? x.registered.filter((m) => m !== memberId) : [...x.registered, memberId] })) }));
}
export function addFollowUp(memberId: string, text: string) {
  set((s) => {
    const m = s.members.find((x) => x.id === memberId)!;
    return log({ ...s, seq: s.seq + 1, members: upd(s.members, memberId, (x) => ({ ...x, followUps: [...x.followUps, { id: "f" + (s.seq + 1), text, done: false }] })) },
      { who: actorName(s), kind: "Blueprint", text: `Follow-up for ${m.name}: ${text}`, ref: { kind: "member", id: memberId }, tone: "neutral" });
  });
}
export function toggleFollowUp(memberId: string, fid: string) {
  set((s) => {
    const m = s.members.find((x) => x.id === memberId)!;
    const f = m.followUps.find((x) => x.id === fid)!;
    return log({ ...s, members: upd(s.members, memberId, (x) => ({ ...x, followUps: x.followUps.map((y) => (y.id === fid ? { ...y, done: !y.done } : y)) })) },
      { who: actorName(s), kind: "Blueprint", text: `${f.done ? "Reopened" : "Completed"} follow-up for ${m.name}: ${f.text}`, ref: { kind: "member", id: memberId }, tone: f.done ? "neutral" : "ok" });
  });
}
export function closeSession(sessionId: string) {
  set((s) => {
    const x = s.sessions.find((y) => y.id === sessionId)!;
    return log({ ...s, sessions: upd(s.sessions, sessionId, (y) => ({ ...y, done: true, notes: y.notes || "Attendance recorded. Follow-ups assigned." })) },
      { who: actorName(s), kind: "Blueprint", text: `${x.title}: attendance recorded (${x.attended.length} of ${x.registered.length} registered).`, ref: { kind: "session", id: sessionId }, tone: "ok" });
  });
}

/* ── approvals: one group inbox built from live records ────────────────── */
export type Approval = { id: string; title: string; amount?: number; where: string; why: string; owner: string; window: string; ref: Ref; blocked?: string[]; kind: string; done?: boolean; propertyId?: string };
export function approvals(s: State): Approval[] {
  const out: Approval[] = [];
  s.invoices.filter((i) => i.status === "blocked" || i.status === "ready" || i.status === "held").forEach((i) => {
    const e = eligibility(s, i);
    out.push({ id: "ap-" + i.id, kind: "Invoice", title: `${contractor(s, i.contractorId)!.name} invoice ${i.number}`, amount: i.amount, where: prop(s, i.propertyId).name,
      why: e.ok ? "Every line has signed-off works and evidence." : i.status === "held" ? "Final payment held until its certificate is accepted." : `${e.missing.length} prerequisite${e.missing.length > 1 ? "s" : ""} outstanding.`,
      owner: PEOPLE.owner.name, window: "10:00", ref: { kind: "invoice", id: i.id }, blocked: e.ok ? undefined : e.missing, propertyId: i.propertyId });
  });
  s.jobs.filter((j) => j.approvalNeeded && j.status === "awaiting-approval").forEach((j) => {
    out.push({ id: "ap-" + j.id, kind: "Maintenance", title: `${j.title}, ${prop(s, j.propertyId).name}`, amount: j.cost ?? j.estimate, where: where(s, j.propertyId, j.unitId),
      why: `Above the ${eur(s.policy.autoLimit)} routine limit. Needs a manager.`, owner: PEOPLE.owner.name, window: "15:30", ref: { kind: "job", id: j.id }, propertyId: j.propertyId });
  });
  s.reminders.filter((r) => r.needsApproval && r.status === "prepared").forEach((r) => {
    const ob = s.obligations.find((o) => o.id === r.obligationId)!;
    out.push({ id: "ap-" + r.id, kind: "Communication", title: `${r.stage} to ${occ(s, ob.occupantId).name}`, where: where(s, ob.propertyId, ob.unitId),
      why: "Sensitive: the occupant says the payment was sent. Human approval required.", owner: PEOPLE.accounts.name, window: "10:00", ref: { kind: "obligation", id: ob.id }, propertyId: ob.propertyId });
  });
  s.txns.filter((t) => t.status === "unmatched" || t.status === "review").forEach((t) => {
    out.push({ id: "ap-" + t.id, kind: "Bank match", title: `${eur(t.amount)} credit in ${s.accounts.find((a) => a.id === t.account)!.label}`, amount: t.amount, where: "Rent reconciliation",
      why: t.warning || "No confident match. Confirm before it counts as rent.", owner: PEOPLE.accounts.name, window: "10:00", ref: { kind: "txn", id: t.id } });
  });
  s.applicants.filter((a) => a.stage === "Review").forEach((a) => {
    out.push({ id: "ap-" + a.id, kind: "Placement", title: `Placement for ${a.name}`, where: `${prop(s, a.propertyId).name} ${a.unit}`, why: "Viewing done. Approve the application to start checks.", owner: PEOPLE.kobe.name, window: "15:30", ref: { kind: "applicant", id: a.id }, propertyId: a.propertyId });
  });
  return out;
}
export const nextWindow = () => {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 10 ? "10:00" : h < 15.5 ? "15:30" : "10:00 tomorrow";
};

/* ── role and demo controls ────────────────────────────────────────────── */
export function setRole(role: RoleId) {
  set((s) => ({ ...s, role }));
  const r = roleOf(role);
  if (!r.portal) navigator?.(r.land);
}
export function resetDemo() { setPersist<State>(KEY, seed()); }
export function setPolicy(patch: Partial<State["policy"]>, label: string) {
  set((s) => log({ ...s, policy: { ...s.policy, ...patch } }, { who: actorName(s), kind: "Settings", text: label, tone: "neutral" }));
}

/* ── agents: each run reads the shared records and writes real results ──── */
export const AGENTS = [
  { id: "briefing", name: "Briefing", trigger: "Every morning at 07:55", does: "Summarises group performance, exceptions and decisions.", human: "None: read only." },
  { id: "ops", name: "Ops Watchdog", trigger: "Hourly, and on any status change", does: "Finds delayed works, missed commitments, blocked handovers and open exceptions.", human: "None: raises tasks with owners." },
  { id: "certs", name: "Certification Agent", trigger: "Document received, or a deadline within 7 days", does: "Reads documents, compares them with the engineer's requirements and flags problems.", human: "Technical acceptance and pack submission." },
  { id: "rent", name: "Rent Reconciliation", trigger: "Bank feed (simulated), daily; full run on the 2nd", does: "Suggests matches and works out balances across Accounts A to C.", human: "Ambiguous matches and escalation." },
  { id: "comms", name: "Occupant Comms", trigger: "Verified arrears, or a maintenance status change", does: "Drafts respectful updates and cancels reminders that are no longer true.", human: "Formal notices and sensitive messages." },
  { id: "project", name: "Project Control", trigger: "Task deadline, milestone change or invoice received", does: "Compares commitments, signed-off works and invoice lines.", human: "Sign-off and invoice approval." },
  { id: "maint", name: "Maintenance Coordinator", trigger: "New occupant request", does: "Classifies the issue, picks a worker and routes it by the approval rules.", human: "Spend above the routine limit." },
] as const;

export function runAgent(agent: string) {
  set((s) => {
    const r = rent(s);
    const lines: { text: string; ref?: Ref; tone?: "ok" | "warn" | "bad" | "neutral" }[] = [];
    if (agent === "briefing") {
      lines.push({ text: `Rent: ${eur(r.allocated)} of ${eur(r.expected)} collected (${ratePct(r.rate)}). ${r.open.length} balances open.`, tone: r.open.length ? "warn" : "ok" });
      blocked(s).forEach((p) => lines.push({ text: `${p.name} blocked ${delayDays(p)} days. Forecast ${eur(p.forecastMonthly || 0)} a month. ${gates(s, p.id).total - gates(s, p.id).accepted} certificates outstanding.`, ref: { kind: "property", id: p.id }, tone: "bad" }));
      approvals(s).filter((a) => a.owner === PEOPLE.owner.name).forEach((a) => lines.push({ text: `Decision: ${a.title}${a.amount ? " (" + eur(a.amount) + ")" : ""}. ${a.why}`, ref: a.ref, tone: a.blocked ? "warn" : "neutral" }));
    } else if (agent === "ops") {
      blocked(s).forEach((p) => lines.push({ text: `${p.name}: ${delayDays(p)} days past planned occupation. Owner: ${PEOPLE.pm.name}.`, ref: { kind: "property", id: p.id }, tone: "bad" }));
      s.certs.filter((c) => c.status === "missing").forEach((c) => lines.push({ text: `${contractor(s, c.contractorId)!.name} missed the promised date for the ${c.type.toLowerCase()}. Follow-up ${c.nextFollowUp}.`, ref: { kind: "cert", id: c.id }, tone: "warn" }));
      s.tasks.filter((t) => t.needsEvidence).forEach((t) => lines.push({ text: `${t.label} marked complete without ${t.needsEvidence?.toLowerCase()}. Task raised for ${contractor(s, t.contractorId)?.name}.`, ref: { kind: "task", id: t.id }, tone: "warn" }));
      if (!lines.length) lines.push({ text: "No delays or missed commitments found.", tone: "ok" });
    } else if (agent === "certs") {
      s.certs.filter((c) => c.status !== "accepted" && c.status !== "requested").forEach((c) => {
        const v = c.versions[c.versions.length - 1];
        lines.push({ text: `${c.type}, ${prop(s, c.propertyId).name}: ${c.status === "missing" ? "not received. Reminder scheduled " + c.nextFollowUp + "." : c.status === "correction" ? (v?.issues.length || 0) + " problems in v" + (v?.v || 1) + ". Correction " + (c.correction ? "requested " + c.correction.at : "not yet requested") + "." : "v" + v?.v + " read, waiting for human review."}`, ref: { kind: "cert", id: c.id }, tone: c.status === "submitted" ? "neutral" : "warn" });
      });
      if (!lines.length) lines.push({ text: "Every certificate requirement in progress is accepted.", tone: "ok" });
    } else if (agent === "rent") {
      lines.push({ text: `Matched ${s.txns.filter((t) => t.status === "matched").length} receipts across three accounts. Allocated ${eur(r.allocated)} of ${eur(r.expected)}.`, tone: "ok" });
      unmatched(s).forEach((t) => lines.push({ text: `${eur(t.amount)} in ${s.accounts.find((a) => a.id === t.account)!.label} not matched: ${t.warning || "no confident match"}. Waiting for Accounts.`, ref: { kind: "txn", id: t.id }, tone: "warn" }));
      r.open.forEach((o) => lines.push({ text: `${occ(s, o.occupantId).name}: ${eur(o.amount - received(s, o.id))} outstanding.`, ref: { kind: "obligation", id: o.id }, tone: "neutral" }));
    } else if (agent === "comms") {
      r.open.forEach((o) => {
        const rem = s.reminders.find((x) => x.obligationId === o.id && x.status !== "cancelled");
        lines.push({ text: `${occ(s, o.occupantId).name}: ${rem ? rem.stage.toLowerCase() + " " + rem.status + (rem.needsApproval ? ", needs approval" : "") : "no reminder"}.`, ref: { kind: "obligation", id: o.id }, tone: rem?.needsApproval ? "warn" : "neutral" });
      });
      const cancelled = s.reminders.filter((x) => x.status === "cancelled").length;
      lines.push({ text: `${cancelled} reminder${cancelled === 1 ? "" : "s"} suppressed because payment landed. Nothing is sent without a recheck.`, tone: "ok" });
    } else if (agent === "project") {
      s.invoices.filter((i) => i.status !== "paid" && i.status !== "approved").forEach((i) => {
        const e = eligibility(s, i);
        lines.push({ text: `${i.number} ${eur(i.amount)}: ${e.ok ? "every line supported, ready for approval." : e.missing.join("; ") + "."}`, ref: { kind: "invoice", id: i.id }, tone: e.ok ? "ok" : "warn" });
      });
      s.projects.forEach((p) => lines.push({ text: `${p.name}: ${eur(p.committed)} committed of ${eur(p.budget)}, ${eur(p.approved)} approved.`, ref: { kind: "project", id: p.id }, tone: "neutral" }));
    } else if (agent === "maint") {
      s.jobs.filter((j) => j.status !== "completed").forEach((j) => lines.push({ text: `${j.title}, ${where(s, j.propertyId, j.unitId)}: ${j.worker ? "with " + j.worker : "unassigned, suggest " + (WORKERS.find((w) => w.trades.includes(j.trade))?.name || PEOPLE.maint.name)}. ${needsManager(s, j) ? "Needs a manager." : "Within the routine policy."}`, ref: { kind: "job", id: j.id }, tone: needsManager(s, j) ? "warn" : "neutral" }));
    }
    const name = AGENTS.find((a) => a.id === agent)?.name || agent;
    const run = { id: "run" + (s.seq + 1), agent, at: clock(), lines };
    return log({ ...s, seq: s.seq + 1, runs: [run, ...s.runs].slice(0, 30) }, { who: name, kind: "Agent", text: `Ran on demand: ${lines.length} finding${lines.length === 1 ? "" : "s"}.`, tone: "neutral" });
  });
}

export type { State, Txn, Job, Invoice, Property, Obligation };
