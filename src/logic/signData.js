/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Damien Cleary", email: "damien@clearygroup.ie" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Ireland, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this agreement are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Entire agreement", "This document is the whole agreement between the parties on its subject. It replaces any earlier understanding, written or spoken."],
  ["Governing law", "This agreement is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead.
   The Cleary Group side always names Cleary Group, so new signers from clearygroup.ie land in its column. */
export const SIGN_DOCS = {
  "tenancy": {
    title: "Tenancy Agreement, Oak Court, Unit 4", ref: "KL-T-2026-041", org: "KOBE LIVING", addr: "Part of Cleary Group",
    intro: "This tenancy is made between Vehicle A, the owner of Oak Court, Carlow, acting through its managing agent Kobe Living, part of Cleary Group (“the Landlord”), and Ciara Moran (“the Tenant”).",
    sides: ["For Kobe Living, on behalf of Cleary Group", "Tenant"],
    clauses: [
      ["The home", "Unit 4, Oak Court, Carlow: a two-bedroom apartment with one parking space, let furnished as listed in the attached inventory."],
      ["Term", "Twelve months from 14 December 2026. The tenancy is registered with the Residential Tenancies Board within one month of starting."],
      ["Rent", "€800 a month, paid by standing order on the 1st of each month. The first payment covers 14 to 31 December pro rata."],
      ["Deposit", "€800, held by Kobe Living for the length of the tenancy and returned within ten working days of handover, less any agreed deductions."],
      ["Repairs", "The Tenant reports repairs through the Kobe Living maintenance line. The Landlord keeps the structure, heating and hot water in good repair."]
    ]
  },
  "completion": {
    title: "Practical Completion Certificate, Carlow House", ref: "KSB-PC-0219", org: "KEYSTONE BUILDERS", addr: "Carlow",
    intro: "This certificate is made between Keystone Builders (“the Contractor”) and Cleary Group (“the Employer”) under the building contract for the refurbishment of Carlow House.",
    sides: ["For Keystone Builders", "For Cleary Group"],
    clauses: [
      ["Works", "Refurbishment of Carlow House into six apartments, to the contract drawings and specification."],
      ["Completion date", "The works reached practical completion on 30 November 2026."],
      ["Outstanding certificates", "Two of the eight completion certificates are outstanding: the fire detection and alarm certificate from Brightwater Fire Systems, which needs correction, and the ventilation commissioning record from Airflow Mechanical. Occupation does not begin until both are on file."],
      ["Retention", "Half the retention is released on practical completion. The balance is released at the end of the twelve-month defects period."],
      ["Defects", "The Contractor returns to put right any defects notified in writing during the defects period."]
    ]
  },
  "membership": {
    title: "Membership Agreement, Real Estate Blueprint", ref: "REB-M-2026-08", org: "REAL ESTATE BLUEPRINT", addr: "Part of Cleary Group",
    intro: "This agreement is made between Real Estate Blueprint, part of Cleary Group (“Blueprint”), and Orla Kenny (“the Member”) for membership of the Blueprint mastermind.",
    sides: ["For Real Estate Blueprint, Cleary Group", "Member"],
    clauses: [
      ["Programme", "Twelve months of monthly mastermind sessions, deal reviews and access to the members' channel."],
      ["Fees", "The membership fee and payment schedule are set out in the welcome letter that accompanies this agreement."],
      ["Not advice", "Sessions are education, not financial or investment advice. The Member makes their own decisions and takes their own professional advice."],
      ["Confidentiality", "Deals and figures shared by other members stay within the group and are not passed on."],
      ["Cooling off", "The Member may cancel within fourteen days of signing for a full refund."]
    ]
  },
  "signoff": {
    title: "Stage Sign-off, Market Court Electrical Works", ref: "NLE-SO-1142", org: "NORTHLINE ELECTRICAL", addr: "Kilkenny",
    intro: "This sign-off is made between Northline Electrical (“the Contractor”) and Cleary Group (“the Client”) against invoice NLE-2291 for €10,000 at Market Court, Kilkenny.",
    sides: ["For Northline Electrical", "For Cleary Group"],
    clauses: [
      ["Signed off", "Electrical distribution, €4,000. Inspected on site by Ciarán Doyle on 3 December 2026 and accepted as complete."],
      ["Not yet signed off", "Lighting installation, €3,500, and final testing, €2,500. These stay open on the invoice until each is inspected and accepted."],
      ["Payment", "The Client pays €4,000 on signing. The balance of €6,000 is paid as each remaining stage is signed off."],
      ["Certificate", "On completion of final testing the Contractor provides the electrical completion certificate for Market Court."]
    ]
  },
  "works-order": {
    title: "Works Order, Roof Repair at Mill House", ref: "CG-WO-2026-031",
    intro: "Cleary Group (“the Client”) appoints Barrow Roofing (“the Contractor”) to repair the roof at Mill House, Wexford, on the terms of the Contractor's quotation and the clauses below.",
    sides: ["For Cleary Group", "For Barrow Roofing"],
    clauses: [
      ["Scope", "Strip and relay the rear roof slope, replace the lead flashing at both chimneys and renew the rear gutters."],
      ["Price", "€15,000 plus VAT at 13.5%, fixed as quoted. Any extra work needs the Client's written approval first."],
      ["Approval", "This order is issued only once management has approved it under the maintenance approval policy."],
      ["Programme", "About two weeks on site. Kobe Living gives tenants 48 hours' notice before scaffolding goes up."],
      ["Insurance", "The Contractor holds public liability cover of at least €6.5 million and provides a certificate before starting."]
    ]
  },
  "maintenance": {
    title: "Maintenance Agreement 2027", ref: "SPH-MA-2027-006", org: "SLANEY PLUMBING & HEATING", addr: "Enniscorthy",
    intro: "This agreement is made between Slaney Plumbing & Heating (“the Contractor”) and Cleary Group (“the Client”) for heating and hot water maintenance across the homes Kobe Living manages.",
    sides: ["For Slaney Plumbing & Heating", "For Cleary Group"],
    clauses: [
      ["Properties", "Riverside House, Oak Court, Mill House and The Mews, with Carlow House and Market Court added once occupied."],
      ["Response", "Within four hours for no heat or no hot water. Next working day for everything else."],
      ["Approval", "Jobs over €100 need approval from Kobe Living before work starts. Jobs up to €100 go ahead and are logged against the unit."],
      ["Service", "Every heating system is serviced once a year, with the record filed against the property."],
      ["Rates", "Labour and call-out rates are fixed for 2027 as set out in Schedule 1."]
    ]
  },
  "tenancy-riverside": {
    title: "Tenancy Agreement, Riverside House, Unit 5", ref: "KL-T-2026-037", org: "KOBE LIVING", addr: "Part of Cleary Group",
    intro: "This tenancy is made between Vehicle A, the owner of Riverside House, Kilkenny, acting through its managing agent Kobe Living, part of Cleary Group (“the Landlord”), and Rónán Kelly (“the Tenant”).",
    sides: ["For Kobe Living, on behalf of Cleary Group", "Tenant"],
    clauses: [
      ["The home", "Unit 5, Riverside House, Kilkenny: a one-bedroom apartment, let furnished as listed in the attached inventory."],
      ["Term", "Twelve months from 1 December 2026, registered with the Residential Tenancies Board."],
      ["Rent", "€800 a month, paid by standing order on the 1st of each month."],
      ["Deposit", "€800, returned within ten working days of handover, less any agreed deductions."]
    ]
  },
  "tenancy-template": {
    title: "Tenancy Agreement", ref: "KL-T-TEMPLATE", org: "KOBE LIVING", addr: "Part of Cleary Group",
    intro: "This tenancy is made between the owner of the property, acting through its managing agent Kobe Living, part of Cleary Group (“the Landlord”), and the tenant named below (“the Tenant”).",
    sides: ["For Kobe Living, on behalf of Cleary Group", "Tenant"],
    clauses: [
      ["The home", "The unit, its address and the attached inventory."],
      ["Term", "Twelve months from the start date, registered with the Residential Tenancies Board."],
      ["Rent and deposit", "The monthly rent, paid by standing order, and a deposit of one month's rent."]
    ]
  },
  "signoff-form": {
    title: "Contractor Stage Sign-off", ref: "CG-SO-TEMPLATE",
    intro: "Cleary Group signs off the stages below as inspected and complete. Only signed-off stages are paid.",
    sides: ["For Cleary Group", "For the Contractor"],
    clauses: [
      ["Stages signed off", "Each stage, its value and the date it was inspected."],
      ["Stages still open", "Each stage not yet accepted, and what is needed to close it."],
      ["Payment", "Accounts pays the signed-off total. The balance waits for the next sign-off."]
    ]
  },
  "nda": {
    title: "Mutual Non-Disclosure Agreement", ref: "CG-NDA-2026-019",
    intro: "This agreement is made between Cleary Group and the vendor of Quay Street Offices ahead of talks about a possible purchase.",
    sides: ["For Cleary Group", "For the Vendor"],
    clauses: [
      ["Confidential information", "Rent rolls, leases, surveys, drawings and anything marked confidential that either party shares during the talks."],
      ["Use", "Confidential information is used only to assess the purchase, and shared only with advisers who need it for that purpose."],
      ["Duration", "These obligations last for two years from signing, whether or not a sale goes ahead."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Tenancy agreement template.pdf", where: "Templates", meta: "2 pages", doc: "tenancy-template" },
  { name: "Contractor stage sign-off.pdf", where: "Templates", meta: "2 pages", doc: "signoff-form" },
  { name: "Blueprint membership agreement.pdf", where: "Real Estate Blueprint", meta: "2 pages", doc: "membership" },
  { name: "Quay Street Offices NDA.pdf", where: "Acquisitions / Quay Street Offices", meta: "2 pages", doc: "nda" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-oak-tenancy", title: "Oak Court tenancy, Unit 4", doc: "tenancy", status: "waiting", sentAgo: 2 * D + 3 * H,
    message: "Hi Ciara, here is the tenancy agreement for Unit 4 at Oak Court as we discussed at the viewing. Sign where marked and Sinéad will have your keys ready for 14 December. Damien",
    signers: [
      { name: "Damien Cleary", email: "damien@clearygroup.ie", party: 0, me: true, state: "signed", signedAgo: 2 * D + 3 * H - 4 },
      { name: "Ciara Moran", email: "ciara.moran@gmail.com", party: 1, state: "viewed", viewedAgo: D + 2 * H }
    ] },
  { id: "env-carlow-pc", title: "Carlow House practical completion", doc: "completion", status: "waiting", sentAgo: D + 5 * H,
    message: "Brendan, the practical completion certificate with the two outstanding certificates listed in clause three. Sign first and I'll countersign. Damien",
    signers: [
      { name: "Brendan Nolan", email: "brendan@keystonebuilders.ie", party: 0, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "Damien Cleary", email: "damien@clearygroup.ie", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-roof", title: "Mill House roof repair, Barrow Roofing", doc: "works-order", status: "draft", editedAgo: 3 * D + 2 * H, signers: [] },
  { id: "env-northline", title: "Market Court electrical sign-off, Northline", doc: "signoff", status: "draft", editedAgo: 4 * H,
    message: "Gráinne, the sign-off for the electrical distribution stage at Market Court. Lighting and final testing stay open until Ciarán inspects them. Ciarán countersigns for us. Damien",
    signers: [
      { name: "Gráinne Lynch", email: "grainne@northline-electrical.ie", party: 0, state: "waiting" },
      { name: "Ciarán Doyle", email: "ciaran@clearygroup.ie", party: 1, state: "waiting" }
    ] },
  { id: "env-blueprint", title: "Blueprint membership, Orla Kenny", doc: "membership", status: "signed", sentAgo: 9 * D,
    message: "Orla, your membership agreement for the Blueprint mastermind. Welcome aboard. Damien",
    signers: [
      { name: "Damien Cleary", email: "damien@clearygroup.ie", party: 0, me: true, state: "signed", signedAgo: 9 * D - 10 },
      { name: "Orla Kenny", email: "orla.kenny@gmail.com", party: 1, state: "signed", viewedAgo: 8 * D + 6 * H, signedAgo: 8 * D }
    ] },
  { id: "env-slaney", title: "Slaney Plumbing & Heating maintenance 2027", doc: "maintenance", status: "signed", sentAgo: 16 * D,
    message: "Liam, the 2027 maintenance agreement with the approval limit as discussed. Aoife countersigns for us. Damien",
    signers: [
      { name: "Liam Doran", email: "liam@slaneyplumbing.ie", party: 0, state: "signed", viewedAgo: 15 * D + 4 * H, signedAgo: 13 * D + 2 * H },
      { name: "Aoife Brennan", email: "aoife@clearygroup.ie", party: 1, state: "signed", signedAgo: 13 * D }
    ] },
  { id: "env-riverside", title: "Riverside House tenancy, Unit 5", doc: "tenancy-riverside", status: "signed", sentAgo: 30 * D,
    message: "Rónán, the tenancy agreement for Unit 5 at Riverside House. Sinéad signs for Kobe Living. Damien",
    signers: [
      { name: "Rónán Kelly", email: "ronan.kelly@gmail.com", party: 1, state: "signed", viewedAgo: 30 * D - 40, signedAgo: 29 * D + H },
      { name: "Sinéad Murphy", email: "sinead@clearygroup.ie", party: 0, state: "signed", signedAgo: 29 * D }
    ] }
];
