import { useState } from "react";
import { Btn, Card, Chip } from "../../components/ui";
import { setPersist } from "../../components/usePersist";
import { engineerCerts, inviteEngineer, prop, setRole, useCleary, weeklyReport } from "../store";
import type { Discipline } from "../types";
import { Demo, KV } from "../ui";

/* Engineer access: every engineer on a job works from the one project evidence file in Pulse,
   with their own login, instead of a OneDrive, a Dropbox and a WhatsApp thread each. */

export const ENG_KEY = "cleary:engineer";
const DISCIPLINES: Discipline[] = ["Fire", "Structural", "Electrical", "Mechanical"];

export function EngineerAccess() {
  const s = useCleary();
  const [name, setName] = useState("");
  const [firm, setFirm] = useState("");
  const [disc, setDisc] = useState<Discipline>("Electrical");
  const [proj, setProj] = useState(s.projects[0]?.id || "");
  const openAs = (id: string) => {
    setPersist(ENG_KEY, id);
    setRole("engineer");
  };
  return (
    <div className="cg-stack">
      <div className="cg-band">
        <p>
          One evidence file per project. Each engineer signs in with their own username and sees only their disciplines on their own jobs: the certificates, the weekly progress report, and a tick when they are happy. Certificates are filed into their folder once the Certification Agent has checked them.
        </p>
      </div>
      <Card pad={false} title="Engineers with access" meta={`${s.engineers.length} logins`} actions={<Demo>Simulated logins</Demo>}>
        <div className="cg-scroll">
          <table className="cg-table">
            <thead>
              <tr><th>Engineer</th><th>Sees</th><th>Projects</th><th>Username</th><th>Waiting for them</th><th>Last signed in</th><th>Used to work from</th><th /></tr>
            </thead>
            <tbody>
              {s.engineers.map((e) => {
                const mine = engineerCerts(s, e.id);
                const waiting = mine.filter((c) => c.status === "submitted").length;
                return (
                  <tr key={e.id} data-rec={e.id}>
                    <td><b>{e.name}</b><small>{e.role}, {e.firm}</small></td>
                    <td>{e.disciplines.length === 4 ? "Everything (assigned certifier)" : e.disciplines.join(", ")}</td>
                    <td>{e.projects.map((id) => prop(s, s.projects.find((p) => p.id === id)!.propertyId).name).join(", ")}</td>
                    <td><span className="cg-num">{e.username}</span></td>
                    <td>{waiting ? <Chip tone="warn">{waiting} to check</Chip> : <span className="cg-muted">Nothing</span>}</td>
                    <td>{e.lastVisit}</td>
                    <td className="cg-muted">{e.was}</td>
                    <td className="is-num"><Btn size="sm" onClick={() => openAs(e.id)}>Open their view</Btn></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="cg-split is-even">
        <Card title="Give an engineer access" meta="At the start of a job">
          <div className="cg-stack">
            <div className="cg-fields">
              <label className="cg-field">Name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ger Kinsella" /></label>
              <label className="cg-field">Firm<input value={firm} onChange={(e) => setFirm(e.target.value)} placeholder="e.g. Kinsella M&E Consulting" /></label>
            </div>
            <div className="cg-fields">
              <label className="cg-field">Sees
                <select value={disc} onChange={(e) => setDisc(e.target.value as Discipline)}>
                  {DISCIPLINES.map((d) => <option key={d}>{d}</option>)}
                </select>
              </label>
              <label className="cg-field">Project
                <select value={proj} onChange={(e) => setProj(e.target.value)}>
                  {s.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
            </div>
            <div className="cg-row is-end">
              <Btn variant="primary" disabled={!name.trim() || !firm.trim()} onClick={() => { inviteEngineer(name.trim(), firm.trim(), `${disc} engineer`, disc, proj); setName(""); setFirm(""); }}>Create login</Btn>
            </div>
            <p className="cg-note">They get a username and set their own password. Nothing is sent from this demo.</p>
          </div>
        </Card>
        <Card title="Weekly progress reports" meta="Written from the project records every Friday">
          <div className="cg-stack">
            {s.projects.map((p) => {
              const r = weeklyReport(s, p.id);
              const to = s.engineers.filter((e) => e.projects.includes(p.id));
              return (
                <div key={p.id} className="cg-sugg">
                  <div className="cg-sugg-head"><b>{r.title}</b><span className="cg-muted">{r.at}</span></div>
                  <ul>{r.lines.map((x) => <li key={x}>{x}</li>)}</ul>
                  <KV rows={[["Sent to", to.map((e) => e.name).join(", ") || "No engineers yet"]]} />
                </div>
              );
            })}
            <p className="cg-note">Each engineer's copy is cut down to their own disciplines.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
