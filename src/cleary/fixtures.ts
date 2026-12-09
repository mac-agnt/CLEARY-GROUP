import type {
  Acquisition, Agreement, Applicant, BankAccount, Cert, Contract, Contractor, Deal, Engineer, HandoverItem, Invoice, Job, LogEvent,
  Member, Obligation, Occupant, Project, ProjectTask, Property, Resource, Session, State, Txn, Unit, Reminder,
} from "./types";

/* Cleary Group demo fixtures. Everything here is illustrative demonstration data:
   properties, people (other than Damien Cleary), accounts, contractors and figures
   are fictional. The demo date is Monday 7 December 2026. */

export const DEMO_DATE = "2026-12-07";
export const DEMO_DAY = "Mon 7 Dec 2026";

/* Illustrative photography (Unsplash, free licence). Not Cleary Group buildings. */
export const PHOTOS: Record<string, string> = {
  terrace: "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=900&q=70",
  brick: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=70",
  courtyard: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=70",
  mews: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=70",
  refurb: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=70",
  site: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=70",
  office: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=70",
  warehouse: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=70",
  house: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=900&q=70",
  stores: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=70",
  kitchen: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=70",
  room: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=70",
  tap: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=900&q=70",
  roof: "https://images.unsplash.com/photo-1632759145351-1d592919f522?auto=format&fit=crop&w=900&q=70",
};

/* Fictional demo staff. Only Damien Cleary is a real persona. */
export const PEOPLE = {
  owner: { name: "Damien Cleary", role: "Group owner" },
  ops: { name: "Aoife Brennan", role: "Operations manager" },
  pm: { name: "Ciarán Doyle", role: "Project manager" },
  accounts: { name: "Niamh Kavanagh", role: "Accounts" },
  kobe: { name: "Sinéad Murphy", role: "Kobe Living manager" },
  maint: { name: "Paddy Walsh", role: "Maintenance" },
  plumber: { name: "Tomás Byrne", role: "Maintenance, plumbing" },
  certifier: { name: "Eoin Fitzgerald", role: "Assigned certifier (external)" },
};

export const DIVISIONS = [
  { id: "all", label: "All businesses" },
  { id: "acq", label: "Property acquisitions" },
  { id: "refurb", label: "Refurbishment" },
  { id: "kobe", label: "Kobe Living" },
  { id: "blueprint", label: "Real Estate Blueprint" },
] as const;

const properties: Property[] = [
  { id: "p-riv", name: "Riverside House", town: "Kilkenny", county: "Kilkenny", vehicle: "Vehicle A", division: "kobe", stage: "occupied", units: 6, account: "acc-a", rentPerUnit: 800, photo: PHOTOS.terrace, manager: PEOPLE.kobe.name, acquired: "Mar 2023" },
  { id: "p-oak", name: "Oak Court", town: "Carlow", county: "Carlow", vehicle: "Vehicle A", division: "kobe", stage: "occupied", units: 6, account: "acc-a", rentPerUnit: 800, photo: PHOTOS.brick, manager: PEOPLE.kobe.name, acquired: "Sep 2023" },
  { id: "p-mill", name: "Mill House", town: "Enniscorthy", county: "Wexford", vehicle: "Vehicle B", division: "kobe", stage: "occupied", units: 6, account: "acc-b", rentPerUnit: 800, photo: PHOTOS.courtyard, manager: PEOPLE.kobe.name, acquired: "Feb 2024" },
  { id: "p-mews", name: "The Mews", town: "Waterford", county: "Waterford", vehicle: "Vehicle C", division: "kobe", stage: "occupied", units: 6, account: "acc-c", rentPerUnit: 800, photo: PHOTOS.mews, manager: PEOPLE.kobe.name, acquired: "Jul 2024" },
  { id: "p-carlow", name: "Carlow House", town: "Carlow", county: "Carlow", vehicle: "Vehicle B", division: "refurb", stage: "certification", units: 10, account: "acc-b", rentPerUnit: 1000, forecastMonthly: 10000, plannedOccupation: "2026-11-09", photo: PHOTOS.refurb, manager: PEOPLE.pm.name, acquired: "Jan 2026", note: "Refurbishment complete. Occupation blocked until certificate gates are met." },
  { id: "p-market", name: "Market Court", town: "Kilkenny", county: "Kilkenny", vehicle: "Vehicle C", division: "refurb", stage: "refurbishment", units: 8, account: "acc-c", rentPerUnit: 800, forecastMonthly: 6400, plannedOccupation: "2027-03-15", photo: PHOTOS.site, manager: PEOPLE.pm.name, acquired: "May 2026" },
];

/* Payment reference codes: building code, unit, initials. Riverside House Apt 3, Emma Kelly
   pays with RVH-APT3-EK, so the bank line names the room even when the payer is a parent. */
export const PROP_CODE: Record<string, string> = { "p-riv": "RVH", "p-oak": "OKC", "p-mill": "MLH", "p-mews": "MEW", "p-carlow": "CLH", "p-market": "MKC" };
export const payRefOf = (pid: string, unit: string, name: string) =>
  `${PROP_CODE[pid] || "CG"}-${unit.replace(/^Apt\s*/i, "APT").replace(/^Room\s*/i, "RM").replace(/^Unit\s*/i, "U").toUpperCase()}-${name.split(" ").map((w) => w.replace(/[^A-Za-zÀ-ÿ]/g, "")[0] || "").join("").toUpperCase()}`;
const mask = (n: number) => `IE·· ···· ${String(3000 + n * 277).slice(-4)}`;
/* Rent paid by someone other than the occupant (a parent), matched on the paying account. */
const PAID_BY: Record<number, { name: string; ref: string }> = {
  5: { name: "ORLA BYRNE", ref: "BOI 365 TRANSFER" },
  10: { name: "M HAYES", ref: "RENT" },
  16: { name: "PJ BARRY", ref: "REVOLUT TRANSFER" },
};

const FIRST = ["Emma", "Ciara", "Conor", "Aisling", "Mark", "Orla", "Darragh", "Fiona", "Kevin", "Gráinne", "Rory", "Laura", "Seán", "Siobhán", "Patrick", "Eimear", "Liam", "Clodagh", "Niall", "Róisín", "Brian", "Sarah", "Cathal", "Méabh"];
const LAST = ["Kelly", "Nolan", "Power", "Daly", "Healy", "Byrne", "Quinn", "Moran", "Lynch", "Ryan", "Hayes", "Kinsella", "O'Connor", "O'Connor", "Dunphy", "Foley", "Barry", "Kehoe", "Doran", "Phelan", "Tobin", "Walsh", "Brennan", "Furlong"];

const units: Unit[] = [];
const occupants: Occupant[] = [];
const agreements: Agreement[] = [];
const obligations: Obligation[] = [];

/* Occupant n (0-23) lives in property n/6, apartment n%6 + 1. Riverside and Mill House let on
   tenancies; Oak Court and The Mews are shared houses on licence agreements. */
const occupied = ["p-riv", "p-oak", "p-mill", "p-mews"];
const specialName: Record<number, [string, string]> = {
  2: ["Emma", "Kelly"], // Riverside Apt 3: reports the leaking tap
  3: ["Ciara", "Nolan"], // Riverside Apt 4: part paid
  7: ["Siobhán", "O'Connor"], // Oak Court Apt 2: paid; shares a surname with Seán
  13: ["Darragh", "Quinn"], // Mill House Apt 2: unpaid, says he paid
  21: ["Seán", "O'Connor"], // The Mews Apt 4: unpaid in ledger, unmatched €800 in Account C
};
for (let n = 0; n < 24; n++) {
  const pid = occupied[Math.floor(n / 6)];
  const apt = (n % 6) + 1;
  const uid = `u-${pid.slice(2)}-${apt}`;
  const oid = `o-${n + 1}`;
  const [f, l] = specialName[n] || [FIRST[n], LAST[n]];
  const licence = pid === "p-oak" || pid === "p-mews";
  const p = properties.find((x) => x.id === pid)!;
  const label = (licence ? "Room " : "Apt ") + apt;
  units.push({ id: uid, propertyId: pid, label, occupantId: oid, beds: licence ? 1 : apt % 3 === 0 ? 2 : 1 });
  occupants.push({
    id: oid, name: `${f} ${l}`, unitId: uid, propertyId: pid, agreementId: `ag-${n + 1}`,
    phone: `+353 8${(n % 7) + 3} ${String(410 + n * 37).padStart(3, "0")} ${String(1200 + n * 211).slice(-4)}`,
    since: ["Apr 2024", "Jun 2024", "Sep 2024", "Jan 2025", "May 2025", "Aug 2025"][n % 6],
    payRef: payRefOf(pid, label, `${f} ${l}`),
    payerAccounts: [{ iban: mask(n), name: PAID_BY[n]?.name || `${f} ${l}`.toUpperCase(), months: ["Sep", "Oct", "Nov"] }],
    messages: [],
  });
  agreements.push({
    id: `ag-${n + 1}`, occupantId: oid, type: licence ? "Licence" : "Tenancy",
    start: ["2024-04-01", "2024-06-01", "2024-09-01", "2025-01-01", "2025-05-01", "2025-08-01"][n % 6],
    review: ["2027-04-01", "2027-06-01", "2026-12-31", "2027-01-01", "2027-05-01", "2027-02-01"][n % 6],
    rent: 800, dueDay: 1, deposit: n === 19 ? "Pending" : "Held", depositAmount: 800,
    doc: `${licence ? "Licence" : "Tenancy"} agreement, ${p.name} ${licence ? "Room" : "Apt"} ${apt}.pdf`,
  });
  obligations.push({
    id: `ob-${n + 1}`, occupantId: oid, propertyId: pid, unitId: uid, account: p.account!, period: "Dec 2026", due: "2026-12-01", amount: 800,
    disputed: n === 13 ? "Occupant says payment was sent on 5 Dec from a new bank. Not yet seen in Account B." : undefined,
  });
}
// Carlow House and Market Court units (vacant, pending occupation).
for (let i = 1; i <= 10; i++) units.push({ id: `u-carlow-${i}`, propertyId: "p-carlow", label: "Unit " + i, beds: i % 4 === 0 ? 2 : 1 });
for (let i = 1; i <= 8; i++) units.push({ id: `u-market-${i}`, propertyId: "p-market", label: "Unit " + i, beds: 1 });

occupants[2].messages = [{ at: "2 Dec, 18:20", from: "Emma Kelly", text: "Thanks for sorting the hall light so quickly." }];
occupants[13].messages = [{ at: "5 Dec, 21:04", from: "Darragh Quinn", text: "Rent sent this evening from my new bank account, sorry for the delay." }];

const accounts: BankAccount[] = [
  { id: "acc-a", label: "Account A", vehicle: "Vehicle A", iban: "IE·· ···· 4417" },
  { id: "acc-b", label: "Account B", vehicle: "Vehicle B", iban: "IE·· ···· 0932" },
  { id: "acc-c", label: "Account C", vehicle: "Vehicle C", iban: "IE·· ···· 2758" },
];

/* December receipts: 21 paid in full, Ciara Nolan part paid (€400), Darragh Quinn and Seán O'Connor
   unpaid in the ledger. Account C holds one €800 credit that nothing has been matched to yet. */
const txns: Txn[] = [];
obligations.forEach((ob, i) => {
  const o = occupants[i];
  if (i === 13 || i === 21) return;
  const amount = i === 3 ? 400 : 800;
  const day = 1 + (i % 4);
  const by = PAID_BY[i];
  txns.push({
    id: `tx-${i + 1}`, account: ob.account, date: `2026-12-0${day}`, amount,
    ref: by ? by.ref : `${o.payRef} DEC`,
    payer: by ? by.name : o.name.toUpperCase(), fromIban: o.payerAccounts[0].iban, matchedBy: by ? "account" : "reference",
    status: "matched", allocations: [{ obligationId: ob.id, amount }],
  });
});
txns.push({
  id: "tx-unm", account: "acc-c", date: "2026-12-04", amount: 800, ref: "S OCONNOR RENT", payer: "S O CONNOR", fromIban: "IE·· ···· 3390", status: "unmatched", allocations: [],
  suggestions: [
    { obligationId: "ob-22", confidence: 92, reason: "Amount and month match. Seán O'Connor, The Mews Room 4, pays into Account C and has December outstanding. No reference code: his is MEW-RM4-SO" },
    { obligationId: "ob-8", confidence: 11, reason: "Surname matches Siobhán O'Connor, Oak Court Room 2, but she pays into Account A and December is already settled." },
  ],
  warning: "No reference code, and account ···· 3390 has never paid rent before. Two occupants share the surname O'Connor. Not matched automatically.",
});

const reminders: Reminder[] = [
  { id: "rm-4", obligationId: "ob-4", stage: "Friendly reminder", status: "scheduled", at: "8 Dec, 09:00", note: "Balance of €400 for December. Recheck runs before it goes." },
  { id: "rm-14", obligationId: "ob-14", stage: "Second reminder", status: "prepared", at: "8 Dec, 09:00", note: "Occupant says payment was sent. Held for human review because the payment is disputed.", needsApproval: true },
  { id: "rm-22", obligationId: "ob-22", stage: "Friendly reminder", status: "scheduled", at: "8 Dec, 09:00", note: "December rent of €800 not yet allocated. Recheck runs before it goes." },
];

const contractors: Contractor[] = [
  { id: "c-bright", name: "Brightwater Fire Systems", trade: "Fire detection and alarms", contact: "Declan Ryan", phone: "+353 59 913 4402", rating: "Reliable, slow on paperwork" },
  { id: "c-north", name: "Northline Electrical", trade: "Electrical", contact: "Gráinne Lynch", phone: "+353 56 776 2190", rating: "Strong" },
  { id: "c-key", name: "Keystone Builders", trade: "Main contractor", contact: "Mick Dooley", phone: "+353 59 914 8871", rating: "Strong" },
  { id: "c-slaney", name: "Slaney Plumbing & Heating", trade: "Plumbing and heating", contact: "Colm Hogan", phone: "+353 53 923 5561", rating: "Strong" },
  { id: "c-barrow", name: "Barrow Roofing", trade: "Roofing", contact: "Jim Nolan", phone: "+353 59 972 3318", rating: "New supplier" },
  { id: "c-air", name: "Airflow Mechanical", trade: "Ventilation", contact: "Karen Mahon", phone: "+353 51 879 4410", rating: "Late on documents" },
];

/* Engineers who check the evidence file. Each signs in to Pulse and sees only their own
   disciplines on their own projects, instead of a OneDrive, a Dropbox and a WhatsApp group. */
const engineers: Engineer[] = [
  { id: "eng-eoin", name: "Eoin Fitzgerald", firm: "Fitzgerald Consulting Engineers", role: "Assigned certifier", disciplines: ["Fire", "Structural", "Electrical", "Mechanical"], projects: ["pr-carlow", "pr-market"], username: "eoin.fitzgerald", lastVisit: "4 Dec", was: "His own Google Drive" },
  { id: "eng-hugh", name: "Hugh Brophy", firm: "Brophy Fire Engineering", role: "Fire safety consultant", disciplines: ["Fire"], projects: ["pr-carlow", "pr-market"], username: "hugh.brophy", lastVisit: "1 Dec", was: "A shared OneDrive folder" },
  { id: "eng-orla", name: "Orla Dempsey", firm: "Dempsey Structural", role: "Structural engineer", disciplines: ["Structural"], projects: ["pr-carlow", "pr-market"], username: "orla.dempsey", lastVisit: "28 Nov", was: "A Dropbox folder and WhatsApp" },
];

/* Contracts with their agreed stage payments. Every invoice is checked against what is left. */
const contracts: Contract[] = [
  { id: "ct-north", contractorId: "c-north", projectId: "pr-market", propertyId: "p-market", title: "Market Court electrical package", value: 30000, signed: "18 Aug 2026", doc: "Northline Electrical contract, Market Court.pdf",
    stages: [
      { id: "s1", label: "First fix wiring and containment", amount: 8000, invoice: "NE-2204", status: "paid" },
      { id: "s2", label: "Second fix, sockets and switches", amount: 6000, invoice: "NE-2250", status: "paid" },
      { id: "s3", label: "Distribution, lighting and final testing", amount: 10000, invoice: "NE-2291", status: "invoiced" },
      { id: "s4", label: "Certification and snag close-out", amount: 6000, status: "due" },
    ] },
  { id: "ct-bright", contractorId: "c-bright", projectId: "pr-carlow", propertyId: "p-carlow", title: "Carlow House fire detection and alarm", value: 24000, signed: "4 Aug 2026", doc: "Brightwater Fire Systems contract, Carlow House.pdf",
    stages: [
      { id: "s1", label: "Design and first fix", amount: 7200, invoice: "BFS-1102", status: "paid" },
      { id: "s2", label: "Second fix and devices", amount: 7200, invoice: "BFS-1139", status: "paid" },
      { id: "s3", label: "Commissioning", amount: 6000, invoice: "BFS-1160", status: "paid" },
      { id: "s4", label: "Certificate and handover (final)", amount: 3600, invoice: "BFS-1187", status: "invoiced" },
    ] },
  { id: "ct-slaney", contractorId: "c-slaney", projectId: "pr-market", propertyId: "p-market", title: "Market Court plumbing and heating", value: 18600, signed: "25 Aug 2026", doc: "Slaney Plumbing contract, Market Court.pdf",
    stages: [
      { id: "s1", label: "First fix plumbing", amount: 6200, invoice: "SPH-0412", status: "paid" },
      { id: "s2", label: "Second fix plumbing", amount: 7400, status: "due" },
      { id: "s3", label: "Heating commissioning", amount: 5000, status: "due" },
    ] },
];

const okFields = (pairs: [string, string][]): [string, string, "ok"][] => pairs.map(([k, v]) => [k, v, "ok"]);
const accepted = (id: string, type: string, contractorId: string, file: string, at: string, discipline: Cert["discipline"]): Cert => ({
  id, propertyId: "p-carlow", type, contractorId, discipline,
  requirements: ["Correct building address", "Signed by a competent person", "Dates consistent", "Scope matches the works"],
  requested: "2026-09-28", due: "2026-10-30", status: "accepted", reviewer: PEOPLE.certifier.name, acceptedAt: at,
  reminders: [{ at: "28 Sep", how: "Email", note: "Requirement sent with the works order." }],
  versions: [{ v: 1, fileName: file, uploadedAt: at, by: contractors.find((c) => c.id === contractorId)!.contact, confidence: 96,
    fields: okFields([["Property address", "Carlow House, whole building"], ["Signatory", "Named, signed"], ["Issue date", at]]), issues: [] }],
});

const certs: Cert[] = [
  accepted("cert-elec", "Electrical installation completion certificate", "c-north", "Carlow House electrical completion.pdf", "24 Oct 2026", "Electrical"),
  accepted("cert-heat", "Heating system commissioning record", "c-slaney", "Heating commissioning record.pdf", "27 Oct 2026", "Mechanical"),
  accepted("cert-plumb", "Plumbing and drainage completion", "c-slaney", "Plumbing and drainage completion.pdf", "27 Oct 2026", "Mechanical"),
  {
    id: "cert-fire", propertyId: "p-carlow", type: "Fire detection and alarm completion certificate", contractorId: "c-bright", discipline: "Fire",
    requirements: ["Correct building address (whole building)", "System category stated", "Commissioning date on or before signature date", "Signed by a competent person", "Device schedule attached", "Drawing references match this building", "Contractor registration reference"],
    requested: "2026-09-28", due: "2026-10-30", status: "correction", reviewer: PEOPLE.certifier.name, invoiceId: "inv-bright",
    promised: "2026-12-09", nextFollowUp: "8 Dec, 10:00",
    correction: { at: "20 Nov 2026, 14:12", auto: true, note: "Please reissue the fire detection and alarm completion certificate for Carlow House:\n1. Address names one unit. The requirement is the whole building.\n2. System category is blank.\n3. Commissioning date (14 Nov) is after the signature date (12 Nov).\n4. Signature block on page 2 is empty.\n5. Drawing reference FD-3254 is a Market Court drawing. Carlow House drawings are CH-FD-01 to CH-FD-06." },
    reminders: [
      { at: "28 Sep", how: "Email", note: "Requirement sent with the works order." },
      { at: "23 Oct", how: "Email", note: "Reminder: due 30 Oct." },
      { at: "20 Nov", how: "Email (automatic)", note: "Version 1 failed five requirements. Returned to Declan automatically with the list; not filed." },
      { at: "1 Dec", how: "Phone", note: "Declan promised a corrected version by 9 Dec." },
    ],
    versions: [{
      v: 1, fileName: "BFS fire alarm cert Carlow v1.pdf", uploadedAt: "20 Nov 2026", by: "Declan Ryan", confidence: 71,
      fields: [
        ["Property address", "Carlow House, Unit 2", "conflict"],
        ["System type", "Fire detection and alarm", "ok"],
        ["System category", "", "missing"],
        ["Commissioning date", "14 Nov 2026", "conflict"],
        ["Signature date", "12 Nov 2026", "conflict"],
        ["Signatory", "Page 2 signature block empty", "missing"],
        ["Device schedule", "Attached, 46 devices", "ok"],
        ["Drawing reference", "FD-3254 (a Market Court drawing)", "conflict"],
        ["Registration reference", "Stated", "ok"],
      ],
      issues: [
        "Address names one unit. The requirement is the whole building.",
        "System category is blank.",
        "Commissioning date (14 Nov) is after the signature date (12 Nov).",
        "Signature block on page 2 is empty.",
        "Drawing reference FD-3254 is a Market Court drawing. Carlow House drawings are CH-FD-01 to CH-FD-06.",
      ],
    }],
  },
  {
    id: "cert-mkt-emlight", propertyId: "p-market", type: "Emergency lighting test certificate, floors 1 and 2", contractorId: "c-north", discipline: "Fire",
    requirements: ["Correct building address (whole floors named)", "Signed by a competent person", "Test duration of at least three hours recorded", "Drawing references match this building", "Dates consistent"],
    requested: "2026-11-10", due: "2026-12-12", status: "submitted", reviewer: PEOPLE.certifier.name,
    reminders: [{ at: "10 Nov", how: "Email", note: "Requirement sent with the works order." }],
    versions: [{ v: 1, fileName: "Northline emergency lighting test, Market Court F1-F2.pdf", uploadedAt: "5 Dec 2026", by: "Gráinne Lynch", confidence: 95,
      fields: okFields([["Property address", "Market Court, floors 1 and 2"], ["Signatory", "Named, signed"], ["Test duration", "3 hours"], ["Drawing reference", "MKC-EL-02 (Market Court)"], ["Test date", "3 Dec 2026"]]), issues: [] }],
  },
  accepted("cert-emlight", "Emergency lighting completion certificate", "c-north", "Emergency lighting completion.pdf", "24 Oct 2026", "Fire"),
  accepted("cert-struct", "Structural engineer's sign-off letter", "c-key", "Structural sign-off letter.pdf", "2 Oct 2026", "Structural"),
  accepted("cert-glaze", "Glazing and window performance declaration", "c-key", "Window performance declaration.pdf", "16 Oct 2026", "Structural"),
  {
    id: "cert-vent", propertyId: "p-carlow", type: "Ventilation commissioning record", contractorId: "c-air", discipline: "Mechanical",
    requirements: ["Correct building address (whole building)", "Flow rates recorded per room", "Signed by a competent person", "Dates consistent"],
    requested: "2026-09-28", due: "2026-10-30", status: "missing", reviewer: PEOPLE.certifier.name,
    promised: "2026-12-05", nextFollowUp: "8 Dec, 09:30",
    reminders: [
      { at: "28 Sep", how: "Email", note: "Requirement sent with the works order." },
      { at: "2 Nov", how: "Email", note: "Overdue since 30 Oct." },
      { at: "16 Nov", how: "WhatsApp", note: "Karen said the engineer's visit was rescheduled." },
      { at: "30 Nov", how: "Phone", note: "Promised for Friday 5 Dec. Not received." },
    ],
    versions: [],
  },
];

const handover: Record<string, HandoverItem[]> = {
  "p-carlow": [
    { id: "h-clean", label: "Builders' clean signed off", owner: PEOPLE.kobe.name, done: true },
    { id: "h-inventory", label: "Inventory and condition photos per unit", owner: PEOPLE.kobe.name, done: true },
    { id: "h-utilities", label: "Utilities transferred and meters read", owner: PEOPLE.ops.name, done: true },
    { id: "h-insurance", label: "Occupied-building insurance confirmed", owner: PEOPLE.ops.name, done: false },
    { id: "h-keys", label: "Keys and fobs issued to Kobe Living", owner: PEOPLE.pm.name, done: false },
    { id: "h-welcome", label: "Welcome pack and house rules printed", owner: PEOPLE.kobe.name, done: false },
  ],
};

const projects: Project[] = [
  { id: "pr-market", propertyId: "p-market", name: "Market Court refurbishment", stage: "Second fix", start: "2026-09-01", planned: "2027-02-26", budget: 420000, committed: 318500, approved: 241200, pm: PEOPLE.pm.name, contingency: 0.08 },
  { id: "pr-carlow", propertyId: "p-carlow", name: "Carlow House refurbishment", stage: "Certification", start: "2026-03-02", planned: "2026-10-30", budget: 365000, committed: 352800, approved: 343200, pm: PEOPLE.pm.name, contingency: 0.08 },
];

const T = (t: Partial<ProjectTask> & Pick<ProjectTask, "id" | "projectId" | "phase" | "label" | "start" | "end" | "status">): ProjectTask =>
  ({ dependsOn: [], evidence: [], audit: [], ...t });
const tasks: ProjectTask[] = [
  T({ id: "t-mc-strip", projectId: "pr-market", phase: "Strip-out", label: "Strip-out and skips", contractorId: "c-key", start: "2026-09-01", end: "2026-09-25", status: "done", evidence: ["Waste dockets.pdf"], signedOff: { by: PEOPLE.pm.name, at: "25 Sep 2026" } }),
  T({ id: "t-mc-struct", projectId: "pr-market", phase: "Structural works", label: "Steel and floor repairs", contractorId: "c-key", start: "2026-09-28", end: "2026-10-30", status: "done", dependsOn: ["t-mc-strip"], evidence: ["Engineer site note.pdf"], signedOff: { by: PEOPLE.pm.name, at: "30 Oct 2026" } }),
  T({ id: "t-mc-dist", projectId: "pr-market", phase: "Electrical works", label: "Electrical distribution", contractorId: "c-north", start: "2026-11-02", end: "2026-11-20", status: "done", dependsOn: ["t-mc-struct"], evidence: ["Distribution board photos (4)", "Circuit schedule.pdf"], signedOff: { by: PEOPLE.pm.name, at: "24 Nov 2026" }, invoiceLine: "il-1",
    audit: [{ at: "24 Nov, 16:10", text: "Signed off by Ciarán Doyle with circuit schedule and photos." }] }),
  T({ id: "t-mc-light", projectId: "pr-market", phase: "Electrical works", label: "Lighting installation", contractorId: "c-north", start: "2026-11-16", end: "2026-12-04", status: "complete", dependsOn: ["t-mc-dist"], evidence: ["Lighting layout as installed.pdf", "Photos, units 1 to 8 (12)"], invoiceLine: "il-2",
    audit: [{ at: "4 Dec, 15:42", text: "Northline marked complete and uploaded layout and photos." }] }),
  T({ id: "t-mc-test", projectId: "pr-market", phase: "Electrical works", label: "Final testing", contractorId: "c-north", start: "2026-12-01", end: "2026-12-04", status: "complete", dependsOn: ["t-mc-light"], evidence: [], needsEvidence: "Electrical test results", invoiceLine: "il-3",
    audit: [{ at: "4 Dec, 16:05", text: "Northline marked complete. Test results not attached." }] }),
  T({ id: "t-mc-plumb", projectId: "pr-market", phase: "Plumbing", label: "Second-fix plumbing", contractorId: "c-slaney", start: "2026-11-23", end: "2026-12-18", status: "in-progress", dependsOn: ["t-mc-struct"] }),
  T({ id: "t-mc-fire", projectId: "pr-market", phase: "Fire systems", label: "Fire detection install", contractorId: "c-bright", start: "2026-12-14", end: "2027-01-15", status: "scheduled", dependsOn: ["t-mc-dist"] }),
  T({ id: "t-mc-finish", projectId: "pr-market", phase: "Finishing", label: "Decoration, floors, kitchens", contractorId: "c-key", start: "2027-01-11", end: "2027-02-05", status: "scheduled", dependsOn: ["t-mc-plumb", "t-mc-fire"] }),
  T({ id: "t-mc-insp", projectId: "pr-market", phase: "Inspection", label: "Snagging and engineer inspection", start: "2027-02-08", end: "2027-02-12", status: "scheduled", dependsOn: ["t-mc-finish"] }),
  T({ id: "t-mc-cert", projectId: "pr-market", phase: "Certification", label: "Certificates and completion pack", start: "2027-02-08", end: "2027-02-22", status: "scheduled", dependsOn: ["t-mc-insp"] }),
  T({ id: "t-mc-hand", projectId: "pr-market", phase: "Handover", label: "Handover to Kobe Living", start: "2027-02-23", end: "2027-02-26", status: "scheduled", dependsOn: ["t-mc-cert"] }),
  T({ id: "t-cw-works", projectId: "pr-carlow", phase: "Finishing", label: "All works complete", contractorId: "c-key", start: "2026-03-02", end: "2026-10-23", status: "done", evidence: ["Practical completion note.pdf"], signedOff: { by: PEOPLE.pm.name, at: "23 Oct 2026" } }),
  T({ id: "t-cw-fire", projectId: "pr-carlow", phase: "Fire systems", label: "Fire detection and alarm", contractorId: "c-bright", start: "2026-08-17", end: "2026-10-16", status: "done", evidence: ["Device photos (46)"], signedOff: { by: PEOPLE.pm.name, at: "16 Oct 2026" }, invoiceLine: "il-b1" }),
  T({ id: "t-cw-cert", projectId: "pr-carlow", phase: "Certification", label: "Certificates and completion pack", start: "2026-10-19", end: "2026-10-30", status: "blocked", dependsOn: ["t-cw-works"] }),
  T({ id: "t-cw-hand", projectId: "pr-carlow", phase: "Handover", label: "Handover to Kobe Living", start: "2026-11-02", end: "2026-11-06", status: "blocked", dependsOn: ["t-cw-cert"] }),
];

const invoices: Invoice[] = [
  {
    id: "inv-north", number: "NE-2291", contractorId: "c-north", propertyId: "p-market", projectId: "pr-market", amount: 10000, received: "5 Dec 2026",
    lines: [
      { id: "il-1", label: "Electrical distribution", amount: 4000, taskId: "t-mc-dist" },
      { id: "il-2", label: "Lighting installation", amount: 3500, taskId: "t-mc-light" },
      { id: "il-3", label: "Final testing", amount: 2500, taskId: "t-mc-test" },
    ],
    certIds: [], status: "blocked",
    history: [{ at: "5 Dec, 11:20", by: "Project Control", text: "Invoice received by email and linked to three Market Court tasks. Two have no sign-off." }],
  },
  {
    id: "inv-bright", number: "BFS-1187", contractorId: "c-bright", propertyId: "p-carlow", projectId: "pr-carlow", amount: 4800, received: "21 Nov 2026",
    lines: [{ id: "il-b1", label: "Fire detection and alarm, final payment", amount: 4800, taskId: "t-cw-fire" }],
    certIds: ["cert-fire"], status: "held", final: true,
    history: [{ at: "21 Nov, 09:05", by: "Project Control", text: "Final invoice held: payable once the fire certificate is accepted, subject to contract terms." }],
  },
  {
    id: "inv-slaney", number: "SPH-0412", contractorId: "c-slaney", propertyId: "p-market", projectId: "pr-market", amount: 6200, received: "28 Nov 2026",
    lines: [{ id: "il-s1", label: "First-fix plumbing", amount: 6200, taskId: "t-mc-struct" }],
    certIds: [], status: "paid",
    history: [{ at: "1 Dec, 15:30", by: PEOPLE.owner.name, text: "Approved for payment with signed-off works." }],
    approval: { by: PEOPLE.owner.name, at: "1 Dec 2026, 15:30", reason: "Works signed off by Ciarán Doyle on 30 Oct." },
  },
];

const jobs: Job[] = [
  {
    id: "mj-roof", title: "Roof repair quotation", propertyId: "p-mill", trade: "Roofing", priority: "Urgent", status: "awaiting-approval",
    estimate: 15000, report: "Slipped slates and failed valley flashing over Apt 5 and 6. Temporary cover fitted after Storm Bert.", photo: PHOTOS.roof,
    reportedAt: "2 Dec 2026", quoteFrom: "c-barrow", approvalNeeded: true, worker: "Barrow Roofing", evidence: ["Barrow Roofing quotation Q-118.pdf", "Drone survey photos (9)"],
    comms: [{ at: "2 Dec", who: "Paddy Walsh", text: "Temporary cover on. Dry inside for now." }],
  },
  {
    id: "mj-boiler", title: "Boiler losing pressure", propertyId: "p-oak", unitId: "u-oak-5", occupantId: "o-11", trade: "Plumbing", priority: "Routine", status: "accepted",
    worker: "Tomás Byrne", estimate: 60, report: "Boiler pressure drops overnight, heating cuts out in the morning.", photo: PHOTOS.kitchen,
    reportedAt: "6 Dec 2026", evidence: [], comms: [{ at: "6 Dec", who: "Tomás Byrne", text: "Accepted. Calling tomorrow at 11:00." }],
  },
  {
    id: "mj-light", title: "Stairwell light out", propertyId: "p-riv", trade: "Electrical", priority: "Routine", status: "assigned", worker: "Paddy Walsh",
    estimate: 25, report: "Light on the second-floor landing is out.", photo: PHOTOS.terrace, reportedAt: "7 Dec 2026", evidence: [],
    comms: [{ at: "07:12", who: "Pulse", text: "Assigned automatically to Paddy Walsh: electrical, nearest, two jobs today. Notification sent to his phone." }],
  },
  {
    id: "mj-fan", title: "Extractor fan pull cord", propertyId: "p-mews", unitId: "u-mews-2", occupantId: "o-20", trade: "General", priority: "Routine", status: "completed",
    worker: "Paddy Walsh", estimate: 40, cost: 38, materials: "Pull-cord switch", report: "Bathroom fan cord snapped.", photo: PHOTOS.room, reportedAt: "4 Dec 2026",
    approval: { mode: "policy", by: "Routine repair policy (up to €100)", at: "4 Dec 2026, 14:10" }, evidence: ["Completion photo"],
    comms: [{ at: "4 Dec", who: "Pulse", text: "Occupant told the repair is done." }],
  },
];

const acqs: Acquisition[] = [
  { id: "acq-station", name: "Station Road House", town: "Thomastown", stage: "Legal Review", price: 640000, costs: 48000, refurb: 290000, contingency: 0.1, rent: 7200, opex: 1650, units: 9, vehicle: "Vehicle B", note: "Vacant former guesthouse. Contracts with solicitor.", photo: PHOTOS.house,
    dd: [
      { label: "Title and legal documentation", status: "done", note: "Solicitor's report received 2 Dec." },
      { label: "Measured and condition survey", status: "done", note: "No structural issues. Roof at end of life." },
      { label: "Planning history check", status: "done", note: "Change of use permitted 2019." },
      { label: "Financing", status: "done", note: "Facility approved in principle, Vehicle B." },
      { label: "Estimated compliance requirements", status: "open", note: "Engineer to confirm fire and ventilation scope." },
      { label: "Outstanding conditions", status: "open", note: "Vendor to supply boiler service history." },
    ] },
  { id: "acq-quay", name: "Quay Street Offices", town: "New Ross", stage: "Under Review", price: 850000, costs: 61000, refurb: 420000, contingency: 0.12, rent: 9600, opex: 2300, units: 12, vehicle: "Vehicle C", note: "Two-storey office block, vacant since 2023.", photo: PHOTOS.office,
    dd: [{ label: "Title and legal documentation", status: "open", note: "Not started." }, { label: "Measured and condition survey", status: "open", note: "Booked 14 Dec." }, { label: "Planning history check", status: "open", note: "Change of use needed." }, { label: "Financing", status: "open", note: "Not started." }] },
  { id: "acq-mill", name: "Old Mill Stores", town: "Bagenalstown", stage: "Offer Made", price: 410000, costs: 32000, refurb: 230000, contingency: 0.1, rent: 5600, opex: 1300, units: 7, vehicle: "Vehicle A", note: "Offer of €410,000 made 28 Nov. Agent expects an answer this week.", photo: PHOTOS.stores,
    dd: [{ label: "Title and legal documentation", status: "open", note: "Awaiting acceptance." }, { label: "Measured and condition survey", status: "done", note: "Walk-through with Keystone 20 Nov." }, { label: "Planning history check", status: "done", note: "Residential use permitted." }, { label: "Financing", status: "open", note: "Indicative terms only." }] },
  { id: "acq-barrack", name: "Barrack Lane Warehouse", town: "Tullow", stage: "Identified", price: 380000, costs: 30000, refurb: 360000, contingency: 0.15, rent: 6400, opex: 1500, units: 8, vehicle: "Vehicle C", note: "Spotted by Aoife. Owner open to an off-market sale.", photo: PHOTOS.warehouse,
    dd: [{ label: "Planning history check", status: "open", note: "Not started." }] },
  { id: "acq-kieran", name: "St. Kieran's Terrace", town: "Kilkenny", stage: "Sale Agreed", price: 525000, costs: 39000, refurb: 180000, contingency: 0.1, rent: 5600, opex: 1250, units: 7, vehicle: "Vehicle A", note: "Sale agreed 19 Nov. Booking deposit paid.", photo: PHOTOS.terrace,
    dd: [{ label: "Title and legal documentation", status: "open", note: "Contracts issued." }, { label: "Measured and condition survey", status: "done", note: "Minor damp to rear." }, { label: "Financing", status: "done", note: "Approved, Vehicle A." }] },
  { id: "acq-carlow", name: "Carlow House", town: "Carlow", stage: "Acquired", price: 590000, costs: 44000, refurb: 365000, contingency: 0.08, rent: 10000, opex: 2200, units: 10, vehicle: "Vehicle B", note: "Acquired January 2026. Now Carlow House in Properties.", photo: PHOTOS.refurb, propertyId: "p-carlow", dd: [] },
  { id: "acq-market", name: "Market Court", town: "Kilkenny", stage: "Acquired", price: 495000, costs: 37000, refurb: 420000, contingency: 0.08, rent: 6400, opex: 1500, units: 8, vehicle: "Vehicle C", note: "Acquired May 2026. In refurbishment.", photo: PHOTOS.site, propertyId: "p-market", dd: [] },
];

const applicants: Applicant[] = [
  { id: "ap-1", name: "Rachel Byrne", propertyId: "p-carlow", unit: "Unit 1", stage: "Approved", source: "Kobe Living website", viewing: "28 Oct",
    checks: [
      { id: "eligibility", label: "Identity, references and affordability checked", done: true },
      { id: "agreement", label: "Licence agreement approved and signed", done: true },
      { id: "deposit", label: "Deposit received (€1,000)", done: true },
      { id: "welcome", label: "Welcome information sent", done: false },
      { id: "keys", label: "Key handover booked", done: false },
    ] },
  { id: "ap-2", name: "Tadhg Murray", propertyId: "p-carlow", unit: "Unit 2", stage: "Review", source: "Daft listing", viewing: "3 Dec",
    checks: [{ id: "eligibility", label: "Identity, references and affordability checked", done: false }, { id: "agreement", label: "Licence agreement approved and signed", done: false }, { id: "deposit", label: "Deposit received (€1,000)", done: false }, { id: "welcome", label: "Welcome information sent", done: false }, { id: "keys", label: "Key handover booked", done: false }] },
  { id: "ap-3", name: "Lucy Fennelly", propertyId: "p-carlow", unit: "Unit 5", stage: "Viewing", source: "Referral", viewing: "9 Dec, 17:30",
    checks: [] },
  { id: "ap-4", name: "Jakub Nowak", propertyId: "p-carlow", unit: "Unit 3", stage: "Application", source: "Kobe Living website",
    checks: [] },
  { id: "ap-5", name: "Ailbhe Corcoran", propertyId: "p-carlow", unit: "Any", stage: "Enquiry", source: "WhatsApp", checks: [] },
  { id: "ap-6", name: "Owen Hickey", propertyId: "p-market", unit: "Any", stage: "Enquiry", source: "Kobe Living website", checks: [] },
];

const members: Member[] = [
  { id: "m-1", name: "Gavin Rafter", status: "Active", joined: "Jan 2025", focus: "First HMO conversion", followUps: [{ id: "f1", text: "Send fire-safety checklist", done: true }] },
  { id: "m-2", name: "Michelle Tierney", status: "Active", joined: "Mar 2025", focus: "Buying vacant commercial", followUps: [] },
  { id: "m-3", name: "Declan Kirwan", status: "Active", joined: "Jun 2025", focus: "Refurb budgeting", followUps: [{ id: "f2", text: "Review his Thurles refurb budget", done: false }] },
  { id: "m-4", name: "Sorcha Nevin", status: "Onboarding", joined: "Nov 2026", focus: "First purchase", followUps: [{ id: "f3", text: "Onboarding call", done: false }] },
  { id: "m-5", name: "Peter Gahan", status: "Active", joined: "Feb 2025", focus: "Co-living management", followUps: [] },
  { id: "m-6", name: "Aoibhinn Kealy", status: "Active", joined: "Sep 2025", focus: "Financing structures", followUps: [] },
  { id: "m-7", name: "Ronan Brophy", status: "Paused", joined: "Apr 2024", focus: "Portfolio review", followUps: [] },
  { id: "m-8", name: "Yvonne Lawlor", status: "Active", joined: "Aug 2025", focus: "Vacant over-the-shop units", followUps: [] },
];
const sessions: Session[] = [
  { id: "s-oct", title: "October mastermind", date: "2026-10-14", time: "18:30", venue: "Kilkenny, hotel meeting room", agenda: ["Deal clinic: two member deals", "Refurb budgets that hold", "Q&A"], registered: ["m-1", "m-2", "m-3", "m-5", "m-6", "m-8"], attended: ["m-1", "m-2", "m-3", "m-5", "m-8"], notes: "Deal clinic notes and the refurb budget template shared.", done: true },
  { id: "s-nov", title: "November mastermind", date: "2026-11-11", time: "18:30", venue: "Online", agenda: ["Certification: what to ask for before works start", "Member wins", "Deal clinic"], registered: ["m-1", "m-2", "m-3", "m-5", "m-6", "m-7", "m-8"], attended: ["m-1", "m-2", "m-5", "m-6", "m-8"], notes: "Certificate requirements checklist shared.", done: true },
  { id: "s-dec", title: "December mastermind", date: "2026-12-15", time: "18:30", venue: "Kilkenny, hotel meeting room", agenda: ["Year in review: what worked across member deals", "Deal clinic: Declan's Thurles refurb", "Financing in 2027", "Goals for Q1"], registered: ["m-1", "m-2", "m-3", "m-4", "m-5", "m-6", "m-8"], attended: [], done: false },
];
const resources: Resource[] = [
  { id: "r-1", title: "Refurbishment budget template", kind: "Template", session: "s-oct", updated: "14 Oct" },
  { id: "r-2", title: "Certificate requirements checklist", kind: "Checklist", session: "s-nov", updated: "11 Nov" },
  { id: "r-3", title: "Deal analysis worksheet", kind: "Template", updated: "2 Sep" },
  { id: "r-4", title: "October session notes", kind: "Notes", session: "s-oct", updated: "15 Oct" },
  { id: "r-5", title: "November session notes", kind: "Notes", session: "s-nov", updated: "12 Nov" },
  { id: "r-6", title: "Viewing and vetting guide", kind: "Guide", updated: "20 Jun" },
];
const deals: Deal[] = [
  { id: "d-1", memberId: "m-3", title: "Thurles over-the-shop refurb", town: "Thurles", status: "Proposed", next: "Clinic on 15 Dec" },
  { id: "d-2", memberId: "m-2", title: "Former bank branch", town: "Callan", status: "Discussed", next: "Michelle to get a survey quote" },
  { id: "d-3", memberId: "m-8", title: "Two vacant units over retail", town: "Carrick-on-Suir", status: "Follow-up", next: "Share planning checklist" },
  { id: "d-4", memberId: "m-1", title: "Six-bed HMO conversion", town: "Athy", status: "Closed", next: "Completed in October" },
];

const log: LogEvent[] = [
  { id: "l1", at: "07:58", who: "Briefing", kind: "Agent", text: "Prepared Damien's morning briefing.", tone: "ok" },
  { id: "l2", at: "07:40", who: "Rent Reconciliation", kind: "Reconciliation", text: "Ran December reconciliation across three accounts. 22 receipts matched: 19 by reference code, 3 by an account that has paid that room before. One €800 credit left for review.", ref: { kind: "txn", id: "tx-unm" }, tone: "warn" },
  { id: "l3", at: "07:41", who: "Occupant Comms", kind: "Agent", text: "Prepared reminders for verified arrears. One held for review because the payment is disputed.", ref: { kind: "obligation", id: "ob-14" }, propertyId: "p-mill", tone: "warn" },
  { id: "l4", at: "07:30", who: "Ops Watchdog", kind: "Agent", text: "Carlow House is 28 days past its planned occupation date. Two certificates outstanding.", ref: { kind: "property", id: "p-carlow" }, propertyId: "p-carlow", tone: "bad" },
  { id: "l0", at: "07:12", who: "Maintenance Coordinator", kind: "Maintenance", text: "Stairwell light out at Riverside House assigned to Paddy Walsh automatically. He was notified on his phone.", ref: { kind: "job", id: "mj-light" }, propertyId: "p-riv", tone: "ok" },
  { id: "l5", at: "Sun 18:12", who: "Maintenance Coordinator", kind: "Maintenance", text: "Boiler job at Oak Court Room 5 routed to Tomás Byrne, who accepted.", ref: { kind: "job", id: "mj-boiler" }, propertyId: "p-oak", tone: "ok" },
  { id: "l6", at: "Fri 16:05", who: "Northline Electrical", kind: "Contractor", text: "Marked Market Court final testing complete. No test results attached.", ref: { kind: "task", id: "t-mc-test" }, propertyId: "p-market", tone: "warn" },
  { id: "l7", at: "Fri 11:20", who: "Project Control", kind: "Invoice", text: "Northline invoice NE-2291 (€10,000) linked to three tasks. Approval blocked: two tasks lack sign-off.", ref: { kind: "invoice", id: "inv-north" }, propertyId: "p-market", tone: "warn" },
  { id: "l8", at: "Thu 14:10", who: "Maintenance Coordinator", kind: "Maintenance", text: "Extractor fan cord at The Mews Room 2 fixed for €38 under the routine repair policy.", ref: { kind: "job", id: "mj-fan" }, propertyId: "p-mews", tone: "ok" },
  { id: "l9", at: "Wed 09:12", who: "Barrow Roofing", kind: "Contractor", text: "Submitted a €15,000 roof repair quotation for Mill House.", ref: { kind: "job", id: "mj-roof" }, propertyId: "p-mill", tone: "neutral" },
  { id: "l10", at: "20 Nov", who: "Certification Agent", kind: "Certificate", text: "Fire alarm certificate v1 for Carlow House failed five requirements, including a drawing reference from Market Court. Returned to Brightwater automatically and kept out of the completion pack.", ref: { kind: "cert", id: "cert-fire" }, propertyId: "p-carlow", tone: "bad" },
  { id: "l11", at: "19 Nov", who: "Aoife Brennan", kind: "Acquisition", text: "St. Kieran's Terrace moved to Sale Agreed.", ref: { kind: "acq", id: "acq-kieran" }, tone: "ok" },
];

export function seed(): State {
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  return {
    division: "all", role: "owner", focus: null,
    properties: clone(properties), units: clone(units), occupants: clone(occupants), agreements: clone(agreements),
    obligations: clone(obligations), accounts: clone(accounts), txns: clone(txns), reminders: clone(reminders),
    certs: clone(certs), packs: {}, handover: clone(handover), projects: clone(projects), tasks: clone(tasks),
    contractors: clone(contractors), contracts: clone(contracts), engineers: clone(engineers), invoices: clone(invoices), jobs: clone(jobs), acqs: clone(acqs),
    applicants: clone(applicants), members: clone(members), sessions: clone(sessions), resources: clone(resources), deals: clone(deals),
    log: clone(log), runs: [],
    policy: { autoLimit: 100, safetyEscalates: true, reviewWindows: ["10:00", "15:30"], autoReturn: true, autoDispatch: true },
    seq: 100,
  };
}
