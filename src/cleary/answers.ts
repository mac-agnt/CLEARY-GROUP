import {
  approvals, blocked, contractCheck, contractor, delayDays, eligibility, eur, foregone, gates, getState, navigate, occ, openRef, pct, ratePct, prop, received, rent, runAgent, unmatched, where,
} from "./store";

/* Helios answers for Cleary Group, read from the shared records at the moment of asking,
   so the numbers always match every page. Actions open the record or start the workflow. */

type Action = [string, number, () => void];
export type Answer = { tool: string; effect: "read" | "write"; text: string; cols?: string[]; rows?: string[][]; actions?: Action[] };

const I = {
  block: "M12 4 2.8 20h18.4L12 4Z M12 10v4.5 M12 17.6v.1",
  approve: "M5 12.5l4.2 4.2L19 7",
  rent: "M3.5 7h17v10h-17z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  doc: "M6 3h8l4 4v14H6z M14 3v4h4 M9 13h6 M9 17h6",
  done: "M12 7v5l3.4 2 M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9",
  brief: "M5 5h14v14H5z M8.5 9h7 M8.5 12.5h7 M8.5 16h4",
};

export const CLEARY_PROMPTS = [
  { label: "What is stopping buildings earning?", ask: "Show me what is preventing buildings from generating income.", icon: I.block },
  { label: "Review today's approvals", ask: "Review today's approvals.", icon: I.approve },
  { label: "Reconcile outstanding rent", ask: "Reconcile outstanding rent payments.", icon: I.rent },
  { label: "Invoices without evidence", ask: "Show invoices without completion evidence.", icon: I.doc },
  { label: "Handled without me today", ask: "What has been handled without me today?", icon: I.done },
  { label: "Prepare my morning briefing", ask: "Prepare my morning operations briefing.", icon: I.brief },
];

export function clearyAnswer(q: string): Answer | null {
  const s = getState();
  const t = q.toLowerCase();
  const r = rent(s);

  if (/prevent|generat|blocked|earning|income|carlow|occupation|certif/.test(t)) {
    const list = blocked(s);
    if (!list.length) {
      return { tool: "properties.readiness", effect: "read", text: "Nothing is blocked from occupation right now. Carlow House has met every gate and is ready for handover to Kobe Living. Its forecast rent counts once occupants move in, not before.",
        actions: [["Open handover", 1, () => navigate({ page: "Biz", biz: "props", tab: "handover" })]] };
    }
    const p = list[0];
    const g = gates(s, p.id);
    const open = s.certs.filter((c) => c.propertyId === p.id && c.status !== "accepted");
    return {
      tool: "certifications.readiness", effect: "read",
      text: `${p.name} is the one building held back. Its forecast rent is ${eur(p.forecastMonthly || 0)} a month and it is ${delayDays(p)} days past its planned occupation date of 9 November, roughly ${eur(foregone(p))} of gross rent foregone on a 28-day month. ${g.accepted} of ${g.total} certificates are accepted. ${open.length === 2 ? "Two" : open.length} still stand between it and handover. Forecast rent is kept apart from the ${eur(r.expected)} your occupied buildings are due this month.`,
      cols: ["Certificate", "Contractor", "Status", "Next step"],
      rows: open.map((c) => [c.type, contractor(s, c.contractorId)!.name, c.status === "correction" ? "Correction required" : c.status === "missing" ? "Missing" : "Awaiting review", c.status === "correction" ? (c.correction ? "Correction requested" : "Request correction") : c.status === "missing" ? "Follow-up " + (c.nextFollowUp || "") : "Engineer review"]),
      actions: [["Review the fire certificate", 1, () => openRef({ kind: "cert", id: "cert-fire" })], ["Open readiness", 0, () => navigate({ page: "Biz", biz: "certs", tab: "readiness" })]],
    };
  }
  if (/contract|over.*invoice|brightwater|stage payment/.test(t)) {
    const rows = s.invoices.filter((i) => i.status !== "paid").map((i) => ({ i, cc: contractCheck(s, i) })).filter((x) => x.cc);
    const over = rows.filter((x) => x.cc!.over > 0);
    return {
      tool: "contracts.check", effect: "read",
      text: over.length
        ? over.map(({ i, cc }) => `${contractor(s, i.contractorId)!.name}'s ${i.number} is ${eur(i.amount)}, but the contract is ${eur(cc!.contract.value)} and ${eur(cc!.paid)} is already paid, so only ${eur(cc!.remaining)} is left. That's ${eur(cc!.over)} over.`).join(" ") + " It's blocked from approval until it's reissued."
        : "Every open invoice is within its contract. Nothing bills more than what is left.",
      cols: ["Invoice", "Contract", "Paid", "Left", "This invoice"],
      rows: rows.map(({ i, cc }) => [i.number, eur(cc!.contract.value), eur(cc!.paid), eur(cc!.remaining), eur(i.amount) + (cc!.over ? " (over)" : "")]),
      actions: [["Open the invoice", 1, () => openRef({ kind: "invoice", id: over[0]?.i.id || rows[0]?.i.id || "inv-bright" })]],
    };
  }
  if (/approval|approve|decision/.test(t)) {
    const list = approvals(s).filter((a) => a.owner === "Damien Cleary");
    return {
      tool: "approvals.inbox", effect: "read",
      text: list.length ? `${list.length} decision${list.length > 1 ? "s" : ""} wait for you at the 10:00 and 15:30 review windows. ${list.filter((a) => a.blocked).length ? list.filter((a) => a.blocked).length + " cannot be approved yet because evidence is missing, so I've kept them locked." : "Every one has its evidence attached."}` : "Nothing is waiting for you. Approvals inside the routine rules were handled without you.",
      cols: ["Decision", "Where", "Amount", "State"],
      rows: list.map((a) => [a.title, a.where, a.amount ? eur(a.amount) : "", a.blocked ? "Blocked: " + a.blocked.length + " missing" : "Ready"]),
      actions: [["Open approvals", 1, () => navigate({ page: "Approvals" })], ["Show the Market Court invoice", 0, () => openRef({ kind: "invoice", id: "inv-north" })]],
    };
  }
  if (/reconcil|rent|arrears|outstanding|bank|payment/.test(t) && !/invoice/.test(t)) {
    runAgent("rent");
    const um = unmatched(s);
    return {
      tool: "rent.reconcile", effect: "read",
      text: `December: ${eur(r.allocated)} of ${eur(r.expected)} allocated across Accounts A to C, a ${ratePct(r.rate)} collection rate. ${r.open.length} balance${r.open.length === 1 ? "" : "s"} remain, ${eur(r.outstanding)} in all. ${um.length ? `One ${eur(um[0].amount)} credit in Account C is not counted as rent yet: it most likely belongs to Seán O'Connor, but two occupants share that surname, so it needs your confirmation.` : "Every bank credit is matched."}`,
      cols: ["Occupant", "Property", "Due", "Received", "Balance"],
      rows: r.open.map((o) => [occ(s, o.occupantId).name, where(s, o.propertyId, o.unitId), eur(o.amount), eur(received(s, o.id)), eur(o.amount - received(s, o.id))]),
      actions: [["Open reconciliation", 1, () => openRef({ kind: "txn", id: "tx-unm" })], ["Outstanding balances", 0, () => navigate({ page: "Biz", biz: "fin", tab: "balances" })]],
    };
  }
  if (/invoice|evidence|payment hold|unsupported/.test(t)) {
    const open = s.invoices.filter((i) => i.status !== "paid" && i.status !== "approved");
    return {
      tool: "invoices.evidence", effect: "read",
      text: open.some((i) => !eligibility(s, i).ok)
        ? `${open.filter((i) => !eligibility(s, i).ok).length} invoice${open.filter((i) => !eligibility(s, i).ok).length > 1 ? "s are" : " is"} missing evidence or sign-off, so approval stays locked. Northline's ${eur(10000)} Market Court invoice covers three tasks; only electrical distribution is signed off by Ciarán.`
        : "Every open invoice has signed-off works and its certificates behind it.",
      cols: ["Invoice", "Property", "Amount", "Missing"],
      rows: open.map((i) => [`${contractor(s, i.contractorId)!.name} ${i.number}`, prop(s, i.propertyId).name, eur(i.amount), eligibility(s, i).missing.length ? eligibility(s, i).missing.map((m) => m.split(":")[0]).join(", ") : "Nothing"]),
      actions: [["Open contractor invoices", 1, () => openRef({ kind: "invoice", id: "inv-north" })], ["Work sign-off", 0, () => navigate({ page: "Biz", biz: "refurb", tab: "signoff" })]],
    };
  }
  if (/without me|handled|autonom|automatic/.test(t)) {
    const auto = s.log.filter((e) => /Agent|Maintenance|Reconciliation/.test(e.kind) && e.tone === "ok").slice(0, 6);
    return {
      tool: "activity.autonomous", effect: "read",
      text: `${auto.length} things were handled inside the rules without you. Routine repairs under ${eur(s.policy.autoLimit)} were approved by policy, receipts were matched where the match was certain, and reminders were cancelled where payment landed.`,
      cols: ["When", "Who", "What"],
      rows: auto.map((e) => [e.at, e.who, e.text]),
      actions: [["Open activity", 1, () => navigate({ page: "Activity" })]],
    };
  }
  if (/brief|morning|summar|today/.test(t)) {
    const list = approvals(s).filter((a) => a.owner === "Damien Cleary");
    const b = blocked(s)[0];
    return {
      tool: "briefing.compose", effect: "read",
      text: `Your portfolio has collected ${eur(r.allocated)} of the ${eur(r.expected)} expected this month. ${r.open.length === 3 ? "Three" : r.open.length} occupant balance${r.open.length === 1 ? "" : "s"} remain outstanding${unmatched(s).length ? ", and one bank transaction requires review" : ""}. ${b ? `${b.name} remains blocked from occupation. Its forecast rental income is ${eur(b.forecastMonthly || 0)} per month, with ${gates(s, b.id).total - gates(s, b.id).accepted} certificate requirements outstanding.` : "Carlow House is ready for handover."} ${s.invoices.find((i) => i.id === "inv-north")!.status === "blocked" ? "A €10,000 contractor invoice requires review at Market Court. Two associated works have not yet been signed off." : ""} Your maintenance team can handle routine repairs without your involvement.`,
      cols: ["Today", "For you"],
      rows: [["Decisions waiting", String(list.length)], ["Rent collected", ratePct(r.rate)], ["Buildings blocked", String(blocked(s).length)]],
      actions: [["Open the briefing", 1, () => navigate({ page: "Brief" })], ["Executive dashboard", 0, () => navigate({ page: "Dashboard", aspect: "executive" })]],
    };
  }
  if (/maint|repair|tap|roof|leak/.test(t)) {
    const open = s.jobs.filter((j) => j.status !== "completed");
    return {
      tool: "maintenance.jobs", effect: "read",
      text: `${open.length} maintenance jobs are open. Routine work under ${eur(s.policy.autoLimit)} goes straight from the occupant to the right worker. The Mill House roof quotation (${eur(15000)}) is the only one that needs you.`,
      cols: ["Job", "Where", "Status", "Cost"],
      rows: open.map((j) => [j.title, where(s, j.propertyId, j.unitId), j.status.replace("-", " "), eur(j.cost ?? j.estimate)]),
      actions: [["Open live jobs", 1, () => navigate({ page: "Biz", biz: "maint", tab: "live" })]],
    };
  }
  return null;
}
