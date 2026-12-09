import { useEffect, useState } from "react";
import { Btn, Chip, Empty } from "../../components/ui";
import { usePersist } from "../../components/usePersist";
import { ENG_KEY } from "../pages/EngineerAccess";
import { contractor, engineerCerts, engineerSignIn, prop, reviewCert, useCleary, weeklyReport } from "../store";
import type { Cert } from "../types";
import { Ico, IC, LABEL, toneOf } from "../ui";

/* Engineer portal: one login per engineer, scoped to their disciplines on their projects.
   Replaces the separate OneDrive, Dropbox and WhatsApp folders each engineer used to keep. */

const latest = (c: Cert) => c.versions[c.versions.length - 1];

export function EngineerPortal() {
  const s = useCleary();
  const [engId, setEngId] = usePersist<string>(ENG_KEY, "eng-hugh");
  const e = s.engineers.find((x) => x.id === engId) || s.engineers[0];
  const [tab, setTab] = useState<"check" | "file" | "reports">("check");
  const [note, setNote] = useState<Record<string, string>>({});
  useEffect(() => { if (e) engineerSignIn(e.id); }, [e?.id]);
  if (!e) return <Empty title="No engineers" sub="Give an engineer access from Certifications." />;
  const mine = engineerCerts(s, e.id);
  const waiting = mine.filter((c) => c.status === "submitted");
  const projects = s.projects.filter((p) => e.projects.includes(p.id));
  return (
    <>
      <div className="pt-stack">
        <label className="cg-field">Signed in as
          <select value={e.id} onChange={(ev) => setEngId(ev.target.value)}>
            {s.engineers.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.role}</option>)}
          </select>
        </label>
        <p className="pt-small">{e.firm}. You see {e.disciplines.length === 4 ? "every discipline" : e.disciplines.join(" and ").toLowerCase() + " only"} on {projects.map((p) => prop(s, p.propertyId).name).join(" and ")}.</p>

        {tab === "check" && (
          <>
            <h1 className="pt-h1">To check</h1>
            {waiting.length === 0 && <Empty title="Nothing waiting for you" sub="New certificates in your scope show here once the Certification Agent has checked them." />}
            {waiting.map((c) => {
              const v = latest(c);
              return (
                <div key={c.id} className="pt-card">
                  <div className="cg-row"><b className="cg-grow">{c.type}</b><Chip tone="warn">New</Chip></div>
                  <small>{prop(s, c.propertyId).name} · {contractor(s, c.contractorId)!.name} · v{v?.v}, {v?.uploadedAt}</small>
                  <div className="pt-ok"><Ico d={IC.check} size={14} sw={2.2} />Pulse checked it against every requirement and the drawing references. Nothing flagged.</div>
                  <span className="pt-label">Against your requirements</span>
                  <ul className="pt-req">{c.requirements.map((x) => <li key={x}>{x}</li>)}</ul>
                  <label className="cg-field">Note (optional)<input value={note[c.id] || ""} onChange={(ev) => setNote({ ...note, [c.id]: ev.target.value })} placeholder="Kept on the record" /></label>
                  <div className="cg-row is-end">
                    <Btn size="sm" variant="ghost" onClick={() => reviewCert(c.id, false, note[c.id] || "Returned after engineer review.", e.name)}>Return</Btn>
                    <Btn size="sm" variant="primary" onClick={() => reviewCert(c.id, true, note[c.id] || "", e.name)}>Happy with it</Btn>
                  </div>
                </div>
              );
            })}
            <div className="pt-card">
              <span>Your scope</span>
              <b>{mine.filter((c) => c.status === "accepted").length} of {mine.length} accepted</b>
              <small>{mine.filter((c) => c.status === "correction" || c.status === "missing").length} with the contractor, {waiting.length} waiting for you</small>
            </div>
          </>
        )}

        {tab === "file" && (
          <>
            <h1 className="pt-h1">Evidence file</h1>
            {projects.map((p) => (
              <div key={p.id} className="pt-stack" style={{ gap: 8 }}>
                <span className="pt-label">{p.name}</span>
                {e.disciplines.map((d) => {
                  const list = mine.filter((c) => c.discipline === d && c.propertyId === p.propertyId);
                  if (!list.length) return null;
                  return (
                    <div key={d} className="pt-card">
                      <div className="cg-row"><Ico d="M3.5 7.5h6l2 2h9v9h-17z" size={16} /><b className="cg-grow">{d}</b><small>{list.length} document{list.length === 1 ? "" : "s"}</small></div>
                      {list.map((c) => {
                        const v = latest(c);
                        return (
                          <div key={c.id} className="cg-row" style={{ alignItems: "flex-start" }}>
                            <span className="cg-grow" style={{ fontSize: 13 }}>
                              {c.type}
                              <small style={{ display: "block" }}>{v ? `${v.fileName}${c.versions.length > 1 ? ` · ${c.versions.length} versions` : ""}` : "Not received yet"}</small>
                            </span>
                            <Chip tone={toneOf(c.status)}>{c.status === "accepted" ? "Filed" : LABEL[c.status]}</Chip>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
                {!mine.some((c) => c.propertyId === p.propertyId) && <p className="pt-small">No certificates in your scope yet. They are requested with each works order.</p>}
              </div>
            ))}
            <p className="pt-small">Documents that fail the checks go back to the contractor and never reach this file.</p>
          </>
        )}

        {tab === "reports" && (
          <>
            <h1 className="pt-h1">Weekly reports</h1>
            {projects.map((p) => {
              const r = weeklyReport(s, p.id, e.id);
              return (
                <div key={p.id} className="pt-card">
                  <span>{r.at}</span>
                  <b style={{ fontSize: 16 }}>{r.title}</b>
                  <ul className="pt-req">{r.lines.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
              );
            })}
            {["Week 48", "Week 47"].map((w) => (
              <div key={w} className="pt-card pt-doc"><Ico d={IC.doc} size={16} /><span>{w} progress reports</span></div>
            ))}
          </>
        )}
      </div>
      <nav className="pt-nav" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        {([["check", waiting.length ? `To check (${waiting.length})` : "To check", IC.check], ["file", "Evidence file", "M3.5 7.5h6l2 2h9v9h-17z"], ["reports", "Reports", IC.doc]] as const).map(([id, label, d]) => (
          <button key={id} type="button" className={tab === id ? "is-on" : ""} onClick={() => setTab(id)}>
            <Ico d={d} size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
