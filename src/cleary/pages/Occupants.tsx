import { useState, type ReactNode } from "react";
import { Btn, Card, Drawer, Empty, Menu, SearchField, type MenuItem } from "../../components/ui";
import { DEMO_DATE } from "../fixtures";
import {
  APPLICANT_STAGES, confirmMoveIn, day, daysBetween, eur, gates, inDivision, moveApplicant, moveInGate, navigate, openRef, prop, received, rent, setDivision,
  toggleCheck, unitLabel, useCleary, where,
} from "../store";
import type { Agreement, Applicant, Occupant, State } from "../types";
import { AgentStrip, BizHead, Gates, IC, Ico, KV, LABEL, LogList, Paper, RefLink, Tag, toneOf, useFocus } from "../ui";
import "./props.css";

/* Occupants: Kobe Living's directory, enquiries, agreements and move-ins. Balances come
   from the same obligations and bank matches as Rent & Finance. */

/* Kobe Living runs occupants across the group, including enquiries for buildings still in
   refurbishment, so "all" and "kobe" see everything; other businesses see their own buildings. */
const visible = (s: State, pid: string) => s.division === "all" || s.division === "kobe" || inDivision(s, prop(s, pid));
const obOf = (s: State, oid: string) => s.obligations.filter((o) => o.occupantId === oid);
const balanceOf = (s: State, oid: string) => obOf(s, oid).reduce((t, o) => t + Math.max(0, o.amount - received(s, o.id)), 0);
const jobsOf = (s: State, oid: string) => s.jobs.filter((j) => j.occupantId === oid);
const agreementOf = (s: State, o: Occupant) => s.agreements.find((a) => a.id === o.agreementId);

export default function Occupants({ tab }: { tab: string }) {
  const s = useCleary();
  const occs = s.occupants.filter((o) => visible(s, o.propertyId));
  const apps = s.applicants.filter((a) => visible(s, a.propertyId));
  const [occId, setOccId] = useState<string | null>(null);
  const [agId, setAgId] = useState<string | null>(null);
  useFocus("occupant", (id) => setOccId(id));
  useFocus("agreement", (id) => setAgId(id));

  const r = rent(s, (o) => occs.some((x) => x.id === o.occupantId));
  const inFlight = apps.filter((a) => a.stage !== "Moved in").length;
  const props = new Set(occs.map((o) => o.propertyId)).size;
  const sub = !occs.length
    ? `No occupants yet in this business. ${inFlight} applicant${inFlight === 1 ? "" : "s"} in progress.`
    : `${occs.length} occupants across ${props} properties. ${r.open.length} balance${r.open.length === 1 ? "" : "s"} open, ${inFlight} applicant${inFlight === 1 ? "" : "s"} in progress.`;

  let body: ReactNode;
  if (!occs.length && !apps.length)
    body = (
      <Empty
        icon={<Ico d={IC.doc} size={18} />}
        title="No occupants in this business"
        sub="Occupants, enquiries and agreements are run by Kobe Living."
        action={<Btn onClick={() => setDivision("kobe")}>Show Kobe Living</Btn>}
      />
    );
  else if (tab === "enquiries") body = <Enquiries apps={apps} />;
  else if (tab === "agreements") body = <Agreements occs={occs} onOpen={setAgId} />;
  else if (tab === "movein") body = <MoveIns apps={apps} />;
  else body = <Directory occs={occs} onOpen={setOccId} />;

  return (
    <div className="ui-page cg-page">
      <BizHead title="Occupants" sub={sub} />
      {body}
      {occId && <OccupantDrawer id={occId} onClose={() => setOccId(null)} onAgreement={(id) => setAgId(id)} />}
      {agId && <AgreementDrawer id={agId} onClose={() => setAgId(null)} />}
    </div>
  );
}

/* ── directory ─────────────────────────────────────────────────────────── */
function Directory({ occs, onOpen }: { occs: Occupant[]; onOpen: (id: string) => void }) {
  const s = useCleary();
  const [q, setQ] = useState("");
  const n = q.trim().toLowerCase();
  const rows = occs.filter((o) => !n || [o.name, o.payRef, prop(s, o.propertyId).name, unitLabel(s, o.unitId)].some((x) => x.toLowerCase().includes(n)));
  return (
    <div className="cgp-tabs">
      <Card pad={false} title="Directory" meta={`${rows.length} of ${occs.length} shown`} actions={<SearchField value={q} onChange={setQ} placeholder="Search name, property or unit" />}>
        <div className="cg-scroll">
          {rows.length ? (
            <table className="cg-table">
              <thead>
                <tr>
                  <th>Occupant</th>
                  <th>Property</th>
                  <th>Agreement</th>
                  <th>Payment ref</th>
                  <th className="is-num">Balance</th>
                  <th className="is-num">Open requests</th>
                  <th>Last message</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => {
                  const bal = balanceOf(s, o.id);
                  const open = jobsOf(s, o.id).filter((j) => j.status !== "completed").length;
                  const last = o.messages[o.messages.length - 1];
                  const disputed = obOf(s, o.id).some((x) => x.disputed && received(s, x.id) < x.amount);
                  return (
                    <tr key={o.id} data-rec={o.id} className="is-click" onClick={() => onOpen(o.id)}>
                      <td>
                        <b>{o.name}</b>
                        <small>Since {o.since}</small>
                      </td>
                      <td>
                        {prop(s, o.propertyId).name}
                        <small>{unitLabel(s, o.unitId)}</small>
                      </td>
                      <td>{agreementOf(s, o)?.type || "None"}</td>
                      <td><span className="cg-num">{o.payRef}</span></td>
                      <td className="is-num">
                        {bal > 0 ? <Tag tone={disputed ? "bad" : "warn"}>{eur(bal)}</Tag> : <span className="cg-muted">Paid</span>}
                      </td>
                      <td className="is-num">{open ? <Tag tone="warn">{open}</Tag> : <span className="cg-muted">None</span>}</td>
                      <td>{last ? <span title={last.text}>{last.at}<small>{last.text.length > 48 ? last.text.slice(0, 46) + "…" : last.text}</small></span> : <span className="cg-muted">None</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <Empty title="No occupants match" sub={q ? `Nothing matches "${q}".` : "No occupants in this business."} action={q ? <Btn size="sm" onClick={() => setQ("")}>Clear search</Btn> : undefined} />
          )}
        </div>
      </Card>
      <AgentStrip id="comms" />
    </div>
  );
}

function OccupantDrawer({ id, onClose, onAgreement }: { id: string; onClose: () => void; onAgreement: (id: string) => void }) {
  const s = useCleary();
  const o = s.occupants.find((x) => x.id === id);
  if (!o) return null;
  const ag = agreementOf(s, o);
  const obs = obOf(s, o.id);
  const bal = balanceOf(s, o.id);
  const jobs = jobsOf(s, o.id);
  const obIds = new Set(obs.map((x) => x.id));
  const jobIds = new Set(jobs.map((j) => j.id));
  const txIds = new Set(s.txns.filter((t) => t.allocations.some((a) => obIds.has(a.obligationId))).map((t) => t.id));
  const events = s.log.filter(
    (e) =>
      (e.ref &&
        ((e.ref.kind === "occupant" && e.ref.id === o.id) ||
          (e.ref.kind === "obligation" && obIds.has(e.ref.id)) ||
          (e.ref.kind === "job" && jobIds.has(e.ref.id)) ||
          (e.ref.kind === "txn" && txIds.has(e.ref.id)) ||
          (e.ref.kind === "agreement" && e.ref.id === ag?.id))) ||
      e.text.includes(o.name),
  );
  const openOb = obs.find((x) => received(s, x.id) < x.amount);
  return (
    <Drawer
      open
      onClose={onClose}
      width={620}
      title={o.name}
      sub={`${where(s, o.propertyId, o.unitId)}. Occupant since ${o.since}.`}
      actions={
        openOb ? (
          <Btn size="sm" variant="primary" onClick={() => openRef({ kind: "obligation", id: openOb.id })}>
            Open balance
          </Btn>
        ) : undefined
      }
    >
      <div className="cgp-sec">
        <h4>Contact</h4>
        <KV
          rows={[
            ["Phone", o.phone],
            ["Home", <RefLink r={{ kind: "property", id: o.propertyId }}>{where(s, o.propertyId, o.unitId)}</RefLink>],
          ]}
        />
      </div>
      <div className="cgp-sec">
        <h4>Agreement</h4>
        {ag ? (
          <>
            <KV
              rows={[
                ["Type", ag.type],
                ["Start", day(ag.start)],
                ["Rent", `${eur(ag.rent)} a month, due day ${ag.dueDay}`],
                ["Deposit", `${eur(ag.depositAmount)}, ${ag.deposit.toLowerCase()}`],
                ["Review date", day(ag.review)],
              ]}
            />
            <div className="cg-row">
              <Btn size="sm" onClick={() => onAgreement(ag.id)}>
                View agreement
              </Btn>
            </div>
          </>
        ) : (
          <p className="cg-muted">No agreement on file.</p>
        )}
      </div>
      <div className="cgp-sec">
        <h4>Balance</h4>
        <KV
          rows={[
            ["Payment reference", o.payRef] as [ReactNode, ReactNode],
            ...o.payerAccounts.map((a) => [`Pays from ${a.iban}`, `${a.name}, ${a.months.join(", ")}`] as [ReactNode, ReactNode]),
            ...obs.map((x) => [`${x.period}, due ${day(x.due)}`, `${eur(received(s, x.id))} of ${eur(x.amount)} received`] as [ReactNode, ReactNode]),
          ]}
        />
        {bal > 0 ? (
          <p className="cgp-note">
            <b>{eur(bal)} outstanding.</b> {obs.find((x) => x.disputed)?.disputed || ""}
          </p>
        ) : (
          <p className="cg-muted">Nothing outstanding.</p>
        )}
      </div>
      <div className="cgp-sec">
        <h4>Maintenance requests</h4>
        {jobs.length ? (
          <ul className="cg-list">
            {jobs.map((j) => (
              <li key={j.id}>
                <div className="cg-li-main">
                  <b>
                    <RefLink r={{ kind: "job", id: j.id }}>{j.title}</RefLink>
                  </b>
                  <span>
                    Reported {j.reportedAt}
                    {j.worker ? `, ${j.worker}` : ""}
                  </span>
                </div>
                <Tag tone={toneOf(j.status)}>{LABEL[j.status] || j.status}</Tag>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cg-muted">No requests.</p>
        )}
      </div>
      <div className="cgp-sec">
        <h4>Messages</h4>
        {o.messages.length ? (
          <ul className="cgp-msgs">
            {o.messages.map((m, i) => (
              <li key={i}>
                {m.text}
                <small>
                  {m.from}, {m.at}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cg-muted">No messages.</p>
        )}
      </div>
      <div className="cgp-sec">
        <h4>Activity</h4>
        <LogList events={events} empty="No activity recorded for this occupant." />
      </div>
    </Drawer>
  );
}

/* ── enquiries and viewings ────────────────────────────────────────────── */
function Enquiries({ apps }: { apps: Applicant[] }) {
  const s = useCleary();
  const [hi, setHi] = useState<string | null>(null);
  useFocus("applicant", (id) => setHi(id));
  return (
    <div className="cg-board" style={{ gridAutoColumns: "minmax(190px, 1fr)" }}>
      {APPLICANT_STAGES.map((st, si) => {
        const items = apps.filter((a) => a.stage === st);
        return (
          <div key={st} className="cg-col">
            <div className="cg-col-head">
              <span>{st}</span>
              <span>{items.length}</span>
            </div>
            {items.map((a) => {
              const menu: MenuItem[] = [];
              if (si > 0 && st !== "Moved in") menu.push({ label: `Move back to ${APPLICANT_STAGES[si - 1]}`, onSelect: () => moveApplicant(a.id, -1) });
              if (st === "Approved" || st === "Review") menu.push({ label: "Open move-in checklist", onSelect: () => navigate({ page: "Biz", biz: "occ", tab: "movein" }, { kind: "applicant", id: a.id }) });
              menu.push({ label: `Open ${prop(s, a.propertyId).name}`, onSelect: () => openRef({ kind: "property", id: a.propertyId }) });
              const primary =
                si < 4 ? (
                  <Btn size="sm" onClick={() => moveApplicant(a.id, 1)}>
                    {st === "Review" ? "Approve" : `To ${APPLICANT_STAGES[si + 1]}`}
                  </Btn>
                ) : st === "Approved" ? (
                  <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "occ", tab: "movein" }, { kind: "applicant", id: a.id })}>
                    Move-in
                  </Btn>
                ) : null;
              return (
                <div key={a.id} data-rec={a.id} className={"cg-tile cgp-tile-static" + (hi === a.id ? " is-on" : "")}>
                  <b>{a.name}</b>
                  <span>
                    {prop(s, a.propertyId).name}, {a.unit === "Any" ? "any unit" : a.unit}
                  </span>
                  <span>
                    {a.source}
                    {a.viewing ? `, viewing ${a.viewing}` : ""}
                  </span>
                  <span className="cgp-tile-foot">
                    {primary || <Tag tone="ok">Moved in</Tag>}
                    <Menu label={`Actions for ${a.name}`} align="end" items={menu} trigger={(_o, toggle) => <Btn size="sm" variant="ghost" onClick={toggle} aria-label="More actions">More</Btn>} />
                  </span>
                </div>
              );
            })}
            {!items.length && <span className="cgp-col-empty">Nobody at this stage</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ── agreements ────────────────────────────────────────────────────────── */
function Agreements({ occs, onOpen }: { occs: Occupant[]; onOpen: (id: string) => void }) {
  const s = useCleary();
  const ags = occs.map((o) => agreementOf(s, o)).filter((a): a is Agreement => !!a);
  const tenancies = ags.filter((a) => a.type === "Tenancy").length;
  return (
    <div className="cgp-tabs">
      <div className="cg-band">
        <span className="cg-band-ico">
          <Ico d={IC.doc} size={14} />
        </span>
        <p>
          <b>
            {tenancies} tenancies and {ags.length - tenancies} licences.
          </b>{" "}
          A tenancy and a licence are not legally interchangeable. Each is recorded as signed; Pulse does not decide which one applies.
        </p>
      </div>
      <Card pad={false} title="Agreements" meta="Select a row to preview the document.">
        <div className="cg-scroll">
          <table className="cg-table">
            <thead>
              <tr>
                <th>Occupant</th>
                <th>Type</th>
                <th className="is-num">Start</th>
                <th className="is-num">Rent</th>
                <th className="is-num">Due day</th>
                <th>Deposit</th>
                <th className="is-num">Review</th>
              </tr>
            </thead>
            <tbody>
              {ags.map((a) => {
                const o = s.occupants.find((x) => x.id === a.occupantId)!;
                const until = daysBetween(DEMO_DATE, a.review);
                return (
                  <tr key={a.id} data-rec={a.id} className="is-click" onClick={() => onOpen(a.id)}>
                    <td>
                      <b>{o.name}</b>
                      <small>{where(s, o.propertyId, o.unitId)}</small>
                    </td>
                    <td>
                      <Tag tone={a.type === "Licence" ? "info" : "neutral"}>{a.type}</Tag>
                    </td>
                    <td className="is-num">{day(a.start)}</td>
                    <td className="is-num">{eur(a.rent)}</td>
                    <td className="is-num">{a.dueDay}</td>
                    <td>
                      <Tag tone={a.deposit === "Held" ? "ok" : a.deposit === "Pending" ? "warn" : "neutral"}>
                        {a.deposit === "Not required" ? a.deposit : `${a.deposit}, ${eur(a.depositAmount)}`}
                      </Tag>
                    </td>
                    <td className="is-num">{until >= 0 && until <= 60 ? <Tag tone="warn">{day(a.review)}</Tag> : day(a.review)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function AgreementDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const s = useCleary();
  const a = s.agreements.find((x) => x.id === id);
  if (!a) return null;
  const o = s.occupants.find((x) => x.id === a.occupantId)!;
  const until = daysBetween(DEMO_DATE, a.review);
  return (
    <Drawer
      open
      onClose={onClose}
      width={560}
      title={`${a.type} agreement`}
      sub={`${o.name}, ${where(s, o.propertyId, o.unitId)}.`}
      actions={
        <Btn size="sm" onClick={() => openRef({ kind: "occupant", id: o.id })}>
          Open occupant
        </Btn>
      }
    >
      <Paper
        title={a.doc.replace(/\.pdf$/, "")}
        lines={[
          ["Occupant", o.name],
          ["Property", where(s, o.propertyId, o.unitId)],
          ["Agreement type", a.type],
          ["Start date", day(a.start)],
          ["Rent", `${eur(a.rent)} a month`],
          ["Payment due", `Day ${a.dueDay} of each month`],
          ["Deposit", `${eur(a.depositAmount)}, ${a.deposit.toLowerCase()}`, a.deposit === "Pending" ? "missing" : "ok"],
          ["Review date", day(a.review)],
        ]}
        sign={o.name}
      />
      <KV
        rows={[
          ["File", a.doc],
          ["Review", until >= 0 ? `${day(a.review)}, in ${until} days` : `${day(a.review)}, passed`],
          ["Deposit", a.deposit],
        ]}
      />
      <p className="cgp-note">
        {a.type === "Licence"
          ? "Recorded as a licence for a room in a shared house. Not interchangeable with a tenancy."
          : "Recorded as a tenancy. Not interchangeable with a licence."}{" "}
        The preview is drawn from the record's fields; the signed original is the reference.
      </p>
    </Drawer>
  );
}

/* ── move-ins ──────────────────────────────────────────────────────────── */
function MoveIns({ apps }: { apps: Applicant[] }) {
  const s = useCleary();
  const [hi, setHi] = useState<string | null>(null);
  useFocus("applicant", (id) => setHi(id));
  const list = apps.filter((a) => a.stage === "Approved" || a.stage === "Review");
  const moved = apps.filter((a) => a.stage === "Moved in");
  if (!list.length && !moved.length)
    return <Empty icon={<Ico d={IC.check} size={18} />} title="No move-ins in progress" sub="Applicants appear here once they reach review." />;
  return (
    <div className="cgp-tabs">
      {list.map((a) => {
        const g = moveInGate(s, a.id);
        const p = prop(s, a.propertyId);
        const pg = gates(s, p.id);
        const openChecks = a.checks.filter((c) => !c.done).length;
        const reasons: string[] = [];
        if (a.stage !== "Approved") reasons.push("Application is still in review. Approve it first.");
        if (openChecks) reasons.push(`${openChecks} move-in check${openChecks === 1 ? "" : "s"} still open.`);
        if (!g.ready) reasons.push(`${p.name} is not ready for occupation.`);
        const blockedWhy =
          p.stage === "certification"
            ? `${p.name} is blocked at certification: ${pg.accepted} of ${pg.total} certificates accepted, ${pg.list.length - pg.done} of ${pg.list.length} readiness gates still open. Nobody moves in until every gate is met.`
            : p.stage === "refurbishment"
              ? `${p.name} is still in refurbishment. Certificates and handover come after the works.`
              : `${p.name} is ready for occupation.`;
        return (
          <Card
            key={a.id}
            title={a.name}
            meta={`${p.name} ${a.unit}. ${a.source}${a.viewing ? `, viewed ${a.viewing}` : ""}.`}
            actions={<Tag tone={toneOf(a.stage)}>{a.stage}</Tag>}
            style={hi === a.id ? { borderColor: "var(--accent-line)" } : undefined}
          >
            <div data-rec={a.id} className="cg-split">
              <div className="cgp-sec">
                <h4>Move-in checklist</h4>
                <Gates
                  items={[
                    ...a.checks.map((c) => ({
                      id: c.id,
                      label: c.label,
                      done: c.done,
                      action: (
                        <Btn size="sm" variant={c.done ? "ghost" : "secondary"} onClick={() => toggleCheck(a.id, c.id)}>
                          {c.done ? "Undo" : "Mark done"}
                        </Btn>
                      ),
                    })),
                    {
                      id: "ready",
                      label: "Property ready for occupation",
                      done: g.ready,
                      locked: !g.ready,
                      owner: g.ready ? "Every certificate and handover gate met" : "Set by the certification gates, not by hand",
                    },
                  ]}
                />
              </div>
              <div className="cg-stack">
                <div className={"cg-band " + (g.ready ? "is-ok" : "is-bad")}>
                  <span className="cg-band-ico">
                    <Ico d={g.ready ? IC.check : IC.lock} size={14} />
                  </span>
                  <p>{blockedWhy}</p>
                </div>
                {!g.ready && (
                  <div className="cg-row">
                    <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" })}>
                      Open certification readiness
                    </Btn>
                  </div>
                )}
                {reasons.length > 0 && (
                  <ul className="cgp-reasons">
                    {reasons.map((r) => (
                      <li key={r}>
                        <Ico d={IC.warn} size={12} />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="cgp-foot">
                  {a.stage === "Review" ? (
                    <Btn size="sm" onClick={() => moveApplicant(a.id, 1)}>
                      Approve application
                    </Btn>
                  ) : (
                    <span />
                  )}
                  <Btn variant="primary" disabled={!g.ok} title={g.ok ? undefined : reasons.join(" ")} onClick={() => confirmMoveIn(a.id)}>
                    Confirm move-in
                  </Btn>
                </div>
              </div>
            </div>
          </Card>
        );
      })}
      {moved.length > 0 && (
        <Card pad={false} title="Moved in" meta="Confirmed by a person. The rent obligation starts next month.">
          <ul className="cg-list">
            {moved.map((a) => (
              <li key={a.id} data-rec={a.id}>
                <div className="cg-li-main">
                  <b>{a.name}</b>
                  <span>
                    {prop(s, a.propertyId).name} {a.unit}
                  </span>
                </div>
                <Btn size="sm" onClick={() => openRef({ kind: "property", id: a.propertyId })}>
                  Open property
                </Btn>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
