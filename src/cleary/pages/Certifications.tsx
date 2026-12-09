import { useState } from "react";
import { Btn, Card, Chip, Drawer, Empty, Menu, SectionHead } from "../../components/ui";
import { DEMO_DAY, PEOPLE } from "../fixtures";
import {
  contractor, day, delayDays, eur, foregone, gates, navigate, openRef, prop, recordCertifierReview, recordRegistration, remindContractor,
  requestCorrection, reviewCert, setRole, submitPack, toggleHandover, uploadCertVersion, uploadFailingVersion, useCleary,
} from "../store";
import { EngineerAccess } from "./EngineerAccess";
import type { Cert, State } from "../types";
import { AgentStrip, Bar, BizHead, Demo, Fig, Gates, Ico, IC, KV, LABEL, LogList, Paper, RefLink, toneOf, useFocus } from "../ui";

/* Certifications: the module that unlocks rent. Requirements are set before work starts,
   documents are read and checked against them, people accept them, and the building stays
   blocked until every gate is met. AI flags problems; it never certifies compliance. */

const certProps = (s: State) => s.properties.filter((p) => s.certs.some((c) => c.propertyId === p.id) && (s.division === "all" || s.division === p.division || s.division === "refurb"));
const latest = (c: Cert) => c.versions[c.versions.length - 1];
const statusChip = (c: Cert) => <Chip tone={toneOf(c.status)}>{LABEL[c.status]}</Chip>;

export default function Certifications({ tab }: { tab: string }) {
  const s = useCleary();
  const props = certProps(s);
  const open = s.certs.filter((c) => props.some((p) => p.id === c.propertyId && p.stage === "certification") && c.status !== "accepted" && c.status !== "requested");
  const sub = `${open.length} certificate${open.length === 1 ? "" : "s"} holding up occupation across ${props.filter((p) => p.stage === "certification").length || "no"} building${props.filter((p) => p.stage === "certification").length === 1 ? "" : "s"}. Demo date ${DEMO_DAY}.`;
  if (!props.length)
    return (
      <div className="ui-page cg-page">
        <BizHead title="Certifications" sub="No certificate requirements in this division." />
        <Empty title="Nothing to certify here" sub="Certificates belong to refurbishment projects. Switch to All businesses or Refurbishment." />
      </div>
    );
  return (
    <div className="ui-page cg-page">
      <BizHead title="Certifications" sub={sub} />
      {tab === "readiness" && <Readiness />}
      {tab === "register" && <Register />}
      {tab === "review" && <Review />}
      {tab === "requests" && <Requests />}
      {tab === "packs" && <Packs />}
      {tab === "engineers" && <EngineerAccess />}
    </div>
  );
}

/* ── Readiness: what stands between each building and rent ───────────── */
function Readiness() {
  const s = useCleary();
  const ranked = certProps(s)
    .map((p) => ({ p, g: gates(s, p.id) }))
    .sort((a, b) => (b.p.stage === "certification" ? 1 : 0) - (a.p.stage === "certification" ? 1 : 0) || (b.p.forecastMonthly || 0) - (a.p.forecastMonthly || 0));
  const top = ranked[0];
  return (
    <div className="cg-stack">
      {ranked.map(({ p, g }, i) => {
        const certs = s.certs.filter((c) => c.propertyId === p.id);
        const counts = { accepted: certs.filter((c) => c.status === "accepted").length, correction: certs.filter((c) => c.status === "correction").length, missing: certs.filter((c) => c.status === "missing").length, review: certs.filter((c) => c.status === "submitted").length, requested: certs.filter((c) => c.status === "requested").length };
        const isBlocked = p.stage === "certification";
        return (
          <Card key={p.id} className="cg-ready" style={{ ["--i" as string]: i }}>
            <div className="cg-split" data-rec={p.id}>
              <div className="cg-stack">
                <div className="cg-row">
                  <h2 className="cg-h2">{p.name}</h2>
                  <Chip tone={toneOf(p.stage)}>{LABEL[p.stage]}</Chip>
                  {i === 0 && isBlocked && <Chip tone="bad">Highest rent at risk</Chip>}
                </div>
                {isBlocked && p.plannedOccupation ? (
                  <div className="cg-band is-bad">
                    <span className="cg-band-ico"><Ico d={IC.lock} /></span>
                    <p>
                      Blocked from occupation for <b>{delayDays(p)} days</b>. Planned occupation was {day(p.plannedOccupation)}; the demo date is 7 December 2026. Forecast rent of{" "}
                      <b>{eur(p.forecastMonthly || 0)} a month</b> means roughly <b>{eur(foregone(p))}</b> of gross rent foregone so far.
                    </p>
                  </div>
                ) : p.stage === "handover" ? (
                  <div className="cg-band is-ok">
                    <span className="cg-band-ico"><Ico d={IC.check} /></span>
                    <p>
                      Every gate is met. <b>{p.name}</b> is ready for handover to Kobe Living. Its forecast {eur(p.forecastMonthly || 0)} a month stays a forecast until occupants move in and pay.
                    </p>
                  </div>
                ) : (
                  <p className="cg-muted">
                    Requirements defined before works start. {counts.requested} requested from contractors with the works orders. Planned occupation {p.plannedOccupation ? day(p.plannedOccupation) : "to be set"}.
                  </p>
                )}
                <div className="cg-figs">
                  <Fig label="Required documents" value={certs.length} note="Set by the engineer" />
                  <Fig label="Accepted" value={counts.accepted} tone="ok" />
                  <Fig label="Correction required" value={counts.correction} tone={counts.correction ? "bad" : undefined} />
                  <Fig label="Missing" value={counts.missing} tone={counts.missing ? "bad" : undefined} />
                  {counts.review > 0 && <Fig label="Awaiting review" value={counts.review} tone="warn" />}
                </div>
                <ul className="cg-list cg-certs-mini">
                  {certs.map((c) => (
                    <li key={c.id} className="is-click" onClick={() => openRef({ kind: "cert", id: c.id })}>
                      <span className="cg-li-main">
                        <b>{c.type}</b>
                        <span>
                          {contractor(s, c.contractorId)!.name}
                          {c.status === "missing" && c.promised ? ` · promised ${day(c.promised)}, follow-up ${c.nextFollowUp}` : ""}
                          {c.status === "correction" ? ` · ${latest(c)?.issues.length || 0} problems in v${latest(c)?.v}` : ""}
                        </span>
                      </span>
                      {statusChip(c)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cg-stack">
                <Card title="Gates before occupation" meta={`${g.done} of ${g.list.length} met`}>
                  <Gates items={g.list.map((x) => ({ id: x.id, label: x.label, done: x.done, owner: x.owner, locked: !x.done && x.can === false }))} />
                  <div className="cg-row is-end" style={{ marginTop: 10 }}>
                    <Btn size="sm" variant="ghost" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "packs" })}>Completion pack</Btn>
                    <Btn size="sm" variant={isBlocked ? "primary" : "secondary"} onClick={() => {
                      const first = certs.find((c) => c.status === "correction" || c.status === "submitted") || certs.find((c) => c.status === "missing");
                      if (first) openRef({ kind: "cert", id: first.id });
                      else navigate({ page: "Biz", biz: "props", tab: "handover" });
                    }}>
                      {certs.some((c) => c.status === "correction" || c.status === "submitted") ? "Review the next document" : certs.some((c) => c.status === "missing") ? "Chase the missing document" : "Open handover"}
                    </Btn>
                  </div>
                </Card>
                <KV rows={[
                  ["Forecast monthly rent", <>{eur(p.forecastMonthly || 0)} <small className="cg-muted">forecast, not collected</small></>],
                  ["Planned occupation", p.plannedOccupation ? day(p.plannedOccupation) : "Not set"],
                  ["Days late", isBlocked ? String(delayDays(p)) : "0"],
                  ["Assumption", "Foregone rent = forecast × days late ÷ 28-day month"],
                ]} />
              </div>
            </div>
          </Card>
        );
      })}
      {top && <AgentStrip id="certs" />}
    </div>
  );
}

/* ── Register ────────────────────────────────────────────────────────── */
function Register() {
  const s = useCleary();
  const props = certProps(s);
  const [pf, setPf] = useState<string>("all");
  const rows = s.certs.filter((c) => props.some((p) => p.id === c.propertyId) && (pf === "all" || c.propertyId === pf));
  return (
    <Card pad={false} title="Certificate register" meta={`${rows.length} requirements · every one defined before works start`}
      actions={<select className="cg-select" value={pf} onChange={(e) => setPf(e.target.value)} aria-label="Property">
        <option value="all">All properties</option>
        {props.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>}>
      <div className="cg-scroll">
        <table className="cg-table">
          <thead>
            <tr><th>Certificate</th><th>Property</th><th>Contractor</th><th>Requirements</th><th>Requested</th><th>Due</th><th>Version</th><th>Status</th><th>Reviewer</th><th>Invoice</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const inv = c.invoiceId ? s.invoices.find((i) => i.id === c.invoiceId) : null;
              return (
                <tr key={c.id} className="is-click" data-rec={c.id} onClick={() => openRef({ kind: "cert", id: c.id })}>
                  <td><b>{c.type}</b></td>
                  <td>{prop(s, c.propertyId).name}</td>
                  <td>{contractor(s, c.contractorId)!.name}</td>
                  <td title={c.requirements.join("\n")}>{c.requirements.length} engineer-defined</td>
                  <td>{day(c.requested)}</td>
                  <td>{day(c.due)}</td>
                  <td>{c.versions.length ? "v" + latest(c).v : "None"}</td>
                  <td>{statusChip(c)}</td>
                  <td>{c.reviewer}</td>
                  <td onClick={(e) => e.stopPropagation()}>{inv ? <RefLink r={{ kind: "invoice", id: inv.id }}>{inv.number} · {eur(inv.amount)}</RefLink> : <span className="cg-muted">None</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ── Review inbox: preview left, extraction and comparison right ─────── */
function Review() {
  const s = useCleary();
  const queue = s.certs.filter((c) => (c.status === "correction" || c.status === "submitted") && certProps(s).some((p) => p.id === c.propertyId));
  const done = s.certs.filter((c) => c.status === "accepted" && c.acceptedAt === "7 Dec 2026");
  const [sel, setSel] = useState<string | null>(null);
  useFocus("cert", (id) => setSel(id));
  const cert = s.certs.find((c) => c.id === sel) || queue[0] || done[0];
  const [note, setNote] = useState("");
  if (!cert)
    return <Empty title="Review inbox is clear" sub="Every document received has been reviewed. Missing documents are chased under Contractor requests." action={<Btn onClick={() => navigate({ page: "Biz", biz: "certs", tab: "requests" })}>Contractor requests</Btn>} />;
  const v = latest(cert);
  const p = prop(s, cert.propertyId);
  const con = contractor(s, cert.contractorId)!;
  const flagged = v?.fields.filter((f) => f[2] !== "ok") || [];
  const correctionNote = `Please reissue the ${cert.type.toLowerCase()} for ${p.name}:\n` + (v?.issues || []).map((x, i) => `${i + 1}. ${x}`).join("\n");
  return (
    <div className="cg-split is-wide cg-review">
      <div className="cg-stack">
        <div className="cg-row cg-queue">
          {[...queue, ...done.filter((d) => !queue.includes(d))].map((c) => (
            <button key={c.id} type="button" className={"cg-qitem" + (c.id === cert.id ? " is-on" : "")} onClick={() => { setSel(c.id); setNote(""); }}>
              <b>{c.type}</b>
              <span>{prop(s, c.propertyId).name} · {LABEL[c.status]}</span>
            </button>
          ))}
        </div>
        <Card pad={false}>
          <div className="cg-review-grid">
            <div className="cg-review-doc">
              {v ? (
                <Paper title={cert.type} lines={v.fields.map(([k, val, st]) => [k, val, st])} flags={v.issues} sign={v.fields.some(([k, val]) => k === "Signatory" && /Named/.test(val)) ? con.contact : undefined} />
              ) : (
                <Empty title="No document yet" sub="Nothing has been uploaded for this requirement." />
              )}
              <div className="cg-row" style={{ padding: "10px 4px 0" }}>
                <Ico d={IC.doc} size={13} />
                <span className="cg-muted">{v ? `${v.fileName} · uploaded ${v.uploadedAt} by ${v.by}` : "Awaiting upload"}</span>
              </div>
              {cert.versions.length > 1 && (
                <ul className="cg-versions">
                  {cert.versions.slice().reverse().map((x) => (
                    <li key={x.v}><b>v{x.v}</b> {x.fileName} · {x.uploadedAt} · {x.issues.length ? x.issues.length + " problems" : "no problems found"}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="cg-review-side">
              <div className="cg-row">
                <h3 className="cg-h3 cg-grow">{cert.type}</h3>
                {statusChip(cert)}
              </div>
              <p className="cg-muted">{p.name} · {con.name} · reviewer {cert.reviewer}</p>
              {v && (
                <>
                  <div className="cg-conf">
                    <span>Extraction confidence</span>
                    <Bar value={v.confidence / 100} tone={v.confidence >= 90 ? "ok" : v.confidence >= 80 ? "warn" : "bad"} />
                    <b>{v.confidence}%</b>
                  </div>
                  <SectionHead title="Extracted fields" meta={flagged.length ? `${flagged.length} need attention` : "All present"} />
                  <table className="cg-table cg-fields-t">
                    <tbody>
                      {v.fields.map(([k, val, st]) => (
                        <tr key={k}>
                          <td>{k}</td>
                          <td><b>{val || "Blank"}</b></td>
                          <td className="is-num">{st === "ok" ? <Chip tone="ok">Found</Chip> : st === "missing" ? <Chip tone="bad">Missing</Chip> : <Chip tone="warn">Inconsistent</Chip>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <SectionHead title="Against the engineer's requirements" />
                  <ul className={"cg-issues" + (v.issues.length ? "" : " is-ok")}>
                    {v.issues.length
                      ? v.issues.map((x) => <li key={x}><Ico d={IC.warn} size={13} />{x}</li>)
                      : cert.requirements.map((x) => <li key={x}><Ico d={IC.check} size={13} sw={2.2} />{x}</li>)}
                  </ul>
                </>
              )}
              <p className="cg-note">
                The Certification Agent flags possible problems. It does not certify technical or legal compliance. Acceptance is {cert.reviewer}'s decision as assigned certifier.
              </p>
              {cert.status === "correction" && !cert.correction && (
                <>
                  <label className="cg-field">
                    Correction request to {con.contact}
                    <textarea value={note || correctionNote} onChange={(e) => setNote(e.target.value)} rows={6} />
                  </label>
                  <div className="cg-row is-end">
                    <Btn variant="primary" onClick={() => requestCorrection(cert.id, note || correctionNote)}>Request correction</Btn>
                  </div>
                </>
              )}
              {cert.status === "correction" && cert.correction && (
                <div className="cg-band is-warn">
                  <span className="cg-band-ico"><Ico d={IC.clock} /></span>
                  <p>
                    {cert.correction.auto
                      ? <>Returned automatically by the Certification Agent on {cert.correction.at}: {v?.issues.length || 0} problems sent to {con.contact}. Not filed in the completion pack, so no one had to open it. Next follow-up {cert.nextFollowUp}.</>
                      : <>Correction requested {cert.correction.at}. Waiting for {con.name} to upload a corrected version. Next follow-up {cert.nextFollowUp}.</>}
                  </p>
                  <Menu label="More" align="end" trigger={(o, t) => <Btn size="sm" onClick={t} aria-expanded={o}>Continue as</Btn>}
                    items={[
                      { label: `Open the contractor portal (${con.contact})`, onSelect: () => setRole("contractor") },
                      { label: "Record a version received by email", onSelect: () => uploadCertVersion(cert.id, con.contact + " (by email)") },
                    ]} />
                </div>
              )}
              {cert.status === "submitted" && (
                <>
                  <label className="cg-field">
                    Reviewer notes ({cert.reviewer})
                    <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Optional note kept on the record" />
                  </label>
                  <div className="cg-row is-end">
                    <Btn variant="ghost" onClick={() => reviewCert(cert.id, false, note || "Returned for correction.")}>Return to contractor</Btn>
                    <Btn variant="primary" onClick={() => { reviewCert(cert.id, true, note); setNote(""); }}>Accept after engineer review</Btn>
                  </div>
                </>
              )}
              {cert.status === "accepted" && (
                <div className="cg-band is-ok">
                  <span className="cg-band-ico"><Ico d={IC.check} /></span>
                  <p>Accepted by {cert.reviewer} on {cert.acceptedAt}.{cert.reviewNote ? " " + cert.reviewNote : ""}</p>
                  <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" })}>Readiness</Btn>
                </div>
              )}
            </div>
          </div>
        </Card>
        <SectionHead title="History" />
        <LogList events={s.log.filter((e) => e.ref?.kind === "cert" && e.ref.id === cert.id)} />
      </div>
    </div>
  );
}

/* ── Contractor requests ─────────────────────────────────────────────── */
function Requests() {
  const s = useCleary();
  const list = s.certs.filter((c) => c.status !== "accepted" && certProps(s).some((p) => p.id === c.propertyId));
  const [cover, setCover] = useState<string | null>(null);
  useFocus("cert", () => undefined);
  const cc = s.certs.find((c) => c.id === cover);
  return (
    <div className="cg-stack">
      {!list.length && <Empty title="No outstanding requests" sub="Every requirement has a document accepted." />}
      {list.map((c) => {
        const con = contractor(s, c.contractorId)!;
        return (
          <Card key={c.id} data-rec={c.id}>
            <div className="cg-split" data-rec={c.id}>
              <div className="cg-stack">
                <div className="cg-row">
                  <h3 className="cg-h3 cg-grow">{c.type}</h3>
                  {statusChip(c)}
                </div>
                <KV rows={[
                  ["Property", prop(s, c.propertyId).name],
                  ["Contractor", `${con.name} · ${con.contact}`],
                  ["Due", day(c.due)],
                  ["Promised", c.promised ? day(c.promised) : "No date given"],
                  ["Next follow-up", c.nextFollowUp || "Scheduled automatically"],
                ]} />
                <div className="cg-row is-end">
                  <Menu label="More" align="end" trigger={(o, t) => <Btn size="sm" variant="ghost" onClick={t} aria-expanded={o}>More</Btn>}
                    items={[
                      { label: "Prepare cover sheet", onSelect: () => setCover(c.id) },
                      { label: "Send reminder (simulated)", onSelect: () => remindContractor(c.id) },
                      { label: "Record a document received by email", onSelect: () => uploadCertVersion(c.id, con.contact + " (by email)") },
                      { label: "Record a document that fails the checks", onSelect: () => uploadFailingVersion(c.id, con.contact + " (by email)") },
                      { label: "Open the contractor portal", onSelect: () => setRole("contractor") },
                    ]} />
                  {c.status === "correction" && !c.correction && <Btn size="sm" variant="primary" onClick={() => openRef({ kind: "cert", id: c.id })}>Request correction</Btn>}
                  {c.status === "submitted" && <Btn size="sm" variant="primary" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "review" }, { kind: "cert", id: c.id })}>Review</Btn>}
                  {(c.status === "missing" || c.status === "requested" || (c.status === "correction" && c.correction)) && (
                    <Btn size="sm" variant="primary" onClick={() => uploadCertVersion(c.id, con.contact + " (by email)")}>Record document received</Btn>
                  )}
                </div>
              </div>
              <div>
                <SectionHead title="Reminder history" meta={`${c.reminders.length} contacts`} />
                <ol className="cg-timeline">
                  {c.reminders.map((r, i) => (
                    <li key={i}><b>{r.at}</b><span>{r.how}</span><p>{r.note}</p></li>
                  ))}
                </ol>
              </div>
            </div>
          </Card>
        );
      })}
      <AgentStrip id="certs" />
      <Drawer open={!!cc} onClose={() => setCover(null)} title="Document cover sheet" sub={cc ? `${cc.type} · ${prop(s, cc.propertyId).name}` : ""} width={620}
        actions={<Btn variant="primary" onClick={() => { if (cc) remindContractor(cc.id); setCover(null); }}>Send with reminder (simulated)</Btn>}>
        {cc && (
          <div className="cg-stack">
            <p className="cg-note">
              Prefilled so the contractor can see exactly what is needed. It is a checklist for their own document, not a certificate: Pulse never signs or certifies on a contractor's behalf.
            </p>
            <Paper title={"Cover sheet: " + cc.type} lines={[
              ["Property", prop(s, cc.propertyId).name + ", whole building"],
              ["Contractor", contractor(s, cc.contractorId)!.name],
              ["Reference", cc.id.toUpperCase()],
              ...cc.requirements.map((r, i) => ["Requirement " + (i + 1), r, "ok"] as [string, string, "ok"]),
              ["Return to", PEOPLE.pm.name + ", by upload in the contractor portal"],
            ]} />
          </div>
        )}
      </Drawer>
    </div>
  );
}

/* ── Completion packs: approval, submission and registration are separate ─ */
function Packs() {
  const s = useCleary();
  const list = certProps(s).filter((p) => p.stage === "certification" || p.stage === "handover");
  const [refs, setRefs] = useState<Record<string, string>>({});
  if (!list.length) return <Empty title="No completion packs in progress" sub="A pack opens when a building finishes its works." />;
  return (
    <div className="cg-stack">
      {list.map((p) => {
        const g = gates(s, p.id);
        const certs = s.certs.filter((c) => c.propertyId === p.id);
        const pack = g.pack;
        const docsOk = g.list[0].done;
        return (
          <Card key={p.id} title={`${p.name} completion pack`} meta={`${g.accepted} of ${g.total} documents accepted · ${g.ready ? "ready for handover" : "occupation blocked"}`}>
            <div className="cg-split is-even">
              <div>
                <SectionHead title="Required supporting documents" />
                <ul className="cg-list">
                  {certs.map((c) => (
                    <li key={c.id} className="is-click" onClick={() => openRef({ kind: "cert", id: c.id })}>
                      <span className="cg-li-main"><b>{c.type}</b><span>{contractor(s, c.contractorId)!.name}</span></span>
                      {statusChip(c)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cg-stack">
                <SectionHead title="Three separate steps" meta="Each one recorded by a person" />
                <Gates items={[
                  { id: "a", label: "Document approval: every ancillary document accepted", done: docsOk, owner: PEOPLE.certifier.name },
                  { id: "b", label: "Assigned certifier review of the pack", done: !!pack.certifierReview, owner: pack.certifierReview ? `${pack.certifierReview.by} · ${pack.certifierReview.at}` : PEOPLE.certifier.name, locked: !docsOk,
                    action: !pack.certifierReview && docsOk ? <Btn size="sm" variant="primary" onClick={() => recordCertifierReview(p.id)}>Record review</Btn> : undefined },
                  { id: "c", label: "Pack submission (simulated, no external system contacted)", done: !!pack.submitted, owner: pack.submitted ? `${pack.submitted.by} · ${pack.submitted.at}` : PEOPLE.pm.name, locked: !pack.certifierReview,
                    action: !pack.submitted && pack.certifierReview ? <Btn size="sm" variant="primary" onClick={() => submitPack(p.id)}>Mark submitted</Btn> : undefined },
                  { id: "d", label: pack.registration ? `Registration evidence recorded, ref ${pack.registration.ref}` : "Authoritative registration confirmation", done: !!pack.registration, owner: pack.registration ? `${pack.registration.by} · ${pack.registration.at}` : "Entered by a person from the authority's confirmation", locked: !pack.submitted },
                ]} />
                {pack.submitted && !pack.registration && (
                  <div className="cg-row">
                    <label className="cg-field cg-grow">
                      Registration reference (from the authority's confirmation)
                      <input value={refs[p.id] ?? "REG-2026-118274"} onChange={(e) => setRefs({ ...refs, [p.id]: e.target.value })} />
                    </label>
                    <Btn variant="primary" onClick={() => recordRegistration(p.id, refs[p.id] ?? "REG-2026-118274")} style={{ alignSelf: "flex-end" }}>Record evidence</Btn>
                  </div>
                )}
                <SectionHead title="Kobe Living handover preparation" meta={`${(s.handover[p.id] || []).filter((h) => h.done).length} of ${(s.handover[p.id] || []).length}`} />
                <ul className="cg-list cg-checks">
                  {(s.handover[p.id] || []).map((h) => (
                    <li key={h.id} className="is-click" onClick={() => toggleHandover(p.id, h.id)}>
                      <span className={"cg-tick" + (h.done ? " is-on" : "")}>{h.done && <Ico d={IC.check} size={11} sw={2.6} />}</span>
                      <span className="cg-li-main"><b>{h.label}</b><span>{h.owner}</span></span>
                    </li>
                  ))}
                </ul>
                <div className={"cg-band " + (g.ready ? "is-ok" : "is-bad")}>
                  <span className="cg-band-ico"><Ico d={g.ready ? IC.check : IC.lock} /></span>
                  <p>{g.ready ? <><b>Eligible for handover.</b> Every gate is met.</> : <><b>Handover blocked.</b> {g.list.filter((x) => !x.done).length} gate{g.list.filter((x) => !x.done).length === 1 ? "" : "s"} still open. Pulse does not decide legal occupancy.</>}</p>
                  <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "props", tab: "handover" })}>Handover</Btn>
                </div>
              </div>
            </div>
            <p className="cg-note" style={{ marginTop: 12 }}><Demo>Simulated</Demo> Registration systems are not connected. Evidence is recorded by hand from the official confirmation.</p>
          </Card>
        );
      })}
    </div>
  );
}
