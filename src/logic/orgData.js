/* Agents › Org chart seed for Cleary Group: property acquisitions, refurbishment, Kobe Living
   (property management) and Real Estate Blueprint (property education). Every figure, name and
   record other than the owner's is fictional demo data.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));

/* Left to right as the group runs: your office, then a property from purchase to rent, then the
   education business and the admin underneath. */
export const DEPTS = [
  { id: "office", short: "Office", name: "Owner's office", lead: "briefing", ...TINT.Lemon },
  { id: "acquisitions", short: "Acquisitions", name: "Property Acquisitions", ...TINT.Sky },
  { id: "refurb", short: "Refurb", name: "Refurbishment", lead: "project", ...TINT.Tangerine },
  { id: "kobe", short: "Kobe", name: "Kobe Living", lead: "maint", ...TINT.Lime },
  { id: "finance", short: "Finance", name: "Financial control", lead: "rent", ...TINT.Mint },
  { id: "blueprint", short: "Blueprint", name: "Real Estate Blueprint", ...TINT.Coral },
  { id: "admin", short: "Admin", name: "Compliance & Admin", lead: "ops", ...TINT.Violet },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every signal to the right team",
  summary: "Reads every email, WhatsApp, spreadsheet change and bank line as it lands, decides which team owns it and hands it over with the property attached. It tracks each one to done. Anything that writes to an occupant or contractor, spends money or changes a record of title waits for a person.",
  triggers: ["Email to the shared mailboxes", "WhatsApp from an occupant, contractor or member", "A spreadsheet is updated", "The 06:00 bank lines and the 07:00 briefing", "A team lead escalates"],
  tools: ["Gmail", "WhatsApp", "Excel", "Bank feed", "Bookkeeping"],
  outputs: "A routed task with an owner, a due time and the property it belongs to.",
  gate: "Messages to contractors, spend over €100 and anything in an approval slot wait for Damien or Aoife.",
  handoffs: [],
  shape: "wide-eyed", tint: TINT.Lime.tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every email, WhatsApp and bank line", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Routes each task to the team that owns it", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything that spends or sends for your yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Owner's office */
  A("briefing", "office", "Briefing", REAL.briefing.role, "idle",
    "Reads rent, projects, maintenance and approvals overnight and posts the 07:00 briefing to Home and WhatsApp. This morning it put the Mill House roof, the Carlow House certificates and the Northline invoice in front of you and left the rest alone.",
    ["Every weekday at 07:00", "A team lead escalates overnight"], ["Tasks", "Approvals", "Bank feed", "WhatsApp"],
    "One briefing with at most three things that need you, each with one action.", ["office.approvals", "office.report"]),
  A("office.approvals", "office", "Approval Router", "Sends each approval to the right slot", "live",
    "Runs every request through the approval rules: maintenance up to €100 is approved under policy, and the rest goes to Damien's 10:00 or 15:30 slot. Each decision is written as the person who made it.",
    ["An approval is raised", "A request is still open after its slot"], ["Approvals", "Tasks", "Gmail"],
    "Each request in the right slot, with its steps, owner and due time.", ["briefing"],
    "It routes requests. Only a person approves them.", { ask: "What needs my decision today?" }),
  A("office.report", "office", "Weekly Report", "Writes Monday's group one-pager", "idle",
    "Pulls last week's figures from every division, flags anything that moved more than 10% and sends one page to Damien, Aoife and Niamh before Monday's meeting.",
    ["Mondays at 08:00"], ["Excel", "Bank feed", "Tasks", "Gmail"],
    "A one-page report filed against the week and emailed to three people.", ["rent"], "",
    { ask: "Which tasks slipped last week?" }),
  A("office.handover", "office", "Weekend Handover", "Writes Friday's maintenance handover", "idle",
    "Every Friday at 16:30 it lists the open maintenance jobs, who covers call-outs and anything an occupant is waiting on, and sends it to whoever is on.",
    ["Fridays at 16:30"], ["Tasks", "WhatsApp"],
    "A handover note on WhatsApp for the weekend cover.", ["maint"], "",
    { ask: "Which maintenance jobs are open before the weekend?" }),

  /* Property Acquisitions */
  A("acquisitions", "acquisitions", "Deal Scout", "Keeps the acquisitions pipeline in one place", "idle",
    "Tracks the five properties on the acquisitions list, from first look to offer, and books viewings into the calendar. Station Road House has a viewing on Thursday. Figures stay illustrative until a survey is done.",
    ["A property is added to the list", "A viewing is booked"], ["Excel", "Calendar", "Files"],
    "One pipeline with a stage, a next step and the working figures for each property.", ["acq.appraisal", "acq.diligence"],
    "Offers are made only by Damien.", { ask: "Where is each acquisition up to?" }),
  A("acq.appraisal", "acquisitions", "Appraisal", "Prices a deal from rent and refurbishment cost", "planned",
    "Will build a first appraisal from comparable rents, the refurbishment estimate and the ownership vehicle the property would sit in.",
    ["A viewing is completed"], ["Excel", "Files"],
    "A one-page appraisal for each property.", ["acquisitions", "project"], "",
    { ask: "What would Station Road House need to work?" }),
  A("acq.diligence", "acquisitions", "Due Diligence", "Collects the documents before an offer", "planned",
    "Will gather title, planning and survey documents into one folder per property and list what is missing.",
    ["An offer is being considered"], ["Files", "Gmail"],
    "A document checklist per property, with what is still to come.", ["acquisitions"], "",
    { ask: "What documents do we have on Quay Street Offices?" }),

  /* Refurbishment */
  A("project", "refurb", "Project Control", REAL.project.role, "approval",
    "Matches each contractor invoice line to Ciarán's sign-offs. Northline invoiced €10,000 for Market Court and only €4,000 is signed off, so it proposed paying that and holding €6,000.",
    ["A contractor invoice arrives", "A line is signed off"], ["Gmail", "Files", "Approvals"],
    "A payment proposal per invoice, split by what is signed off.", ["finance.payments", "office.approvals"],
    "Payments wait for Damien's yes."),
  A("certs", "refurb", "Certification Agent", REAL.certs.role, "approval",
    "Tracks the eight certificates each project needs and reads every one against the drawings. Carlow House has six. Brightwater's fire alarm certificate needs a correction and Airflow's ventilation record hasn't arrived.",
    ["Weekdays at 09:00", "A certificate arrives by email"], ["Gmail", "Files", "Tasks"],
    "A certificate register per project and a drafted chaser for anything missing.", ["close", "refurb.snags"],
    "Chasers go out after Ciarán or Damien approves them."),
  A("close", "refurb", "Carlow House launch", REAL.close.role, "live",
    "Three agents working one launch. Carlow House is down to two documents; nothing else on site blocks occupation.",
    ["Weekdays at 09:00"], ["Files", "Gmail", "Calendar"],
    "A proposed occupation date once the last certificate is in.", ["briefing", "kobe.lettings"],
    "Occupation is signed off by Eoin Fitzgerald as assigned certifier."),
  A("refurb.snags", "refurb", "Snag List", "Tracks snags to sign-off", "live",
    "Keeps each project's snag list from Ciarán's site photos and marks what blocks sign-off. Market Court's snag walk is on Wednesday.",
    ["Site photos arrive on WhatsApp", "A snag walk is booked"], ["WhatsApp", "Files", "Tasks"],
    "A snag list per project with an owner and a photo for each item.", ["project"], "",
    { ask: "What is left on the Market Court snag list?" }),
  A("refurb.contractors", "refurb", "Contractor Diary", "Keeps every trade's dates in one calendar", "idle",
    "Books contractor visits around each other and tells Ciarán when a trade's dates move.",
    ["A contractor confirms a date", "A date moves"], ["Calendar", "Gmail", "WhatsApp"],
    "One diary per project with every trade's dates.", ["refurb.snags"], "",
    { ask: "Which contractors are on site this week?" }),

  /* Kobe Living */
  A("maint", "kobe", "Maintenance Coordinator", REAL.maint.role, "approval",
    "Reads each request, prices it and applies the €100 policy. The €15 tap at Riverside House was approved and booked; the €15,000 Mill House roof quotation waits for management.",
    ["A request arrives on WhatsApp or email", "A quotation comes in"], ["WhatsApp", "Gmail", "Tasks"],
    "Every request priced, approved or escalated, and booked.", ["comms", "office.approvals"],
    "Anything over €100 waits for management."),
  A("comms", "kobe", "Occupant Comms", REAL.comms.role, "live",
    "Tells occupants when a trade is coming, when a job moves and when it is done, from approved templates only. Riverside House, unit 2 knows Tomás is coming at 09:30.",
    ["A job is booked or moved", "A notice is approved"], ["WhatsApp", "Gmail"],
    "A message to the occupant at each step.", ["maint"],
    "Only sends templates Sinéad has approved."),
  A("kobe.lettings", "kobe", "Lettings", "Keeps every unit let", "idle",
    "Tracks tenancies, renewal dates and the turnover between occupants. All 24 units are let, and it will take on Carlow House's units once occupation is signed off.",
    ["A renewal date is 60 days out", "A unit comes free"], ["Files", "Excel", "Gmail"],
    "A tenancy record for every unit, with the next date that matters.", ["rent", "comms"], "",
    { ask: "When do the next tenancies come up for renewal?" }),
  A("kobe.safety", "kobe", "Safety Checks", "Books smoke alarm and safety checks", "live",
    "Books the routine checks for every unit and files each result. The Mews passed all six units on Friday.",
    ["A check falls due", "A unit changes occupant"], ["Calendar", "Tasks", "Files"],
    "A dated result for every unit's checks.", ["maint"], "",
    { ask: "When is the next safety check due?" }),

  /* Financial control */
  A("rent", "finance", "Rent Reconciliation", REAL.rent.role, "live",
    "Matches each simulated bank line for Accounts A, B and C to a rent obligation. December: €17,200 of €19,200 allocated, €2,000 outstanding across three units, and one €800 line held for Niamh.",
    ["New bank lines at 06:00", "An occupant says they have paid"], ["Bank feed", "Excel", "Bookkeeping"],
    "Every obligation marked paid, part paid or outstanding.", ["finance.arrears", "office.report"],
    "It never guesses a match. Unclear lines wait for Niamh."),
  A("finance.arrears", "finance", "Arrears", "Drafts reminders for rent that is late", "approval",
    "Drafts a polite reminder for each unit that is short, in Sinéad's tone, and parks it for approval. Three are drafted for December.",
    ["Five days after rent is due"], ["Gmail", "WhatsApp"],
    "A reminder per unit, parked until approved.", ["comms"],
    "Reminders go out only after Niamh approves them.", { ask: "Who has not paid rent this month?" }),
  A("finance.payments", "finance", "Payment Runs", "Prepares contractor payments", "idle",
    "Builds each payment run from approved invoices, by vehicle and account, and holds anything that isn't signed off.",
    ["An invoice is approved", "The weekly payment run"], ["Bookkeeping", "Approvals"],
    "A payment run per account, ready for release.", ["project"],
    "Runs are released by Damien.", { ask: "What is in the next payment run?" }),
  A("finance.books", "finance", "Bookkeeping Bridge", "Reads the bookkeeping automation's output", "live",
    "Reads what the existing bookkeeping automation codes and lines it up against each vehicle. Simulated in this demo.",
    ["The automation finishes a run"], ["Bookkeeping", "Excel"],
    "Coded transactions filed against the right vehicle.", ["rent"], "",
    { ask: "What was coded overnight?" }),

  /* Real Estate Blueprint */
  A("blueprint", "blueprint", "Member Desk", "Looks after Real Estate Blueprint members", "live",
    "Answers members' questions between sessions, keeps their bookings and gathers questions for the next mastermind. All eight are booked for 15 December.",
    ["A member emails or messages", "Five days before a session"], ["Gmail", "WhatsApp", "Calendar"],
    "An answer or a booking, and a running list of questions for the agenda.", ["blueprint.agenda"],
    "Advice on a member's own deal goes to Damien.", { ask: "What have members asked this month?" }),
  A("blueprint.agenda", "blueprint", "Mastermind Agenda", "Drafts each session's agenda", "idle",
    "Turns members' questions into an agenda and sends joining details once Aoife approves it.",
    ["Five days before a mastermind"], ["Gmail", "Files"],
    "An approved agenda in every member's inbox.", ["blueprint"],
    "Aoife approves every agenda.", { ask: "What is on the 15 December agenda?" }),
  A("blueprint.enrol", "blueprint", "Enrolment", "Handles new member enquiries", "planned",
    "Will answer enquiries about joining and book a discovery call with Damien.",
    ["An enquiry about joining"], ["Gmail", "Calendar"],
    "A discovery call booked, with the enquiry notes attached.", ["blueprint"], "",
    { ask: "How many enquiries came in this quarter?" }),

  /* Compliance & Admin */
  A("ops", "admin", "Ops Watchdog", REAL.ops.role, "live",
    "Checks every source read overnight: email, WhatsApp, the spreadsheets and the simulated bank lines. Everything came through by 06:04.",
    ["Nightly checks at 03:00", "A source is added"], ["Gmail", "WhatsApp", "Excel", "Bank feed"],
    "A morning note: every source checked, and what came in overnight.", ["admin.backups"],
    "Adding a new connection needs an admin to sign in."),
  A("admin.insurance", "admin", "Insurance", "Watches cover and renewal dates", "idle",
    "Gives sixty days' notice before a policy lapses and checks cover before a contractor is booked. The group schedule runs to 1 April 2027.",
    ["60 days before a renewal", "A contractor is booked"], ["Files", "Tasks"],
    "A renewal task, and a cover check on every booking.", ["maint"], "",
    { ask: "When does the insurance renew?" }),
  A("admin.backups", "admin", "Backups", "Checks every nightly backup", "idle",
    "Confirms the nightly backup finished and the restore test passed. Clean at 02:00.",
    ["Daily at 03:00"], ["System health"],
    "A clean bill of health in the morning note.", ["ops"], "",
    { ask: "Is system health OK?" }),
  A("admin.access", "admin", "Access Review", "Reviews who can see and do what", "idle",
    "Checks roles and grants each month, flags access nobody has used in 90 days and logs every permission change. 12 changes this month.",
    ["The first of the month", "Someone joins or leaves"], ["Roles and grants", "Audit log"],
    "A short access report for Damien.", ["office.report"],
    "Access is removed by an admin, never by the agent.", { ask: "Who has access to the rent ledger?" }),
  A("admin.gdpr", "admin", "Data Protection", "Keeps occupant and member data handling in order", "planned",
    "Will keep the processing records for occupant and member data current and pull together any subject access request within the month.",
    ["A data request arrives", "A new source is connected"], ["Files", "Audit log"],
    "Updated processing records and a ready response pack.", ["ops"],
    "Responses go out only after Damien reads them.", { ask: "What occupant data do we hold?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every new signal", "Holding drafts for approval", "The 06:00 bank lines"],
  "briefing": ["The 07:00 briefing", "What needs you today", "Overnight changes"],
  "office.approvals": ["The 10:00 and 15:30 slots", "The €100 maintenance policy", "Decision history"],
  "office.report": ["Monday's one-pager", "Moves over 10%", "Management email"],
  "office.handover": ["Open maintenance jobs", "Weekend cover", "Occupants waiting"],
  "acquisitions": ["The acquisitions list", "Viewings", "Next steps per property"],
  "acq.appraisal": ["Comparable rents", "Refurbishment estimates", "Ownership vehicle"],
  "acq.diligence": ["Title documents", "Planning history", "Surveys"],
  "project": ["Invoice lines", "Sign-offs", "Payment proposals"],
  "certs": ["Certificate registers", "Checks against drawings", "Chasers"],
  "close": ["Carlow House certificates", "Snag status", "Occupation date"],
  "refurb.snags": ["Site photos", "Snag owners", "Sign-off blockers"],
  "refurb.contractors": ["Trade dates", "Clashes", "Dates that move"],
  "maint": ["The €100 policy", "Quotations", "Trades booked"],
  "comms": ["Arrival times", "Approved templates", "Job updates"],
  "kobe.lettings": ["Tenancies", "Renewal dates", "Turnover"],
  "kobe.safety": ["Smoke alarm tests", "Safety checks", "Results filed"],
  "rent": ["Bank lines, Accounts A to C", "€800 obligations", "Unmatched lines"],
  "finance.arrears": ["Short payments", "Reminder drafts", "Occupant replies"],
  "finance.payments": ["Approved invoices", "Payment runs", "Held lines"],
  "finance.books": ["Coded transactions", "Vehicles A, B and C", "Overnight runs"],
  "blueprint": ["Member questions", "Bookings", "Session lists"],
  "blueprint.agenda": ["Agenda drafts", "Joining details", "Approvals"],
  "blueprint.enrol": ["Enquiries", "Discovery calls", "Notes"],
  "ops": ["Source checks", "Overnight reads", "Morning note"],
  "admin.insurance": ["Renewal dates", "Cover checks", "Policy schedule"],
  "admin.backups": ["Nightly backups", "Restore tests", "Morning health note"],
  "admin.access": ["Roles and grants", "Unused access", "Permission log"],
  "admin.gdpr": ["Processing records", "Subject access requests", "New sources"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Routing a certificate email to Refurbishment", "Filing a WhatsApp photo to Market Court", "Holding 2 chasers for your yes", "Sending a tap request to Kobe Living"],
  "briefing": ["Next briefing tomorrow at 07:00"],
  "office.approvals": ["Roof repair is in the 15:30 slot", "Northline part-payment is waiting on Damien", "Checking requests against the €100 policy"],
  "office.report": ["Next report Monday at 08:00"],
  "office.handover": ["Next handover Friday at 16:30"],
  "acquisitions": ["Station Road House viewing on Thursday"],
  "project": ["€4,000 ready, €6,000 held for Northline"],
  "certs": ["Two Carlow House chasers waiting on you"],
  "close": ["Checking for the corrected fire alarm certificate", "Waiting on Airflow's commissioning record", "Holding the inspection slot with Eoin"],
  "refurb.snags": ["Filing Market Court site photos", "Listing lighting snags for Wednesday", "Marking what blocks sign-off"],
  "refurb.contractors": ["Waiting for a contractor date"],
  "maint": ["Roof quotation is with Damien"],
  "comms": ["Telling unit 2 Tomás is on the way", "Confirming Oak Court's smoke alarm visit"],
  "kobe.lettings": ["Next renewal check on the 1st"],
  "kobe.safety": ["Booking Oak Court's battery swap", "Filing The Mews results"],
  "rent": ["23 payments matched, €17,200", "Holding €800 in Account C for Niamh", "Waiting for tomorrow's 06:00 lines"],
  "finance.arrears": ["Three reminders parked for Niamh"],
  "finance.payments": ["Next payment run on Friday"],
  "finance.books": ["Lining up 36 coded transactions", "Filing them by vehicle"],
  "blueprint": ["Answering a question on refurbishment finance", "Confirming 8 of 8 for 15 December"],
  "blueprint.agenda": ["Agenda due 10 December"],
  "ops": ["Every source read by 06:04", "Checking tonight's reads", "Watching the 06:00 bank lines"],
  "admin.insurance": ["Schedule runs to 1 April 2027"],
  "admin.backups": ["Backup clean at 02:00"],
  "admin.access": ["Next review on the 1st"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "certs", name: "A certificate needs a correction", done: "Done. Both chasers are waiting for your yes.", steps: [
    ["orch", "Brightwater's certificate for Carlow House lands in the projects inbox and goes to Refurbishment."],
    ["certs", "Reads it against the drawings. The panel location still names the old plant room."],
    ["close", "Marks Carlow House as two documents from occupation."],
    ["briefing", "Puts €10,000 a month held back in the 07:00 briefing."],
    ["office.approvals", "Puts both chasers in your approvals. Nothing is sent until you say yes."]]},
  { id: "tap", name: "A tap starts leaking", done: "Done. Tap approved under policy and Tomás booked. Nothing needs you.", steps: [
    ["orch", "A WhatsApp from Riverside House, unit 2 reports a leaking tap."],
    ["maint", "Prices it at €15. Inside the €100 policy, so it approves it and books Tomás."],
    ["comms", "Tells the occupant Tomás will be there at 09:30."],
    ["finance.books", "Files the €15 receipt against Vehicle A."]]},
  { id: "roof", name: "A large repair is quoted", done: "Done. The roof quotation is first in your 15:30 approvals.", steps: [
    ["orch", "Barrow Roofing's €15,000 quotation for Mill House arrives by email."],
    ["maint", "Over the €100 policy, so it can't approve it. Attaches Sinéad's note that the roof is weathertight."],
    ["admin.insurance", "Checks the insurance schedule and adds the cover details to the request."],
    ["office.approvals", "Puts it in your 15:30 slot."]]},
  { id: "rent", name: "Rent comes in", done: "Done. €17,200 matched and one line held for Niamh.", steps: [
    ["orch", "Simulated bank lines for Accounts A, B and C arrive at 06:00."],
    ["rent", "Matches 23 payments to their obligations, €17,200 in all, and holds one €800 line."],
    ["finance.arrears", "Drafts reminders for the three units that are short and parks them."],
    ["briefing", "Notes €2,000 outstanding in the 07:00 briefing."]]},
  { id: "invoice", name: "A contractor invoice arrives", done: "Done. €4,000 is ready for your yes, €6,000 held.", steps: [
    ["orch", "Northline's €10,000 invoice for Market Court arrives by email."],
    ["project", "Checks sign-offs: only electrical distribution, €4,000, is signed off."],
    ["refurb.snags", "Adds lighting and final testing to Wednesday's snag walk."],
    ["finance.payments", "Adds €4,000 to the next payment run and holds €6,000."],
    ["office.approvals", "Puts the part-payment in your approvals."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  office: { name: "Office data", tables: [["Briefings", ["briefing"]], ["Approvals", ["office.approvals", "project", "maint"]], ["Reports", ["office.report"]]] },
  acquisitions: { name: "Acquisitions data", tables: [["Pipeline", ["acquisitions"]], ["Appraisals", ["acq.appraisal"]], ["Due diligence", ["acq.diligence"]]] },
  refurb: { name: "Project data", tables: [["Projects", ["project", "close"]], ["Certificates", ["certs", "close"]], ["Snags", ["refurb.snags"]], ["Contractor invoices", ["project", "finance.payments"]], ["Contractor diary", ["refurb.contractors"]]] },
  kobe: { name: "Property data", tables: [["Properties & units", ["kobe.lettings", "rent", "maint"]], ["Tenancies", ["kobe.lettings"]], ["Maintenance jobs", ["maint", "comms"]], ["Occupant messages", ["comms"]], ["Safety checks", ["kobe.safety"]]] },
  finance: { name: "Financial data", tables: [["Rent obligations", ["rent", "finance.arrears"]], ["Bank lines", ["rent"]], ["Coded transactions", ["finance.books"]], ["Payment runs", ["finance.payments"]]] },
  blueprint: { name: "Member data", tables: [["Members", ["blueprint"]], ["Sessions", ["blueprint.agenda", "blueprint"]], ["Member questions", ["blueprint", "blueprint.agenda"]], ["Enquiries", ["blueprint.enrol"]]] },
  admin: { name: "Admin data", tables: [["Sources", ["ops"]], ["Insurance", ["admin.insurance"]], ["Backups", ["admin.backups", "ops"]], ["Roles & grants", ["admin.access"]], ["Processing records", ["admin.gdpr"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "Cleary Group database",
  blurb: "One source of truth for every property, project and vehicle. Every agent reads and writes here, and anything that spends or sends waits for a person. In this demo every source carries sample data.",
  syncs: ["Gmail", "WhatsApp", "Excel", "Bank feed"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live: the demo shows the tools working.
   - id: the tool's key in the brand logo file under components/, which draws its real logo.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch").
   Cleary Group uses email, WhatsApp and spreadsheets today. OneDrive and Dropbox have only been
   discussed, and the bank feed is proposed: their cards say so, and all figures are sample data. */
export const CONNECTORS = [
  { id: "gmail", name: "Gmail", status: "live", last: "Demo data, read just now",
    brings: "Brings in the shared mailboxes: contractor emails, certificates, quotations and member questions.",
    note: "Sample mailbox. Helios reads and files; nothing is sent without your yes.",
    holds: [["Threads", "6,420"], ["Certificates", "184"], ["Quotations", "212"], ["Attachments filed", "2,930"]],
    feeds: ["office", "refurb", "blueprint"], by: "orch", how: "Read by" },
  { id: "whatsapp", name: "WhatsApp", status: "live", last: "Demo data, last message just now",
    brings: "Brings in occupant requests, site photos and contractor updates.",
    note: "Sample conversations. Replies go out from approved templates only.",
    holds: [["Conversations", "1,140"], ["Site photos filed", "3,265"], ["Maintenance requests", "318"], ["Occupant updates", "902"]],
    feeds: ["kobe", "refurb"], by: "maint", how: "Routed by" },
  { id: "excel", name: "Excel", status: "live", last: "Copies imported today at 06:00",
    brings: "Brings in the interlinked spreadsheets: the rent schedule, project trackers and the acquisitions list.",
    note: "Imported copies of sample workbooks. The originals stay where they are.",
    holds: [["Workbooks", "4"], ["Rent obligations", "24"], ["Project lines", "386"], ["Pipeline rows", "5"]],
    feeds: ["finance", "refurb", "acquisitions"], by: "rent", how: "Kept in step by" },
  { id: "bankfeed", name: "Bank feed", status: "live", last: "Simulated lines at 06:00",
    brings: "Brings in bank lines for Accounts A, B and C, one account per ownership vehicle.",
    note: "Proposed, not set up. Every line here is simulated for the demo.",
    holds: [["Accounts", "3"], ["Lines this month", "41"], ["Matched to rent", "23"], ["To review", "1"]],
    feeds: ["finance"], by: "rent", how: "Matched by" },
  { id: "onedrive", name: "OneDrive", status: "live", last: "Discussed, shown with sample folders",
    brings: "Would bring in the document folders: certificates, contracts and drawings per property.",
    note: "Only discussed so far. Nothing is connected; the folders shown are samples.",
    holds: [["Folders", "18"], ["Certificates", "96"], ["Drawings", "140"], ["Contracts", "62"]],
    feeds: ["refurb", "kobe"], by: "certs", how: "Would be read by" },
  { id: "dropbox", name: "Dropbox", status: "live", last: "Discussed, shown with sample folders",
    brings: "An alternative home for the same document folders, if the group prefers it.",
    note: "Only discussed so far. Nothing is connected; the folders shown are samples.",
    holds: [["Folders", "18"], ["Certificates", "96"], ["Drawings", "140"], ["Contracts", "62"]],
    feeds: ["refurb", "acquisitions"], by: "ops", how: "Would be checked by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "Briefings": ["188", ""], "Approvals": ["412", ""], "Reports": ["52", ""],
  "Pipeline": ["5", "excel"], "Appraisals": ["0", ""], "Due diligence": ["0", ""],
  "Projects": ["9", "excel"], "Certificates": ["184", "gmail"], "Snags": ["146", "whatsapp"], "Contractor invoices": ["238", "gmail"], "Contractor diary": ["96", ""],
  "Properties & units": ["30", "excel"], "Tenancies": ["24", ""], "Maintenance jobs": ["318", "whatsapp"], "Occupant messages": ["902", "whatsapp"], "Safety checks": ["144", ""],
  "Rent obligations": ["288", "excel"], "Bank lines": ["41", "bankfeed"], "Coded transactions": ["36", ""], "Payment runs": ["48", ""],
  "Members": ["8", ""], "Sessions": ["11", ""], "Member questions": ["64", "gmail"], "Enquiries": ["21", "gmail"],
  "Sources": ["4", ""], "Insurance": ["6", ""], "Backups": ["365", ""], "Roles & grants": ["14", ""], "Processing records": ["9", ""],
};
