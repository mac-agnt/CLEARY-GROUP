/* Demo data and pure helpers for the Pulse prototype (Cleary Group). All names, figures and
   records are fictional demo data, except the owner's name. */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Certificates, quotations, contracts and schedules, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every person the group deals with: staff, contractors and certifiers."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."}
];

const CONTACTS = [
  ["Aoife Brennan","Operations manager","aoife@clearygroup.ie","Cleary Group","staff","var(--accent)"],
  ["Ciarán Doyle","Project manager, refurbishment","ciaran@clearygroup.ie","Cleary Group","staff","#9fd6f0"],
  ["Niamh Kavanagh","Accounts","niamh@clearygroup.ie","Cleary Group","staff","#e6c78a"],
  ["Sinéad Murphy","Kobe Living manager","sinead@clearygroup.ie","Kobe Living","staff","#c8b4f0"],
  ["Paddy Walsh","Maintenance","paddy@clearygroup.ie","Kobe Living","staff","#a8e0c0"],
  ["Tomás Byrne","Maintenance, plumbing","tomas@clearygroup.ie","Kobe Living","staff","#9fd6f0"],
  ["Eoin Fitzgerald","Assigned certifier","eoin@certifier.example.ie","Independent certifier","supplier","#c8b4f0"],
  ["Declan Ryan","Contracts manager","declan@brightwaterfire.example.ie","Brightwater Fire Systems","watch","#e2a08c"],
  ["Gráinne Lynch","Accounts contact","grainne@northline.example.ie","Northline Electrical","supplier","#e6c78a"],
  ["Colm Hayes","Site manager","colm@keystone.example.ie","Keystone Builders","supplier","#a8e0c0"],
  ["Ronan Quinn","Commissioning engineer","ronan@airflow.example.ie","Airflow Mechanical","watch","#e2a08c"]
];

const FILE_TREE = [
  {type:"folder", id:"f-prop", name:"Properties", depth:0},
  {type:"file", id:"fl-1", name:"Carlow House, completion pack.pdf", depth:1, parent:"f-prop", indexed:true,
   path:"Properties / Carlow House", title:"Carlow House, completion pack",
   facts:[["TYPE","PDF · 14 pages"],["ADDED","30 Oct 2026"],["INDEXED","All 14 pages"],["OWNER","Ciarán Doyle"]],
   body:["Keystone Builders' completion pack for the Carlow House refurbishment. Six of the eight certificates needed for occupation are in and filed against the project.",
     "Two are outstanding: the fire detection and alarm certificate from Brightwater Fire Systems needs a correction, and the ventilation commissioning record from Airflow Mechanical has not arrived.",
     "Planned occupation was 9 November. Each month without it holds back €10,000 of forecast rent."],
   links:[["Keystone Builders","org"],["Ciarán Doyle","person"],["Carlow House","location"]]},
  {type:"file", id:"fl-2", name:"Mill House, roof quotation.pdf", depth:1, parent:"f-prop", indexed:true,
   path:"Properties / Mill House", title:"Mill House, roof quotation",
   facts:[["TYPE","PDF · 3 pages"],["ADDED","4 Dec 2026"],["VALUE","€15,000"],["OWNER","Sinéad Murphy"]],
   body:["Barrow Roofing's quotation to strip and re-felt the rear roof at Mill House, €15,000 including VAT.",
     "It is above the maintenance policy limit, so it waits for management approval. Damien reviews approvals at 10:00 and 15:30.",
     "No second quotation is on file yet."],
   links:[["Barrow Roofing","org"],["Sinéad Murphy","person"],["Mill House","location"]]},
  {type:"folder", id:"f-cert", name:"Certificates", depth:0},
  {type:"file", id:"fl-3", name:"Carlow House, fire detection and alarm cert.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"Certificates / Carlow House", title:"Carlow House, fire detection and alarm certificate",
   facts:[["TYPE","PDF · 3 pages"],["RECEIVED","2 Dec 2026"],["STATUS","Needs correction"],["OWNER","Ciarán Doyle"]],
   body:["Brightwater Fire Systems issued the certificate on 2 December. The Certification Agent compared it with the as-built drawings and found the panel location on page two still names the old plant room.",
     "Declan Ryan has been asked for a corrected copy. Eoin Fitzgerald signs it off once it arrives."],
   links:[["Brightwater Fire Systems","org"],["Declan Ryan","person"],["Eoin Fitzgerald","person"]]},
  {type:"file", id:"fl-4", name:"Insurance schedule, 2026.pdf", depth:1, parent:"f-cert", indexed:false,
   path:"Certificates / Insurance", title:"Insurance schedule, 2026",
   facts:[["TYPE","PDF · 12 pages"],["EXPIRES","1 Apr 2027"],["INDEXED","Not indexed"],["OWNER","Aoife Brennan"]],
   body:["Buildings and public liability cover across all six properties. Not indexed, so Helios cannot answer questions from it yet.",
     "Indexing it would let the Maintenance Coordinator check cover before a contractor is booked."],
   links:[["Riverside House","location"],["Mill House","location"]]},
  {type:"folder", id:"f-fin", name:"Finance", depth:0},
  {type:"file", id:"fl-5", name:"Northline Electrical, Market Court invoice.pdf", depth:1, parent:"f-fin", indexed:true,
   path:"Finance / Contractor invoices", title:"Northline Electrical, Market Court invoice",
   facts:[["TYPE","PDF · 2 pages"],["VALUE","€10,000"],["LINES","3"],["OWNER","Niamh Kavanagh"]],
   body:["Three lines: electrical distribution €4,000, lighting installation €3,500 and final testing €2,500.",
     "Only electrical distribution is signed off by Ciarán Doyle. Project Control suggests paying €4,000 now and holding €6,000 until the other two lines are signed off."],
   links:[["Northline Electrical","org"],["Gráinne Lynch","person"],["Contractor sign-off","workflow"]]},
  {type:"file", id:"fl-6", name:"Rent schedule, December.xlsx", depth:1, parent:"f-fin", indexed:false,
   path:"Finance / Rent", title:"Rent schedule, December",
   facts:[["TYPE","XLSX · 4 sheets"],["ADDED","1 Dec 2026"],["INDEXED","Not indexed"],["OWNER","Niamh Kavanagh"]],
   body:["24 rent obligations at €800 across four properties, €19,200 expected for December.",
     "Spreadsheets are stored but not indexed by default. The figures Helios quotes come from the reconciled rent ledger, not from this file."],
   links:[["Financial control","area"],["Rent reconciliation","workflow"]]}
];

const ONTO_NODES = [
  ["Property","entity",500,300,1,"Every building the group owns or manages, with its units, ownership vehicle and bank account."],
  ["Person","entity",300,190,1,"One entity for staff, occupants, members and contractor contacts, scoped by role rather than split."],
  ["Vehicle","entity",700,190,1,"Vehicle A, B and C. Each property sits in one, and each vehicle has its own bank account."],
  ["Unit","entity",250,430,1,"The lettable unit: its tenancy, its €800 rent obligation and its maintenance history."],
  ["Task","entity",690,430,1,"Work, whatever it is attached to. Queues are one permission-filtered query."],
  ["Approval","entity",850,320,0,"A request and its steps. Each decision is written as the person who made it."],
  ["Rent obligation","ledger",390,95,0,"Read through the spine from the rent schedule and matched to bank lines, unit by unit."],
  ["Contractor invoice","ledger",620,95,0,"Invoice lines from each contractor, held until the project manager signs them off."],
  ["Certificate","module",860,470,0,"Contributed by the certification module: eight per project, each with a status and a certifier."],
  ["File","entity",140,300,0,"Documents against any record. Indexed pages are what Helios can read."],
  ["manages","predicate",395,240,0,"Person → Property."],
  ["owned by","predicate",605,240,0,"Property → Vehicle."],
  ["part of","predicate",360,370,0,"Unit → Property."],
  ["relates to","predicate",600,370,0,"Task → anything."],
  ["attached to","predicate",140,372,0,"File → anything."]
];

const ONTO_EDGES = [
  [500,300,300,190],[500,300,700,190],[500,300,250,430],[500,300,690,430],
  [500,300,850,320],[500,300,390,95],[500,300,620,95],[500,300,140,300],
  [300,190,250,430],[700,190,860,470],[690,430,850,320],[690,430,860,470],
  [300,190,140,300],[390,95,620,95]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid. The default for a person, property or contractor.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a project or a claim.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For anything with amounts and dates.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status, built to be sent rather than just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each, for a property or a job.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Aoife Brennan","Operations manager","aoife@clearygroup.ie","Head office","active","Admin","2 min ago"],
  ["Ciarán Doyle","Project manager, refurbishment","ciaran@clearygroup.ie","Carlow","active","Manager","34 min ago"],
  ["Niamh Kavanagh","Accounts","niamh@clearygroup.ie","Head office","active","Manager","15 min ago"],
  ["Sinéad Murphy","Kobe Living manager","sinead@clearygroup.ie","Wexford","active","Manager","1 h ago"],
  ["Paddy Walsh","Maintenance","paddy@clearygroup.ie","Waterford","active","Standard","3 h ago"],
  ["Tomás Byrne","Maintenance, plumbing","tomas@clearygroup.ie","Kilkenny","active","Standard","2 h ago"],
  ["Eoin Fitzgerald","Assigned certifier · external","eoin@certifier.example.ie","—","external","External","2 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve payments"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to parked work"],
  ["pay","Release payments","Send money out"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All records","Their location","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
/* What Cleary Group uses today, and what has only been discussed. In this demo nothing is linked to
   a live account: "demo connection" means sample data in the shape the real tool would send. */
const INTEGRATIONS = [
  {name:"Gmail", blurb:"Shared mailboxes in and out of Pulse. Threads attach to the property or contractor they mention, and drafts wait for your yes.", tint:"#ea4335", status:"demo connection", statusKind:"ok",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"2 min ago", usage:"Sample mailbox data", auth:"OAuth 2.0 (demo)", scopes:["Read","Draft"]},
  {name:"WhatsApp Business", blurb:"Occupant and contractor messages, filed against the unit or job they are about. Replies go out from approved templates.", tint:"#25d366", status:"demo connection", statusKind:"ok",
   glyph:"M4 19.5 5.3 15A7.7 7.7 0 1 1 8.6 18.2L4 19.5Z M8.6 10.3c0 3 2.4 5.4 5.4 5.4",
   lastSync:"6 min ago", usage:"Sample message data", auth:"API key (demo)", scopes:["Read","Send"]},
  {name:"Excel", blurb:"The interlinked spreadsheets: rent schedule, project trackers and the acquisitions list, imported as copies.", tint:"#21a366", status:"imported copies", statusKind:"ok",
   glyph:"M4.5 5h15v14h-15z M4.5 10h15 M4.5 14.5h15 M10 5v14",
   lastSync:"Today 06:00", usage:"4 workbooks, sample copies", auth:"File import", scopes:["Read"]},
  {name:"Bookkeeping automation", blurb:"The AI bookkeeping automation already in use. In the demo its output is simulated, to show where coded transactions would land for each vehicle.", tint:"#f0994b", status:"simulated", statusKind:"warn",
   glyph:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
   lastSync:"Today 05:40", usage:"Sample transactions", auth:"To be agreed", scopes:["Read"]},
  {name:"Certificate monitor", blurb:"The AI email and certificate-monitoring automation already in use. In the demo, what it flags is simulated and attached to the project.", tint:"#9d8cf5", status:"simulated", statusKind:"warn",
   glyph:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
   lastSync:"Today 08:40", usage:"Sample certificate flags", auth:"To be agreed", scopes:["Read"]},
  {name:"Bank feed", blurb:"Proposed. Bank lines for Accounts A, B and C are simulated so rent can be matched to each obligation.", tint:"#8fa6ff", status:"proposed, simulated", statusKind:"warn",
   glyph:"M4 9.5 12 5l8 4.5 M5.5 10v7 M10 10v7 M14 10v7 M18.5 10v7 M4 19h16",
   lastSync:"Today 06:00", usage:"Sample lines, Accounts A to C", auth:"Not set up", scopes:["Read"]},
  {name:"OneDrive", blurb:"Discussed as a home for the document folders. Not connected.", tint:"#0078d4", status:"discussed", statusKind:"off",
   glyph:"M7 18.5h10.5a3.5 3.5 0 0 0 .6-7 5 5 0 0 0-9.6-1.2A4 4 0 0 0 7 18.5Z",
   lastSync:"—", usage:"—", auth:"—", scopes:[]},
  {name:"Dropbox", blurb:"Discussed as an alternative home for the document folders. Not connected.", tint:"#0061ff", status:"discussed", statusKind:"off",
   glyph:"M7 4.5 3 7l4 2.5L11 7 7 4.5Z M17 4.5 13 7l4 2.5L21 7l-4-2.5Z M3 12l4 2.5 4-2.5-4-2.5L3 12Z M17 9.5 13 12l4 2.5 4-2.5-4-2.5Z M7 16.5l5 3 5-3-5-3-5 3Z",
   lastSync:"—", usage:"—", auth:"—", scopes:[]},
  {name:"Accounting package", blurb:"Xero and QuickBooks were mentioned as examples only. No accounting package has been chosen or connected.", tint:DIM, status:"example only", statusKind:"off",
   glyph:"M4 6h16 M4 12h16 M4 18h16 M9 3.5v17",
   lastSync:"—", usage:"—", auth:"—", scopes:[]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Cleary dark", group:"Dark", bg:"#101916", surface:"#182520", ink:"#F1F4F1", accent:"#C9B086"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Cleary light", group:"Light", bg:"#F5F6F3", surface:"#FFFFFF", ink:"#192622", accent:"#35564C"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["14 people","5 teams","4 counties"], badge:"2 waiting", badgeKind:"warn",
   footer:"Last login checked 4 minutes ago", action:"Review 2 invites",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove employees","",""],["Create teams and departments","5 teams"],["Assign managers","4 reporting lines"],
     ["Set locations","Kilkenny · Carlow · Wexford · Waterford"],["Suspend accounts","none suspended"],["View last login","14 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","64 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every record, action and export they can reach, resolved through their grants rather than guessed from the menus.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, property or record owner","3 scopes"],["Set approval limits","€1,000 threshold"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Divisions, ownership vehicles, who reports to whom.",
   tags:["5 divisions","3 vehicles","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","Cleary Group"],["Divisions","5"],["Ownership vehicles","Vehicle A · B · C"],["Teams","5"],
     ["Reporting lines","4"],["Working hours","08:30-17:30, Mon-Fri"],["Holidays","Irish public holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["7 agents","212 actions today","€0.48 spent"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent immediately. Anything mid-run finishes its current step and then holds.",
   footer:"Write and external tools always need a yes", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","7 approved"],["Control which data agents can read","by permission"],
     ["Control which actions agents can take","read · write · external"],["Set approval requirements","all write tools", true],
     ["Set spending and usage limits","€40/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Managers only","3 approval rules","Retry twice"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Managers only"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","3 configured"],["Maintenance auto-approval","up to €100"],["Failure handling","retry twice, then notify"],
     ["Usage limits","500 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","WhatsApp","Quiet 19:00-07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","14 of 21 events"],["Email","", true],["WhatsApp","", true],
     ["Mobile push","", false],["In-app","", true],["Escalation rules","after 4 hours unread"],
     ["Quiet hours","19:00-07:00"],["Daily and weekly summaries","07:00 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"Email, messaging, spreadsheets and the tools still being discussed, and which way data flows.",
   tags:["3 demo connections","3 simulated","3 discussed"],
   footer:"Demo connections use sample data. Nothing is linked to a live account.", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["Gmail","demo connection"],["WhatsApp Business","demo connection"],["Excel","imported copies"],
     ["Bookkeeping automation","simulated"],["Certificate monitor","simulated"],["Bank feed","proposed, simulated"],
     ["OneDrive","discussed"],["Dropbox","discussed"],["Accounting package","example only"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the group's own words.",
   tags:["4 installed","1 available","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Contractor, and Location reads as Property, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","4 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","11 fields"],["Configure statuses","6 sets"],["Edit record types","8 types"],
     ["Set required information","per record type"],["Manage form layouts","4 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and the fix for each.",
   tags:["6 issue types","41 records affected"], badge:"2 fixes ready", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Fix 2 automatically",
   listLabel:"ISSUES FOUND",
   trend:[88,79,70,62,55,47,41],
   bySeverity:[["High","9",RED],["Medium","20",AMBER],["Low","12",DIM]],
   issues:[["Duplicate records","8","high","Merge contacts that share a name and phone number","Fix automatically"],
     ["Missing required fields","3","medium","Three units have no tenancy start date","Fix automatically"],
     ["Bank lines with no match","1","high","€800 in Account C waiting for review","Review"],
     ["Out-of-date information","17","medium","Not touched in over 18 months","Review"],
     ["Properties with no maintenance lead","1","low","The Mews has no named maintenance lead","Assign"],
     ["Records needing review","11","low","Flagged by an agent as inconsistent across spreadsheets","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["SSO on","2FA enforced","2 API keys"], badge:"1 advisory", badgeKind:"warn",
   footer:"1 security recommendation open", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Google Workspace", true],["Two-factor authentication","enforced", true],
     ["Login policies","30-day session"],["Active sessions","17"],["Approved devices","15"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","2 active"],
     ["Data retention rules","7 years"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","7-year retention"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","12 this month"],["Employee access","64"],["Data exports","4"],
     ["Integration changes","3"],["Agent actions","1,480"],["Deleted records","1"],["Admin changes","9"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Backup 02:00","30-day restore"],
   footer:"Last backup completed 02:00 today", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV and Excel"],["Export data","full or per module"],["Backup status","healthy · 02:00 daily"],
     ["Restore previous versions","30 days available"],["Merge records","8 candidates"],
     ["Data retention","7 years"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["Bronze accent","2 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","cleary-mark.svg"],["Pulse accent colour","#C9B086"],
     ["Email templates","3"],["Document templates","2"],["Agent appearance","12 faces · 8 colours"],
     ["Occupant-facing message branding","on", true]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["13 themes","9 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["€500 threshold", "€1,000 threshold", "€5,000 threshold", "€10,000 threshold"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish public holidays", "UK bank holidays", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London", "USD · America/New_York"],
  "Set spending and usage limits": ["€20/month cap", "€40/month cap", "€100/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year", "Until deleted"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "Maintenance auto-approval": ["up to €50", "up to €100", "up to €250", "off"],
  "Failure handling": ["retry once, then notify", "retry twice, then notify", "notify at once"],
  "Usage limits": ["100 runs/day", "500 runs/day", "2,000 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email", "inbox and WhatsApp"],
  "Escalation rules": ["after 1 hour unread", "after 4 hours unread", "after 1 day unread", "never"],
  "Quiet hours": ["18:00-08:00", "19:00-07:00", "22:00-06:00", "off"],
  "Daily and weekly summaries": ["07:00 daily", "08:00 daily", "Mondays 08:00", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session", "90-day session"],
  "Data retention rules": ["1 year", "3 years", "7 years", "10 years"],
  "Data retention": ["1 year", "3 years", "7 years", "10 years"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Gmail:"#f07a9d", Pulse:"var(--accent)", Excel:"#6ad0f0", WhatsApp:"#5fe0a8",
  "Bank feed":"#8fa6ff", Bookkeeping:"#f0994b", Agent:"var(--accent)"};
const SRC_ABBR = {Gmail:"GM", Pulse:"PL", Excel:"XL", WhatsApp:"WA", "Bank feed":"BF", Bookkeeping:"BK", Agent:"AI"};

const DATA_EVENTS = [
  ["Rent received","€800 from Oak Court, unit 3, matched to its December obligation.","Bank feed","Oak Court","Bank feed","completed"],
  ["Certificate received","Fire detection and alarm certificate for Carlow House, filed against the project.","declan@brightwaterfire.example.ie","Brightwater Fire Systems","Gmail","completed"],
  ["Invoice received","Northline Electrical invoice for Market Court, €10,000 across three lines.","accounts@northline.example.ie","Northline Electrical","Gmail","completed"],
  ["Maintenance request logged","Leaking tap reported at Riverside House, unit 2.","WhatsApp","Riverside House","WhatsApp","completed"],
  ["Spreadsheet imported","December rent schedule: 24 obligations across four properties.","Niamh Kavanagh","Cleary Group","Excel","completed"],
  ["Transactions coded","The bookkeeping automation coded 36 sample transactions across Vehicles A, B and C.","Bookkeeping","Vehicle A","Bookkeeping","completed"],
  ["Quotation received","Barrow Roofing quoted €15,000 for the roof repair at Mill House.","Gmail","Barrow Roofing","Gmail","completed"],
  ["Photos filed","Snag photos from Market Court filed against the electrical works.","Ciarán Doyle","Market Court","WhatsApp","completed"],
  ["Bank lines imported","Sample lines for Accounts A, B and C, ready to match.","Bank feed","3 accounts","Bank feed","completed"]
];

const PEOPLE_EVENTS = [
  ["Ciarán signed off a line","Electrical distribution at Market Court, €4,000.","Ciarán Doyle","Northline Electrical","Pulse","completed"],
  ["Sinéad booked a plumber","Tomás Byrne booked for the leaking tap at Riverside House.","Sinéad Murphy","Riverside House","Pulse","completed"],
  ["Damien assigned a task","Carlow House launch review, assigned to himself for Wednesday.","Damien Cleary","Carlow House","Pulse","completed"],
  ["Niamh uploaded the rent schedule","December schedule, four sheets.","Niamh Kavanagh","Cleary Group","Pulse","completed"],
  ["Aoife updated a contact","Airflow Mechanical's commissioning contact corrected so the chaser reaches the right engineer.","Aoife Brennan","Airflow Mechanical","Pulse","completed"],
  ["Paddy completed a job","Smoke alarm test at The Mews. All six units passed.","Paddy Walsh","The Mews","Pulse","completed"],
  ["Roof repair sent for approval","Barrow Roofing quotation, €15,000, sent up for management approval.","Sinéad Murphy","Mill House","Pulse","awaiting"],
  ["Part payment proposed","€4,000 of the Northline invoice proposed for payment, €6,000 held.","Niamh Kavanagh","Northline Electrical","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Rent Reconciliation matched 23 payments","€17,200 allocated against December. €2,000 outstanding across three units.","Rent Reconciliation","4 properties","Agent","working"],
  ["Certification Agent checked a certificate","Brightwater's fire alarm certificate names the old plant room. Correction requested.","Certification Agent","Carlow House","Agent","working"],
  ["Project Control split an invoice","Northline's €10,000 split by sign-off: €4,000 ready, €6,000 held.","Project Control","Market Court","Agent","working"],
  ["Helios prepared a report","Weekly group one-pager written and filed.","Helios","Management","Agent","working"],
  ["Agent paused for approval","Roof repair at Mill House, €15,000, waits for management.","Maintenance Coordinator","Mill House","Agent","awaiting"],
  ["Tap repair auto-approved","€15 leaking tap at Riverside House, approved under the €100 policy.","Maintenance Coordinator","Riverside House","Agent","completed"],
  ["Occupant Comms sent an update","Riverside House, unit 2 told when the plumber will arrive.","Occupant Comms","Riverside House","WhatsApp","completed"],
  ["Briefing posted the morning brief","Three things need you. The rest is handled.","Briefing","Damien Cleary","WhatsApp","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Employee activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Approvals", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true}
];

/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"Damien Cleary", initials:"DC", role:"Group owner", org:"Cleary Group", delegate:"Aoife Brennan"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item. */
const NOTIFY = {
  needs: [
    {key:"roof", by:"maint", subject:"Mill House roof", title:"Approve the Mill House roof repair", meta:"€15,000 quotation from Barrow Roofing, raised by Sinéad Murphy",
     tone:"accent", raised:64, due:{day:0, at:"15:30"}, dueLabel:"Approval slot",
     act:{label:"Approve", done:"Approved"}, approval:"a1", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"certs", by:"certs", subject:"Carlow House", title:"Carlow House: 2 certificates outstanding", meta:"Holds back €10,000 a month in rent. 28 days past planned occupation.",
     tone:"warn", raised:180, stat:{n:"2", u:"of 8 left"},
     act:{label:"Prep me", ask:"What is blocking Carlow House?"}, open:{page:"Brief", label:"Open Briefing"}},
    {key:"invoice", by:"project", subject:"Northline invoice", title:"Part-pay the Northline invoice", meta:"€4,000 of €10,000 is signed off. Hold the other €6,000.",
     tone:"warn", raised:140, due:{day:1, at:"12:00"}, dueLabel:"Payment run",
     act:{label:"Pay €4,000", done:"€4,000 approved"}, approval:"a2", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"rent", by:"rent", subject:"December rent", title:"€2,000 of December rent outstanding", meta:"Three units short, and one €800 payment in Account C to match.",
     tone:"warn", raised:95, stat:{n:"€2,000", u:"outstanding"},
     act:{label:"Show them", ask:"Who has not paid rent this month?"}, open:{page:"Brief", label:"Open Briefing"}}
  ],
  updates: [
    {id:"u-mention", who:"Ciarán Doyle", person:"ciaran", text:"mentioned you on “Walk the Market Court snag list”", ago:52,
     open:{page:"Work", extra:{workSection:"tasks"}}},
    {id:"u-helios", who:"Helios", text:"matched €17,200 of December rent across four properties", ago:124,
     ask:"Who has not paid rent this month?"},
    {id:"u-brief", who:"Briefing", text:"posted your morning brief. Three things need you.", at:"07:00",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-tomas", who:"Tomás Byrne", person:"tomas", text:"The tap at Riverside House, unit 2 is fixed. €15, receipt filed.",
    delay:40, open:{page:"Work", extra:{workSection:"tasks"}}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"aoife", role:"Operations manager", where:"Head office", seen:2},
  {who:"niamh", role:"Accounts", where:"Head office", seen:15},
  {who:"ciaran", role:"Project manager", where:"Market Court, Kilkenny", seen:34},
  {who:"sinead", role:"Kobe Living manager", where:"Mill House, Wexford", seen:61},
  {who:"tomas", role:"Maintenance, plumbing", where:"Riverside House, Kilkenny", seen:118}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each location sits (the names in LOCATIONS and the Operations legend).
   sites: this week's jobs per location, [name, lat, lng, van]; van = someone is on the way there now.
   Property positions are illustrative town-centre points, not addresses. */
const GEO = {
  places: {
    "Kilkenny": [52.6541, -7.2448],
    "Carlow": [52.8365, -6.9341],
    "Wexford": [52.3369, -6.4633],
    "Waterford": [52.2593, -7.1101]
  },
  sites: {
    "Kilkenny": [
      ["Riverside House, tap repair", 52.6505, -7.2510, true],
      ["Market Court, electrical works", 52.6560, -7.2530, true],
      ["Market Court, snag walk", 52.6575, -7.2490]
    ],
    "Carlow": [
      ["Carlow House, certifier visit", 52.8330, -6.9300, true],
      ["Oak Court, smoke alarm battery", 52.8400, -6.9290]
    ],
    "Wexford": [
      ["Mill House, roof inspection", 52.3400, -6.4660, true]
    ],
    "Waterford": [
      ["The Mews, smoke alarm test", 52.2610, -7.1180]
    ]
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  roof:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"1h",
    title:"Roof repair at Mill House: €15,000",
    why:"Raised by Sinéad Murphy. It is above the maintenance policy limit, so it needs management approval.",
    detail:"Barrow Roofing quoted to strip and re-felt the rear roof. There is one quotation on file, and the roof is weathertight for now. Approving records the decision as you.",
    actionLabel:"Approve", secondaryLabel:"Ask for a second quote", group:"Approvals",
    fields:[{k:"Provider",v:"core.approvals"},{k:"Requested by",v:"Sinéad Murphy"},{k:"Value",v:"€15,000"},{k:"Record",v:"Mill House"}],
    history:[{when:"Today 08:15",text:"Maintenance Coordinator checked it against the €100 policy"},{when:"Today 08:16",text:"Routed to Damien Cleary for the 15:30 approval slot"}]},
  certs:{kind:"Task", importance:"high", icon:ICONS.records, age:"3h",
    title:"Carlow House is waiting on 2 of 8 certificates",
    why:"The refurbishment is complete, but occupation can't start until all eight certificates are in.",
    detail:"Brightwater's fire detection and alarm certificate needs a correction, and Airflow Mechanical's ventilation commissioning record hasn't arrived. Forecast rent is €10,000 a month; planned occupation was 9 November.",
    actionLabel:"Chase both", secondaryLabel:"Open project", group:"Work",
    fields:[{k:"Provider",v:"certification.register"},{k:"Project",v:"Carlow House"},{k:"Certificates",v:"6 of 8"},{k:"Days late",v:"28"}],
    history:[{when:"Today 08:40",text:"Certification Agent marked the fire alarm certificate for correction"},{when:"9 Nov",text:"Planned occupation date passed"}]},
  invoice:{kind:"Approval", importance:"normal", icon:ICONS.approvals, age:"2h",
    title:"Northline Electrical invoice: pay €4,000 of €10,000",
    why:"Only one of the three lines is signed off by Ciarán Doyle.",
    detail:"Electrical distribution (€4,000) is signed off. Lighting installation (€3,500) and final testing (€2,500) are not. Project Control proposes paying the signed-off line and holding the rest.",
    actionLabel:"Pay €4,000", secondaryLabel:"Hold all", group:"Approvals",
    fields:[{k:"Provider",v:"project.control"},{k:"Contractor",v:"Northline Electrical"},{k:"Signed off",v:"€4,000 of €10,000"},{k:"Project",v:"Market Court"}],
    history:[{when:"Yesterday 16:20",text:"Ciarán Doyle signed off electrical distribution"},{when:"Today 07:10",text:"Project Control split the invoice by sign-off"}]},
  rent:{kind:"Alert", importance:"normal", icon:ICONS.autos, age:"1h",
    title:"December rent: €2,000 outstanding",
    why:"€17,200 of €19,200 is allocated. Three units are short.",
    detail:"Riverside House paid €400 of €800, and one unit each at Mill House and The Mews hasn't paid. One €800 transaction in Account C has no match yet and is waiting for review.",
    actionLabel:"Review the match", secondaryLabel:"Draft reminders", group:"Automations",
    fields:[{k:"Automation",v:"Rent reconciliation"},{k:"Run",v:"06:00"},{k:"Allocated",v:"€17,200 of €19,200"},{k:"Waiting on",v:"1 match in Account C"}],
    history:[{when:"Today 06:00",text:"23 payments matched, 1 held for review"},{when:"1 Dec",text:"24 obligations raised for December"}]}
};
const ORDER = ["roof","certs","invoice","rent"];

const ANSWERS = {
  rent:{tool:"core_search", effect:"read",
    text:"€17,200 of €19,200 is allocated for December, so €2,000 is outstanding across three units. One €800 transaction in Account C has no reference and is waiting for review; it may be one of these.",
    cols:["Unit","Expected","Paid","Short"],
    rows:[["Riverside House, unit 4","€800","€400","€400"],["Mill House, unit 2","€800","€0","€800"],["The Mews, unit 5","€800","€0","€800"]],
    actions:[["Draft reminders",1],["Open Financial control",0]]},
  certs:{tool:"certification_find", effect:"read",
    text:"Carlow House has six of its eight certificates. Two are holding occupation: Brightwater's fire detection and alarm certificate names the old plant room and needs a correction, and Airflow Mechanical's ventilation commissioning record hasn't arrived. Each month it waits holds back €10,000 of rent.",
    cols:["Certificate","From","Status"],
    rows:[["Fire detection and alarm","Brightwater Fire Systems","needs correction"],["Ventilation commissioning","Airflow Mechanical","not received"],["Six others","Keystone and trades","received"]],
    actions:[["Draft both chasers",1],["Open the project",0]]},
  jobs:{tool:"maintenance_find", effect:"read",
    text:"Three maintenance jobs are open across Kobe Living. The €15 leaking tap at Riverside House was approved under the €100 policy and Tomás is on it. The €15,000 roof repair at Mill House waits for you.",
    cols:["Job","Property","Cost","Status"],
    rows:[["Leaking tap","Riverside House","€15","approved"],["Roof repair","Mill House","€15,000","needs approval"],["Smoke alarm battery","Oak Court","€12","booked"]],
    actions:[["Open the roof approval",1],["Open Work",0]]},
  invoice:{tool:"project_control_read", effect:"read",
    text:"Northline's €10,000 invoice for Market Court has three lines and only one is signed off. Pay €4,000 for electrical distribution now and hold €6,000 until Ciarán signs off lighting and final testing.",
    cols:["Line","Amount","Signed off"],
    rows:[["Electrical distribution","€4,000","yes"],["Lighting installation","€3,500","not yet"],["Final testing","€2,500","not yet"]],
    actions:[["Pay €4,000, hold €6,000",1],["Open the invoice",0]]},
  chase:{tool:"core_email_draft", effect:"write", confirm:true,
    confirmSummary:"Send one email to Declan Ryan at Brightwater Fire Systems asking for a corrected fire detection and alarm certificate for Carlow House, with the panel location updated.",
    text:"Drafted. This is a write tool, so I have not sent it. The proposal is stored with a hash of the exact arguments, and confirming replays those stored arguments rather than anything from your yes.",
    actions:[["Confirm and send",1],["Edit draft",0]]},
  blueprint:{tool:"core_search", effect:"read",
    text:"Real Estate Blueprint has eight members. The next mastermind is on 15 December and all eight are booked in. Two members have sent questions on financing a refurbishment, which fits the session topic.",
    cols:["Blueprint","Now"],
    rows:[["Members","8"],["Next mastermind","15 Dec"],["Booked in","8 of 8"]],
    actions:[["Draft the agenda",1],["Open Blueprint",0]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Every demo source is current. Email, WhatsApp and the rent spreadsheet were read in the last fifteen minutes, and the simulated bank lines for Accounts A, B and C arrived at 06:00. Nothing needs you.",
    actions:[["Open Records › Data",1],["Show the sync log",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the records you have access to. Everything I reach goes through a registered tool with a declared permission, and a record you may not see comes back as not found rather than forbidden.",
    actions:[["Show me what you can do",0]]}
};

// Turns a plain-English filter name into a full dashboard area — the "primitive
// vibe-coding" bit: no real backend, just a seeded generator so the same phrase
// always produces the same numbers, with direction and vocabulary nudged by
// keywords in the text (expansion/growth trends up, risk/issue trends down, a
// region/cost/people/ops/customer word picks which metrics show).
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","acquisition","pipeline","open","opening","grow","member");
  const risk = has("risk","issue","delay","problem","complaint","fault","arrears","late","outstanding","overdue","blocked");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("kilkenny","carlow","wexford","waterford","ireland","region","dublin","county"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("maintenance","contractor","certificate","repair","refurb","snag")) vocab = "ops";
  else if (has("tenant","occupant","rent","unit","member","retention")) vocab = "customer";

  const V = {
    region:   {labels:["New leads","Deals agreed","Rent","Units covered"], unit:"EUR, 30 DAYS"},
    cost:     {labels:["Spend","Cost per unit","Savings found","Budget used"], unit:"EUR, 30 DAYS"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Jobs open","Days to close","Waiting on others","Contractors booked"], unit:"JOBS"},
    customer: {labels:["Active occupants","Renewal rate","Moves out","Satisfaction"], unit:"OCCUPANTS"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY, 30 DAYS"}
  }[vocab];

  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "−") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "−") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning “" + low + "”"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "—", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from “" + trimmed + "” in plain words, out of the records Pulse already reads. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where “" + low + "” shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/roof|maintenance|tap|repair|leak|job/.test(s)) return ANSWERS.jobs;
  if (/chase|chaser|email|draft|send|remind/.test(s)) return ANSWERS.chase;
  if (/rent|arrear|paid|pay rent|owe|outstanding|tenant|occupant/.test(s)) return ANSWERS.rent;
  if (/invoice|northline|market court|sign.?off|contractor/.test(s)) return ANSWERS.invoice;
  if (/cert|carlow|block|occupation|brightwater|airflow|launch/.test(s)) return ANSWERS.certs;
  if (/blueprint|member|mastermind/.test(s)) return ANSWERS.blueprint;
  if (/sync|integration|connect|health|bank feed|source/.test(s)) return ANSWERS.sync;
  return ANSWERS.fallback;
}

const ORGS = [
  ["Northline Electrical","Contractor","€10,000","3 days","active"],
  ["Keystone Builders","Main contractor","€0","—","active"],
  ["Brightwater Fire Systems","Contractor","€0","—","watch"],
  ["Airflow Mechanical","Contractor","€0","—","watch"],
  ["Barrow Roofing","Contractor","€0","—","active"],
  ["Slaney Plumbing & Heating","Contractor","€0","—","active"]
];
const TEAMS = [
  ["Refurbishment","3 members","Ciarán Doyle","core:task:update"],
  ["Kobe Living","4 members","Sinéad Murphy","core:task:update"],
  ["Accounts","2 members","Niamh Kavanagh","core:approval:decide"],
  ["Real Estate Blueprint","2 members","Aoife Brennan","core:person:view"],
  ["Management","2 members","Damien Cleary","all core permissions"]
];
const LOCATIONS = [
  ["Kilkenny","Riverside House, Market Court","2 properties","active"],
  ["Carlow","Oak Court, Carlow House","2 properties","launch pending"],
  ["Wexford","Mill House","1 property","active"],
  ["Waterford","The Mews","1 property","active"]
];

const AGENT_DEFS = [
  {id:"close", name:"Carlow House launch", shape:"rim-capsule", tint:"#1b2430", state:"working", group:true,
   members:["certs","project","briefing"], role:"Certification Agent, Project Control and Briefing working one launch",
   when:"09:12", preview:"certification: two of eight still to come.",
   thread:[
     {kind:"stamp", text:"Today 09:04"},
     {kind:"routine", text:"Ran routine", routine:"Carlow House launch check"},
     {kind:"agent", from:"certs", text:"six of eight certificates are in. two are holding occupation: brightwater's fire detection and alarm certificate names the old plant room, and airflow mechanical's ventilation commissioning record hasn't arrived."},
     {kind:"agent", from:"project", text:"nothing else on the snag list blocks occupation. keystone's practical completion is signed, and eoin fitzgerald can inspect as soon as both documents land."},
     {kind:"agent", from:"briefing", text:"so the launch is two documents, not a building problem. every month it waits holds back €10,000 of rent."},
     {kind:"user", text:"chase both today, copy ciarán"},
     {kind:"agent", from:"certs", text:"drafted to declan ryan at brightwater and to airflow, with ciarán copied. sending is a write tool, so both wait for your yes."},
     {kind:"agent", from:"briefing", text:"once they're in, i'll put a proposed occupation date in tomorrow's briefing."}
   ]},
  {id:"briefing", name:"Briefing", shape:"crown-pebble", tint:"#191c1f", state:"complete", role:"Reads the whole group every morning and tells you what needs you",
   when:"07:02", preview:"three things need you. the rest is handled.",
   thread:[
     {kind:"stamp", text:"Today 07:00"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", text:"morning briefing:", lines:[
       {k:"Rent", v:"€17,200 of €19,200 in · €2,000 outstanding"},
       {k:"Carlow House", v:"2 of 8 certificates outstanding · 28 days late"},
       {k:"Approvals", v:"Mill House roof, €15,000 · Northline part-payment"}]},
     {kind:"agent", text:"three things need you today: the roof approval, the northline part-payment and the two carlow house certificates. maintenance and occupant messages are covered."},
     {kind:"user", text:"put the roof in the 15:30 slot"},
     {kind:"agent", text:"done. it's first in your 15:30 approvals, with the quotation and sinéad's note attached."}
   ]},
  {id:"certs", name:"Certification Agent", shape:"glass-visor", tint:"#2b1b1e", state:"waiting", role:"Tracks every certificate a project needs and checks each one before it is accepted",
   when:"08:40", preview:"two carlow house certificates to come.",
   thread:[
     {kind:"stamp", text:"Today 08:40"},
     {kind:"agent", text:"carlow house: six of eight certificates in. brightwater's fire detection and alarm certificate names the old plant room on page two, so i've marked it for correction. airflow mechanical's ventilation commissioning record hasn't arrived yet."},
     {kind:"user", text:"who signs them off"},
     {kind:"agent", text:"eoin fitzgerald, as assigned certifier. he's ready once both documents are in. the chasers are drafted and parked for your yes."}
   ]},
  {id:"project", name:"Project Control", shape:"control-cube", tint:"#2a2118", state:"thinking", role:"Checks contractor invoices against sign-offs and keeps each project on budget",
   when:"Mon", preview:"pay €4,000 of northline's €10,000.",
   thread:[
     {kind:"stamp", text:"Monday 11:20"},
     {kind:"agent", text:"northline electrical invoiced €10,000 for market court. only electrical distribution, €4,000, is signed off by ciarán. lighting installation and final testing are not, so i've proposed paying €4,000 and holding €6,000."},
     {kind:"user", text:"when will the rest be ready"},
     {kind:"agent", text:"ciarán walks the snag list on wednesday. if both lines pass, the €6,000 goes in the next payment run."}
   ]},
  {id:"rent", name:"Rent Reconciliation", shape:"executive-capsule", tint:"#16241f", state:"working", role:"Matches every bank line to a rent obligation, by vehicle and account",
   when:"06:12", preview:"€17,200 of €19,200 allocated.",
   thread:[
     {kind:"stamp", text:"Today 06:12"},
     {kind:"agent", text:"december: 24 obligations, €19,200 expected. €17,200 allocated. short: riverside house paid €400 of €800, and one unit each at mill house and the mews hasn't paid."},
     {kind:"user", text:"and the €800 in account c?"},
     {kind:"agent", text:"no reference on it, so i haven't guessed. it may be the mews payment arriving without a reference. it's waiting for niamh to review."}
   ]},
  {id:"maint", name:"Maintenance Coordinator", shape:"low-dome", tint:"#1f2a10", state:"waiting", role:"Triages maintenance requests, applies the approval policy and books the trade",
   when:"08:15", preview:"the mill house roof waits for you.",
   thread:[
     {kind:"stamp", text:"Today 08:15"},
     {kind:"agent", text:"two requests overnight. the leaking tap at riverside house is €15, inside the €100 policy, so i approved it and booked tomás. the mill house roof is a €15,000 quotation from barrow roofing, so it waits for management."},
     {kind:"user", text:"get a second quote"},
     {kind:"agent", text:"i'll ask for one and put it beside barrow's in your approvals. sinéad says the roof is weathertight for now."}
   ]},
  {id:"comms", name:"Occupant Comms", shape:"offset-pebble", tint:"#10282a", state:"working", role:"Keeps occupants posted on maintenance and notices, from approved templates",
   when:"Yesterday", preview:"riverside house, unit 2 told the plumber's time.",
   thread:[
     {kind:"stamp", text:"Yesterday 16:10"},
     {kind:"agent", text:"told riverside house, unit 2 that tomás will be there at 09:30 about the tap. oak court occupants had their smoke alarm visit confirmed. every message used an approved template."}
   ]},
  {id:"ops", name:"Ops Watchdog", shape:"shield", tint:"#241b2e", state:"complete", role:"Watches every source and automation and keeps them running",
   when:"06:04", preview:"every demo source is current.",
   thread:[
     {kind:"stamp", text:"Today 06:04"},
     {kind:"agent", text:"email, whatsapp and the rent spreadsheet were read overnight. the simulated bank lines for accounts a, b and c landed at 06:00. nothing needs you."}
   ]}
];

const KPI_DEFS = {
  revenue:{label:"Rent expected", value:"€19,200", delta:"24 units", dir:"up", hint:"December", hero:true},
  cash:{label:"Rent collected", value:"€17,200", delta:"89.6%", dir:"up", hint:"of expected"},
  overdue:{label:"Outstanding rent", value:"€2,000", delta:"3 units", dir:"down", hint:"December"},
  margin:{label:"Revenue blocked", value:"€10,000/mo", delta:"28 days late", dir:"down", hint:"Carlow House"},
  occupancy:{label:"Occupied units", value:"24", delta:"of 24", dir:"up", hint:"Kobe Living"},
  certs:{label:"Certs outstanding", value:"2", delta:"of 8", dir:"down", hint:"Carlow House"},
  maintenance:{label:"Open maintenance jobs", value:"3", delta:"1 needs approval", dir:"up", hint:"Kobe Living"},
  members:{label:"Blueprint members", value:"8", delta:"Next 15 Dec", dir:"up", hint:"mastermind"}
};

/* Five dashboards. Chart values for EUR areas are in thousands. Figures are fictional demo data. */
const ASPECT_DEFS = [
  {id:"executive", label:"Executive", color:"var(--accent)", owner:"DAMIEN CLEARY", description:"What is holding money back, and the decisions only you can make.",
   kind:"columns", chartTitle:"Rent held back by delays", chartUnit:"EUR",
   chart:[["Jan",4.8,"€0k"],["Feb",4.8,"€0k"],["Mar",0,"€0k"],["Apr",0,"€0k"],["May",4.8,"€0k"],["Jun",2.4,"€0k"],["Jul",0,"€0k"],["Aug",0,"€0k"],["Sep",0,"€0k"],["Oct",0,"€0k"],["Nov",10,"€0k"],["Dec",10,"€0k"]],
   splitTitle:"Decisions waiting",
   split:[["Approvals","2","50%",1],["Certificates","1","25%",0],["Rent review","1","25%",0]],
   tableCols:["Decision","Value","Waiting","Owner"],
   table:[["Mill House roof repair","€15,000","1 hour","Damien Cleary"],["Northline part-payment","€4,000","2 hours","Damien Cleary"],["Carlow House certificate chasers","€10,000/mo","3 hours","Damien Cleary"],["Account C unmatched payment","€800","1 hour","Niamh Kavanagh"]],
   metrics:[["Revenue blocked","€10,000/mo","+€10,000","down","Carlow House",[0,0,.1,.1,.1,.2,.6,1,1]],
     ["Outstanding rent","€2,000","3 units","down","December",[.2,.3,.25,.35,.3,.4,.5,.7,.8]],
     ["Decisions waiting","4","−1","up","today",[.8,.7,.75,.6,.65,.55,.6,.5,.45]],
     ["Occupied units","24","+2","up","of 24",[.6,.62,.66,.7,.74,.8,.86,.92,1]]]},
  {id:"refurb", label:"Refurbishment", color:"#9fb8a8", owner:"CIARÁN DOYLE", description:"Projects on site, certificates and contractor sign-offs.",
   kind:"columns", chartTitle:"Active projects by month", chartUnit:"PROJECTS",
   chart:[["Jan",1,"1"],["Feb",1,"1"],["Mar",2,"2"],["Apr",2,"2"],["May",3,"3"],["Jun",3,"3"],["Jul",2,"2"],["Aug",2,"2"],["Sep",2,"2"],["Oct",2,"2"],["Nov",2,"2"],["Dec",2,"2"]],
   splitTitle:"Carlow House certificates",
   split:[["Received","6","75%",1],["Needs correction","1","12.5%",0],["Not received","1","12.5%",0]],
   tableCols:["Project","Stage","Certificates","Next step"],
   table:[["Carlow House","Complete, awaiting certificates","6 of 8","Corrected fire alarm cert"],["Market Court","Electrical works","2 of 8","Snag walk Wednesday"]],
   metrics:[["Active projects","2","+0","up","Carlow House, Market Court",[.4,.4,.6,.6,.8,.8,.6,.6,.6]],
     ["Certs outstanding","2","of 8","down","Carlow House",[.2,.3,.4,.5,.6,.7,.8,.9,1]],
     ["Days past planned occupation","28","since 9 Nov","down","Carlow House",[.1,.2,.3,.4,.5,.6,.7,.85,1]],
     ["Invoice lines signed off","1 of 3","Northline","up","Market Court",[.1,.1,.2,.2,.3,.3,.3,.33,.33]]]},
  {id:"kobe", label:"Kobe Living", color:"#c9b086", owner:"SINÉAD MURPHY", description:"Occupied units, maintenance and occupant messages.",
   kind:"columns", chartTitle:"Occupied units by month", chartUnit:"UNITS",
   chart:[["Jan",18,"18"],["Feb",18,"18"],["Mar",19,"19"],["Apr",20,"20"],["May",20,"20"],["Jun",21,"21"],["Jul",22,"22"],["Aug",22,"22"],["Sep",23,"23"],["Oct",24,"24"],["Nov",24,"24"],["Dec",24,"24"]],
   splitTitle:"Units by property",
   split:[["Riverside House","6","25%",1],["Oak Court","6","25%",0],["Mill House","6","25%",0],["The Mews","6","25%",0]],
   tableCols:["Job","Property","Cost","Status"],
   table:[["Leaking tap","Riverside House","€15","Approved under policy"],["Roof repair","Mill House","€15,000","Needs approval"],["Smoke alarm battery","Oak Court","€12","Booked"]],
   metrics:[["Occupied units","24","+2","up","of 24",[.6,.62,.66,.7,.74,.8,.86,.92,1]],
     ["Open maintenance jobs","3","−2","up","this week",[.8,.7,.75,.6,.55,.5,.45,.4,.36]],
     ["First reply","4h","−1h","up","average",[.8,.76,.7,.66,.6,.56,.5,.46,.42]],
     ["Messages sent","31","+6","up","from approved templates",[.4,.46,.5,.48,.56,.6,.66,.7,.76]]]},
  {id:"finance", label:"Financial control", color:"#7fd8a4", owner:"NIAMH KAVANAGH", description:"Rent in, by vehicle and account, and what is still outstanding.",
   kind:"area", chartTitle:"Rent collected by month", chartUnit:"EUR",
   chart:[["Jan",13.6,"€0k"],["Feb",14.4,"€0k"],["Mar",14.4,"€0k"],["Apr",15.2,"€0k"],["May",16,"€0k"],["Jun",16.8,"€0k"],["Jul",17.6,"€0k"],["Aug",17.6,"€0k"],["Sep",18.4,"€0k"],["Oct",19.2,"€0k"],["Nov",18.4,"€0k"],["Dec",17.2,"€0k"]],
   splitTitle:"December by vehicle",
   split:[["Vehicle A, Account A","€9.2k","53%",1],["Vehicle B, Account B","€4.0k","23%",0],["Vehicle C, Account C","€4.0k","23%",0]],
   tableCols:["Property","Expected","Collected","Outstanding"],
   table:[["Riverside House","€4,800","€4,400","€400"],["Oak Court","€4,800","€4,800","€0"],["Mill House","€4,800","€4,000","€800"],["The Mews","€4,800","€4,000","€800"]],
   metrics:[["Rent collected","€17,200","89.6%","up","of €19,200 expected",[.5,.56,.58,.62,.66,.7,.74,.78,.8]],
     ["Outstanding rent","€2,000","3 units","down","December",[.2,.3,.25,.35,.3,.4,.5,.7,.8]],
     ["Collection rate","89.6%","month to date","up","of expected",[.5,.55,.6,.62,.66,.7,.74,.8,.84]],
     ["Unmatched payments","1","€800","up","Account C, for review",[.3,.2,.3,.2,.1,.2,.1,.2,.2]]]},
  {id:"blueprint", label:"Blueprint", color:"#a9b7d6", owner:"AOIFE BRENNAN", description:"Real Estate Blueprint members, sessions and questions.",
   kind:"funnel", funnel:[["Enquiries","21","—",21],["Discovery calls","13","62% of enquiries",13],["Joined","8","62% of calls",8],["Booked for 15 Dec","8","all members",8]], chartTitle:"Members by month", chartUnit:"MEMBERS",
   chart:[["Jan",3,"3"],["Feb",3,"3"],["Mar",4,"4"],["Apr",4,"4"],["May",5,"5"],["Jun",5,"5"],["Jul",6,"6"],["Aug",6,"6"],["Sep",6,"6"],["Oct",7,"7"],["Nov",8,"8"],["Dec",8,"8"]],
   splitTitle:"Members by stage",
   split:[["Building a first portfolio","4","50%",1],["Refurbishing","3","38%",0],["Scaling","1","12%",0]],
   tableCols:["Session","Date","Booked","Topic"],
   table:[["Mastermind","15 Dec","8 of 8","Financing a refurbishment"],["Mastermind","17 Nov","7 of 8","Reading a rent roll"],["Mastermind","20 Oct","7 of 7","Choosing an ownership vehicle"]],
   metrics:[["Members","8","+2","up","this year",[.3,.3,.4,.4,.5,.5,.6,.7,.8]],
     ["Next mastermind","15 Dec","in 8 days","up","8 of 8 booked",[.5,.5,.5,.5,.5,.5,.5,.5,.5]],
     ["Attendance","94%","+4pt","up","last three sessions",[.6,.64,.7,.72,.76,.8,.84,.88,.9]],
     ["Questions answered","26","+9","up","between sessions",[.3,.36,.4,.46,.5,.6,.66,.74,.8]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  executive:{grid:"Decisions made", unit:"decisions", week:"Decisions by weekday", rate:2.4},
  refurb:{grid:"Site updates", unit:"updates", week:"Updates by weekday", rate:4.2},
  kobe:{grid:"Maintenance requests", unit:"requests", week:"Requests by weekday", rate:1.1},
  finance:{grid:"Payments matched", unit:"payments", week:"Payments by weekday", rate:1.6},
  blueprint:{grid:"Member questions", unit:"questions", week:"Questions by weekday", rate:0.9}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Carlow House launch", "Arrears this month", "Contractor certificates", "Acquisition pipeline", "Maintenance spend"];

const FILTER_GROUPS = [
  {title:"AREA", items:["Executive","Refurbishment","Kobe Living","Financial control","Blueprint"]},
  {title:"SPINE", items:["Property","Vehicle","Person","Contractor","Module"]},
  {title:"TIME", items:["This week","This month","This quarter","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Weekly group report", kind:"report", owner:"Briefing", ownerKind:"agent", initials:"BR",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"Mon 14 Dec", last:"Sent to 3 people", status:"healthy", rate:98, on:true,
   what:"Pulls last week's figures from every division, writes the commentary and sends one page to Damien, Aoife and Niamh before Monday's meeting.",
   why:"The meeting used to start with twenty minutes of people reading figures off their own spreadsheets.",
   saved:"6 hours a month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's figures across all five dashboards"],["Check","Flag anything moving more than 10%"],["Draft","Write the one-page commentary"],["Send","Email the management team"],["Update","File the report against the week"]],
   runs:[["Today 08:00","1m 04s","ok","3 recipients","€0.04"],["Mon 30 Nov 08:00","58s","ok","3 recipients","€0.03"],["Mon 23 Nov 08:00","1m 02s","ok","3 recipients","€0.04"]]},
  {id:"o2", name:"Rent reconciliation", kind:"automation", owner:"Rent Reconciliation", ownerKind:"agent", initials:"RR",
   trigger:"Daily, 06:00", triggerKind:"schedule", next:"Tomorrow", last:"23 matched, 1 to review", status:"approval", rate:97, on:true,
   what:"Matches each bank line in Accounts A, B and C to a rent obligation, and holds anything without a clear match for Accounts to review.",
   why:"Rent was matched by hand across three accounts and a spreadsheet, so a short payment could go unnoticed for weeks.",
   saved:"12 hours a month",
   steps:[["Trigger","Every day at 06:00"],["Find","New bank lines in Accounts A, B and C (simulated)"],["Check","Match each line to an €800 obligation"],["Approval","Accounts reviews anything unmatched","gate"],["Update","Mark obligations paid in Pulse"]],
   runs:[["Today 06:00","38s","ok","23 matched","€0.02"],["Yesterday 06:00","31s","ok","4 matched","€0.01"],["Sat 06:00","29s","ok","2 matched","€0.01"]]},
  {id:"o3", name:"Maintenance triage", kind:"automation", owner:"Maintenance Coordinator", ownerKind:"agent", initials:"MC",
   trigger:"New request", triggerKind:"event", next:"Event-based", last:"2 triaged today", status:"healthy", rate:99, on:true,
   what:"Reads each request from WhatsApp or email, prices it, approves anything inside the €100 policy and books the trade.",
   why:"Small jobs waited behind big ones because every request went through the same inbox.",
   saved:"10 hours a month",
   steps:[["Trigger","A maintenance request arrives"],["Find","The unit, the property and its history"],["Check","Cost against the €100 policy"],["Approval","Management approves anything above it","gate"],["Send","Book the trade"],["Update","Tell the occupant from an approved template"]],
   runs:[["Today 08:15","9s","ok","Roof sent for approval","€0.01"],["Today 07:52","6s","ok","Tap approved, €15","€0.01"],["Fri 14:30","7s","ok","Smoke alarm booked","€0.01"]]},
  {id:"o4", name:"Certificate chase", kind:"routine", owner:"Certification Agent", ownerKind:"agent", initials:"CA",
   trigger:"Weekdays, 09:00", triggerKind:"schedule", next:"Tomorrow", last:"2 chasers drafted", status:"approval", rate:100, on:true,
   what:"Checks every certificate a project still needs, reads what has arrived against the drawings and drafts a chaser for anything missing or wrong.",
   why:"Carlow House showed that one missing document can hold back a whole building.",
   saved:"5 hours a month",
   steps:[["Trigger","Every weekday at 09:00"],["Find","Certificates still outstanding per project"],["Check","Read new certificates against the drawings"],["Draft","Write a chaser to the contractor"],["Approval","Project manager or owner approves","gate"],["Send","Email the contractor"]],
   runs:[["Today 09:00","14s","ok","2 chasers drafted","€0.01"],["Fri 09:00","11s","ok","1 received","€0.01"],["Thu 09:00","12s","ok","0 new","€0.00"]]},
  {id:"o5", name:"Morning briefing", kind:"routine", owner:"Briefing", ownerKind:"agent", initials:"BR",
   trigger:"Weekdays, 07:00", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 07:02", status:"healthy", rate:100, on:true,
   what:"Reads the whole group overnight and tells you the few things that actually need you.",
   why:"You were opening six spreadsheets and two inboxes before your first coffee.",
   saved:"9 hours a month",
   steps:[["Trigger","Every weekday at 07:00"],["Find","Overnight changes across rent, projects and approvals"],["Check","Drop anything already handled"],["Draft","Write the briefing"],["Send","Post to Home and WhatsApp"]],
   runs:[["Today 07:00","22s","ok","1 briefing","€0.02"],["Fri 07:00","19s","ok","1 briefing","€0.02"],["Thu 07:00","24s","ok","1 briefing","€0.02"]]},
  {id:"o6", name:"Contractor invoice check", kind:"task", owner:"Project Control", ownerKind:"agent", initials:"PC",
   trigger:"Invoice received", triggerKind:"event", next:"Event-based", last:"Northline split by sign-off", status:"healthy", rate:96, on:true,
   what:"Matches each contractor invoice line to the project manager's sign-offs and proposes paying only what is signed off.",
   why:"Invoices were paid in full while parts of the work were still on the snag list.",
   saved:"4 hours a month",
   steps:[["Trigger","A contractor invoice arrives"],["Find","Sign-offs for each line"],["Check","Amounts against the agreed price"],["Approval","Owner approves the payment","gate"],["Update","Hold unsigned lines for the next run"]],
   runs:[["Mon 11:20","21s","ok","€4,000 ready, €6,000 held","€0.02"],["Tue 24 Nov 10:05","18s","ok","Paid in full","€0.02"]]},
  {id:"o7", name:"Occupant notices", kind:"automation", owner:"Occupant Comms", ownerKind:"agent", initials:"OC",
   trigger:"Job booked or moved", triggerKind:"event", next:"Event-based", last:"3 sent yesterday", status:"healthy", rate:100, on:true,
   what:"Tells occupants when a trade is coming, when a job moves and when it is done, from approved templates only.",
   why:"Occupants were ringing to ask when someone would come.",
   saved:"6 hours a month",
   steps:[["Trigger","A maintenance job is booked or moved"],["Find","The occupant and their preferred channel"],["Draft","Fill the approved template"],["Send","WhatsApp or email the occupant"]],
   runs:[["Yesterday 16:10","4s","ok","Riverside House, unit 2","€0.01"],["Yesterday 11:40","5s","ok","Oak Court, 2 units","€0.01"]]},
  {id:"o8", name:"Mastermind preparation", kind:"report", owner:"Operations", ownerKind:"person", initials:"AB",
   trigger:"5 days before a session", triggerKind:"event", next:"10 Dec", last:"Agenda sent 12 Nov", status:"healthy", rate:100, on:true,
   what:"Gathers members' questions since the last session, drafts the agenda and sends joining details to the eight Blueprint members.",
   why:"Questions from members were scattered across email and WhatsApp.",
   saved:"3 hours a month",
   steps:[["Trigger","Five days before a mastermind"],["Find","Members' questions since the last session"],["Draft","Write the agenda"],["Approval","Aoife checks it","gate"],["Send","Email the members"]],
   runs:[["12 Nov 09:00","26s","ok","8 members","€0.02"],["15 Oct 09:00","24s","ok","7 members","€0.02"]]},
  {id:"o9", name:"Overnight source check", kind:"automation", owner:"Ops Watchdog", ownerKind:"agent", initials:"OW",
   trigger:"Daily, 03:00", triggerKind:"schedule", next:"Tonight", last:"All demo sources current", status:"healthy", rate:100, on:true,
   what:"Confirms every source read overnight and the backup finished, and raises a note only if something needs a look.",
   why:"A source only counts if someone checks it every day.",
   saved:"2 hours a month",
   steps:[["Trigger","Every day at 03:00"],["Check","Every source was read"],["Check","Last backup completed"],["Send","Note only if something needs a look"]],
   runs:[["Today 03:00","8s","ok","6 sources","€0.00"],["Yesterday 03:00","9s","ok","6 sources","€0.00"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by property and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Approve the Mill House roof repair", status:"Review", priority:"High", who:"DC",
   due:"Due 15:30", late:false, client:"Mill House", day:"Today", mins:"15 mins", view:"Review"},
  {id:"w2", title:"Chase Brightwater for the corrected fire alarm certificate", status:"In progress", priority:"High", who:"CD",
   due:"Due today", late:false, client:"Carlow House", day:"Today", mins:"20 mins", view:"Due tasks"},
  {id:"w3", title:"Get the ventilation commissioning record from Airflow", status:"In progress", priority:"High", who:"CD",
   due:"1d overdue", late:true, client:"Carlow House", day:"Today", mins:"20 mins", view:"Due tasks"},
  {id:"w4", title:"Review the unmatched €800 in Account C", status:"Not started", priority:"Medium", who:"NK",
   due:"Tomorrow", late:false, client:"The Mews", day:"Tue", mins:"15 mins", view:"All tasks"},
  {id:"w5", title:"Walk the Market Court snag list", status:"Not started", priority:"Medium", who:"CD",
   due:"Wednesday", late:false, client:"Market Court", day:"Wed", mins:"1 hour", view:"All tasks"},
  {id:"w6", title:"Sign off November rent reconciliation", status:"Done", priority:"Medium", who:"NK",
   due:"Done Friday", late:false, client:"Cleary Group", day:"Fri", mins:"1 hour", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"Rent reconciliation", state:"live", trigger:"schedule · daily 06:00",
   actions:[["rent.match","write"],["notify.inbox","write"]], lastRun:"Today 06:00",
   result:"23 matched · 1 to review", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Approval routing over €100", state:"live", trigger:"event · core.approval.created",
   actions:[["approvals.route","read"],["notify.inbox","write"]], lastRun:"Today 08:16",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Certificate chase", state:"live", trigger:"schedule · weekdays 09:00",
   actions:[["email.draft","write"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"10 ok",
   runs:["idle","idle","ok","ok","ok","ok","ok","idle","idle","ok","ok","ok","ok","ok"]},
  {name:"Occupant notices", state:"live", trigger:"event · maintenance.job.booked",
   actions:[["whatsapp.send","external"]], lastRun:"Yesterday 16:10",
   result:"ok", resultKind:"ok", runSummary:"12 ok",
   runs:["ok","ok","idle","ok","ok","ok","ok","idle","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning briefing", cadence:"Every weekday · 07:00", next:"Tomorrow 07:00", owner:"Briefing", on:true, day:1},
  {id:"s2", name:"Rent reconciliation", cadence:"Daily · 06:00", next:"Tomorrow 06:00", owner:"Rent Reconciliation", on:true, day:1},
  {id:"s3", name:"Overnight source check", cadence:"Daily · 03:00", next:"Tonight 03:00", owner:"Ops Watchdog", on:true, day:0},
  {id:"s4", name:"Certificate chase", cadence:"Weekdays · 09:00", next:"Tomorrow 09:00", owner:"Certification Agent", on:true, day:1},
  {id:"s5", name:"Carlow House launch check", cadence:"Weekdays · 09:00", next:"Tomorrow 09:00", owner:"Carlow House launch", on:true, day:1}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Site visits"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"6", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Running late", value:"1", hint:"past their due date", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"1", hint:"nobody owns it yet", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"5", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Properties","records","Units, vehicles and accounts"],
  ["People","records","Staff, occupants, members and contractors"],
  ["Files","records","Certificates, quotations and contracts"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Maintenance","work","Requests, costs, trades booked"],
  ["Approvals","work","What is waiting on a decision"],
  ["Rent obligations","money","Expected, paid, outstanding"],
  ["Contractor invoices","money","Lines, sign-offs, holds"],
  ["Bank lines","money","Simulated feed, Accounts A to C"],
  ["Activity log","system","Every event, agent and human"],
  ["Modules","system","What this client has installed"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read rent ledger","read"],
  ["Read certificates","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Book maintenance","write"],["Raise approval","write"],
  ["Send email","external"],["Send WhatsApp","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "2,140 records"],
  ["Learning how this business words things", "organisation → contractor"],
  ["Researching Irish lettings and refurbishment", "12 sources"],
  ["Writing its own system prompt", "1,240 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine it later.",
   options:[["Calendar","Meetings and what is coming up"],["Email","Unread and actionable inbox items"],
            ["Properties","Properties and projects that moved since yesterday"],["Money","Rent, arrears and anything at risk"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 07:30","Before the first site visit"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Properties",   "#c8f04b", 0.00, 0.62, 46],
  ["People",       "#6ad0f0", 0.90, 0.70, 52],
  ["Files",        "#b06cf0", 1.75, 0.66, 58],
  ["Tasks",        "#f0c04b", 2.55, 0.72, 44],
  ["Rent",         "#f0567f", 3.35, 0.60, 38],
  ["Certificates", "#5fe0a8", 4.15, 0.70, 40],
  ["Contractors",  "#f0803a", 4.95, 0.64, 30],
  ["Approvals",    "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
