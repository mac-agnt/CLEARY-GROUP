import type { BizModule } from "./store";

/* The Business rail group: one row per module, its tabs nested under it. PulseLogic
   builds the rail from this list; Business.tsx renders the page. */
export const BIZ_MODULES: { id: BizModule; label: string; icon: string; tabs: { id: string; label: string }[] }[] = [
  { id: "acq", label: "Acquisitions", icon: "M3 21h18 M5 21V9l7-5 7 5v12 M9.5 21v-6h5v6",
    tabs: [{ id: "pipeline", label: "Pipeline" }, { id: "analysis", label: "Deal analysis" }, { id: "dd", label: "Due diligence" }, { id: "vehicles", label: "Ownership vehicles" }] },
  { id: "props", label: "Properties", icon: "M4 20V8.5L12 4l8 4.5V20 M4 20h16 M9 20v-5h6v5 M8.5 10.5h1 M14.5 10.5h1",
    tabs: [{ id: "portfolio", label: "Portfolio" }, { id: "register", label: "Property register" }, { id: "handover", label: "Handover" }, { id: "performance", label: "Performance" }] },
  { id: "refurb", label: "Refurbishments", icon: "M14.5 5.5l4 4 M4 20l6.2-1.6L19.5 9a2.8 2.8 0 0 0-4-4L6.1 14.3 4 20Z",
    tabs: [{ id: "projects", label: "Projects" }, { id: "schedule", label: "Schedule" }, { id: "contractors", label: "Contractors" }, { id: "budgets", label: "Budgets" }, { id: "signoff", label: "Work sign-off" }] },
  { id: "certs", label: "Certifications", icon: "M7 3.5h7l4 4V20.5H7z M14 3.5v4h4 M9.5 14l2 2 3.5-4",
    tabs: [{ id: "readiness", label: "Readiness" }, { id: "register", label: "Certificate register" }, { id: "review", label: "Review inbox" }, { id: "requests", label: "Contractor requests" }, { id: "packs", label: "Completion packs" }, { id: "engineers", label: "Engineer access" }] },
  { id: "occ", label: "Occupants", icon: "M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z M3 19.5c.8-2.9 3.2-4.5 6-4.5s5.2 1.6 6 4.5 M16 11a2.6 2.6 0 1 0 0-5.2 M17.5 15.2c1.9.5 3 1.9 3.5 4.3",
    tabs: [{ id: "directory", label: "Directory" }, { id: "enquiries", label: "Enquiries & viewings" }, { id: "agreements", label: "Agreements" }, { id: "movein", label: "Move-ins" }] },
  { id: "fin", label: "Rent & Finance", icon: "M3.5 7h17v10h-17z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M6.5 10v4 M17.5 10v4",
    tabs: [{ id: "collection", label: "Rent collection" }, { id: "recon", label: "Bank reconciliation" }, { id: "balances", label: "Outstanding balances" }, { id: "invoices", label: "Contractor invoices" }, { id: "cash", label: "Cash overview" }] },
  { id: "maint", label: "Maintenance", icon: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.4-.6-.6-2.4 2.4-2.4Z",
    tabs: [{ id: "live", label: "Live jobs" }, { id: "dispatch", label: "Dispatch" }, { id: "approvals", label: "Approvals" }, { id: "planned", label: "Planned maintenance" }] },
  { id: "bp", label: "Blueprint", icon: "M4 6.5 12 3l8 3.5-8 3.5L4 6.5Z M7 8.2V13c0 1.6 2.2 3 5 3s5-1.4 5-3V8.2 M20 6.5v6",
    tabs: [{ id: "members", label: "Members" }, { id: "mastermind", label: "Mastermind" }, { id: "resources", label: "Resources" }, { id: "deals", label: "Deal discussions" }] },
];
export const bizOf = (id: string) => BIZ_MODULES.find((m) => m.id === id) || BIZ_MODULES[0];
