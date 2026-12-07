import { Btn, Menu } from "../components/ui";
import { ROLES, roleOf, setRole, useCleary } from "./store";
import { Ico, IC } from "./ui";
import "./cleary.css";

/* Change view: sits under the Available / Focus / Away control at the foot of the rail.
   Frontend role switching shows intended permissions; it is not production security. */
export function ChangeView() {
  const s = useCleary();
  const r = roleOf(s.role);
  return (
    <div className="cg-view">
      <Menu
        label="Change view"
        align="start"
        trigger={(open, toggle) => (
          <button type="button" className="cg-view-btn" onClick={toggle} aria-expanded={open} title="Change view">
            <Ico d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z M12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z" size={14} />
            <span>
              View as <b>{r.label}</b>
            </span>
            <Ico d="M7 10l5 5 5-5" size={12} sw={2} />
          </button>
        )}
        items={[
          ...ROLES.filter((x) => !x.portal).map((x) => ({ label: (x.id === s.role ? "✓ " : "") + x.label + " · " + x.who.split(",")[0], onSelect: () => setRole(x.id) })),
          "divider" as const,
          ...ROLES.filter((x) => x.portal).map((x) => ({ label: x.label + " · " + x.who.split(",")[0], onSelect: () => setRole(x.id) })),
        ]}
      />
    </div>
  );
}

/** Shown across the top of the workspace whenever you view it as someone other than the owner. */
export function RoleBand() {
  const s = useCleary();
  if (s.role === "owner") return null;
  const r = roleOf(s.role);
  return (
    <div className="cg-roleband" role="status">
      <Ico d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z M12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z" size={14} />
      <b>
        Viewing as {r.who}, {r.label}
      </b>
      <span>{r.scope}. Access comes from Settings › Roles and permissions.</span>
      <Btn size="sm" onClick={() => setRole("owner")} icon={<Ico d={IC.back} size={12} sw={2} />}>
        Back to Damien's view
      </Btn>
    </div>
  );
}
