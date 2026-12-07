import { useState, type FormEvent, type ReactNode } from "react";
import { Btn, Card, Check, Drawer, Empty, IconBtn, Menu, SectionHead, type MenuItem, type Tone } from "../../components/ui";
import { DIVISIONS } from "../fixtures";
import { addFollowUp, closeSession, day, navigate, openRef, setDivision, toggleAttendance, toggleFollowUp, toggleRegistration, useCleary } from "../store";
import type { Deal, Member, Resource, Session, State } from "../types";
import { BizHead, IC, Ico, KV, Paper, RefLink, Tag, useFocus } from "../ui";
import "./refurb.css";

/* Real Estate Blueprint: members, the monthly mastermind, shared resources and the
   member deals discussed at clinics. Proportionate on purpose: no course catalogue,
   no pricing. Everything reads and writes the shared store. */

const DOTS = "M5 12h.01 M12 12h.01 M19 12h.01";
const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const memberTone = (st: Member["status"]): Tone => (st === "Active" ? "ok" : st === "Onboarding" ? "accent" : "neutral");
const held = (s: State) => s.sessions.filter((x) => x.done);
const attendedCount = (s: State, id: string) => held(s).filter((x) => x.attended.includes(id)).length;
const openFollowUps = (m: Member) => m.followUps.filter((f) => !f.done).length;
const upcoming = (s: State) => s.sessions.filter((x) => !x.done).sort((a, b) => a.date.localeCompare(b.date));
const memberName = (s: State, id: string) => s.members.find((m) => m.id === id)?.name || id;

export default function Blueprint({ tab }: { tab: string }) {
  const s = useCleary();
  const show = s.division === "all" || s.division === "blueprint";
  const next = upcoming(s)[0];
  const active = s.members.filter((m) => m.status === "Active").length;
  const fu = s.members.reduce((n, m) => n + openFollowUps(m), 0);

  const sub = !show
    ? "Blueprint shows under All businesses or Real Estate Blueprint."
    : tab === "mastermind"
      ? next
        ? `${next.title}: ${day(next.date)} at ${next.time}, ${next.registered.length} registered. ${plural(held(s).length, "session")} held.`
        : `No session scheduled. ${plural(held(s).length, "session")} held.`
      : tab === "resources"
        ? `${plural(s.resources.length, "resource")} shared with members, ${s.resources.filter((r) => r.session).length} linked to a session.`
        : tab === "deals"
          ? `${plural(s.deals.length, "member deal")} discussed, ${s.deals.filter((d) => d.status !== "Closed").length} still open.`
          : `${plural(s.members.length, "member")}, ${active} active. ${plural(fu, "open follow-up")}.${next ? ` Next mastermind ${day(next.date)}.` : ""}`;

  let body: ReactNode;
  if (!show) {
    const label = DIVISIONS.find((d) => d.id === s.division)?.label || s.division;
    body = (
      <Card>
        <Empty
          icon={<Ico d={IC.lock} size={18} />}
          title="Blueprint is filtered out"
          sub={`The business selector is set to ${label}. Members, sessions and resources show under All businesses or Real Estate Blueprint.`}
          action={<Btn onClick={() => setDivision("blueprint")}>Show Blueprint</Btn>}
        />
      </Card>
    );
  } else if (tab === "mastermind") body = <Mastermind />;
  else if (tab === "resources") body = <Resources />;
  else if (tab === "deals") body = <Deals />;
  else body = <Members />;

  return (
    <div className="ui-page cg-page">
      <BizHead title="Real Estate Blueprint" sub={sub} />
      {body}
    </div>
  );
}

/* ── members ───────────────────────────────────────────────────────────── */
function Members() {
  const s = useCleary();
  const [open, setOpen] = useState<string | null>(null);
  useFocus("member", setOpen);
  const total = held(s).length;
  return (
    <>
      <Card pad={false}>
        <div className="cg-scroll">
          <table className="cg-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Focus</th>
                <th className="is-num">Sessions attended</th>
                <th className="is-num">Open follow-ups</th>
              </tr>
            </thead>
            <tbody>
              {s.members.map((m) => {
                const fu = openFollowUps(m);
                return (
                  <tr key={m.id} data-rec={m.id} className={"is-click" + (open === m.id ? " is-on" : "")} onClick={() => setOpen(m.id)}>
                    <td><b>{m.name}</b></td>
                    <td><Tag tone={memberTone(m.status)}>{m.status}</Tag></td>
                    <td>{m.joined}</td>
                    <td>{m.focus}</td>
                    <td className="is-num">{attendedCount(s, m.id)} of {total}</td>
                    <td className="is-num">{fu ? <b>{fu}</b> : <span className="cg-muted">None</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <MemberDrawer id={open} onClose={() => setOpen(null)} />
    </>
  );
}

function AddFollowUp({ memberId, placeholder = "Add a follow-up" }: { memberId: string; placeholder?: string }) {
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    addFollowUp(memberId, v);
    setText("");
  };
  return (
    <form className="bp-add" onSubmit={submit}>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
      <Btn size="sm" type="submit" disabled={!text.trim()} icon={<Ico d={IC.plus} size={12} />}>
        Add
      </Btn>
    </form>
  );
}

function MemberDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const s = useCleary();
  const m = s.members.find((x) => x.id === id);
  const attended = held(s).filter((x) => m && x.attended.includes(m.id));
  const deals = s.deals.filter((d) => m && d.memberId === m.id);
  return (
    <Drawer open={!!m} onClose={onClose} title={m?.name || ""} sub={m ? `${m.status} · joined ${m.joined} · ${m.focus}` : ""}>
      {m && (
        <div className="cg-stack">
          <div>
            <SectionHead title="Follow-ups" meta={`${openFollowUps(m)} open of ${m.followUps.length}`} />
            {m.followUps.length ? (
              <ul className="bp-fu">
                {m.followUps.map((f) => (
                  <li key={f.id} className={f.done ? "is-done" : undefined}>
                    <Check checked={f.done} onChange={() => toggleFollowUp(m.id, f.id)} label={(f.done ? "Reopen: " : "Done: ") + f.text} />
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cg-muted">No follow-ups yet.</p>
            )}
            <AddFollowUp memberId={m.id} />
          </div>
          <div>
            <SectionHead title="Sessions attended" meta={`${attended.length} of ${held(s).length}`} />
            {attended.length ? (
              <ul className="cg-list">
                {attended.map((x) => (
                  <li key={x.id}>
                    <div className="cg-li-main">
                      <b>{x.title}</b>
                      <span>{day(x.date)} · {x.venue}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cg-muted">No sessions attended yet.</p>
            )}
          </div>
          <div>
            <SectionHead title="Deal discussions" meta={plural(deals.length, "deal")} />
            {deals.length ? (
              <ul className="cg-list">
                {deals.map((d) => (
                  <li key={d.id}>
                    <div className="cg-li-main">
                      <b>{d.title}</b>
                      <span>{d.town} · {d.next}</span>
                    </div>
                    <Tag tone={d.status === "Closed" ? "ok" : "neutral"}>{d.status}</Tag>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="cg-muted">No deals brought to a clinic.</p>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}

/* ── mastermind ────────────────────────────────────────────────────────── */
function Mastermind() {
  const s = useCleary();
  const [on, setOn] = useState<string | null>(null);
  const [followFor, setFollowFor] = useState<string | null>(null);
  useFocus("session", (id) => {
    setOn(id);
    if (s.sessions.find((x) => x.id === id)?.done) setFollowFor(id);
  });
  const next = upcoming(s)[0];
  const past = held(s).sort((a, b) => b.date.localeCompare(a.date));
  const fsess = s.sessions.find((x) => x.id === followFor);

  return (
    <div className="cg-stack">
      {next ? (
        <UpcomingSession x={next} on={on === next.id} onClosed={() => setFollowFor(next.id)} />
      ) : (
        <Card>
          <Empty icon={<Ico d={IC.clock} size={18} />} title="No session scheduled" sub="The next mastermind appears here once it is set." />
        </Card>
      )}
      {fsess && fsess.done && <SessionFollowUps x={fsess} onClose={() => setFollowFor(null)} />}
      <Card pad={false} title="Previous sessions" meta={plural(past.length, "session")}>
        {past.length ? (
          <ul className="cg-list">
            {past.map((x) => {
              const items: MenuItem[] = [
                { label: "Assign follow-ups to attendees", onSelect: () => setFollowFor(x.id) },
                { label: "Open resources", onSelect: () => navigate({ page: "Biz", biz: "bp", tab: "resources" }) },
              ];
              return (
                <li key={x.id} data-rec={x.id} className={on === x.id ? "is-on" : undefined}>
                  <div className="cg-li-main">
                    <b>{x.title}</b>
                    <span>{day(x.date)}, {x.time} · {x.venue}</span>
                    {x.notes && <span>{x.notes}</span>}
                  </div>
                  <span className="cg-li-amt">{x.attended.length} of {x.registered.length} attended</span>
                  <Menu align="end" label={"More for " + x.title} items={items} trigger={(_, toggle) => <IconBtn label="More" onClick={toggle}><Ico d={DOTS} size={16} sw={3} /></IconBtn>} />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="cg-muted" style={{ padding: "0 20px 16px" }}>No sessions held yet.</p>
        )}
      </Card>
    </div>
  );
}

function UpcomingSession({ x, on, onClosed }: { x: Session; on: boolean; onClosed: () => void }) {
  const s = useCleary();
  const close = () => {
    closeSession(x.id);
    onClosed();
  };
  const roster = s.members.filter((m) => m.status !== "Paused" || x.registered.includes(m.id) || x.attended.includes(m.id));
  return (
    <div className="cg-split" data-rec={x.id} style={on ? { outline: "2px solid var(--accent-line)", borderRadius: "var(--card-r,18px)" } : undefined}>
      <Card
        pad={false}
        title={x.title}
        meta={`${x.registered.length} registered · ${x.attended.length} marked attended`}
        actions={
          <Btn variant="primary" size="sm" disabled={!x.attended.length} onClick={close} icon={<Ico d={IC.check} size={13} />}>
            Record attendance and close session
          </Btn>
        }
      >
        <ul className="cg-list">
          {roster.map((m) => {
            const reg = x.registered.includes(m.id);
            const att = x.attended.includes(m.id);
            return (
              <li key={m.id}>
                <div className="cg-li-main">
                  <b>{m.name}</b>
                  <span>{m.focus}{m.status !== "Active" ? " · " + m.status : ""}</span>
                </div>
                <div className="bp-checks">
                  <label>
                    <Check checked={reg} onChange={() => toggleRegistration(x.id, m.id)} label={`Registered: ${m.name}`} />
                    Registered
                  </label>
                  <label>
                    <Check checked={att} onChange={() => toggleAttendance(x.id, m.id)} label={`Attended: ${m.name}`} />
                    Attended
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
        {!x.attended.length && <p className="cg-muted" style={{ padding: "4px 20px 16px" }}>Mark who attended on the night, then close the session to record it.</p>}
      </Card>
      <Card title="Session details">
        <div className="cg-stack">
          <KV rows={[["Date", day(x.date)], ["Time", x.time], ["Venue", x.venue], ["Registered", String(x.registered.length)]]} />
          <div>
            <p className="rf-sub">Agenda</p>
            <ol className="bp-agenda">
              {x.agenda.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </div>
        </div>
      </Card>
    </div>
  );
}

function SessionFollowUps({ x, onClose }: { x: Session; onClose: () => void }) {
  const s = useCleary();
  const text = `Send ${x.title} notes and actions`;
  const attendees = x.attended.map((id) => s.members.find((m) => m.id === id)).filter((m): m is Member => !!m);
  const missing = attendees.filter((m) => !m.followUps.some((f) => f.text === text));
  const sendAll = () => missing.forEach((m) => addFollowUp(m.id, text));
  return (
    <Card
      title={`Follow-ups after ${x.title}`}
      meta={`${x.attended.length} of ${x.registered.length} registered attended`}
      actions={
        <>
          <Btn size="sm" variant="primary" disabled={!missing.length} onClick={sendAll}>
            {missing.length ? "Send session notes follow-up" : "Notes follow-up assigned"}
          </Btn>
          <Btn size="sm" variant="ghost" onClick={onClose}>Done</Btn>
        </>
      }
    >
      {attendees.length ? (
        <ul className="cg-list">
          {attendees.map((m) => (
            <li key={m.id} style={{ flexWrap: "wrap" }}>
              <div className="cg-li-main">
                <b>
                  <RefLink r={{ kind: "member", id: m.id }}>{m.name}</RefLink>
                </b>
                <span>
                  {openFollowUps(m) ? `${plural(openFollowUps(m), "open follow-up")}: ${m.followUps.filter((f) => !f.done).map((f) => f.text).join("; ")}` : "No open follow-ups"}
                </span>
              </div>
              <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                <AddFollowUp memberId={m.id} placeholder={`Follow-up for ${m.name.split(" ")[0]}`} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="cg-muted">Nobody was marked as attending.</p>
      )}
    </Card>
  );
}

/* ── resources ─────────────────────────────────────────────────────────── */
function resourceDoc(s: State, r: Resource): [string, string][] {
  const sess = s.sessions.find((x) => x.id === r.session);
  if (r.kind === "Notes" && sess)
    return [
      ["Session", `${sess.title}, ${day(sess.date)}`],
      ["Venue", sess.venue],
      ["Attended", `${sess.attended.length} of ${sess.registered.length} registered`],
      ...sess.agenda.map((a, i) => [`Item ${i + 1}`, a] as [string, string]),
      ["Summary", sess.notes || "Notes to follow"],
    ];
  const known: Record<string, [string, string][]> = {
    "r-1": [["Sections", "Purchase, works, fees, contingency"], ["Works", "One line per trade, quote against budget"], ["Contingency", "Set as a share of works"], ["Certificates", "One line per required certificate"], ["Payments", "Released against signed-off milestones"]],
    "r-2": [["Before works", "Agree the certificate list with the assigned certifier"], ["Each certificate", "Whole-building address, signatory, consistent dates"], ["With the works order", "Send the requirement to each contractor"], ["Before final payment", "Certificate accepted, not just received"]],
    "r-3": [["Inputs", "Price, costs, refurbishment, contingency, rent, running costs"], ["Outputs", "All-in cost, net yield, payback"], ["Stress test", "Rent down, works up"], ["Decision", "Proceed, renegotiate or walk away"]],
    "r-6": [["Before viewing", "Confirm identity and budget"], ["At viewing", "Walk the property, note condition"], ["After viewing", "References and affordability checks"], ["Record", "Outcome noted against the enquiry"]],
  };
  return known[r.id] || [["Type", r.kind], ["Updated", r.updated]];
}

function Resources() {
  const s = useCleary();
  const [open, setOpen] = useState<string | null>(null);
  const kinds = [...new Set(s.resources.map((r) => r.kind))];
  const cur = s.resources.find((r) => r.id === open);
  const sessOf = (r: Resource) => s.sessions.find((x) => x.id === r.session);
  return (
    <>
      <div className="bp-grid">
        {kinds.map((k) => {
          const rs = s.resources.filter((r) => r.kind === k);
          return (
            <Card key={k} pad={false} title={k === "Notes" ? "Session notes" : k + "s"} meta={plural(rs.length, "item")}>
              <ul className="cg-list">
                {rs.map((r) => {
                  const sess = sessOf(r);
                  return (
                    <li key={r.id} className={"is-click" + (open === r.id ? " is-on" : "")} onClick={() => setOpen(r.id)}>
                      <Ico d={IC.doc} size={15} />
                      <div className="cg-li-main">
                        <b>{r.title}</b>
                        <span>
                          Updated {r.updated}
                          {sess && (
                            <>
                              {" · "}
                              <span onClick={(e) => e.stopPropagation()}>
                                <RefLink r={{ kind: "session", id: sess.id }}>{sess.title}</RefLink>
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                      <Btn size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setOpen(r.id); }}>Preview</Btn>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
      </div>
      <Drawer open={!!cur} onClose={() => setOpen(null)} title={cur?.title || ""} sub={cur ? `${cur.kind} · updated ${cur.updated}${sessOf(cur) ? " · " + sessOf(cur)!.title : ""}` : ""}>
        {cur && (
          <div className="cg-stack">
            <Paper title={cur.title} lines={resourceDoc(s, cur)} sign="Real Estate Blueprint" />
            {sessOf(cur) && (
              <p className="cg-muted">
                Shared at <RefLink r={{ kind: "session", id: sessOf(cur)!.id }}>{sessOf(cur)!.title}</RefLink> with {sessOf(cur)!.attended.length} attendees.
              </p>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}

/* ── deals ─────────────────────────────────────────────────────────────── */
const DEAL_ORDER: Deal["status"][] = ["Proposed", "Discussed", "Follow-up", "Closed"];

function Deals() {
  const s = useCleary();
  return (
    <div className="bp-grid">
      {DEAL_ORDER.map((st) => {
        const ds = s.deals.filter((d) => d.status === st);
        return (
          <Card key={st} pad={false} title={st} meta={plural(ds.length, "deal")}>
            {ds.length ? (
              <ul className="cg-list">
                {ds.map((d) => {
                  const name = memberName(s, d.memberId);
                  const fuText = `${d.title}: ${d.next}`;
                  const has = s.members.find((m) => m.id === d.memberId)?.followUps.some((f) => f.text === fuText);
                  const items: MenuItem[] = [{ label: `Open ${name}`, onSelect: () => openRef({ kind: "member", id: d.memberId }) }];
                  if (st !== "Closed" && !has) items.push({ label: "Add next step as a follow-up", onSelect: () => addFollowUp(d.memberId, fuText) });
                  return (
                    <li key={d.id}>
                      <div className="cg-li-main">
                        <b>{d.title}</b>
                        <span>{d.town} · {name}</span>
                        <span>Next: {d.next}{has ? " (follow-up set)" : ""}</span>
                      </div>
                      <Menu align="end" label={"More for " + d.title} items={items} trigger={(_, toggle) => <IconBtn label="More" onClick={toggle}><Ico d={DOTS} size={16} sw={3} /></IconBtn>} />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="cg-muted" style={{ padding: "0 20px 16px" }}>None.</p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
