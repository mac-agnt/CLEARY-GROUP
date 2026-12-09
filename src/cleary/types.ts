/* Cleary Group demo: the shared record types. Every module reads and writes these
   through the one store in store.ts, so a change in one place shows everywhere. */

export type DivisionId = "all" | "acq" | "refurb" | "kobe" | "blueprint";
export type RoleId = "owner" | "ops" | "pm" | "accounts" | "kobe" | "contractor" | "engineer" | "occupant" | "maint";

export type Ref = { kind: RefKind; id: string };
export type RefKind =
  | "property" | "unit" | "occupant" | "agreement" | "obligation" | "txn" | "account"
  | "cert" | "invoice" | "task" | "project" | "job" | "acq" | "contractor" | "member" | "session" | "applicant" | "approval";

export type Stage = "acquisition" | "refurbishment" | "certification" | "handover" | "occupied";

export type Property = {
  id: string;
  name: string;
  town: string;
  county: string;
  vehicle: string;
  division: Exclude<DivisionId, "all" | "blueprint">;
  stage: Stage;
  units: number;
  account?: string;
  rentPerUnit: number;
  forecastMonthly?: number;
  plannedOccupation?: string;
  photo: string;
  manager: string;
  acquired?: string;
  note?: string;
};

export type Unit = { id: string; propertyId: string; label: string; occupantId?: string; beds: number };

export type Occupant = {
  id: string;
  name: string;
  unitId: string;
  propertyId: string;
  agreementId: string;
  phone: string;
  since: string;
  /** Payment reference: property code, unit, initials (e.g. RIV1-APT3-EK). */
  payRef: string;
  /** Bank accounts that have paid this occupant's rent before (masked). Used when the reference is missing. */
  payerAccounts: { iban: string; name: string; months: string[] }[];
  messages: { at: string; from: string; text: string }[];
};

export type Agreement = {
  id: string;
  occupantId: string;
  type: "Tenancy" | "Licence";
  start: string;
  review: string;
  rent: number;
  dueDay: number;
  deposit: "Held" | "Pending" | "Not required";
  depositAmount: number;
  doc: string;
};

export type Obligation = { id: string; occupantId: string; propertyId: string; unitId: string; account: string; period: string; due: string; amount: number; disputed?: string };

export type BankAccount = { id: string; label: string; vehicle: string; iban: string };

export type Allocation = { obligationId: string; amount: number };
export type TxnStatus = "matched" | "unmatched" | "review" | "rejected";
export type Txn = {
  id: string;
  account: string;
  date: string;
  amount: number;
  ref: string;
  payer: string;
  /** Masked account the credit came from. */
  fromIban?: string;
  /** How Pulse matched it: the occupant's reference code, or an account that has paid this room before. */
  matchedBy?: "reference" | "account" | "person";
  status: TxnStatus;
  allocations: Allocation[];
  suggestions?: { obligationId: string; confidence: number; reason: string }[];
  warning?: string;
};

export type ReminderStatus = "prepared" | "scheduled" | "sent" | "cancelled" | "escalated";
export type Reminder = {
  id: string;
  obligationId: string;
  stage: "Friendly reminder" | "Second reminder" | "Human review";
  status: ReminderStatus;
  at: string;
  note: string;
  needsApproval?: boolean;
};

export type CertStatus = "accepted" | "correction" | "missing" | "submitted" | "requested";
export type CertVersion = {
  v: number;
  fileName: string;
  uploadedAt: string;
  by: string;
  confidence: number;
  fields: [string, string, "ok" | "missing" | "conflict"][];
  issues: string[];
};
export type Cert = {
  id: string;
  propertyId: string;
  type: string;
  contractorId: string;
  requirements: string[];
  requested: string;
  due: string;
  status: CertStatus;
  reviewer: string;
  invoiceId?: string;
  promised?: string;
  nextFollowUp?: string;
  reminders: { at: string; how: string; note: string }[];
  versions: CertVersion[];
  reviewNote?: string;
  correction?: { at: string; note: string; auto?: boolean };
  /** Which engineer's folder it files into. */
  discipline: Discipline;
  acceptedAt?: string;
};

export type Discipline = "Fire" | "Structural" | "Electrical" | "Mechanical";
export type Engineer = {
  id: string;
  name: string;
  firm: string;
  role: string;
  disciplines: Discipline[];
  projects: string[];
  username: string;
  lastVisit: string;
  /** Where their files lived before the shared evidence file. */
  was: string;
  invited?: boolean;
};

export type ContractStage = { id: string; label: string; amount: number; invoice?: string; status: "paid" | "invoiced" | "due" };
export type Contract = { id: string; contractorId: string; projectId: string; propertyId: string; title: string; value: number; signed: string; doc: string; stages: ContractStage[] };

export type Pack = {
  certifierReview?: { by: string; at: string };
  submitted?: { at: string; by: string };
  registration?: { ref: string; at: string; by: string };
};

export type HandoverItem = { id: string; label: string; owner: string; done: boolean };

export type ProjectTask = {
  id: string;
  projectId: string;
  phase: string;
  label: string;
  contractorId?: string;
  start: string;
  end: string;
  status: "done" | "complete" | "in-progress" | "scheduled" | "blocked";
  dependsOn: string[];
  evidence: string[];
  needsEvidence?: string;
  signedOff?: { by: string; at: string };
  invoiceLine?: string;
  audit: { at: string; text: string }[];
};

export type Project = {
  id: string;
  propertyId: string;
  name: string;
  stage: string;
  start: string;
  planned: string;
  budget: number;
  committed: number;
  approved: number;
  pm: string;
  contingency: number;
};

export type Contractor = { id: string; name: string; trade: string; contact: string; phone: string; rating: string };

export type InvoiceLine = { id: string; label: string; amount: number; taskId?: string };
export type InvoiceStatus = "blocked" | "ready" | "approved" | "held" | "paid" | "rejected";
export type Invoice = {
  id: string;
  number: string;
  contractorId: string;
  propertyId: string;
  projectId: string;
  amount: number;
  received: string;
  lines: InvoiceLine[];
  certIds: string[];
  status: InvoiceStatus;
  final?: boolean;
  history: { at: string; by: string; text: string }[];
  approval?: { by: string; at: string; reason: string };
};

export type JobStatus = "new" | "assigned" | "accepted" | "in-progress" | "awaiting-approval" | "completed";
export type Job = {
  id: string;
  title: string;
  propertyId: string;
  unitId?: string;
  occupantId?: string;
  trade: string;
  priority: "Routine" | "Urgent" | "Safety";
  status: JobStatus;
  worker?: string;
  estimate: number;
  cost?: number;
  materials?: string;
  report: string;
  photo: string;
  reportedAt: string;
  approval?: { mode: "policy" | "manager"; by: string; at: string };
  approvalNeeded?: boolean;
  evidence: string[];
  comms: { at: string; who: string; text: string }[];
  quoteFrom?: string;
};

export type AcqStage = "Identified" | "Under Review" | "Offer Made" | "Sale Agreed" | "Legal Review" | "Acquired";
export type Acquisition = {
  id: string;
  name: string;
  town: string;
  stage: AcqStage;
  price: number;
  costs: number;
  refurb: number;
  contingency: number;
  rent: number;
  opex: number;
  units: number;
  vehicle: string;
  note: string;
  photo: string;
  propertyId?: string;
  dd: { label: string; status: "done" | "open" | "n/a"; note: string }[];
};

export type ApplicantStage = "Enquiry" | "Application" | "Viewing" | "Review" | "Approved" | "Moved in";
export type Applicant = {
  id: string;
  name: string;
  propertyId: string;
  unit: string;
  stage: ApplicantStage;
  source: string;
  viewing?: string;
  checks: { id: string; label: string; done: boolean }[];
};

export type Member = { id: string; name: string; status: "Active" | "Onboarding" | "Paused"; joined: string; focus: string; followUps: { id: string; text: string; done: boolean }[] };
export type Session = { id: string; title: string; date: string; time: string; venue: string; agenda: string[]; registered: string[]; attended: string[]; notes?: string; done: boolean };
export type Resource = { id: string; title: string; kind: string; session?: string; updated: string };
export type Deal = { id: string; memberId: string; title: string; town: string; status: "Proposed" | "Discussed" | "Follow-up" | "Closed"; next: string };

export type LogEvent = { id: string; at: string; who: string; kind: string; text: string; ref?: Ref; propertyId?: string; tone?: "ok" | "warn" | "bad" | "neutral" };

export type AgentRun = { id: string; agent: string; at: string; lines: { text: string; ref?: Ref; tone?: "ok" | "warn" | "bad" | "neutral" }[] };

export type Focus = { kind: RefKind; id: string } | null;

export type State = {
  division: DivisionId;
  role: RoleId;
  focus: Focus;
  properties: Property[];
  units: Unit[];
  occupants: Occupant[];
  agreements: Agreement[];
  obligations: Obligation[];
  accounts: BankAccount[];
  txns: Txn[];
  reminders: Reminder[];
  certs: Cert[];
  packs: Record<string, Pack>;
  handover: Record<string, HandoverItem[]>;
  projects: Project[];
  tasks: ProjectTask[];
  contractors: Contractor[];
  contracts: Contract[];
  engineers: Engineer[];
  invoices: Invoice[];
  jobs: Job[];
  acqs: Acquisition[];
  applicants: Applicant[];
  members: Member[];
  sessions: Session[];
  resources: Resource[];
  deals: Deal[];
  log: LogEvent[];
  runs: AgentRun[];
  policy: { autoLimit: number; safetyEscalates: boolean; reviewWindows: string[]; autoReturn: boolean; autoDispatch: boolean };
  seq: number;
};
