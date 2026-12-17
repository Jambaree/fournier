import Link from "next/link";
import { PROFESSIONAL_BOOKING_URL, PROFESSIONAL_CHECKLIST_PATH } from "@/lib/professional-referrals";

const button = "inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700";
const link = "font-semibold text-sky-800 underline underline-offset-4";
const situations = [
  { title: "Family-law vehicle appraisals under joint retainer", text: "One independent appraisal can give both sides common evidence, potentially reducing duplicated fees and legal work. Resources for paralegals and counsel, plus a quote request for one or several vehicles.", href: "/law-firm-resources/family-law-vehicle-valuations", label: "Family-law resources and appraisal quotes" },
  { title: "ICBC total-loss valuations", text: "An independent review of the offer, vehicle details and market evidence. Discuss whether a file review, written opinion with comparables or formal appraisal report fits the assignment.", href: "/vehicle-write-off", label: "Total-loss review options" },
  { title: "Difficult or unresolved files", text: "A fresh look when a valuation question remains unresolved or another appraiser needs support. Start with the question to be answered, the records available and the intended use of the opinion.", href: "#refer-a-file", label: "Discuss a valuation question" },
  { title: "Diminished value after repairs", text: "An assessment of loss in market value after repairs. This is a different assignment from valuing a written-off vehicle; the purpose and available evidence determine the scope.", href: "/accelerated-depreciation", label: "Diminished-value appraisals" },
];
const records = [
  "Vehicle year, make, model, trim, VIN and kilometres at the relevant date.",
  "Valuation or loss date, the question to be answered and any deadline.",
  "ICBC’s offer and full valuation report, where applicable.",
  "Relevant comparable listings, previous opinions and the points in dispute.",
  "Pre-loss or relevant-date photos, condition, vehicle history and maintenance records.",
  "Repair estimates, invoices and post-repair records where relevant to the assignment.",
];

export default function ProfessionalReferralPage() {
  return <main className="text-base text-slate-800">
    <section className="border-b border-sky-100 bg-sky-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-sky-800">For lawyers and referring appraisers · British Columbia</p>
          <h1 className="text-balance text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">Vehicle appraisal support for your next file</h1>
          <p className="mt-5 text-lg leading-8">Refer an ICBC total-loss valuation or bring an unresolved vehicle valuation question to Rob Fournier. Agree the purpose, scope, fee and timing before appraisal work begins.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className={`${button} bg-slate-900 text-white hover:bg-slate-700`} href={PROFESSIONAL_BOOKING_URL}>Book a 15-minute discussion</a>
            <a className={`${button} border border-slate-400 bg-white text-slate-900 hover:bg-sky-100`} href="tel:+17789082804">Call Rob: 778-908-2804</a>
          </div>
        </div>
        <aside className="rounded-xl border border-sky-200 bg-white p-6 sm:p-8" aria-labelledby="meeting-checklist">
          <h2 id="meeting-checklist" className="text-2xl font-bold text-slate-950">A practical referral checklist</h2>
          <p className="mt-4 leading-7">Keep a one-page guide to referral questions, supporting records and contact details for your next file.</p>
          <a href={PROFESSIONAL_CHECKLIST_PATH} className={`${link} mt-4 inline-flex min-h-12 items-center`}>Download the referral checklist (PDF)</a>
          <p className="mt-3 text-sm leading-6 text-slate-600">Start with a brief outline. We will arrange a private upload link for relevant client records.</p>
        </aside>
      </div>
    </section>
    <nav aria-label="Referral page sections" className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-6 py-5">
      <a className={`${link} inline-flex min-h-11 items-center`} href="#when-to-refer">When to refer</a>
      <a className={`${link} inline-flex min-h-11 items-center`} href="#referral-process">How it works</a>
      <a className={`${link} inline-flex min-h-11 items-center`} href="#referral-records">Records checklist</a>
      <a className={`${link} inline-flex min-h-11 items-center`} href="#refer-a-file">Contact Rob</a>
    </nav>
    <section id="when-to-refer" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-10 sm:py-14" aria-labelledby="referral-situations">
      <h2 id="referral-situations" className="text-3xl font-bold text-slate-950">When an independent appraisal can help</h2>
      <div className="mt-8 grid gap-7 md:grid-cols-2">{situations.map(item => <article key={item.title} className="border-t-2 border-sky-600 pt-5">
        <h3 className="text-xl font-bold text-slate-950">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.text}</p><Link className={`${link} mt-3 inline-flex min-h-11 items-center`} href={item.href}>{item.label}</Link>
      </article>)}</div>
    </section>
    <section className="bg-slate-900 py-12 text-white" aria-labelledby="referral-experience">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-sm font-bold uppercase tracking-widest text-sky-200">Independent judgment · Clear reasoning</p>
        <h2 id="referral-experience" className="mt-3 max-w-3xl text-3xl font-bold">Experience with files that need a closer look</h2>
        <p className="mt-4 max-w-3xl leading-7 text-slate-200">Rob receives ICBC total-loss referrals from other appraisers and is also brought into files where valuation questions have remained difficult or unresolved. His role is to explain what the evidence supports, including its limitations.</p>
        <p className="mt-4 max-w-3xl leading-7 text-slate-200">If expert evidence is contemplated, discuss the intended proceeding and report requirements before instruction so the assignment can be assessed and scoped.</p>
        <Link href="/about" className="mt-4 inline-flex min-h-11 items-center font-semibold text-sky-200 underline underline-offset-4">Read Rob’s background and published case references</Link>
      </div>
    </section>
    <section id="referral-process" className="mx-auto max-w-6xl scroll-mt-8 px-6 py-12 sm:py-16" aria-labelledby="process-heading">
      <h2 id="process-heading" className="text-3xl font-bold text-slate-950">From first discussion to agreed assignment</h2>
      <ol className="mt-7 grid list-decimal gap-7 pl-5 leading-7 marker:font-bold marker:text-sky-800 md:grid-cols-3 md:gap-10">
        <li className="pl-1"><h3 className="font-bold text-slate-950">Describe the question</h3><p className="mt-2">Identify who would instruct us, the valuation question, relevant date, intended use and any deadline. Confirm the appropriate client contact route.</p></li>
        <li className="pl-1"><h3 className="font-bold text-slate-950">Agree scope, fee and timing</h3><p className="mt-2">Discuss the records available and the work needed. A preliminary review and a formal report are different services; the assignment is agreed before paid work begins.</p></li>
        <li className="pl-1"><h3 className="font-bold text-slate-950">Provide relevant records privately</h3><p className="mt-2">Ask us to arrange a private document upload link. We review the material and provide the opinion or report within the agreed scope.</p></li>
      </ol>
    </section>
    <section id="referral-records" className="scroll-mt-8 bg-slate-50 py-12 sm:py-16" aria-labelledby="records-heading">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-[1.3fr_1fr]">
        <div><h2 id="records-heading" className="text-3xl font-bold text-slate-950">Records to have ready</h2><p className="mt-4 leading-7">The exact requirements depend on the assignment. These are a useful starting point:</p><ul className="mt-5 list-disc space-y-3 pl-5 leading-7 marker:text-sky-700">{records.map(record => <li key={record}>{record}</li>)}</ul></div>
        <aside className="self-start rounded-xl border border-slate-200 bg-white p-6 sm:p-8"><h3 className="text-xl font-bold text-slate-950">Begin with an outline, then send records</h3><p className="mt-4 leading-7">Please ask for a private upload link before sending client documents. Include only relevant records and remove unrelated personal information. Do not upload banking details, payment cards or driver’s licences.</p><a href={PROFESSIONAL_CHECKLIST_PATH} className={`${link} mt-4 inline-flex min-h-11 items-center`}>Keep the one-page PDF checklist</a></aside>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-6 py-12" aria-labelledby="supporting-resources">
      <h2 id="supporting-resources" className="text-2xl font-bold text-slate-950">Lawyer resources toolbox</h2>
      <ul className="mt-5 space-y-3 leading-7"><li><Link className={`${link} inline-flex min-h-11 items-center`} href="/law-firm-resources/family-law-vehicle-valuations">Family-law appraisals under joint retainer</Link></li><li><Link className={`${link} inline-flex min-h-11 items-center`} href="/law-firm-resources/family-law-vehicle-valuations/checklist">Family-law vehicle-information checklist</Link></li>
        <li><Link className={`${link} inline-flex min-h-11 items-center`} href="/law-firm-resources/preparing-for-a-preliminary-vehicle-appraisal">Preparing for a preliminary vehicle appraisal</Link></li>
        <li><Link className={`${link} inline-flex min-h-11 items-center`} href="/law-firm-resources/preparing-a-preliminary-accelerated-depreciation-report">Preliminary accelerated-depreciation reports</Link></li>
        <li><Link className={`${link} inline-flex min-h-11 items-center`} href="/law-firm-resources/full-accelerated-depreciation-reports">Full accelerated-depreciation reports</Link></li>
      </ul>
    </section>
    <section id="refer-a-file" className="scroll-mt-8 border-t border-sky-100 bg-sky-50 py-12 sm:py-16" aria-labelledby="contact-heading">
      <div className="mx-auto max-w-6xl px-6"><h2 id="contact-heading" className="text-3xl font-bold text-slate-950">Discuss a referral with Rob Fournier</h2><p className="mt-4 max-w-3xl leading-7">Send a brief outline or book a conversation. Mention any deadline when you first get in touch; timing and availability need to be confirmed.</p><div className="mt-6 flex flex-wrap gap-3"><a href={PROFESSIONAL_BOOKING_URL} className={`${button} bg-slate-900 text-white hover:bg-slate-700`}>Book a 15-minute discussion</a><a href="tel:+17789082804" className={`${button} border border-slate-400 bg-white text-slate-900`}>778-908-2804</a><a href="mailto:info@rfautogroup.com?subject=Professional%20vehicle%20appraisal%20referral" className={`${button} break-all border border-slate-400 bg-white text-slate-900`}>info@rfautogroup.com</a></div><p className="mt-5 text-sm leading-6 text-slate-600">Making a referral or sending an enquiry does not retain our services. Scope, fee and timing are agreed separately.</p></div>
    </section>
  </main>;
}
