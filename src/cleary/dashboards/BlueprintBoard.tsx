import { Btn, Card, Check } from "../../components/ui";
import { DEMO_DATE } from "../fixtures";
import { day, daysBetween, navigate, openRef, toggleFollowUp, toggleRegistration, useCleary } from "../store";
import type { Session, State } from "../types";
import { RefLink, Tag } from "../ui";
import "./dashboards.css";

/* E. Real Estate Blueprint. A programme, not a portfolio: the next session is the
   page, then who turns up, who is coming, what was promised to members after the
   last one and the material they can use. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function BlueprintBoard() {
  const s = useCleary();
  const sessions = s.sessions.slice().sort((a, b) => a.date.localeCompare(b.date));
  const next = sessions.find((x) => !x.done);
  const past = sessions.filter((x) => x.done);
  const last = past[past.length - 1];

  return (
    <div className="cgd">
      {next ? <Hero s={s} x={next} last={last} /> : <Card title="No session scheduled">Schedule the next mastermind from the Mastermind tab.</Card>}

      <div className="cgd-main">
        <Participation s={s} sessions={sessions} />
        {next && <Registration s={s} x={next} />}
      </div>

      <div className="cgd-two">
        <FollowUps s={s} />
        <Resources s={s} />
      </div>
    </div>
  );
}

function Hero({ s, x, last }: { s: State; x: Session; last?: Session }) {
  const [y, m, d] = x.date.split("-").map(Number);
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const inDays = daysBetween(DEMO_DATE, x.date);
  const active = s.members.filter((mm) => mm.status !== "Paused");
  const lastRes = last ? s.resources.filter((r) => r.session === last.id) : [];
  const deals = s.deals.filter((dl) => dl.status !== "Closed");
  return (
    <Card>
      <div className="cgd-hero">
        <div className="cgd-date" aria-hidden="true">
          <small>{MONTHS[m - 1]}</small>
          <b>{d}</b>
          <small>{wd.slice(0, 3)}</small>
        </div>
        <div>
          <h2>{x.title}</h2>
          <p className="cgd-hero-meta">
            {wd} {day(x.date)} at {x.time}, {x.venue}. {inDays === 0 ? "Today" : inDays > 0 ? `In ${inDays} days` : `${-inDays} days ago`}.
          </p>
          <p className="cgd-h">Agenda</p>
          <ol className="cgd-agenda">
            {x.agenda.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
        <div className="cgd-hero-side">
          <div className="cgd-pair">
            <span>Registered</span>
            <em>
              {x.registered.length} of {active.length} active members
            </em>
          </div>
          <div className="cgd-pair">
            <span>Not yet registered</span>
            <em>{active.filter((mm) => !x.registered.includes(mm.id)).map((mm) => mm.name.split(" ")[0]).join(", ") || "Nobody"}</em>
          </div>
          <div className="cgd-pair">
            <span>Member deals open</span>
            <em>{deals.length}</em>
          </div>
          {last && (
            <p className="cgd-note">
              Last time ({last.title}): {last.notes} {lastRes.length > 0 && <>Shared: {lastRes.map((r) => r.title.toLowerCase()).join(", ")}.</>}
            </p>
          )}
          <div className="cg-row">
            <Btn variant="primary" onClick={() => openRef({ kind: "session", id: x.id })}>
              Open session
            </Btn>
            <Btn variant="ghost" onClick={() => navigate({ page: "Biz", biz: "bp", tab: "deals" })}>
              Deal clinic list
            </Btn>
          </div>
        </div>
      </div>
    </Card>
  );
}

function Participation({ s, sessions }: { s: State; sessions: Session[] }) {
  const done = sessions.filter((x) => x.done);
  return (
    <Card
      pad={false}
      title="Member participation"
      meta={done.length ? `Attendance across ${done.length} past session${done.length === 1 ? "" : "s"}, and who is booked for the next` : "No sessions held yet"}
    >
      <div style={{ padding: "0 12px 6px", overflowX: "auto" }}>
        <table className="cgd-matrix">
          <thead>
            <tr>
              <th>Member</th>
              {sessions.map((x) => (
                <th key={x.id}>
                  <button type="button" className="cgd-btn-link" onClick={() => openRef({ kind: "session", id: x.id })}>
                    {x.title.replace(/ mastermind$/, "").slice(0, 3)}
                  </button>
                </th>
              ))}
              <th style={{ textAlign: "right" }}>Attended</th>
            </tr>
          </thead>
          <tbody>
            {s.members.map((mm) => {
              const att = done.filter((x) => x.attended.includes(mm.id)).length;
              return (
                <tr key={mm.id}>
                  <td>
                    <RefLink r={{ kind: "member", id: mm.id }}>{mm.name}</RefLink>
                    {mm.status !== "Active" && (
                      <>
                        {" "}
                        <Tag tone={mm.status === "Paused" ? "neutral" : "accent"}>{mm.status}</Tag>
                      </>
                    )}
                  </td>
                  {sessions.map((x) => {
                    const reg = x.registered.includes(mm.id);
                    const cls = x.done ? (x.attended.includes(mm.id) ? "is-att" : reg ? "is-miss" : "is-none") : reg ? "is-reg" : "is-none";
                    const label = x.done ? (x.attended.includes(mm.id) ? "Attended" : reg ? "Registered, did not attend" : "Not registered") : reg ? "Registered" : "Not registered";
                    return (
                      <td key={x.id} title={`${x.title}: ${label}`}>
                        <span className={"cgd-mark " + cls} aria-label={label} />
                      </td>
                    );
                  })}
                  <td className="is-num">
                    {att} of {done.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="cgd-legend" style={{ padding: "8px 20px 16px" }}>
        <span>
          <span className="cgd-mark is-att" /> Attended
        </span>
        <span>
          <span className="cgd-mark is-miss" /> Registered, absent
        </span>
        <span>
          <span className="cgd-mark is-reg" /> Booked for the next session
        </span>
      </div>
    </Card>
  );
}

function Registration({ s, x }: { s: State; x: Session }) {
  const members = s.members.slice().sort((a, b) => Number(a.status === "Paused") - Number(b.status === "Paused"));
  return (
    <Card pad={false} title="Registrations" meta={`${x.title}, ${x.registered.length} booked`}>
      <div>
        {members.map((mm) => {
          const on = x.registered.includes(mm.id);
          return (
            <div key={mm.id} className="cgd-check">
              <Check checked={on} onChange={() => toggleRegistration(x.id, mm.id)} label={`${on ? "Remove" : "Register"} ${mm.name}`} />
              <span>
                {mm.name}
                <small style={{ display: "block" }}>{mm.focus}</small>
              </span>
              <Tag tone={on ? "ok" : mm.status === "Paused" ? "neutral" : "warn"}>{on ? "Booked" : mm.status === "Paused" ? "Paused" : "Not booked"}</Tag>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function FollowUps({ s }: { s: State }) {
  const items = s.members.flatMap((mm) => mm.followUps.map((f) => ({ mm, f })));
  const open = items.filter((i) => !i.f.done).length;
  return (
    <Card pad={false} title="Follow-up tasks" meta={`${open} open of ${items.length}`}>
      {items.length ? (
        <div>
          {items
            .slice()
            .sort((a, b) => Number(a.f.done) - Number(b.f.done))
            .map(({ mm, f }) => (
              <div key={mm.id + f.id} className={"cgd-check" + (f.done ? " is-done" : "")}>
                <Check checked={f.done} onChange={() => toggleFollowUp(mm.id, f.id)} label={f.text} />
                <span>{f.text}</span>
                <RefLink r={{ kind: "member", id: mm.id }}>{mm.name}</RefLink>
              </div>
            ))}
        </div>
      ) : (
        <p className="cgd-empty">No follow-ups.</p>
      )}
    </Card>
  );
}

function Resources({ s }: { s: State }) {
  return (
    <Card
      pad={false}
      title="Educational resources"
      meta={`${s.resources.length} shared with members`}
      actions={
        <Btn size="sm" variant="ghost" onClick={() => navigate({ page: "Biz", biz: "bp", tab: "resources" })}>
          All resources
        </Btn>
      }
    >
      <ul className="cgd-rows">
        {s.resources.map((r) => {
          const ses = r.session ? s.sessions.find((x) => x.id === r.session) : undefined;
          return (
            <li key={r.id} className="is-click" onClick={() => (ses ? openRef({ kind: "session", id: ses.id }) : navigate({ page: "Biz", biz: "bp", tab: "resources" }))}>
              <Tag>{r.kind}</Tag>
              <span className="cgd-q-main">
                <b>{r.title}</b>
                <span>
                  {ses ? `From the ${ses.title}` : "Standing resource"}. Updated {r.updated}.
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
