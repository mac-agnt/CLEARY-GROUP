import { useState } from "react";
import { Card, Seg } from "../components/ui";
import { useCleary } from "./store";
import { LogList } from "./ui";
import "./cleary.css";

/* The operations trail: every action and agent run on the Cleary records, each opening its record. */
export default function ClearyActivity() {
  const s = useCleary();
  const kinds = ["All", "Approval", "Agent", "Reconciliation", "Maintenance", "Contractor"];
  const [k, setK] = useState("All");
  const events = s.log.filter((e) => k === "All" || e.kind === k).slice(0, 30);
  return (
    <Card title="Operations trail" meta={`${s.log.length} events today · each opens its record`}
      actions={<Seg size="sm" label="Filter" value={k} onPick={setK} items={kinds.map((x) => ({ id: x, label: x }))} />}>
      <LogList events={events} empty="No events of this kind yet." />
    </Card>
  );
}
