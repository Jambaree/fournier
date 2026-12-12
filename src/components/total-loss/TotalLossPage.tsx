import Link from "next/link";
import type { ReactNode } from "react";
import { ICBC_TOTAL_LOSS_POST_PATH } from "@/lib/icbc-total-loss-post";
import { ICBC_GUIDE_PATH } from "@/lib/icbc-guide";

const benefits = [
  { title: "Check the vehicle details", text: "Trim, options, kilometres and condition before the loss all matter. We review the details used in the valuation against the information you provide." },
  { title: "Review the market evidence", text: "We examine the comparable vehicles and valuation adjustments. A written opinion includes comparable listings you can share with ICBC." },
  { title: "Choose a proportionate next step", text: "Start with the level of review your file needs. If you upgrade on the same file, your earlier payment is credited toward the next level." },
];

const levels = [
  { title: "File review", price: "$150", detail: "An independent check before deciding what to do next.", included: ["Review of your file and ICBC offer", "Explanation of whether the offer looks reasonable", "Guidance on the next step"], note: "No written opinion, comparable listings or formal report included." },
  { title: "Written opinion & comparables", price: "$250", detail: "Documented market evidence you can share with ICBC.", included: ["Our written opinion by email", "Comparable vehicle listings", "Evidence to support your valuation discussion"], note: "A formal appraisal report is a separate level of service." },
  { title: "Formal appraisal report", price: "From $500", detail: "A formal written appraisal for a file progressing toward arbitration.", included: ["Formal written appraisal report", "Scope tailored to the vehicle and file", "A quote agreed before report preparation"], note: "The final quote depends on the vehicle and scope of the report." },
];

const faqs = [
  { question: "What if my ICBC total-loss offer seems too low?", answer: <>Ask your claims representative for the full vehicle valuation report. Check the trim, options, kilometres, condition and comparable vehicles used. We can review the offer independently and explain what the available evidence supports.</> },
  { question: "Can you guarantee a higher settlement?", answer: <>No. An independent review may support the current offer or identify evidence for a different value. Our role is to provide an evidence-based opinion, not promise a particular settlement.</> },
  { question: "Do I need a formal report straight away?", answer: <>Not necessarily. A file review can help you decide whether a written opinion or formal report is appropriate. If you upgrade on the same file, what you have already paid is credited toward the next level.</> },
  { question: "How does the ICBC valuation dispute process work?", answer: <>ICBC says to begin with your claims representative, then request a manager review if you remain dissatisfied. Unresolved valuation disputes can proceed through vehicle damage arbitration. <a href="https://icbc.com/claims/disputes-appeals/Vehicle-valuation-disputes" className="font-semibold underline underline-offset-4">Read ICBC’s current process</a>.</> },
  { question: "Is this the same as diminished value after repairs?", answer: <>No. A total-loss appraisal considers the value of a vehicle that has been written off. A <Link href="/accelerated-depreciation" className="font-semibold underline underline-offset-4">diminished-value assessment</Link> concerns loss in market value after a vehicle has been repaired.</> },
];

const actionClass = "inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700";

export default function TotalLossPage({ enquiryForm }: { enquiryForm: ReactNode }) {
  return (
    <main className="total-loss-page text-base text-slate-800 [&_a]:scroll-mt-8">
      <section className="border-b border-sky-100 bg-sky-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:py-16 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12">
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-widest text-sky-800">Independent vehicle appraisals · British Columbia</p>
            <h1 className="max-w-3xl text-balance text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">Is your ICBC <span className="whitespace-nowrap">write-off</span> offer fair?</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8">Get an independent review of your ICBC total-loss valuation, understand the evidence behind the offer, and choose the right level of appraisal support.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a className={`${actionClass} bg-slate-900 text-white hover:bg-slate-700`} href="#request-write-off-review">Request an offer review</a>
              <a className={`${actionClass} border border-slate-400 bg-white text-slate-900 hover:bg-sky-100`} href="tel:+17789082804">Call 778-908-2804</a>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">File reviews from $150 plus tax. A higher settlement is not guaranteed.</p>
          </div>
          <aside className="rounded-xl border border-sky-200 bg-white p-6 sm:p-8" aria-labelledby="review-fit-title">
            <h2 id="review-fit-title" className="text-2xl font-bold leading-snug text-slate-950">A second opinion before your next decision</h2>
            <p className="mt-4 leading-7">An independent review may help when:</p>
            <ul className="mt-3 list-disc space-y-3 pl-5 leading-7 marker:text-sky-700">
              <li>The offer does not seem to reflect comparable vehicles.</li>
              <li>Trim, options, kilometres or condition may be recorded incorrectly.</li>
              <li>You want to understand whether further appraisal work is worthwhile.</li>
            </ul>
            <a href="#review-options" className="mt-5 inline-flex min-h-11 items-center font-bold text-sky-800 underline underline-offset-4">Compare review options</a>
          </aside>
        </div>
      </section>

      <nav aria-label="ICBC review quick actions" className="sticky top-0 z-30 border-y border-sky-200 bg-white px-4 py-2 shadow-sm md:hidden">
        <div className="mx-auto flex max-w-xl gap-2">
          <a href="#request-write-off-review" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-md bg-slate-900 px-3 py-2 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">Enquire about my offer</a>
          <a href="tel:+17789082804" aria-label="Call Rob on 778-908-2804" className="inline-flex min-h-12 items-center justify-center rounded-md border border-slate-400 px-4 py-2 text-sm font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700">Call Rob</a>
        </div>
      </nav>

      <section className="scroll-mt-20 border-y border-sky-100 bg-sky-50 py-10 sm:py-12" aria-labelledby="appraisal-expertise">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-bold uppercase tracking-widest text-sky-800">Your appraiser · Rob Fournier</p>
          <h2 id="appraisal-expertise" className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-slate-950">The appraiser other appraisers call for difficult files</h2>
          <p className="mt-4 max-w-3xl leading-7">Rob receives ICBC total-loss referrals from other appraisers and is brought into files where valuation questions remain difficult or unresolved. The same evidence-based approach applies to an initial offer review: check the vehicle details, examine the market evidence and explain what the records support.</p>
          <p className="mt-4 max-w-3xl leading-7">A review may confirm the existing offer or identify support for a different value. We explain the reasoning and limitations so you can decide on a proportionate next step.</p>
          <p className="mt-4 max-w-3xl leading-7"><strong>Outside British Columbia?</strong> We also assist with vehicle appraisal enquiries in other Canadian provinces and U.S. states. Tell us where the vehicle and claim are located so we can confirm the appropriate scope of work.</p>
          <figure className="mt-7 max-w-3xl rounded-xl border border-sky-200 bg-white p-6">
            <blockquote className="text-xl font-medium leading-8 text-slate-950">“Once I reached out, Rob was quick to respond and explained my options in detail.”</blockquote>
            <figcaption className="mt-4 text-sm leading-6 text-slate-600">Sim R · Total-loss customer (excerpt). <a href="https://www.google.com/maps?cid=1114963239738000036" className="font-semibold text-sky-800 underline underline-offset-4">Read customer reviews</a></figcaption>
          </figure>
          <div className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
            <Link href="/about" className="inline-flex min-h-11 items-center font-semibold text-sky-800 underline underline-offset-4">Rob’s background and published case references</Link>
            <Link href="/law-firm-resources" className="inline-flex min-h-11 items-center font-semibold text-sky-800 underline underline-offset-4">Referring a client? Information for lawyers and appraisers</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12 sm:py-16" aria-labelledby="evidence-title">
        <div className="max-w-3xl">
          <h2 id="evidence-title" className="text-3xl font-bold leading-tight text-slate-950">A stronger valuation starts with evidence</h2>
          <p className="mt-4 leading-7">A vehicle’s value before a loss depends on more than its year and model. We help you assess whether the offer reflects your vehicle and the available market evidence.</p>
        </div>
        <div className="mt-8 grid gap-7 md:grid-cols-3">
          {benefits.map((item) => <article key={item.title} className="border-t-2 border-sky-600 pt-5"><h3 className="text-xl font-bold leading-snug text-slate-950">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.text}</p></article>)}
        </div>
      </section>


      <section id="review-options" className="scroll-mt-8 bg-slate-50 py-12 sm:py-16" aria-labelledby="options-title">
        <div className="mx-auto max-w-6xl px-6">
          <h2 id="options-title" className="text-3xl font-bold leading-tight text-slate-950">Choose the level of review your file needs</h2>
          <p className="mt-4 max-w-3xl leading-7">You do not need to start with a formal report. Tell us where you are in the process so we can discuss the appropriate scope before paid work begins.</p>
          <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
            {levels.map((level) => <a key={level.title} href="#request-write-off-review" data-review-preference={level.title} aria-label={`Request ${level.title.toLowerCase()} (${level.price} plus tax)`} className="group flex flex-col rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-sky-700 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700 sm:p-7">
              <h3 className="text-xl font-bold leading-snug text-slate-950 lg:min-h-14">{level.title}</h3>
              <p className="mt-4 text-3xl font-bold text-slate-950">{level.price}<span className="ml-2 text-sm font-normal text-slate-600">plus tax</span></p>
              <p className="mt-4 leading-7 text-slate-600">{level.detail}</p>
              <ul className="my-5 list-disc space-y-3 pl-5 leading-7 marker:text-sky-700">{level.included.map((line) => <li key={line}>{line}</li>)}</ul>
              <p className="mb-6 text-sm leading-6 text-slate-600">{level.note}</p>
              <span aria-hidden="true" className="mt-auto self-end text-xl font-bold text-sky-800">→</span>
            </a>)}
          </div>
          <p className="mt-6 max-w-4xl leading-7"><strong>Your earlier payment counts toward an upgrade on the same file.</strong> Moving from the $150 file review to the $250 written opinion costs $100 more, plus tax.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:py-16 lg:grid-cols-2" aria-labelledby="process-title">
        <div>
          <h2 id="process-title" className="text-3xl font-bold leading-tight text-slate-950">What happens after you get in touch?</h2>
          <ol className="mt-6 list-decimal space-y-5 pl-5 leading-7 marker:font-bold marker:text-sky-800">
            <li><strong>Tell us about the offer.</strong> Start with your contact details, vehicle and the concern you want reviewed.</li>
            <li><strong>Agree the scope and fee.</strong> We discuss the level of review and how to provide supporting records. You receive an invoice before paid appraisal work begins.</li>
            <li><strong>Receive the review you selected.</strong> We explain our findings or prepare the written opinion or formal report included in your agreed service.</li>
          </ol>
          <Link href="/reviews" className="mt-6 inline-flex min-h-11 items-center font-bold text-sky-800 underline underline-offset-4">Read customer reviews</Link>
        </div>
        <aside className="rounded-xl bg-sky-50 p-6 sm:p-8" aria-labelledby="prepare-title">
          <h2 id="prepare-title" className="text-2xl font-bold text-slate-950">Have these ready for the review</h2>
          <ul className="mt-5 list-disc space-y-3 pl-5 leading-7 marker:text-sky-700">
            <li>The ICBC offer and full vehicle valuation report.</li>
            <li>The correct trim, options and kilometres at the time of loss.</li>
            <li>Pre-loss photographs and relevant condition or maintenance records.</li>
            <li>Comparable listings you believe deserve consideration.</li>
          </ul>
          <p className="mt-5 leading-7">New to the process? <Link href={ICBC_TOTAL_LOSS_POST_PATH} className="font-semibold text-sky-800 underline underline-offset-4">Read our five first steps after an ICBC write-off</Link>.</p>
          <p className="mt-3 leading-7">Considering paid help? <Link href="/is-an-icbc-total-loss-appraisal-worth-it" className="font-semibold text-sky-800 underline underline-offset-4">Find out when an independent ICBC appraisal is worth the cost</Link>.</p>
          <p className="mt-5 leading-7"><Link href={ICBC_GUIDE_PATH} className="font-semibold text-sky-800 underline underline-offset-4">ICBC offer too low? Use our valuation checklist</Link> to see which details and records are worth checking.</p>
          <p className="mt-5 text-sm leading-6 text-slate-600">Start with an enquiry below. Please do not paste claim numbers, payment information or personal documents into the website form. We will explain how to provide supporting records.</p>
        </aside>
      </section>

      <section className="border-y border-slate-200 bg-white py-12 sm:py-16" aria-labelledby="questions-title">
        <div className="mx-auto max-w-4xl px-6">
          <h2 id="questions-title" className="mb-6 text-3xl font-bold text-slate-950">ICBC total-loss appraisal questions</h2>
          {faqs.map((faq) => <details key={faq.question} className="group border-b border-slate-200 py-5"><summary className="cursor-pointer text-lg font-bold leading-7 text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-700">{faq.question}</summary><div className="mt-4 leading-7 text-slate-600">{faq.answer}</div></details>)}
        </div>
      </section>

      <section id="request-write-off-review" className="scroll-mt-24 bg-sky-50 py-12 sm:py-16" aria-labelledby="request-title">
        <div className="mx-auto grid max-w-6xl gap-9 px-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h2 id="request-title" className="text-3xl font-bold leading-tight text-slate-950">Request your ICBC offer review</h2>
            <p className="mt-4 leading-7">Start with your name, email and the question you want help with. Add vehicle details if you have them handy. We will discuss the appropriate level of service and fee before proceeding.</p>
            <p className="mt-4 leading-7">Submitting an enquiry does not book or pay for a report.</p>
            <p className="mt-4 leading-7">After sending, you can add supporting documents privately on this website. You do not need to gather everything before getting in touch.</p>
            <a className={`${actionClass} mt-6 border border-slate-400 bg-white text-slate-900 hover:bg-sky-100`} href="tel:+17789082804">Prefer to talk? 778-908-2804</a>
          </div>
          <div className="rounded-xl border border-sky-200 bg-white p-5 sm:p-8">{enquiryForm}</div>
        </div>
      </section>
    </main>
  );
}
