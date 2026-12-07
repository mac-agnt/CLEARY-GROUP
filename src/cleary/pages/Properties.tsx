import { useState, type ReactNode } from "react";
import { Btn, Card, Drawer, Empty, SearchField, Tabs } from "../../components/ui";
import { DIVISIONS } from "../fixtures";
import {
  confirmHandover, delayDays, eur, foregone, gates, navigate, occ, openRef, pct, ratePct, prop, propCerts, received, rent, setDivision, toggleHandover, useCleary, visibleProps, day,
} from "../store";
import type { Property, State } from "../types";
import { BizHead, Bar, Fig, Gates, IC, Ico, KV, LABEL, LogList, Photo, RefLink, Tag, toneOf, useFocus } from "../ui";
import "./props.css";

/* Properties: the portfolio, the register, handover readiness and performance.
   Every figure is read from the shared store, so it agrees with Finance and the dashboards. */

const occupiedUnits = (s: State, pid: string) => s.units.filter((u) => u.propertyId === pid && u.occupantId).length;
const propRent = (s: State, pid: string) => rent(s, (o) => o.propertyId === pid);
const openJobs = (s: State, pid: string) => s.jobs.filter((j) => j.propertyId === pid && j.status !== "completed");
const openCerts = (s: State, pid: string) => propCerts(s, pid).filter((c) => c.status !== "accepted");
const divisionLabel = (id: string) => DIVISIONS.find((d) => d.id === id)?.label || id;
const accountLabel = (s: State, id?: string) => s.accounts.find((a) => a.id === id)?.label || "Not assigned";
/* Illustrative monthly running costs: the acquisition's opex where one exists, otherwise a flat
   €180 per unit. Clearly labelled as illustrative wherever shown. */
const runningCosts = (s: State, p: Property) => s.acqs.find((a) => a.propertyId === p.id)?.opex ?? p.units * 180;
const issuesOf = (s: State, pid: string) => openJobs(s, pid).length + openCerts(s, pid).length + propRent(s, pid).open.length;

export default function Properties({ tab }: { tab: string }) {
  const s = useCleary();
  const props = visibleProps(s);
  const [openId, setOpenId] = useState<string | null>(null);
  const [startTab, setStartTab] = useState("overview");
  const open = (id: string, t = "overview") => {
    setStartTab(t);
    setOpenId(id);
  };
  useFocus("property", (id) => open(id));
  useFocus("unit", (id) => {
    const u = s.units.find((x) => x.id === id);
    if (u) open(u.propertyId, "units");
  });

  const units = props.reduce((t, p) => t + p.units, 0);
  const occN = props.reduce((t, p) => t + occupiedUnits(s, p.id), 0);
  const r = rent(s, (o) => props.some((p) => p.id === o.propertyId));
  const forecast = props.filter((p) => p.stage !== "occupied").reduce((t, p) => t + (p.forecastMonthly || 0), 0);
  const money = r.count
    ? `${eur(r.allocated)} of ${eur(r.expected)} December rent collected.`
    : forecast
      ? `No rent collected yet; ${eur(forecast)} a month forecast, not collected.`
      : "No rent collected yet.";
  const sub = props.length
    ? `${props.length} propert${props.length === 1 ? "y" : "ies"}, ${occN} of ${units} units occupied. ${money}`
    : "No properties in this business.";

  let body: ReactNode;
  if (!props.length) {
    body =
      s.division === "acq" ? (
        <Empty
          icon={<Ico d={IC.doc} size={18} />}
          title="Property acquisitions holds deals, not properties"
          sub="Buildings join the portfolio when an acquisition is converted. Deals in progress live in Acquisitions."
          action={<Btn onClick={() => navigate({ page: "Biz", biz: "acq", tab: "pipeline" })}>Open acquisitions</Btn>}
        />
      ) : (
        <Empty
          icon={<Ico d={IC.doc} size={18} />}
          title="Real Estate Blueprint holds no properties"
          sub="Blueprint is the members programme. Switch to all businesses to see the portfolio."
          action={<Btn onClick={() => setDivision("all")}>Show all businesses</Btn>}
        />
      );
  } else if (tab === "register") body = <Register props={props} onOpen={open} />;
  else if (tab === "handover") body = <Handover props={props} />;
  else if (tab === "performance") body = <Performance props={props} onOpen={open} />;
  else body = <Portfolio props={props} onOpen={open} />;

  return (
    <div className="ui-page cg-page">
      <BizHead title="Properties" sub={sub} />
      {body}
      {openId && <PropertyDrawer key={openId} id={openId} startTab={startTab} onClose={() => setOpenId(null)} />}
    </div>
  );
}

/* ── portfolio ─────────────────────────────────────────────────────────── */
function Portfolio({ props, onOpen }: { props: Property[]; onOpen: (id: string) => void }) {
  const s = useCleary();
  return (
    <div className="cgp-tabs">
      <div className="cg-cards">
        {props.map((p) => {
          const o = occupiedUnits(s, p.id);
          const r = propRent(s, p.id);
          return (
            <button key={p.id} type="button" className="cg-pcard" data-rec={p.id} onClick={() => onOpen(p.id)}>
              <Photo src={p.photo} alt={p.name} ratio="16 / 10" caption={false} />
              <div className="cgp-pcard-body">
                <div className="cg-row">
                  <div className="cg-grow">
                    <h3>{p.name}</h3>
                    <p>
                      {p.town}, Co. {p.county}
                    </p>
                  </div>
                  <Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>
                </div>
                <div className="cgp-line">
                  <span>Occupancy</span>
                  <b>
                    {o} of {p.units} units
                  </b>
                </div>
                {r.count > 0 && (
                  <>
                    <div className="cgp-line">
                      <span>December rent collected</span>
                      <b>
                        {eur(r.allocated)} of {eur(r.expected)}
                      </b>
                    </div>
                    <Bar value={r.expected ? r.allocated / r.expected : 0} tone={r.outstanding ? "warn" : "ok"} />
                  </>
                )}
                {p.forecastMonthly !== undefined && p.stage !== "occupied" && (
                  <div className="cgp-line">
                    <span>
                      Forecast {eur(p.forecastMonthly)} a month
                      <br />
                      <small className="cgp-forecast">Forecast, not collected</small>
                    </span>
                    <b>{p.plannedOccupation ? "From " + day(p.plannedOccupation) : ""}</b>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <p className="cg-muted">Images are illustrative, not Cleary Group buildings.</p>
    </div>
  );
}

/* ── register ──────────────────────────────────────────────────────────── */
function Register({ props, onOpen }: { props: Property[]; onOpen: (id: string) => void }) {
  const s = useCleary();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const rows = props.filter((p) =>
    !needle || [p.name, p.town, p.county, p.vehicle, divisionLabel(p.division), LABEL[p.stage]].some((x) => x.toLowerCase().includes(needle)),
  );
  return (
    <Card pad={false} title="Property register" meta={`${rows.length} of ${props.length} shown`} actions={<SearchField value={q} onChange={setQ} placeholder="Search name, town, vehicle or stage" />}>
      <div className="cg-scroll">
        {rows.length ? (
          <table className="cg-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Ownership vehicle</th>
                <th>Managed by</th>
                <th>Stage</th>
                <th className="is-num">Occupancy</th>
                <th className="is-num">Collected this month</th>
                <th className="is-num">Open issues</th>
                <th>Compliance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const r = propRent(s, p.id);
                const cs = propCerts(s, p.id);
                const acc = cs.filter((c) => c.status === "accepted").length;
                const issues = issuesOf(s, p.id);
                return (
                  <tr key={p.id} data-rec={p.id} className="is-click" onClick={() => onOpen(p.id)}>
                    <td>
                      <b>{p.name}</b>
                      <small>
                        {p.town}, Co. {p.county}
                      </small>
                    </td>
                    <td>{p.vehicle}</td>
                    <td>{divisionLabel(p.division)}</td>
                    <td>
                      <Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>
                    </td>
                    <td className="is-num">
                      {occupiedUnits(s, p.id)} of {p.units}
                    </td>
                    <td className="is-num">{r.count ? eur(r.allocated) : <span className="cg-muted">No rent yet</span>}</td>
                    <td className="is-num">{issues ? <Tag tone="warn">{issues}</Tag> : <span className="cg-muted">None</span>}</td>
                    <td>
                      {cs.length ? (
                        <Tag tone={acc === cs.length ? "ok" : "bad"}>
                          {acc} of {cs.length} accepted
                        </Tag>
                      ) : (
                        <span className="cg-muted">No requirements logged</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <Empty title="No properties match" sub={`Nothing matches "${q}".`} action={<Btn size="sm" onClick={() => setQ("")}>Clear search</Btn>} />
        )}
      </div>
    </Card>
  );
}

/* ── handover ──────────────────────────────────────────────────────────── */
function Handover({ props }: { props: Property[] }) {
  const s = useCleary();
  const list = props.filter((p) => p.stage === "certification" || p.stage === "handover");
  if (!list.length)
    return (
      <Empty
        icon={<Ico d={IC.check} size={18} />}
        title="No properties waiting for handover"
        sub="A property appears here once its works are complete and it enters certification."
      />
    );
  const certsTab = (t: string) => () => navigate({ page: "Biz", biz: "certs", tab: t });
  return (
    <div className="cgp-tabs">
      {list.map((p) => {
        const g = gates(s, p.id);
        const r = propRent(s, p.id);
        const prep = s.handover[p.id] || [];
        const links: Record<string, ReactNode> = {
          docs: <Btn size="sm" variant="ghost" onClick={certsTab("readiness")}>Readiness</Btn>,
          review: <Btn size="sm" variant="ghost" onClick={certsTab("packs")}>Completion pack</Btn>,
          submit: <Btn size="sm" variant="ghost" onClick={certsTab("packs")}>Completion pack</Btn>,
          reg: <Btn size="sm" variant="ghost" onClick={certsTab("packs")}>Completion pack</Btn>,
        };
        const missing = g.list.filter((x) => !x.done);
        return (
          <Card
            key={p.id}
            title={<RefLink r={{ kind: "property", id: p.id }}>{p.name}</RefLink>}
            meta={`${p.town}, ${p.units} units. ${g.done} of ${g.list.length} gates met.`}
            actions={<Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>}
          >
            <div data-rec={p.id} className="cg-split">
              <div className="cg-stack">
                <div className="cgp-sec">
                  <h4>Readiness for occupation</h4>
                  <Gates
                    items={g.list.map((x) => ({
                      id: x.id,
                      label: x.label,
                      done: x.done,
                      owner: x.owner,
                      locked: !x.done && "can" in x && x.can === false,
                      action: !x.done && !("can" in x && x.can === false) && x.id !== "hand" ? links[x.id] : undefined,
                    }))}
                  />
                </div>
                <div className="cgp-sec">
                  <h4>Kobe Living preparation</h4>
                  {prep.length ? (
                    <Gates
                      items={prep.map((h) => ({
                        id: h.id,
                        label: h.label,
                        done: h.done,
                        owner: h.owner,
                        action: (
                          <Btn size="sm" variant={h.done ? "ghost" : "secondary"} onClick={() => toggleHandover(p.id, h.id)}>
                            {h.done ? "Reopen" : "Mark done"}
                          </Btn>
                        ),
                      }))}
                    />
                  ) : (
                    <p className="cg-muted">No preparation items set for this property.</p>
                  )}
                </div>
              </div>
              <div className="cg-stack">
                <KV
                  rows={[
                    ["Collected rent this month", eur(r.allocated)],
                    ["Forecast rent", p.forecastMonthly ? eur(p.forecastMonthly) + " a month" : "None"],
                    ["Planned occupation", p.plannedOccupation ? day(p.plannedOccupation) : "Not set"],
                    ["Days past planned date", String(delayDays(p))],
                    ["Illustrative foregone gross rent", eur(foregone(p))],
                  ]}
                />
                <p className="cgp-forecast">Forecast rent is not collected rent and is kept out of every collected total.</p>
                <div className={"cg-band " + (g.ready ? "is-ok" : "is-warn")}>
                  <span className="cg-band-ico">
                    <Ico d={g.ready ? IC.check : IC.lock} size={14} />
                  </span>
                  <p>
                    {g.ready ? (
                      <>
                        <b>Every gate is met.</b> {p.division === "kobe" ? "Handed over to Kobe Living; move-ins can be confirmed." : "Confirm the handover to pass it to Kobe Living."}
                      </>
                    ) : (
                      <>
                        <b>
                          {missing.length} gate{missing.length === 1 ? "" : "s"} open.
                        </b>{" "}
                        Handover stays locked until each one is met.
                      </>
                    )}
                  </p>
                </div>
                {g.ready && p.division === "kobe" ? (
                  <Btn variant="primary" onClick={() => navigate({ page: "Biz", biz: "occ", tab: "movein" })}>
                    Handed over. Open move-ins
                  </Btn>
                ) : g.ready ? (
                  <Btn variant="primary" onClick={() => confirmHandover(p.id)}>
                    Confirm handover to Kobe Living
                  </Btn>
                ) : (
                  <Btn variant="primary" disabled title={"Waiting on: " + missing.map((x) => x.label).join("; ")}>
                    Confirm handover to Kobe Living
                  </Btn>
                )}
                <p className="cgp-note">Pulse does not decide legal occupancy; registration evidence is entered by a person.</p>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ── performance ───────────────────────────────────────────────────────── */
function Performance({ props, onOpen }: { props: Property[]; onOpen: (id: string, t?: string) => void }) {
  const s = useCleary();
  const earning = props.filter((p) => propRent(s, p.id).count > 0);
  const pending = props.filter((p) => p.stage !== "occupied" && p.forecastMonthly);
  const tot = rent(s, (o) => earning.some((p) => p.id === o.propertyId));
  const costs = earning.reduce((t, p) => t + runningCosts(s, p), 0);
  const unitsAll = earning.reduce((t, p) => t + p.units, 0);
  const occAll = earning.reduce((t, p) => t + occupiedUnits(s, p.id), 0);
  return (
    <div className="cgp-tabs">
      {earning.length > 0 && (
        <div className="cg-figs">
          <Fig label="Expected December rent" value={eur(tot.expected)} note={`${tot.count} rent obligations`} />
          <Fig label="Collected" value={eur(tot.allocated)} note={pct(tot.rate) + " of expected"} tone="ok" />
          <Fig label="Outstanding" value={eur(tot.outstanding)} note={`${tot.open.length} balances open`} tone={tot.outstanding ? "warn" : undefined} />
          <Fig label="Occupancy" value={pct(unitsAll ? (occAll / unitsAll) * 100 : 0)} note={`${occAll} of ${unitsAll} units`} />
        </div>
      )}
      {earning.length > 0 ? (
        <Card pad={false} title="Rent by property, December" meta="Collected means matched to a bank receipt. Running costs are illustrative.">
          <div className="cg-scroll">
            <table className="cg-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th className="is-num">Expected</th>
                  <th className="is-num">Collected</th>
                  <th>Collection</th>
                  <th className="is-num">Outstanding</th>
                  <th className="is-num">Occupancy</th>
                  <th className="is-num">Running costs (illustrative)</th>
                  <th className="is-num">After costs (illustrative)</th>
                </tr>
              </thead>
              <tbody>
                {earning.map((p) => {
                  const r = propRent(s, p.id);
                  const c = runningCosts(s, p);
                  return (
                    <tr key={p.id} data-rec={p.id} className="is-click" onClick={() => onOpen(p.id, "financial")}>
                      <td>
                        <b>{p.name}</b>
                        <small>{accountLabel(s, p.account)}</small>
                      </td>
                      <td className="is-num">{eur(r.expected)}</td>
                      <td className="is-num">{eur(r.allocated)}</td>
                      <td>
                        <span className="cgp-rate">
                          <Bar value={r.expected ? r.allocated / r.expected : 0} tone={r.outstanding ? "warn" : "ok"} />
                          <span>{ratePct(r.rate)}</span>
                        </span>
                      </td>
                      <td className="is-num">{r.outstanding ? <Tag tone="warn">{eur(r.outstanding)}</Tag> : eur(0)}</td>
                      <td className="is-num">
                        {occupiedUnits(s, p.id)} of {p.units}
                      </td>
                      <td className="is-num">{eur(c)}</td>
                      <td className="is-num">{eur(r.allocated - c)}</td>
                    </tr>
                  );
                })}
                <tr className="cgp-total">
                  <td>Total</td>
                  <td className="is-num">{eur(tot.expected)}</td>
                  <td className="is-num">{eur(tot.allocated)}</td>
                  <td>
                    <span className="cgp-rate">
                      <Bar value={tot.expected ? tot.allocated / tot.expected : 0} tone={tot.outstanding ? "warn" : "ok"} />
                      <span>{pct(tot.rate)}</span>
                    </span>
                  </td>
                  <td className="is-num">{eur(tot.outstanding)}</td>
                  <td className="is-num">
                    {occAll} of {unitsAll}
                  </td>
                  <td className="is-num">{eur(costs)}</td>
                  <td className="is-num">{eur(tot.allocated - costs)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card>
          <p className="cg-muted">No property in this business collects rent yet.</p>
        </Card>
      )}
      {pending.length > 0 && (
        <Card pad={false} title="Forecast, not collected" meta="Refurbishment and certification properties. Never added to collected rent.">
          <div className="cg-scroll">
            <table className="cg-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Stage</th>
                  <th className="is-num">Forecast a month</th>
                  <th className="is-num">Planned occupation</th>
                  <th className="is-num">Days late</th>
                  <th className="is-num">Illustrative foregone gross rent</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((p) => (
                  <tr key={p.id} className="is-click" onClick={() => onOpen(p.id, "financial")}>
                    <td>
                      <b>{p.name}</b>
                      <small>{p.units} units</small>
                    </td>
                    <td>
                      <Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>
                    </td>
                    <td className="is-num">{eur(p.forecastMonthly || 0)}</td>
                    <td className="is-num">{p.plannedOccupation ? day(p.plannedOccupation) : "Not set"}</td>
                    <td className="is-num">{delayDays(p) ? <Tag tone="bad">{delayDays(p)}</Tag> : "0"}</td>
                    <td className="is-num">{eur(foregone(p))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

/* ── property detail: the whole history across divisions ───────────────── */
const DETAIL_TABS = ["overview", "units", "occupants", "financial", "refurbishment", "certifications", "maintenance", "documents", "activity"] as const;

export function PropertyDrawer({ id, startTab = "overview", onClose }: { id: string; startTab?: string; onClose: () => void }) {
  const s = useCleary();
  const [t, setT] = useState(startTab);
  const p = s.properties.find((x) => x.id === id);
  if (!p) return null;
  const units = s.units.filter((u) => u.propertyId === id);
  const occs = s.occupants.filter((o) => o.propertyId === id);
  const r = propRent(s, id);
  const projects = s.projects.filter((x) => x.propertyId === id);
  const tasks = s.tasks.filter((x) => projects.some((pr) => pr.id === x.projectId));
  const certs = propCerts(s, id);
  const jobs = s.jobs.filter((j) => j.propertyId === id);
  const invoices = s.invoices.filter((i) => i.propertyId === id);
  const acq = s.acqs.find((a) => a.propertyId === id);
  const events = s.log.filter((e) => e.propertyId === id || (e.ref?.kind === "property" && e.ref.id === id));
  const g = gates(s, id);
  const applicants = s.applicants.filter((a) => a.propertyId === id);

  const docs: { name: string; kind: string; ref: { kind: "agreement" | "cert" | "task" | "invoice" | "job"; id: string } }[] = [
    ...occs.map((o) => s.agreements.find((a) => a.id === o.agreementId)).filter((a): a is NonNullable<typeof a> => !!a).map((a) => ({ name: a.doc, kind: "Agreement", ref: { kind: "agreement" as const, id: a.id } })),
    ...certs.flatMap((c) => c.versions.map((v) => ({ name: v.fileName, kind: `Certificate, version ${v.v}`, ref: { kind: "cert" as const, id: c.id } }))),
    ...tasks.flatMap((x) => x.evidence.map((e) => ({ name: e, kind: `Works evidence, ${x.label}`, ref: { kind: "task" as const, id: x.id } }))),
    ...invoices.map((i) => ({ name: `Invoice ${i.number}`, kind: `${s.contractors.find((c) => c.id === i.contractorId)?.name || "Contractor"}, received ${i.received}`, ref: { kind: "invoice" as const, id: i.id } })),
    ...jobs.flatMap((j) => j.evidence.map((e) => ({ name: e, kind: `Maintenance, ${j.title}`, ref: { kind: "job" as const, id: j.id } }))),
  ];

  const counts: Record<string, number | undefined> = {
    units: units.length, occupants: occs.length, refurbishment: projects.length || undefined, certifications: certs.length || undefined,
    maintenance: jobs.filter((j) => j.status !== "completed").length || undefined, documents: docs.length || undefined, activity: events.length || undefined,
  };
  const label: Record<string, string> = {
    overview: "Overview", units: "Units", occupants: "Occupants", financial: "Financial", refurbishment: "Refurbishment",
    certifications: "Certifications", maintenance: "Maintenance", documents: "Documents", activity: "Activity",
  };

  let body: ReactNode = null;
  if (t === "overview") {
    body = (
      <>
        <Photo src={p.photo} alt={p.name} ratio="16 / 8" />
        {p.note && <p className="cgp-note">{p.note}</p>}
        <KV
          rows={[
            ["Location", `${p.town}, Co. ${p.county}`],
            ["Ownership vehicle", p.vehicle],
            ["Bank account", accountLabel(s, p.account)],
            ["Managed by", `${divisionLabel(p.division)}, ${p.manager}`],
            ["Stage", <Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>],
            ["Units", `${occupiedUnits(s, id)} of ${p.units} occupied`],
            ["Acquired", p.acquired || "Not recorded"],
            ...(p.plannedOccupation ? ([["Planned occupation", `${day(p.plannedOccupation)}${delayDays(p) ? `, ${delayDays(p)} days late` : ""}`]] as [ReactNode, ReactNode][]) : []),
            ["Open issues", String(issuesOf(s, id))],
          ]}
        />
        {acq && (
          <p className="cgp-note">
            Came from the acquisition record <RefLink r={{ kind: "acq", id: acq.id }}>{acq.name}</RefLink>, bought for {eur(acq.price)} with {eur(acq.costs)} acquisition costs.
          </p>
        )}
        {(p.stage === "certification" || p.stage === "handover") && (
          <div className="cgp-sec">
            <h4>Readiness for occupation</h4>
            <Gates items={g.list.map((x) => ({ id: x.id, label: x.label, done: x.done, owner: x.owner, locked: !x.done && "can" in x && x.can === false }))} />
          </div>
        )}
      </>
    );
  } else if (t === "units") {
    body = (
      <ul className="cg-list">
        {units.map((u) => {
          const o = u.occupantId ? occ(s, u.occupantId) : null;
          const ap = applicants.find((a) => a.unit === u.label && a.stage !== "Enquiry");
          return (
            <li key={u.id} data-rec={u.id}>
              <div className="cg-li-main">
                <b>{u.label}</b>
                <span>
                  {u.beds} bed{u.beds > 1 ? "s" : ""}
                  {o ? (
                    <>
                      {", "}
                      <RefLink r={{ kind: "occupant", id: o.id }}>{o.name}</RefLink> since {o.since}
                    </>
                  ) : ap ? (
                    <>
                      {", applicant "}
                      <RefLink r={{ kind: "applicant", id: ap.id }}>{ap.name}</RefLink> ({ap.stage.toLowerCase()})
                    </>
                  ) : (
                    ", vacant"
                  )}
                </span>
              </div>
              <Tag tone={o ? "ok" : "neutral"}>{o ? "Occupied" : "Vacant"}</Tag>
            </li>
          );
        })}
      </ul>
    );
  } else if (t === "occupants") {
    body = occs.length ? (
      <ul className="cg-list">
        {occs.map((o) => {
          const ag = s.agreements.find((a) => a.id === o.agreementId);
          const ob = s.obligations.find((x) => x.occupantId === o.id);
          const bal = ob ? ob.amount - received(s, ob.id) : 0;
          return (
            <li key={o.id}>
              <div className="cg-li-main">
                <b>
                  <RefLink r={{ kind: "occupant", id: o.id }}>{o.name}</RefLink>
                </b>
                <span>
                  {s.units.find((u) => u.id === o.unitId)?.label}, {ag?.type || "No agreement"}, since {o.since}
                </span>
              </div>
              {bal > 0 ? <Tag tone="warn">{eur(bal)} due</Tag> : <Tag tone="ok">Paid</Tag>}
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="cg-muted">
        No occupants yet.
        {applicants.length > 0 && ` ${applicants.length} applicant${applicants.length > 1 ? "s" : ""} in the Kobe Living pipeline.`}
      </p>
    );
  } else if (t === "financial") {
    body = (
      <>
        <KV
          rows={[
            ["Bank account", accountLabel(s, p.account)],
            ["Expected December rent", eur(r.expected)],
            ["Collected", `${eur(r.allocated)} (${ratePct(r.rate)})`],
            ["Outstanding", eur(r.outstanding)],
            ["Running costs a month (illustrative)", eur(runningCosts(s, p))],
            ...(p.forecastMonthly && p.stage !== "occupied" ? ([["Forecast rent, not collected", eur(p.forecastMonthly) + " a month"]] as [ReactNode, ReactNode][]) : []),
          ]}
        />
        {r.open.length > 0 && (
          <div className="cgp-sec">
            <h4>Open balances</h4>
            <ul className="cg-list">
              {r.open.map((ob) => (
                <li key={ob.id}>
                  <div className="cg-li-main">
                    <b>{occ(s, ob.occupantId).name}</b>
                    <span>{ob.disputed || `${ob.period}, due ${day(ob.due)}`}</span>
                  </div>
                  <span className="cg-li-amt">{eur(ob.amount - received(s, ob.id))}</span>
                  <Btn size="sm" onClick={() => openRef({ kind: "obligation", id: ob.id })}>
                    Open
                  </Btn>
                </li>
              ))}
            </ul>
          </div>
        )}
        {invoices.length > 0 && (
          <div className="cgp-sec">
            <h4>Contractor invoices</h4>
            <ul className="cg-list">
              {invoices.map((i) => (
                <li key={i.id}>
                  <div className="cg-li-main">
                    <b>
                      <RefLink r={{ kind: "invoice", id: i.id }}>{i.number}</RefLink>
                    </b>
                    <span>{s.contractors.find((c) => c.id === i.contractorId)?.name}</span>
                  </div>
                  <span className="cg-li-amt">{eur(i.amount)}</span>
                  <Tag tone={toneOf(i.status)}>{LABEL[i.status] || i.status}</Tag>
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    );
  } else if (t === "refurbishment") {
    body = projects.length ? (
      <>
        {projects.map((pr) => {
          const ts = tasks.filter((x) => x.projectId === pr.id);
          const done = ts.filter((x) => !!x.signedOff).length;
          return (
            <div key={pr.id} className="cgp-sec">
              <h4>
                <RefLink r={{ kind: "project", id: pr.id }}>{pr.name}</RefLink>
              </h4>
              <KV
                rows={[
                  ["Stage", pr.stage],
                  ["Project manager", pr.pm],
                  ["Dates", `${day(pr.start)} to ${day(pr.planned)}`],
                  ["Budget", eur(pr.budget)],
                  ["Committed", `${eur(pr.committed)} (${pct(pr.budget ? (pr.committed / pr.budget) * 100 : 0)})`],
                  ["Approved for payment", eur(pr.approved)],
                  ["Contingency", pct(pr.contingency * 100)],
                  ["Tasks signed off", `${done} of ${ts.length}`],
                ]}
              />
              <Bar value={pr.budget ? pr.committed / pr.budget : 0} tone={pr.committed > pr.budget ? "bad" : "accent"} />
            </div>
          );
        })}
      </>
    ) : (
      <p className="cg-muted">No refurbishment project on record for this property.</p>
    );
  } else if (t === "certifications") {
    body = certs.length ? (
      <>
        <ul className="cg-list">
          {certs.map((c) => (
            <li key={c.id}>
              <div className="cg-li-main">
                <b>
                  <RefLink r={{ kind: "cert", id: c.id }}>{c.type}</RefLink>
                </b>
                <span>
                  {s.contractors.find((x) => x.id === c.contractorId)?.name}, due {day(c.due)}
                  {c.versions.length ? `, ${c.versions.length} version${c.versions.length > 1 ? "s" : ""}` : ""}
                </span>
              </div>
              <Tag tone={toneOf(c.status)}>{LABEL[c.status]}</Tag>
            </li>
          ))}
        </ul>
        <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" })}>
          Open certification readiness
        </Btn>
      </>
    ) : (
      <p className="cg-muted">No certificate requirements logged for this property.</p>
    );
  } else if (t === "maintenance") {
    body = jobs.length ? (
      <ul className="cg-list">
        {jobs.map((j) => (
          <li key={j.id}>
            <div className="cg-li-main">
              <b>
                <RefLink r={{ kind: "job", id: j.id }}>{j.title}</RefLink>
              </b>
              <span>
                {j.unitId ? s.units.find((u) => u.id === j.unitId)?.label + ", " : ""}
                {j.priority}, reported {j.reportedAt}
                {j.worker ? `, ${j.worker}` : ""}
              </span>
            </div>
            <span className="cg-li-amt">{eur(j.cost ?? j.estimate)}</span>
            <Tag tone={toneOf(j.status)}>{LABEL[j.status] || j.status}</Tag>
          </li>
        ))}
      </ul>
    ) : (
      <p className="cg-muted">No maintenance jobs on record.</p>
    );
  } else if (t === "documents") {
    body = docs.length ? (
      <ul className="cg-list">
        {docs.map((d, i) => (
          <li key={d.name + i}>
            <Ico d={IC.doc} />
            <div className="cg-li-main">
              <b>{d.name}</b>
              <span>{d.kind}</span>
            </div>
            <Btn size="sm" variant="ghost" onClick={() => openRef(d.ref)}>
              Open
            </Btn>
          </li>
        ))}
      </ul>
    ) : (
      <p className="cg-muted">No documents filed yet.</p>
    );
  } else {
    body = <LogList events={events} empty="No activity recorded for this property yet." />;
  }

  return (
    <Drawer open onClose={onClose} width={760} title={p.name} sub={`${p.town}, Co. ${p.county}. ${p.vehicle}, ${divisionLabel(p.division)}.`}>
      <Tabs label="Property sections" value={t} onPick={setT} items={DETAIL_TABS.map((x) => ({ id: x, label: label[x], count: counts[x] }))} />
      {body}
    </Drawer>
  );
}
