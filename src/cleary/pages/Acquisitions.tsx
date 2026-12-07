import { useEffect, useState, type ReactNode } from "react";
import { Btn, Card, Drawer, Empty, Menu, type MenuItem } from "../../components/ui";
import {
  ACQ_STAGES, analysis, convertAcq, setDD, eur, moveAcq, navigate, openRef, pct, ratePct, propCerts, rent, setDivision, updateAcq, useCleary,
} from "../store";
import type { Acquisition, State } from "../types";
import { BizHead, Bar, Demo, Fig, IC, Ico, KV, LABEL, Photo, RefLink, Tag, toneOf, useFocus } from "../ui";
import "./props.css";

/* Acquisitions: the deal pipeline, the illustrative deal calculator, due diligence and the
   ownership vehicles. Converting an acquired deal creates the property, its refurbishment
   project and its certificate checklist from the same record. */

const DD_GROUPS = [
  { label: "Title and legal documentation", short: "Legal documents" },
  { label: "Measured and condition survey", short: "Survey" },
  { label: "Planning history check", short: "Planning" },
  { label: "Financing", short: "Financing" },
  { label: "Estimated compliance requirements", short: "Compliance" },
  { label: "Outstanding conditions", short: "Outstanding conditions" },
];
const canConvert = (a: Acquisition) => !a.propertyId && (a.stage === "Legal Review" || a.stage === "Acquired");
const stageTone = (st: string) => (st === "Acquired" ? "ok" : st === "Legal Review" || st === "Sale Agreed" ? "accent" : "neutral");

export default function Acquisitions({ tab }: { tab: string }) {
  const s = useCleary();
  const inView = s.division === "all" || s.division === "acq";
  const live = s.acqs.filter((a) => a.stage !== "Acquired");
  const value = live.reduce((t, a) => t + a.price, 0);
  const acquired = s.acqs.length - live.length;
  const sub = `${live.length} deals in the pipeline at ${eur(value)} combined price. ${acquired} acquired and in the portfolio.`;

  let body: ReactNode;
  if (!inView)
    body = (
      <Empty
        icon={<Ico d={IC.doc} size={18} />}
        title="Acquisitions belong to Property acquisitions"
        sub="This business has no deals of its own. Switch to see the pipeline."
        action={<Btn onClick={() => setDivision("acq")}>Show Property acquisitions</Btn>}
      />
    );
  else if (tab === "analysis") body = <Analysis />;
  else if (tab === "dd") body = <DueDiligence />;
  else if (tab === "vehicles") body = <Vehicles />;
  else body = <Pipeline />;

  return (
    <div className="ui-page cg-page">
      <BizHead title="Acquisitions" sub={sub} />
      {body}
    </div>
  );
}

/* ── pipeline ──────────────────────────────────────────────────────────── */
function Pipeline() {
  const s = useCleary();
  const [sel, setSel] = useState<string | null>(null);
  useFocus("acq", (id) => setSel(id));
  const a = s.acqs.find((x) => x.id === sel) || null;
  return (
    <>
      <div className="cg-board" style={{ gridAutoColumns: "minmax(190px, 1fr)" }}>
        {ACQ_STAGES.map((st) => {
          const items = s.acqs.filter((x) => x.stage === st);
          return (
            <div key={st} className="cg-col">
              <div className="cg-col-head">
                <span>{st}</span>
                <span>{items.length}</span>
              </div>
              {items.map((x) => (
                <button key={x.id} type="button" data-rec={x.id} className={"cg-tile" + (sel === x.id ? " is-on" : "")} onClick={() => setSel(x.id)}>
                  <b>{x.name}</b>
                  <span>{x.town}</span>
                  <span className="cgp-tile-foot">
                    <span className="cg-num">{eur(x.price)}</span>
                    <span>{x.units} units</span>
                  </span>
                </button>
              ))}
              {!items.length && <span className="cgp-col-empty">Nothing at this stage</span>}
            </div>
          );
        })}
      </div>
      {a && <AcqDrawer a={a} onClose={() => setSel(null)} />}
    </>
  );
}

function AcqDrawer({ a, onClose }: { a: Acquisition; onClose: () => void }) {
  const s = useCleary();
  const x = analysis(a);
  const i = ACQ_STAGES.indexOf(a.stage);
  const project = a.propertyId ? s.projects.find((p) => p.propertyId === a.propertyId) : undefined;
  const certs = a.propertyId ? propCerts(s, a.propertyId) : [];
  const property = a.propertyId ? s.properties.find((p) => p.id === a.propertyId) : undefined;
  const ddDone = a.dd.filter((d) => d.status === "done").length;

  const primary = canConvert(a) ? (
    <Btn variant="primary" onClick={() => convertAcq(a.id)}>
      Convert to property
    </Btn>
  ) : a.propertyId ? (
    <Btn variant="primary" onClick={() => openRef({ kind: "property", id: a.propertyId! })}>
      Open property
    </Btn>
  ) : (
    <Btn variant="primary" onClick={() => navigate({ page: "Biz", biz: "acq", tab: "analysis" }, { kind: "acq", id: a.id })}>
      Open deal analysis
    </Btn>
  );
  const items: MenuItem[] = [];
  if (i < ACQ_STAGES.length - 1 && !a.propertyId) items.push({ label: `Move to ${ACQ_STAGES[i + 1]}`, onSelect: () => moveAcq(a.id, 1) });
  if (i > 0 && !a.propertyId) items.push({ label: `Move back to ${ACQ_STAGES[i - 1]}`, onSelect: () => moveAcq(a.id, -1) });
  if (canConvert(a) || a.propertyId) items.push({ label: "Open deal analysis", onSelect: () => navigate({ page: "Biz", biz: "acq", tab: "analysis" }, { kind: "acq", id: a.id }) });
  items.push({ label: "Open due diligence", onSelect: () => navigate({ page: "Biz", biz: "acq", tab: "dd" }, { kind: "acq", id: a.id }) });

  return (
    <Drawer
      open
      onClose={onClose}
      width={580}
      title={a.name}
      sub={`${a.town}, ${a.units} units. ${a.vehicle}.`}
      actions={<Menu label="Deal actions" align="end" items={items} trigger={(_o, toggle) => <Btn size="sm" onClick={toggle}>More</Btn>} />}
    >
      <Photo src={a.photo} alt={a.name} ratio="16 / 9" />
      <div className="cg-row">
        <Tag tone={stageTone(a.stage)}>{a.stage}</Tag>
        <span className="cg-grow" />
        {primary}
      </div>
      <p className="cgp-note">{a.note}</p>
      <KV
        rows={[
          ["Price", eur(a.price)],
          ["Total capital required", eur(x.capital)],
          ["Capital per unit", eur(a.units ? x.capital / a.units : 0)],
          ["Estimated rent", eur(a.rent) + " a month"],
          ["Illustrative gross yield", pct(x.grossYield)],
          ["Illustrative net operating yield", pct(x.netYield)],
          ["Due diligence", a.dd.length ? `${ddDone} of ${a.dd.length} items done` : "Closed at acquisition"],
        ]}
      />
      <p className="cgp-forecast">Yields are illustrative, before financing, tax and voids. Not a forecast or a guarantee.</p>
      {a.propertyId && property && (
        <Card title="Created from this record" meta="One record, no re-entry: the same id, figures and vehicle.">
          <KV
            rows={[
              ["Property", <RefLink r={{ kind: "property", id: property.id }}>{property.name}</RefLink>],
              ["Stage", <Tag tone={toneOf(property.stage)}>{LABEL[property.stage]}</Tag>],
              ["Refurbishment project", project ? <RefLink r={{ kind: "project", id: project.id }}>{project.name}, {eur(project.budget)}</RefLink> : "None"],
              [
                "Certificate checklist",
                certs.length ? (
                  <button type="button" className="cg-ref" onClick={() => navigate({ page: "Biz", biz: "certs", tab: "readiness" })}>
                    {certs.filter((c) => c.status === "accepted").length} of {certs.length} accepted
                  </button>
                ) : (
                  "None"
                ),
              ],
            ]}
          />
        </Card>
      )}
      {canConvert(a) && (
        <p className="cgp-note">
          Converting creates the property, a {eur(a.refurb)} refurbishment project, {a.units} units and the certificate checklist in one step. Nothing is typed twice.
        </p>
      )}
    </Drawer>
  );
}

/* ── deal analysis ─────────────────────────────────────────────────────── */
function NumField({ label, value, onCommit, hint, step = 1000 }: { label: string; value: number; onCommit: (n: number) => void; hint?: string; step?: number }) {
  const [text, setText] = useState(String(value));
  useEffect(() => {
    if (Number(text) !== value) setText(String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <label className="cg-field">
      {label}
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = Number(e.target.value);
          if (e.target.value !== "" && Number.isFinite(n) && n >= 0) onCommit(n);
        }}
        onBlur={() => setText(String(value))}
      />
      {hint && <span className="cgp-field-hint">{hint}</span>}
    </label>
  );
}

function Analysis() {
  const s = useCleary();
  const [sel, setSel] = useState<string>(() => s.acqs.find((a) => a.stage !== "Acquired")?.id || s.acqs[0].id);
  useFocus("acq", (id) => setSel(id));
  const a = s.acqs.find((x) => x.id === sel) || s.acqs[0];
  const x = analysis(a);
  const up = (k: "price" | "costs" | "refurb" | "rent" | "opex") => (n: number) => updateAcq(a.id, { [k]: n });
  return (
    <div className="cgp-tabs">
      <div className="cg-band is-warn">
        <span className="cg-band-ico">
          <Ico d={IC.warn} size={14} />
        </span>
        <p>
          <b>Illustrative only, not guaranteed.</b> These figures use the inputs below and nothing else. They exclude financing costs, interest, tax, void periods, arrears,
          rent changes, capital growth and selling costs. Not financial advice.
        </p>
      </div>
      <div className="cgp-calc">
        <Card title="Inputs" meta="Changes save to the acquisition record.">
          <div className="cg-stack">
            <label className="cg-field">
              Acquisition
              <select value={a.id} onChange={(e) => setSel(e.target.value)}>
                {s.acqs.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.name}, {q.stage}
                  </option>
                ))}
              </select>
            </label>
            <div className="cg-fields">
              <NumField label="Purchase price (€)" value={a.price} onCommit={up("price")} />
              <NumField label="Acquisition costs (€)" value={a.costs} onCommit={up("costs")} hint="Legal fees, stamp duty, survey" />
              <NumField label="Refurbishment budget (€)" value={a.refurb} onCommit={up("refurb")} />
              <NumField
                label="Contingency (% of refurbishment)"
                value={Math.round(a.contingency * 1000) / 10}
                step={1}
                onCommit={(n) => updateAcq(a.id, { contingency: Math.min(100, n) / 100 })}
              />
              <NumField label="Estimated monthly rent (€)" value={a.rent} step={100} onCommit={up("rent")} hint={`${a.units} units`} />
              <NumField label="Monthly operating costs (€)" value={a.opex} step={50} onCommit={up("opex")} />
            </div>
          </div>
        </Card>
        <div className="cg-stack">
          <div className="cg-figs">
            <Fig label="Total capital required" value={eur(x.capital)} note={`${eur(a.units ? x.capital / a.units : 0)} per unit`} />
            <Fig label="Annual gross rent" value={eur(x.gross)} note={`${eur(a.rent)} a month`} />
            <Fig label="Illustrative gross yield" value={pct(x.grossYield)} note="Gross rent over capital" />
            <Fig label="Illustrative net operating yield" value={pct(x.netYield)} note="After operating costs" />
          </div>
          <Card title="How it adds up">
            <KV
              rows={[
                ["Purchase price", eur(a.price)],
                ["Acquisition costs", eur(a.costs)],
                ["Refurbishment budget", eur(a.refurb)],
                [`Contingency at ${pct(a.contingency * 100)}`, eur(x.cont)],
                [<b>Total capital required</b>, <b>{eur(x.capital)}</b>],
                ["Annual gross rent", eur(x.gross)],
                ["Annual operating costs", eur(a.opex * 12)],
                [<b>Annual net operating income</b>, <b>{eur(x.net)}</b>],
              ]}
            />
          </Card>
        </div>
      </div>
      <Card pad={false} title="Every deal on the same basis" meta="Illustrative yields from each record's own inputs. Select a row to load it.">
        <div className="cg-scroll">
          <table className="cg-table">
            <thead>
              <tr>
                <th>Deal</th>
                <th>Stage</th>
                <th className="is-num">Capital required</th>
                <th className="is-num">Gross yield</th>
                <th className="is-num">Net operating yield</th>
              </tr>
            </thead>
            <tbody>
              {s.acqs.map((q) => {
                const y = analysis(q);
                return (
                  <tr key={q.id} data-rec={q.id} className={"is-click" + (q.id === a.id ? " is-on" : "")} onClick={() => setSel(q.id)}>
                    <td>
                      <b>{q.name}</b>
                      <small>
                        {q.town}, {q.units} units
                      </small>
                    </td>
                    <td>
                      <Tag tone={stageTone(q.stage)}>{q.stage}</Tag>
                    </td>
                    <td className="is-num">{eur(y.capital)}</td>
                    <td className="is-num">{pct(y.grossYield)}</td>
                    <td className="is-num">{pct(y.netYield)}</td>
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

/* ── due diligence ─────────────────────────────────────────────────────── */
function DueDiligence() {
  const s = useCleary();
  const [hi, setHi] = useState<string | null>(null);
  useFocus("acq", (id) => setHi(id));
  const live = s.acqs.filter((a) => !a.propertyId);
  const closed = s.acqs.filter((a) => a.propertyId);
  return (
    <div className="cgp-tabs">
      <div className="cgp-grid3">
        {live.map((a) => {
          const done = a.dd.filter((d) => d.status === "done").length;
          return (
            <Card
              key={a.id}
              style={hi === a.id ? { borderColor: "var(--accent-line)" } : undefined}
              title={a.name}
              meta={`${a.town}. ${done} of ${DD_GROUPS.length} areas done.`}
              actions={<Tag tone={stageTone(a.stage)}>{a.stage}</Tag>}
            >
              <div data-rec={a.id} className="cg-stack">
                <Bar value={done / DD_GROUPS.length} tone={done === DD_GROUPS.length ? "ok" : "accent"} />
                <ul className="cg-list" style={{ margin: "0 -16px" }}>
                  {DD_GROUPS.map((g) => {
                    const d = a.dd.find((x) => x.label === g.label);
                    return (
                      <li key={g.label}>
                        <div className="cg-li-main">
                          <b>{g.short}</b>
                          <span>{d ? d.note : "Not started. Nothing logged yet."}</span>
                        </div>
                        <Tag tone={d?.status === "done" ? "ok" : d?.status === "n/a" ? "neutral" : "warn"}>
                          {d?.status === "done" ? "Done" : d?.status === "n/a" ? "Not applicable" : "Open"}
                        </Tag>
                        {d && (
                          <>
                            <Btn size="sm" variant={d.status === "done" ? "ghost" : "secondary"} onClick={() => setDD(a.id, d.label, d.status === "done" ? "open" : "done")}>
                              {d.status === "done" ? "Reopen" : "Mark done"}
                            </Btn>
                            <Menu
                              label={`More for ${g.short}`}
                              align="end"
                              items={[
                                d.status === "n/a"
                                  ? { label: "Mark as open", onSelect: () => setDD(a.id, d.label, "open") }
                                  : { label: "Not applicable", onSelect: () => setDD(a.id, d.label, "n/a") },
                              ]}
                              trigger={(_o, toggle) => (
                                <Btn size="sm" variant="ghost" onClick={toggle} aria-label={`More for ${g.short}`}>
                                  More
                                </Btn>
                              )}
                            />
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <div className="cg-row">
                  <Btn size="sm" onClick={() => navigate({ page: "Biz", biz: "acq", tab: "pipeline" }, { kind: "acq", id: a.id })}>
                    Open in pipeline
                  </Btn>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      {closed.length > 0 && (
        <Card pad={false} title="Closed at acquisition" meta="Due diligence completed before purchase. The record continues as a property.">
          <ul className="cg-list">
            {closed.map((a) => (
              <li key={a.id} data-rec={a.id}>
                <div className="cg-li-main">
                  <b>{a.name}</b>
                  <span>{a.note}</span>
                </div>
                <Btn size="sm" onClick={() => openRef({ kind: "property", id: a.propertyId! })}>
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

/* ── ownership vehicles ────────────────────────────────────────────────── */
function Vehicles() {
  const s = useCleary();
  return (
    <div className="cgp-tabs">
      <p className="cgp-note">
        Vehicle A, B and C are fictional identifiers for the demo. They stand in for the group's ownership structures and are not legal company names.
      </p>
      <div className="cgp-grid3">
        {s.accounts.map((acc) => (
          <VehicleCard key={acc.id} s={s} accId={acc.id} />
        ))}
      </div>
    </div>
  );
}

function VehicleCard({ s, accId }: { s: State; accId: string }) {
  const acc = s.accounts.find((a) => a.id === accId)!;
  const held = s.properties.filter((p) => p.vehicle === acc.vehicle);
  const units = held.reduce((t, p) => t + p.units, 0);
  const r = rent(s, (o) => o.account === acc.id);
  const forecast = held.filter((p) => p.stage !== "occupied").reduce((t, p) => t + (p.forecastMonthly || 0), 0);
  const deals = s.acqs.filter((a) => a.vehicle === acc.vehicle && !a.propertyId);
  return (
    <Card title={acc.vehicle} meta={`${held.length} properties, ${units} units`} actions={<Demo>Fictional identifier</Demo>}>
      <div className="cg-stack">
        <KV
          rows={[
            ["Bank account", `${acc.label}, ${acc.iban}`],
            ["Expected rent a month", eur(r.expected)],
            ["Collected for December", `${eur(r.allocated)} (${ratePct(r.rate)})`],
            ["Outstanding", eur(r.outstanding)],
            ["Forecast, not collected", forecast ? eur(forecast) + " a month" : "None"],
          ]}
        />
        <div className="cgp-sec">
          <h4>Properties held</h4>
          {held.length ? (
            <ul className="cg-list" style={{ margin: "0 -20px" }}>
              {held.map((p) => (
                <li key={p.id}>
                  <div className="cg-li-main">
                    <b>
                      <RefLink r={{ kind: "property", id: p.id }}>{p.name}</RefLink>
                    </b>
                    <span>
                      {p.town}, {p.units} units
                    </span>
                  </div>
                  <Tag tone={toneOf(p.stage)}>{LABEL[p.stage]}</Tag>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cg-muted">No properties held.</p>
          )}
        </div>
        <div className="cgp-sec">
          <h4>Pipeline deals assigned</h4>
          {deals.length ? (
            <ul className="cg-list" style={{ margin: "0 -20px" }}>
              {deals.map((a) => (
                <li key={a.id}>
                  <div className="cg-li-main">
                    <b>
                      <RefLink r={{ kind: "acq", id: a.id }}>{a.name}</RefLink>
                    </b>
                    <span>
                      {a.town}, {eur(a.price)}
                    </span>
                  </div>
                  <Tag tone={stageTone(a.stage)}>{a.stage}</Tag>
                </li>
              ))}
            </ul>
          ) : (
            <p className="cg-muted">No deals assigned.</p>
          )}
        </div>
      </div>
    </Card>
  );
}
