/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Damien Cleary", short:"Me", initials:"DC", tint:"var(--accent)"},
  aoife:    {name:"Aoife Brennan", short:"Aoife Brennan", initials:"AB", tint:"#9fd6f0"},
  ciaran:   {name:"Ciarán Doyle", short:"Ciarán Doyle", initials:"CD", tint:"#e6c78a"},
  niamh:    {name:"Niamh Kavanagh", short:"Niamh Kavanagh", initials:"NK", tint:"#c8b4f0"},
  sinead:   {name:"Sinéad Murphy", short:"Sinéad Murphy", initials:"SM", tint:"#e2a08c"},
  paddy:    {name:"Paddy Walsh", short:"Paddy Walsh", initials:"PW", tint:"#a9d4b4"},
  tomas:    {name:"Tomás Byrne", short:"Tomás Byrne", initials:"TB", tint:"#9fd6f0"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"properties", name:"Properties", parent:null},
  {id:"carlow", name:"Carlow House", parent:"properties"},
  {id:"market", name:"Market Court", parent:"properties"},
  {id:"mill", name:"Mill House", parent:"properties"},
  {id:"oak", name:"Oak Court", parent:"properties"},
  {id:"kobe", name:"Kobe Living", parent:null},
  {id:"blueprint", name:"Real Estate Blueprint", parent:null},
  {id:"acquisitions", name:"Acquisitions", parent:null},
  {id:"os", name:"Company OS", parent:null},
  {id:"finance", name:"Finance", parent:"os"},
  {id:"policies", name:"Policies and procedures", parent:"os"},
  {id:"compliance", name:"Compliance", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-certs", title:"Carlow House certificate tracker", kind:"tracker", folder:"carlow", owner:"ciaran", access:"people", people:4, ago:38, shared:true, live:["ciaran","aoife"]},
  {id:"d-rent", title:"December rent reconciliation", kind:"sheet", folder:"finance", owner:"niamh", access:"people", people:3, ago:75, shared:true, live:["niamh"]},
  {id:"d-carlow-plan", title:"Carlow House occupation plan", kind:"page", folder:"carlow", owner:"me", access:"me", ago:180},
  {id:"d-pipeline", title:"Acquisitions pipeline", kind:"pipeline", folder:"acquisitions", owner:"me", access:"company", ago:60 * 20, starred:true},
  {id:"d-snag", title:"Market Court snag list", kind:"tracker", folder:"market", owner:"ciaran", access:"company", ago:60 * 26, shared:true, starred:true},
  {id:"d-mastermind", title:"Blueprint mastermind 15 Dec agenda", kind:"page", folder:"blueprint", owner:"me", access:"people", people:2, ago:60 * 30},
  {id:"d-appraisal", title:"Deal appraisal calculator", kind:"sheet", folder:"acquisitions", owner:"me", access:"company", ago:60 * 72, starred:true, live:["aoife"]},
  {id:"d-units", title:"Portfolio unit schedule", kind:"sheet", folder:"kobe", owner:"sinead", access:"company", ago:60 * 24 * 2, shared:true},
  {id:"d-signoff", title:"Contractor sign-off procedure", kind:"page", folder:"policies", owner:"ciaran", access:"company", ago:60 * 24 * 4, shared:true},
  {id:"d-maint-policy", title:"Maintenance approval policy (up to €100 auto-approved)", kind:"page", folder:"policies", owner:"aoife", access:"company", ago:60 * 24 * 5, shared:true},
  {id:"d-refurb", title:"Market Court refurbishment budget", kind:"sheet", folder:"market", owner:"ciaran", access:"people", people:2, ago:60 * 24 * 6, shared:true},
  {id:"f-roof", title:"Barrow Roofing quotation, Mill House.pdf", kind:"pdf", folder:"mill", owner:"uploaded", access:"records", ago:60 * 24 * 3, size:"380 KB", pages:3,
   body:["Quotation to repair the roof at Mill House, Wexford: strip and relay the rear slope, replace the lead flashing at both chimneys and renew the rear gutters.",
     "Fixed price €15,000 plus VAT at 13.5%. Works take about two weeks with scaffolding up throughout, and tenants stay in their units.",
     "Valid for 30 days. It is over the €1,000 limit in the maintenance approval policy, so it needs management approval before Barrow Roofing books the work."]},
  {id:"d-collection", title:"Kobe Living rent collection playbook", kind:"page", folder:"kobe", owner:"sinead", access:"company", ago:60 * 24 * 8, shared:true},
  {id:"d-movein", title:"Tenant move-in checklist", kind:"page", folder:"kobe", owner:"sinead", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"f-fire", title:"Brightwater fire alarm certificate, Carlow House.pdf", kind:"pdf", folder:"carlow", owner:"uploaded", access:"records", ago:60 * 24 * 9, size:"512 KB", pages:4,
   body:["Certificate for the fire detection and alarm system at Carlow House, issued by Brightwater Fire Systems after commissioning on 20 November 2026.",
     "The zone list on page two does not match the as-built drawings for the second floor. Ciarán has asked Declan Ryan for a corrected certificate.",
     "Until the corrected copy is on file, this is one of the two certificates holding up occupation."]},
  {id:"f-northline", title:"Northline Electrical invoice, Market Court.pdf", kind:"pdf", folder:"market", owner:"uploaded", access:"records", ago:60 * 24 * 5, size:"164 KB", pages:2,
   body:["Invoice for €10,000 plus VAT across three stages of the electrical works at Market Court, Kilkenny.",
     "Electrical distribution, €4,000, is signed off. Lighting installation, €3,500, and final testing, €2,500, are not signed off yet, so €4,000 is due for payment now and €6,000 waits."]},
  {id:"f-insurance", title:"Property insurance schedule 2026.pdf", kind:"pdf", folder:"compliance", owner:"uploaded", access:"records", ago:60 * 24 * 40, size:"890 KB", pages:6,
   body:["Buildings and landlord cover for Riverside House, Oak Court, Mill House and The Mews.",
     "Carlow House and Market Court stay under contract works cover until each is occupied."]},
  {id:"f-handbook", title:"Real Estate Blueprint member handbook.pdf", kind:"pdf", folder:"blueprint", owner:"uploaded", access:"records", ago:60 * 24 * 55, size:"2.1 MB", pages:12,
   body:["How the mastermind runs: monthly sessions, deal reviews and the members' channel.",
     "Sessions are education, not financial advice. Members make their own decisions and take their own professional advice."]},
  {id:"f-signed-slaney", title:"Slaney Plumbing & Heating maintenance agreement 2027 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 13, size:"296 KB", pages:3,
   body:["Planned and reactive maintenance of heating and hot water across the Kobe Living portfolio for 2027. Signed by Liam Doran and Aoife Brennan.",
     "Any job over €100 needs approval from Kobe Living before work starts."]},
  {id:"f-signed-orla", title:"Blueprint membership agreement, Orla Kenny (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 9, size:"188 KB", pages:2,
   body:["Twelve-month membership of the Real Estate Blueprint mastermind. Signed by Orla Kenny and Damien Cleary."]},
  {id:"f-signed-riverside", title:"Riverside House tenancy agreement, Unit 5 (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 29, size:"240 KB", pages:3,
   body:["Tenancy of Unit 5 at Riverside House, Kilkenny, from 1 December 2026 at €800 a month. Signed by Rónán Kelly, and by Sinéad Murphy for Kobe Living."]},
  {id:"f-signed-keystone", title:"Keystone Builders contract, Market Court (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 60, size:"1.4 MB", pages:8,
   body:["Main contract for the refurbishment of Market Court, Kilkenny. Signed by Brendan Nolan for Keystone Builders and Damien Cleary."]},
  {id:"d-tpl-appraisal", title:"Deal appraisal template", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 34},
  {id:"d-tpl-inspection", title:"Site inspection form", kind:"page", folder:"templates", owner:"ciaran", access:"company", ago:60 * 24 * 41, shared:true},
  {id:"d-tpl-costing", title:"Refurbishment costing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-rent-25", title:"Rent roll 2025", kind:"sheet", folder:"finance", owner:"niamh", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas office hours, draft", kind:"page", folder:"", owner:"sinead", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-carlow-plan": [
    ["callout","Carlow House is finished but cannot be occupied until two of the eight completion certificates are on file. Every month it sits empty is €10,000 of forecast rent."],
    ["h2","Where it stands"],
    ["p","Six of eight certificates are in. Planned occupation was 9 November, so we are 28 days late today."],
    ["h2","The two that are missing"],
    ["bullet","Fire detection and alarm certificate, Brightwater Fire Systems. Issued, but the zone list does not match the as-built drawings. Declan is correcting it."],
    ["bullet","Ventilation commissioning record, Airflow Mechanical. Not received yet."],
    ["h2","Next steps"],
    ["todo","Get a date from Declan for the corrected fire certificate", false],
    ["todo","Chase Airflow Mechanical for the commissioning record", false],
    ["todo","Countersign the Keystone practical completion certificate", false],
    ["todo","Kobe Living to line up tenants for the first week after sign-off", true],
    ["quote","Once both certificates land, we can have the first tenants in within a week. Sinéad, call on 2 Dec."]
  ],
  "d-mastermind": [
    ["callout","Next mastermind: Tuesday 15 December. Eight members confirmed."],
    ["h2","Agenda"],
    ["number","Round the room: one win and one blocker from each member."],
    ["number","Deal review: two members present a property they are appraising."],
    ["number","Refurbishment costs: what a six-unit conversion costs today, with Market Court as the worked example."],
    ["number","Financing: how members are structuring their next purchase."],
    ["number","Commitments for January."],
    ["h2","Before the day"],
    ["todo","Send the agenda to all eight members", true],
    ["todo","Ask two members for their deal packs by 11 Dec", false],
    ["todo","Book the room and lunch", false],
    ["p","Sessions are education, not financial advice. Members make their own decisions."]
  ],
  "d-signoff": [
    ["p","How a contractor invoice gets paid. Nothing is paid for work that has not been signed off."],
    ["h2","The steps"],
    ["number","The contractor invoices against named stages, each with its own value."],
    ["number","The project manager inspects each stage on site and signs off the ones that are complete."],
    ["number","Accounts pays only the signed-off stages. The rest stay open on the invoice."],
    ["number","Variations to the agreed price need Damien's approval before payment."],
    ["h2","Example"],
    ["p","Northline Electrical invoiced €10,000 for Market Court. Electrical distribution, €4,000, is signed off. Lighting installation, €3,500, and final testing, €2,500, are not, so €4,000 is paid now and €6,000 waits."],
    ["divider"],
    ["p","Last reviewed by Ciarán Doyle, November 2026."]
  ],
  "d-maint-policy": [
    ["callout","Repairs up to €100 are approved automatically. Anything above that needs a person."],
    ["h2","Approval limits"],
    ["bullet","Up to €100: approved automatically and logged against the unit."],
    ["bullet","€100 to €1,000: approved by the Kobe Living manager."],
    ["bullet","Over €1,000: approved by management before the work is booked."],
    ["h2","Waiting for approval"],
    ["p","Barrow Roofing's €15,000 quotation for the roof at Mill House is with management."],
    ["divider"],
    ["p","Last reviewed by Aoife Brennan, November 2026."]
  ],
  "d-collection": [
    ["p","How we follow up rent, in order. Helios runs the first three steps on its own and stops at the fourth for a person."],
    ["h2","The ladder"],
    ["number","Day 1 late: a friendly reminder by text and email."],
    ["number","Day 5: a second reminder, copying Sinéad."],
    ["number","Day 10: a phone call from Kobe Living, logged against the tenancy."],
    ["number","Day 14: a formal arrears letter. Sinéad or Damien approves."],
    ["h2","December so far"],
    ["p","€17,200 of €19,200 collected across 24 units. €2,000 is outstanding."],
    ["divider"],
    ["p","Last reviewed by Sinéad Murphy, November 2026."]
  ],
  "d-movein": [
    ["p","What a new tenant needs from Kobe Living, in the order they need it."],
    ["h2","Before keys"],
    ["todo","Tenancy agreement signed through Signatures", false],
    ["todo","Deposit and first month's rent received", false],
    ["todo","Tenancy registered with the RTB", false],
    ["h2","On the day"],
    ["todo","Walk-through with photos and meter readings", false],
    ["todo","Keys, bin collection days and the maintenance contact", false]
  ],
  "d-tpl-appraisal": [
    ["h2","The property"],
    ["p","Address, units, condition and asking price."],
    ["h2","The numbers"],
    ["p","Purchase price, refurbishment budget, expected rent and gross yield."],
    ["h2","Risks"],
    ["p","Planning, certificates, title and anything the survey found."],
    ["h2","Recommendation"],
    ["p","Offer, wait or walk away, and why."]
  ],
  "d-tpl-inspection": [
    ["p","Fill this in on site. Photos go in the property folder."],
    ["h2","Property"],
    ["bullet","Address and access notes"],
    ["bullet","Units and current condition"],
    ["h2","Checks"],
    ["bullet","Roof, gutters and external walls"],
    ["bullet","Fire detection, alarms and emergency lighting"],
    ["bullet","Ventilation and damp"],
    ["h2","Recommendation"],
    ["p","What needs doing, and by whom."]
  ],
  "b-xmas": [
    ["p","The office closes at 1pm on 24 Dec and reopens on 29 Dec. Emergency maintenance stays on call throughout."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-appraisal": [
    {name:"Appraisal", widths:{A:230, E:190}, fmt:{C:"eur", D:"eur"}, bold:[1, 11],
     rows:[
       ["Item","Qty","Unit","Total","Notes"],
       ["Purchase price","1","420000","=B2*C2","Station Road House, asking"],
       ["Stamp duty and legal","1","34500","=B3*C3",""],
       ["Refurbishment, per unit","6","38000","=B4*C4","Six units"],
       ["Professional fees","1","18000","=B5*C5","Design, certifier, engineer"],
       ["Certificates and commissioning","8","650","=B6*C6","Eight certificates"],
       [],
       ["Subtotal","","","=SUM(D2:D6)",""],
       ["Contingency 5%","","","=D8*0.05",""],
       ["VAT on refurbishment 13.5%","","","=D4*0.135",""],
       ["Total cost","","","=D8+D9+D10",""]
     ]},
    {name:"Yields", widths:{A:210}, fmt:{B:"eur", C:"eur", D:"pct"}, bold:[1],
     rows:[
       ["Property","Total cost","Rent per year","Gross yield"],
       ["Station Road House","781000","57600","=C2/B2"],
       ["Barrack Lane Warehouse","690000","48000","=C3/B3"],
       ["St. Kieran's Terrace","820000","67200","=C4/B4"],
       ["Quay Street Offices","1050000","76800","=C5/B5"],
       [],
       ["Average","","","=AVERAGE(D2:D5)"]
     ]}
  ],
  "d-refurb": [
    {name:"Packages", widths:{A:230}, fmt:{B:"eur", C:"eur", D:"eur", E:"eur"}, bold:[1, 9],
     rows:[
       ["Package","Budget","Invoiced","Signed off","Open"],
       ["Keystone Builders, main contract","240000","168000","168000","=C2-D2"],
       ["Northline Electrical","26000","10000","4000","=C3-D3"],
       ["Slaney Plumbing & Heating","31000","12500","12500","=C4-D4"],
       ["Airflow Mechanical","9000","0","0","=C5-D5"],
       ["Brightwater Fire Systems","11000","4400","4400","=C6-D6"],
       ["Barrow Roofing","7500","7500","7500","=C7-D7"],
       [],
       ["All packages","=SUM(B2:B7)","=SUM(C2:C7)","=SUM(D2:D7)","=SUM(E2:E7)"]
     ]}
  ],
  "d-rent": [
    {name:"December", widths:{A:200}, fmt:{C:"eur", D:"eur", E:"eur"}, bold:[1, 7],
     rows:[
       ["Property","Units","Expected","Collected","Outstanding"],
       ["Riverside House","6","4800","4800","=C2-D2"],
       ["Oak Court","6","4800","4000","=C3-D3"],
       ["Mill House","6","4800","3600","=C4-D4"],
       ["The Mews","6","4800","4800","=C5-D5"],
       [],
       ["All properties","=SUM(B2:B5)","=SUM(C2:C5)","=SUM(D2:D5)","=SUM(E2:E5)"]
     ]}
  ],
  "d-units": [
    {name:"Units", widths:{A:200}, fmt:{D:"eur", E:"eur"}, bold:[1, 7],
     rows:[
       ["Property","Owner","Units","Rent per unit","Rent per month"],
       ["Riverside House, Kilkenny","Vehicle A","6","800","=C2*D2"],
       ["Oak Court, Carlow","Vehicle A","6","800","=C3*D3"],
       ["Mill House, Wexford","Vehicle B","6","800","=C4*D4"],
       ["The Mews, Waterford","Vehicle C","6","800","=C5*D5"],
       [],
       ["Portfolio","","=SUM(C2:C5)","","=SUM(E2:E5)"]
     ]}
  ],
  "d-tpl-costing": [
    {name:"Costing", widths:{A:210}, fmt:{B:"eur", D:"eur"}, bold:[1, 7],
     rows:[
       ["Line","Unit cost","Qty","Total"],
       ["Materials","0","1","=B2*C2"],
       ["Labour, days","280","0","=B3*C3"],
       ["Certificates","650","0","=B4*C4"],
       ["Skip and scaffold hire","0","1","=B5*C5"],
       [],
       ["Job total","","","=SUM(D2:D5)"]
     ]}
  ],
  "b-rent-25": [
    {name:"2025", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[["Property","Rent per month"],["Riverside House","4500"],["Oak Court","4500"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-certs": {view:"board",
    columns:[{id:"todo", name:"Outstanding"},{id:"doing", name:"In progress"},{id:"done", name:"On file"}],
    cards:[
      {id:"c1", title:"Fire detection and alarm certificate, Brightwater", col:"doing", who:"ciaran", due:"Thu", tag:"High"},
      {id:"c2", title:"Ventilation commissioning record, Airflow Mechanical", col:"todo", who:"ciaran", due:"Today", tag:"High"},
      {id:"c3", title:"Electrical completion certificate", col:"done", who:"ciaran", due:"Done", tag:"Medium"},
      {id:"c4", title:"Heating and hot water commissioning, Slaney", col:"done", who:"tomas", due:"Done", tag:"Medium"},
      {id:"c5", title:"Emergency lighting certificate", col:"done", who:"ciaran", due:"Done", tag:"Medium"},
      {id:"c6", title:"Fire stopping inspection", col:"done", who:"ciaran", due:"Done", tag:"Medium"},
      {id:"c7", title:"Roof warranty, Barrow Roofing", col:"done", who:"paddy", due:"Done", tag:"Low"},
      {id:"c8", title:"Structural sign-off, Eoin Fitzgerald", col:"done", who:"aoife", due:"Done", tag:"Low"}
    ]},
  "d-snag": {view:"table",
    columns:[{id:"todo", name:"Open"},{id:"doing", name:"In progress"},{id:"done", name:"Closed"}],
    cards:[
      {id:"m1", title:"Lighting installation, stairwell and corridors", col:"doing", who:"ciaran", due:"9 Dec", tag:"High"},
      {id:"m2", title:"Final electrical testing, all units", col:"todo", who:"ciaran", due:"11 Dec", tag:"High"},
      {id:"m3", title:"Radiator valve weeping, Unit 3", col:"doing", who:"tomas", due:"8 Dec", tag:"Medium"},
      {id:"m4", title:"Bathroom sealant, Unit 2", col:"todo", who:"paddy", due:"10 Dec", tag:"Low"},
      {id:"m5", title:"Kitchen door alignment, Unit 5", col:"done", who:"paddy", due:"Done", tag:"Low"}
    ]},
  "d-pipeline": {view:"board",
    columns:[{id:"new", name:"Sourced"},{id:"quoted", name:"Viewing"},{id:"talks", name:"Offer made"},{id:"won", name:"Sale agreed"}],
    cards:[
      {id:"p1", title:"Station Road House", col:"new", who:"me", due:"Agent call Wed", value:420000},
      {id:"p2", title:"Barrack Lane Warehouse", col:"new", who:"aoife", due:"Waiting on floor plans", value:365000},
      {id:"p3", title:"St. Kieran's Terrace", col:"quoted", who:"me", due:"Viewing Thu", value:510000},
      {id:"p4", title:"Quay Street Offices", col:"talks", who:"aoife", due:"NDA with the vendor", value:640000},
      {id:"p5", title:"Old Mill Stores", col:"won", who:"me", due:"Sale agreed 28 Nov", value:295000}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-appraisal", kind:"page", title:"Deal appraisal", sub:"Property, numbers, risks, recommendation", from:"d-tpl-appraisal"},
  {id:"t-inspection", kind:"page", title:"Site inspection", sub:"Property, checks, recommendation", from:"d-tpl-inspection"},
  {id:"t-costing", kind:"sheet", title:"Refurbishment costing", sub:"Materials, labour and a job total", from:"d-tpl-costing"},
  {id:"t-units", kind:"sheet", title:"Unit schedule", sub:"Units and rent by property", from:"d-units"},
  {id:"t-snag", kind:"tracker", title:"Snag list", sub:"Owners, due dates, status", from:"d-snag"},
  {id:"t-acquisitions", kind:"pipeline", title:"Acquisitions pipeline", sub:"Sourced to sale agreed, with values", from:"d-pipeline"},
  {id:"t-movein", kind:"page", title:"Tenant move-in", sub:"Before keys and on the day", from:"d-movein"}
];
