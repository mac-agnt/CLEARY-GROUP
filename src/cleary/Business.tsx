import "./pages/hero.css";
import { bizOf } from "./modules";
import Acquisitions from "./pages/Acquisitions";
import Properties from "./pages/Properties";
import Refurbishments from "./pages/Refurbishments";
import Certifications from "./pages/Certifications";
import Occupants from "./pages/Occupants";
import Finance from "./pages/Finance";
import Maintenance from "./pages/Maintenance";
import Blueprint from "./pages/Blueprint";

const PAGES = { acq: Acquisitions, props: Properties, refurb: Refurbishments, certs: Certifications, occ: Occupants, fin: Finance, maint: Maintenance, bp: Blueprint } as const;

/* Business › module › tab. The rail decides which module and tab; each module owns its tabs. */
export default function Business({ v }: { v: { biz?: string; bizTab?: string } }) {
  const m = bizOf(v.biz || "certs");
  const Page = PAGES[m.id];
  const tab = m.tabs.some((t) => t.id === v.bizTab) ? (v.bizTab as string) : m.tabs[0].id;
  return <Page key={m.id + "/" + tab} tab={tab} />;
}
