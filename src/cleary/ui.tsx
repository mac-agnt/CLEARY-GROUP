import { useEffect, useRef, useState, type ReactNode } from "react";
import { Btn, Chip, PageHead, Seg, type Tone } from "../components/ui";
import { ActorFace } from "../components/agent";
import { DIVISIONS } from "./fixtures";
import { AGENTS, clearFocus, openRef, runAgent, setDivision, useCleary } from "./store";
import type { DivisionId, LogEvent, Ref, RefKind } from "./types";
import "./cleary.css";

/* Shared parts for the Cleary modules. Built on the Pulse primitives in components/ui.tsx. */

export const Ico = ({ d, size = 15, sw = 1.7 }: { d: string; size?: number; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const IC = {
  check: "M5 12.5l4.2 4.2L19 7",
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5.5 11h13v9h-13z",
  doc: "M6 3h8l4 4v14H6z M14 3v4h4 M9 13h6 M9 17h6",
  arrow: "M5 12h13 M13 6.5 18.5 12 13 17.5",
  upload: "M12 16V4 M7 9l5-5 5 5 M5 20h14",
  warn: "M12 4 2.8 20h18.4L12 4Z M12 10v4.5 M12 17.6v.1",
  x: "M6 6l12 12 M18 6 6 18",
  clock: "M12 7v5l3.4 2 M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9",
  play: "M8 5.5v13l10-6.5z",
  plus: "M12 5v14 M5 12h14",
  back: "M15 6l-6 6 6 6",
};

/** Page head for a Business module: title, one meta line, the division selector. */
export function BizHead({ title, sub, actions, division = true }: { title: ReactNode; sub: ReactNode; actions?: ReactNode; division?: boolean }) {
  const s = useCleary();
  return (
    <PageHead title={title} sub={sub} actions={actions}>
      {division && <DivisionSeg value={s.division} />}
    </PageHead>
  );
}
export function DivisionSeg({ value }: { value: DivisionId }) {
  return <Seg size="sm" label="Business" value={value} onPick={(id) => setDivision(id as DivisionId)} items={DIVISIONS.map((d) => ({ id: d.id, label: d.label }))} />;
}

export function Tag({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <Chip tone={tone}>{children}</Chip>;
}

/** Fictional/simulated marker: small, honest, never decorative. */
export const Demo = ({ children = "Demo data" }: { children?: ReactNode }) => <span className="cg-demo">{children}</span>;

/** Illustrative photo with its disclosure underneath. */
export function Photo({ src, alt, ratio = "16 / 10", caption = true }: { src: string; alt: string; ratio?: string; caption?: boolean }) {
  return (
    <figure className="cg-photo">
      <div className="cg-photo-frame" style={{ aspectRatio: ratio }}>
        <img src={src} alt={alt} loading="lazy" />
      </div>
      {caption && <figcaption>Illustrative image, not a Cleary Group building</figcaption>}
    </figure>
  );
}

/** A link to any record: opens the page it lives on, focused on it. */
export function RefLink({ r, children }: { r: Ref; children: ReactNode }) {
  return (
    <button type="button" className="cg-ref" onClick={() => openRef(r)}>
      {children}
    </button>
  );
}

/** Gates: what must be true before something can happen. */
export function Gates({ items }: { items: { id: string; label: ReactNode; done: boolean; owner?: string; action?: ReactNode; locked?: boolean }[] }) {
  return (
    <ol className="cg-gates">
      {items.map((g, i) => (
        <li key={g.id} className={g.done ? "is-done" : g.locked ? "is-locked" : "is-open"} style={{ ["--i" as string]: i }}>
          <span className="cg-gate-dot">{g.done ? <Ico d={IC.check} size={12} sw={2.4} /> : g.locked ? <Ico d={IC.lock} size={11} sw={2} /> : i + 1}</span>
          <span className="cg-gate-text">
            <span>{g.label}</span>
            {g.owner && <small>{g.owner}</small>}
          </span>
          {g.action && <span className="cg-gate-act">{g.action}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Key and value rows. */
export function KV({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className="cg-kv">
      {rows.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A plain figure: label, big number, one line. */
export function Fig({ label, value, note, tone }: { label: ReactNode; value: ReactNode; note?: ReactNode; tone?: "ok" | "warn" | "bad" }) {
  return (
    <div className={"cg-fig" + (tone ? " is-" + tone : "")}>
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

/** A thin bar without a track for share-of-total. */
export function Bar({ value, tone = "accent" }: { value: number; tone?: "accent" | "ok" | "warn" | "bad" }) {
  return (
    <span className={"cg-bar is-" + tone}>
      <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }} />
    </span>
  );
}

/** Activity entries, each opening its record. */
export function LogList({ events, empty = "Nothing yet." }: { events: LogEvent[]; empty?: string }) {
  if (!events.length) return <p className="cg-muted">{empty}</p>;
  return (
    <ul className="cg-log">
      {events.map((e) => (
        <li key={e.id}>
          <ActorFace name={e.who} size={22} />
          <div>
            <p>
              <b>{e.who}</b> {e.text}
            </p>
            <small>
              {e.at} · {e.kind}
              {e.ref && (
                <>
                  {" · "}
                  <RefLink r={e.ref}>Open</RefLink>
                </>
              )}
            </small>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** An agent in context: its face, what triggers it, and a run that reads the live records. */
export function AgentStrip({ id }: { id: string }) {
  const s = useCleary();
  const a = AGENTS.find((x) => x.id === id)!;
  const run = s.runs.find((r) => r.agent === id);
  const [busy, setBusy] = useState(false);
  const go = () => {
    setBusy(true);
    window.setTimeout(() => {
      runAgent(id);
      setBusy(false);
    }, 650);
  };
  return (
    <section className="cg-agent">
      <div className="cg-agent-head">
        <ActorFace name={a.name} size={30} state={busy ? "working" : run ? "complete" : "idle"} />
        <div>
          <h3>{a.name}</h3>
          <p>
            {a.trigger}. {a.does}
          </p>
        </div>
        <Btn size="sm" onClick={go} disabled={busy} icon={<Ico d={IC.play} size={12} />}>
          {busy ? "Running" : "Run now"}
        </Btn>
      </div>
      {run && (
        <ul className="cg-agent-out">
          {run.lines.map((l, i) => (
            <li key={i} className={"is-" + (l.tone || "neutral")}>
              <span>{l.text}</span>
              {l.ref && <RefLink r={l.ref}>Open</RefLink>}
            </li>
          ))}
          <li className="cg-agent-foot">
            Ran at {run.at} on the shared records. Human approval: {a.human}
          </li>
        </ul>
      )}
    </section>
  );
}

/** Opens a record when the store's focus points at it, then clears the focus. */
export function useFocus(kind: RefKind, onFocus: (id: string) => void) {
  const s = useCleary();
  const cb = useRef(onFocus);
  cb.current = onFocus;
  useEffect(() => {
    if (s.focus && s.focus.kind === kind) {
      cb.current(s.focus.id);
      clearFocus();
      window.setTimeout(() => document.querySelector(`[data-rec="${s.focus?.id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 120);
    }
  }, [s.focus, kind]);
}

/** A document preview: a paper page drawn from the record's extracted fields. */
export function Paper({ title, lines, flags = [], sign }: { title: string; lines: [string, string, ("ok" | "missing" | "conflict")?][]; flags?: string[]; sign?: string }) {
  return (
    <div className="cg-paper" role="img" aria-label={"Preview of " + title}>
      <div className="cg-paper-sheet">
        <div className="cg-paper-head">
          <span>{title}</span>
          <small>Simulated scan</small>
        </div>
        {lines.map(([k, v, st], i) => (
          <div key={i} className={"cg-paper-row" + (st && st !== "ok" ? " is-" + st : "")}>
            <span>{k}</span>
            <span>{v || " "}</span>
          </div>
        ))}
        <div className="cg-paper-sign">
          <span>Signature</span>
          <span className={sign ? "is-signed" : "is-empty"}>{sign || ""}</span>
        </div>
        {flags.length > 0 && <div className="cg-paper-flags">{flags.length} flagged</div>}
      </div>
    </div>
  );
}

export const toneOf = (st: string): Tone =>
  ({ accepted: "ok", done: "ok", completed: "ok", approved: "ok", paid: "ok", matched: "ok", ready: "ok", occupied: "ok", Approved: "ok",
    correction: "bad", blocked: "bad", missing: "bad", rejected: "bad",
    submitted: "warn", held: "warn", review: "warn", unmatched: "warn", "awaiting-approval": "warn", complete: "warn", certification: "bad", handover: "ok",
  } as Record<string, Tone>)[st] || "neutral";

export const LABEL: Record<string, string> = {
  accepted: "Accepted", correction: "Correction required", missing: "Missing", submitted: "Awaiting review", requested: "Requested",
  blocked: "Blocked", ready: "Ready for approval", approved: "Approved (simulated payment)", held: "Held", paid: "Paid", rejected: "Rejected",
  new: "New", assigned: "Assigned", accepted_job: "Accepted", "in-progress": "In progress", "awaiting-approval": "Awaiting approval", completed: "Completed",
  done: "Signed off", complete: "Complete, awaiting sign-off", scheduled: "Scheduled",
  acquisition: "Acquisition", refurbishment: "Refurbishment", certification: "Certification blocked", handover: "Ready for handover", occupied: "Occupied",
  matched: "Matched", unmatched: "Unmatched", review: "For review",
};
