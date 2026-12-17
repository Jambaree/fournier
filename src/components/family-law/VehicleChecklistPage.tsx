import Link from "next/link";

const groups = [
  { title: "1. Start here", note: "Enough to begin a conversation.", items: [
    "Your name and best contact details",
    "Vehicle year, make and model",
    "What you need valued and any deadline",
  ] },
  { title: "2. Add what you know", note: "“Not sure” is a useful answer.", items: [
    "VIN and kilometres",
    "Vehicle location and inspection access",
    "Valuation date — ask counsel if unsure",
    "Condition, accident history or modifications",
  ] },
  { title: "3. Gather what you have", note: "You do not need every document to ask for a quote.", items: [
    "Vehicle photos, including the odometer",
    "Purchase and vehicle-history records",
    "Repair, maintenance or modification records",
    "Other valuations, offers or comparable listings",
  ] },
];

export default function Checklist() {
  return <main className="mx-auto max-w-2xl px-5 py-9 text-slate-800">
    <p className="text-sm font-bold uppercase tracking-widest text-sky-800">Family-law vehicle appraisals</p>
    <h1 className="mt-4 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">Vehicle checklist</h1>
    <p className="mt-4 text-lg leading-8">Start with what you have. One vehicle at a time.</p>
    <p className="mt-2 leading-7">Tick what is ready. Leave gaps or write “not sure”. We can help with the next step.</p>
    <a href="/documents/family-law/vehicle-information-checklist.pdf" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center rounded-md bg-slate-900 px-5 py-3 font-bold text-white">Open one-page PDF</a>
    <p className="mt-3 text-sm leading-6">This is a preparation guide. Nothing is submitted from this page.</p>
    <div className="mt-7 space-y-6">{groups.map(group => <section key={group.title} className="rounded-xl border border-sky-200 bg-white p-5 sm:p-6">
      <h2 className="text-xl font-bold text-slate-950">{group.title}</h2>
      <p className="mt-2 leading-7 text-slate-600">{group.note}</p>
      <ul className="mt-4 space-y-2">{group.items.map(item => <li key={item}><label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 leading-7"><input type="checkbox" className="mt-1.5 h-5 w-5 shrink-0 accent-sky-800"/><span>{item}</span></label></li>)}</ul>
    </section>)}</div>
    <section className="mt-6 rounded-xl bg-sky-50 p-5 leading-7">
      <h2 className="text-xl font-bold text-slate-950">Before work begins</h2>
      <p className="mt-3">For a joint appraisal, counsel confirms instructions from both sides. We agree scope, fee and timing first.</p>
      <p className="mt-3"><strong>Keep client records private.</strong> Ask for a private upload link. No banking documents are needed for a quote.</p>
    </section>
    <Link href="/law-firm-resources/family-law-vehicle-valuations#file-discussion" className="mt-6 inline-flex min-h-12 items-center rounded-md bg-slate-900 px-5 py-3 font-bold text-white">Ask Rob for a quote</Link>
    <p className="mt-3 text-sm leading-6">Missing something? You can still ask.</p>
    <Link href="/law-firm-resources/family-law-vehicle-valuations" className="mt-3 inline-flex min-h-12 items-center text-sky-800 underline">Back to family-law resources</Link>
  </main>;
}
