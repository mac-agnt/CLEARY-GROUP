/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today
   All people other than the owner are fictional demo characters. */

export const CAL_PEOPLE = {
  me:      {name:"Damien Cleary", initials:"DC", tint:"var(--accent)"},
  aoife:   {name:"Aoife Brennan", initials:"AB", tint:"#9fd6f0"},
  ciaran:  {name:"Ciarán Doyle", initials:"CD", tint:"#e6c78a"},
  niamh:   {name:"Niamh Kavanagh", initials:"NK", tint:"#c8b4f0"},
  sinead:  {name:"Sinéad Murphy", initials:"SM", tint:"#a8e0c0"},
  paddy:   {name:"Paddy Walsh", initials:"PW", tint:"#e2a08c"},
  tomas:   {name:"Tomás Byrne", initials:"TB", tint:"#9fb8a8"},
  eoin:    {name:"Eoin Fitzgerald", initials:"EF", tint:"#f0c48a"},
  declan:  {name:"Declan Ryan", initials:"DR", tint:"#f0994b"},
  grainne: {name:"Gráinne Lynch", initials:"GL", tint:"#a9b7d6"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"07:00", end:"07:30",
   agent:"Briefing", note:"Reads the whole group overnight and posts what needs you to Home and WhatsApp."},
  {id:"s-rent", title:"Rent reconciliation", kind:"routine", days:[1,2,3,4,5,6,7], start:"06:00", end:"06:20",
   agent:"Rent Reconciliation", note:"Matches the simulated bank lines for Accounts A, B and C to each rent obligation."},
  {id:"s-report", title:"Weekly group report", kind:"routine", days:[1], start:"08:00", end:"08:30",
   agent:"Briefing", note:"Pulls last week's figures from every division and sends one page to Damien, Aoife and Niamh."},
  {id:"s-ops", title:"Operations check-in", kind:"meeting", days:[1,3,5], start:"08:30", end:"09:00",
   who:["me","aoife","sinead"], place:"Head office"},
  {id:"s-certs", title:"Certificate chase", kind:"routine", days:[1,2,3,4,5], start:"09:00", end:"09:20",
   agent:"Certification Agent", note:"Checks what each project still needs and drafts a chaser for anything missing or wrong."},
  {id:"s-approve-am", title:"Approvals", kind:"focus", days:[1,2,3,4,5], start:"10:00", end:"10:30",
   who:["me"]},
  {id:"s-approve-pm", title:"Approvals", kind:"focus", days:[1,2,3,4,5], start:"15:30", end:"16:00",
   who:["me"]},
  {id:"s-site", title:"Site call, refurbishment", kind:"call", days:[2,4], start:"11:00", end:"11:30",
   who:["me","ciaran"], meet:true},
  {id:"s-weekend", title:"Weekend maintenance handover", kind:"routine", days:[5], start:"16:30", end:"17:00",
   agent:"Maintenance Coordinator", note:"Lists open jobs and who covers call-outs at the weekend."}
];

export const CAL_EVENTS = [
  {day:-5, title:"Market Court electrical walk-round", kind:"meeting", start:"11:00", end:"12:00", who:["me","ciaran","grainne"], place:"Market Court, Kilkenny"},
  {day:-3, title:"November rent sign-off", kind:"focus", start:"14:00", end:"15:30", who:["me","niamh"]},
  {day:-2, title:"Oak Court occupant visit", kind:"meeting", start:"10:00", end:"10:45", who:["sinead","paddy"], place:"Oak Court, Carlow"},
  {day:0, title:"Carlow House launch review", kind:"meeting", start:"12:00", end:"12:45", who:["me","ciaran","aoife"], place:"Head office"},
  {day:0, title:"Mill House roof, Sinéad", kind:"call", start:"14:00", end:"14:20", who:["me","sinead"], meet:true},
  {day:1, title:"Account C payment review", kind:"call", start:"09:30", end:"10:00", who:["me","niamh"], meet:true},
  {day:1, title:"Brightwater certificate call", kind:"call", start:"14:30", end:"15:00", who:["ciaran","declan"], meet:true},
  {day:2, title:"Market Court snag walk", kind:"meeting", start:"10:00", end:"11:30", who:["ciaran","grainne"], place:"Market Court, Kilkenny"},
  {day:2, title:"Acquisitions pipeline review", kind:"meeting", start:"14:00", end:"15:00", who:["me","aoife"], place:"Head office"},
  {day:3, title:"Station Road House viewing", kind:"meeting", start:"11:00", end:"12:00", who:["me"], place:"Station Road House"},
  {day:3, title:"Blueprint agenda sign-off", kind:"call", start:"16:00", end:"16:30", who:["me","aoife"], meet:true},
  {day:4, title:"Certifier inspection, Carlow House", kind:"meeting", start:"10:00", end:"12:00", who:["ciaran","eoin"], place:"Carlow House, Carlow"},
  {day:4, title:"Month-to-date with Niamh", kind:"call", start:"15:30", end:"16:30", who:["me","niamh"], meet:true},
  {day:7, title:"Weekly group review", kind:"meeting", start:"10:00", end:"11:30", who:["me","aoife","niamh"], place:"Head office"},
  {day:8, title:"Real Estate Blueprint mastermind", kind:"meeting", start:"18:30", end:"21:00", who:["me","aoife"], place:"Head office"},
  {day:9, title:"Quay Street Offices viewing", kind:"meeting", start:"11:00", end:"12:00", who:["me","ciaran"], place:"Quay Street Offices"},
  {day:11, title:"Christmas cover for maintenance", kind:"call", start:"11:00", end:"11:30", who:["me","sinead"], meet:true}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Approvals at 10:00 and 15:30", days:[1,2,3,4,5]},
  {title:"Unmatched bank lines", days:[1,3,5]},
  {title:"Open maintenance jobs", days:[1,3,5]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Approve the Mill House roof repair", due:0, leverage:5, priority:"High", mins:15},
  {title:"Approve the chasers for Carlow House certificates", due:0, leverage:5, priority:"High", mins:15},
  {title:"Pay €4,000 of the Northline invoice", due:1, leverage:4, priority:"High", mins:15},
  {title:"Review the unmatched €800 in Account C", due:1, leverage:4, priority:"Medium", mins:15},
  {title:"Get the ventilation commissioning record from Airflow", due:-1, leverage:5, priority:"High", mins:20},
  {title:"Agree a proposed occupation date for Carlow House", due:2, leverage:5, priority:"High", mins:30},
  {title:"Send reminders for December rent", due:1, leverage:3, priority:"Medium", mins:20},
  {title:"Walk the Market Court snag list", due:2, leverage:3, priority:"Medium", mins:60},
  {title:"Shortlist two acquisitions for viewing", due:3, leverage:3, priority:"Medium", mins:45},
  {title:"Approve the Blueprint mastermind agenda", due:3, leverage:3, priority:"Medium", mins:20},
  {title:"Sign off November rent reconciliation", due:-3, leverage:2, priority:"Medium", mins:30},
  {title:"Name a maintenance lead for The Mews", due:5, leverage:2, priority:"Low", mins:15},
  {title:"Book Christmas cover for maintenance", due:8, leverage:2, priority:"Low", mins:20}
];
