/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.
   Every name other than the owner's, and every figure, is fictional demo data.

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one. */

/* Every source the brief read this morning and when it last came through. A source may carry
   `failed`, the reason it did not come through; the demo has none, so the rail reads "Every tool
   came through". Bank lines and bookkeeping are simulated in this demo. */
export const BRIEF_SOURCES = {
  gmail:       {name:"Email", abbr:"EM", tint:"#f07a9d", synced:"06:59"},
  whatsapp:    {name:"WhatsApp", abbr:"WA", tint:"#5fe0a8", synced:"06:52"},
  phone:       {name:"Phone line", abbr:"PH", tint:"#e6c78a", synced:"06:30"},
  excel:       {name:"Spreadsheets", abbr:"XL", tint:"#6ad0f0", synced:"06:00"},
  bank:        {name:"Bank feed (simulated)", abbr:"BF", tint:"#8fa6ff", synced:"06:00"},
  bookkeeping: {name:"Bookkeeping (simulated)", abbr:"BK", tint:"#f0994b", synced:"05:40"},
  calendar:    {name:"Calendar", abbr:"CA", tint:"#c8b4f0", synced:"07:00"},
  pulse:       {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"07:00"}
};

export const BRIEF = {
  compiledAt: "07:00",
  readMins: 5,
  /* calm | watch | act: the chip beside the date */
  status: "watch",
  headline: "Three things need you today: the Mill House roof, the two Carlow House certificates and the Northline invoice.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"roof", kind:"decision", title:"Approve the Mill House roof repair, €15,000",
     why:"Barrow Roofing's quotation is above the €100 maintenance policy, so it came to you. It's first in your 15:30 slot.",
     sources:["pulse","gmail"],
     primary:{label:"Approve", done:"Approved"}, secondary:{label:"View quotation", open:"a1"},
     sync:{inbox:"roof", approval:"a1"}},
    {id:"carlow", kind:"deadline", title:"Carlow House: two certificates between you and €10,000 a month",
     joined:[["pulse","Refurbishment complete, 6 of 8 certificates in"], ["gmail","Brightwater's fire alarm certificate names the old plant room"],
             ["excel","Forecast rent €10,000 a month from 9 November"], ["calendar","Eoin Fitzgerald can inspect on {in:4}"]],
     primary:{label:"Send chasers", done:"Chasers sent"}, secondary:{label:"Ask", ask:"What is blocking Carlow House?"},
     sync:{inbox:"certs"}},
    {id:"northline", kind:"decision", title:"Pay €4,000 of Northline's €10,000 invoice",
     why:"Ciarán signed off electrical distribution only. Hold €6,000 for lighting and final testing until the snag walk on {in:2}.",
     sources:["pulse","gmail"],
     primary:{label:"Pay €4,000", done:"€4,000 approved"}, secondary:{label:"View invoice", open:"a2"},
     sync:{inbox:"invoice", approval:"a2"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Inbox", tab:"Inbox", sources:["gmail"],
     summary:"41 emails since 6pm. Five are worth your time and one needs a reply today. Pulse filed the rest.",
     footer:"36 others filed: 19 newsletters, 11 contractor updates and 6 internal threads.",
     items:[
       {id:"e-brightwater", who:"Declan Ryan", org:"Brightwater Fire Systems", person:"declan", at:"17:48", tag:["Needs reply","warn"],
        title:"Fire alarm certificate: correction",
        text:"Says the panel location was carried over from the old drawings and offers a corrected certificate within two working days.",
        note:"That is one of the two certificates holding Carlow House. A reply asking for it by {in:2} is drafted.",
        action:{label:"Send reply", done:"Reply sent"}, source:"gmail"},
       {id:"e-barrow", who:"Barrow Roofing", initials:"BR", tint:"#e6c78a", at:"18:20", tag:["Decide","warn"],
        title:"Mill House roof quotation",
        text:"€15,000 to strip and re-felt the rear roof, with a start in the second week of January.",
        note:"This is the approval at the top. Sinéad says the roof is weathertight for now.",
        action:{label:"View quotation", open:"a1"}, source:"gmail"},
       {id:"e-northline", who:"Gráinne Lynch", org:"Northline Electrical", person:"grainne", at:"16:55", tag:["FYI","neutral"],
        title:"Invoice for Market Court",
        text:"Sends the €10,000 invoice for the electrical works and asks when payment will be made.",
        note:"Project Control proposes €4,000 now and €6,000 after the snag walk.",
        action:{label:"View invoice", open:"a2"}, source:"gmail"},
       {id:"e-airflow", who:"Airflow Mechanical", initials:"AM", tint:"#e2a08c", at:"Fri", tag:["Waiting","warn"],
        title:"Commissioning record for Carlow House",
        text:"No reply yet to Thursday's request for the ventilation commissioning record.",
        note:"The chaser is drafted with Ciarán copied. It goes when you approve it.",
        action:{label:"Ask", ask:"What is blocking Carlow House?"}, source:"gmail"},
       {id:"e-blueprint", who:"Orla Keane", org:"Real Estate Blueprint", initials:"OK", tint:"#a9b7d6", at:"21:05", tag:["FYI","neutral"],
        title:"Question for the mastermind",
        text:"Asks how to finance a refurbishment while the occupation certificates are still outstanding.",
        note:"Fits the 15 December topic. Added to the draft agenda.", source:"gmail"}
     ]},

    {id:"messages", title:"Messages and calls", tab:"Messages", sources:["whatsapp","phone"],
     summary:"A voicemail from Ciarán and three WhatsApps since you left. Nothing urgent, and one explains part of the rent shortfall.",
     items:[
       {id:"c-ciaran", who:"Ciarán Doyle", org:"Refurbishment", person:"ciaran", at:"18:02", tag:["Voicemail","accent"],
        title:"Voicemail, 35 seconds",
        text:"“Damien, it's Ciarán. Keystone are happy with Carlow House. It's only the two certs now. Ring me if you want me to lean on Airflow.”",
        note:"Both chasers are ready. Approve them and he can follow up by phone.",
        action:{label:"Call back", done:"Called back"}, source:"phone"},
       {id:"c-occupant", who:"Riverside House, unit 4", initials:"R4", tint:"#9fd6f0", at:"20:30", tag:["Needs reply","warn"],
        title:"Rest of December's rent on Friday",
        text:"Paid €400 and says the other €400 will follow on Friday.",
        note:"Explains €400 of the €2,000 outstanding. A short acknowledgement is drafted.",
        action:{label:"Send reply", done:"Reply sent"}, source:"whatsapp"},
       {id:"c-sinead", who:"Sinéad Murphy", org:"Kobe Living", person:"sinead", at:"19:12", tag:["FYI","neutral"],
        title:"Mill House roof is weathertight",
        text:"Checked it after the rain. No water inside, so the repair can wait for the January slot.",
        note:"Context for the roof approval.", source:"whatsapp"},
       {id:"c-tomas", who:"Tomás Byrne", org:"Maintenance", person:"tomas", at:"07:40", tag:["FYI","neutral"],
        title:"On the way to Riverside House",
        text:"Picking up a washer and cartridge for unit 2's tap. Should be done by ten.", source:"whatsapp"}
     ]},

    {id:"money", title:"Money", tab:"Money", sources:["bank","bookkeeping","excel"],
     summary:"€17,200 of December's €19,200 is in. €2,000 is outstanding across three units, and one €800 payment in Account C needs a look.",
     numbers:[
       {label:"Rent collected", value:"€17.2k", delta:"89.6%", tone:"up", note:"of €19,200 expected", source:"bank",
        spark:[.5,.56,.58,.62,.66,.7,.74,.78,.8]},
       {label:"Outstanding", value:"€2,000", delta:"3 units", tone:"down", note:"Riverside House, Mill House, The Mews", source:"bank",
        spark:[.2,.3,.25,.35,.3,.4,.5,.7,.8]}
     ],
     items:[
       {id:"m-oak", who:"Oak Court", at:"06:00", tag:["Paid","ok"],
        title:"All six units paid",
        text:"€4,800 into Account A, matched unit by unit on each occupant's reference code.", source:"bank"},
       {id:"m-riverside", who:"Riverside House, unit 4", at:"06:00", tag:["Part paid","warn"],
        title:"€400 of €800",
        text:"The occupant says the rest follows on Friday.", source:"bank"},
       {id:"m-unmatched", who:"Account C", at:"06:00", tag:["To review","warn"],
        title:"€800 with no reference",
        text:"One payment into Account C has no reference code and came from an account that has never paid rent, so Rent Reconciliation hasn't matched it. Three others with no code matched on the account that paid that room before.",
        note:"Niamh reviews it with you {in:1} at 09:30.",
        action:{label:"Who owes us", ask:"Who has not paid rent this month?"}, source:"bank"},
       {id:"m-contract", who:"Brightwater Fire Systems", at:"06:10", tag:["Over contract","bad"],
        title:"Final invoice €1,200 over the contract",
        text:"BFS-1187 is €4,800. The contract is €24,000 and €20,400 is already paid, so €3,600 is all that's left.",
        note:"Project Control blocked it from approval. Ask them to reissue for €3,600.",
        action:{label:"See the contract", ask:"Check Brightwater's final invoice against the contract."}, source:"bookkeeping"},
       {id:"m-books", who:"Bookkeeping automation", at:"05:40", tag:["Coded","ok"],
        title:"36 transactions coded",
        text:"Sample transactions coded across Vehicles A, B and C and ready for Niamh.",
        note:"Simulated in this demo.", source:"bookkeeping"}
     ]},

    {id:"customers", title:"Occupants and members", tab:"People", sources:["pulse","gmail"],
     summary:"Every unit is let. One small repair is under way and one waits for you. All eight Blueprint members are booked for 15 December.",
     numbers:[
       {label:"Occupied units", value:"24", delta:"Fully let", tone:"up", note:"across four properties", source:"pulse",
        spark:[.6,.62,.66,.7,.74,.8,.86,.92,1]},
       {label:"Blueprint members", value:"8", delta:"+2 this year", tone:"up", note:"all booked for 15 December", source:"pulse",
        spark:[.3,.3,.4,.4,.5,.5,.6,.7,.8]}
     ],
     items:[
       {id:"s-tap", who:"Riverside House, unit 2", at:"07:52", tag:["Approved","ok"],
        title:"Leaking tap, €15",
        text:"Inside the €100 policy, so the Maintenance Coordinator approved it and booked Tomás.",
        note:"Occupant Comms told the occupant he'd be there at 09:30.", source:"pulse"},
       {id:"s-mews", who:"The Mews", at:"Fri", tag:["Passed","ok"],
        title:"Smoke alarm test, all six units",
        text:"Paddy tested every unit. Nothing to replace.", source:"pulse"},
       {id:"s-oak", who:"Oak Court, unit 1", at:"Yesterday", tag:["Booked","ok"],
        title:"Smoke alarm battery, €12",
        text:"Booked for {in:2} with Paddy.", source:"pulse"},
       {id:"s-blueprint", who:"Real Estate Blueprint", at:"15 Dec", tag:["8 of 8","ok"],
        title:"Mastermind on 15 December",
        text:"All eight members are booked. The topic is financing a refurbishment.",
        action:{label:"Draft agenda", done:"Agenda drafted"}, source:"gmail"}
     ]},

    {id:"operations", title:"Projects and acquisitions", tab:"Projects", sources:["pulse","calendar"],
     summary:"Carlow House is complete and waiting on two certificates. Market Court is on site. Two properties on the acquisitions list have viewings booked.",
     numbers:[
       {label:"Certs outstanding", value:"2", delta:"of 8", tone:"down", note:"Carlow House", source:"pulse",
        spark:[.2,.3,.4,.5,.6,.7,.8,.9,1]},
       {label:"Days past occupation", value:"28", delta:"since 9 Nov", tone:"down", note:"€10,000 a month held back", source:"pulse",
        spark:[.1,.2,.3,.4,.5,.6,.7,.85,1]}
     ],
     items:[
       {id:"o-carlow", who:"Carlow House", at:"08:40", tag:["Waiting","warn"],
        title:"Six of eight certificates in",
        text:"Fire detection and alarm needs a correction. Ventilation commissioning hasn't arrived.",
        note:"Eoin Fitzgerald can inspect on {in:4} if both land in time.",
        action:{label:"Ask", ask:"What is blocking Carlow House?"}, source:"pulse"},
       {id:"o-market", who:"Market Court", at:"Yesterday", tag:["On site","neutral"],
        title:"Electrical works",
        text:"Distribution is signed off. Lighting and final testing get checked at the snag walk on {in:2}.", source:"pulse"},
       {id:"o-station", who:"Station Road House", at:"{in:3} 11:00", tag:["Viewing","accent"],
        title:"Viewing booked",
        text:"First of five on the acquisitions list. Figures are illustrative until a survey is done.", source:"calendar"},
       {id:"o-quay", who:"Quay Street Offices", at:"Next week", tag:["Viewing","accent"],
        title:"Viewing booked with Ciarán",
        text:"Being looked at as a possible conversion. No offer is planned yet.", source:"calendar"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "Everyone is in. Tomás is at Riverside House until ten.",
    people: [
      {who:"ciaran", state:"stretched", note:"Carlow House chasers and the Market Court snag walk."},
      {who:"aoife", state:"in", note:"Approvals routing and the Blueprint agenda."},
      {who:"niamh", state:"in", note:"Reviewing the €800 in Account C."},
      {who:"tomas", state:"out", note:"At Riverside House until ten."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = work it saved */
  agents: [
    {id:"rent", did:"Matched 23 payments, €17,200, and held one €800 line for review.", mins:45},
    {id:"certs", did:"Read the Brightwater certificate against the drawings and drafted both chasers.", mins:30},
    {id:"project", did:"Split Northline's invoice by sign-off: €4,000 ready, €6,000 held.", mins:20},
    {id:"maint", did:"Approved the €15 tap repair and sent the roof quotation to you.", mins:15}
  ],

  clear: ["backups", "every demo source", "insurance cover", "smoke alarm tests", "Blueprint bookings"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Good morning {owner}. Here's your brief for {today}. Three things need you: the Mill House roof, the two Carlow House certificates, and the Northline invoice."},
      {target:"roof", text:"First, the roof at Mill House. Barrow Roofing quoted fifteen thousand euro. That's well over the maintenance policy, so it came to you. Sinéad says the roof is weathertight for now, and it's first in your half three slot."},
      {target:"carlow", text:"Second, Carlow House. The building is finished, but two of the eight certificates are still out. Brightwater's fire alarm cert needs a correction, and Airflow haven't sent the ventilation record. Every month it waits holds back ten thousand euro of rent. Both chasers are drafted."},
      {target:"northline", text:"Then Northline. Their invoice is ten thousand euro, but Ciarán has only signed off four thousand of it. The suggestion is pay the four and hold the six until the snag walk on {in:2}."},
      {target:"inbox", text:"Your inbox. Forty-one emails overnight, and five are worth your time. Brightwater are offering a corrected certificate within two days. Barrow sent the roof quotation. And one of the Blueprint members has a question for the mastermind. The rest is filed."},
      {target:"messages", text:"On messages. Ciarán left a voicemail: Keystone are happy, it's only the two certs. The occupant in Riverside House unit four says the rest of the rent comes Friday. And Tomás is on his way to fix the tap."},
      {target:"money", text:"On money. Seventeen thousand two hundred of the nineteen thousand two hundred is in. Two thousand is outstanding across three units, and there's one eight hundred euro payment in Account C with no reference. Niamh will go through it with you {in:1}."},
      {target:"customers", text:"On occupants and members. Every unit is let. The tap at Riverside House was approved under the policy and Tomás is on it. And all eight Blueprint members are booked for the fifteenth."},
      {target:"operations", text:"On projects. Carlow House is waiting on the two certificates, twenty-eight days past the planned date. Market Court's snag walk is {in:2}. And there are two viewings booked from the acquisitions list."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"While you slept, the agents put in close to two hours of work. Rent matched, both certificate chasers drafted, the Northline invoice split by sign-off, and the tap repair approved."},
      {target:"clear", text:"Everything else checked out: backups, every source, insurance, the smoke alarm tests and the Blueprint bookings. That's you sorted, {owner}."}
    ]
  }
};
