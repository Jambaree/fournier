import type { Metadata } from "next";
import Link from "next/link";
import { ICBC_APPRAISAL_COST_POST_PATH, ICBC_APPRAISAL_COST_POST_DATE, ICBC_APPRAISAL_COST_POST_SEO } from "@/lib/icbc-appraisal-cost-post";
import { publicPageUrl } from "@/lib/public-seo";

const url = publicPageUrl(ICBC_APPRAISAL_COST_POST_PATH);
const headline = "Is an independent ICBC total-loss appraisal worth the cost?";
const enquiryUrl = "/vehicle-write-off#request-write-off-review";
const action = "inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700";

export const metadata: Metadata = {
  ...ICBC_APPRAISAL_COST_POST_SEO,
  alternates: { canonical: url },
  openGraph: { ...ICBC_APPRAISAL_COST_POST_SEO, url, type: "article", siteName: "Fournier Auto Group", publishedTime: ICBC_APPRAISAL_COST_POST_DATE, modifiedTime: ICBC_APPRAISAL_COST_POST_DATE },
  twitter: { card: "summary", ...ICBC_APPRAISAL_COST_POST_SEO },
};

export default function IcbcTotalLossPost() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, headline, description: ICBC_APPRAISAL_COST_POST_SEO.description, datePublished: ICBC_APPRAISAL_COST_POST_DATE, dateModified: ICBC_APPRAISAL_COST_POST_DATE, inLanguage: "en-CA", author: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/about") }, publisher: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/") } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: publicPageUrl("/") },
        { "@type": "ListItem", position: 2, name: "ICBC total-loss appraisal", item: publicPageUrl("/vehicle-write-off") },
        { "@type": "ListItem", position: 3, name: "Is an ICBC appraisal worth the cost?", item: url },
      ] },
    ],
  };

  return <main className="text-base text-slate-800">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <article>
      <header className="border-b border-sky-100 bg-sky-50">
        <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm leading-6"><Link href="/" className="underline">Home</Link><span aria-hidden="true"> / </span><Link href="/vehicle-write-off" className="underline">ICBC total-loss appraisal</Link></nav>
          <p className="mb-4 text-sm font-bold uppercase tracking-widest text-sky-800">ICBC total-loss advice · British Columbia</p>
          <h1 className="text-balance text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">{headline}</h1>
          <p className="mt-5 text-lg leading-8">When ICBC writes off your vehicle, the settlement offer can affect what you can afford to buy next. If the offer seems low, paying for an independent appraisal may feel like another expense at an already difficult time.</p>
          <p className="mt-5 text-sm leading-6 text-slate-600">By <Link href="/about" className="underline">Fournier Auto Group</Link> · Published <time dateTime={ICBC_APPRAISAL_COST_POST_DATE}>December 12, 2026</time> · 3-minute read</p>
          <Link href={enquiryUrl} className={`${action} mt-6 bg-slate-900 text-white hover:bg-slate-700`}>Ask us to review your ICBC offer</Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl space-y-10 px-6 py-10 sm:py-14">
        <p className="leading-7">The practical question is: <strong>what needs to be checked, how much is at stake, and what level of review would help you make a decision?</strong></p>
        <p className="leading-7">You do not always need a formal appraisal report.</p>
        <section aria-labelledby="worthwhile">
          <h2 id="worthwhile" className="text-2xl font-bold leading-snug text-slate-950">When an independent review may be worthwhile</h2>
          <p className="mt-4 leading-7">A review can help when you have a specific concern about the valuation, such as:</p>
          <ul className="mt-4 list-disc space-y-3 pl-6 leading-7">
            <li>The report lists the wrong trim, equipment or kilometres.</li>
            <li>The comparable vehicles differ significantly from yours.</li>
            <li>The description of your vehicle’s condition before the loss appears inaccurate.</li>
            <li>Relevant vehicle history, modifications or supporting records need closer examination.</li>
            <li>You have raised your concerns but still cannot understand how the offer reflects the available evidence.</li>
          </ul>
          <p className="mt-4 leading-7">The strongest reason to obtain a review is a question that can be investigated. An offer feeling disappointing is understandable, but an independent opinion needs to consider what the records and market evidence support.</p>
        </section>
        <section aria-labelledby="amount-at-stake">
          <h2 id="amount-at-stake" className="text-2xl font-bold leading-snug text-slate-950">Consider the amount at stake</h2>
          <p className="mt-4 leading-7">Compare the cost of the work with the valuation question you need answered.</p>
          <p className="mt-3 leading-7">For example, if the only disputed amount is $200, a formal report starting at $500 plus tax may be difficult to justify on cost alone. If a much larger amount is in question, an independent review may help you assess whether further work is proportionate.</p>
          <p className="mt-3 leading-7">A difference between your offer and an advertised vehicle price does not automatically mean the offer is wrong. Trim, kilometres, condition, location and other differences matter. An asking price also does not necessarily represent a completed sale.</p>
        </section>
        <section aria-labelledby="review-fees">
          <h2 id="review-fees" className="text-2xl font-bold leading-snug text-slate-950">Start with the level of help your file needs</h2>
          <p className="mt-4 leading-7">Fournier offers three levels of ICBC total-loss appraisal support. All fees are in Canadian dollars.</p>
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-200 p-5"><h3 className="text-xl font-bold">File review — $150 plus tax</h3><p className="mt-3 leading-7">Review of your file and offer, an explanation of whether the offer looks reasonable, and guidance on the next step. No written opinion, comparable listings or formal report.</p></div>
            <div className="rounded-lg border border-slate-200 p-5"><h3 className="text-xl font-bold">Written opinion and comparables — $250 plus tax</h3><p className="mt-3 leading-7">A written opinion by email with comparable vehicle listings you can share with ICBC. A formal report is separate.</p></div>
            <div className="rounded-lg border border-slate-200 p-5"><h3 className="text-xl font-bold">Formal appraisal report — from $500 plus tax</h3><p className="mt-3 leading-7">A formal written appraisal report, with the scope and quote agreed before preparation. The fee depends on the vehicle and assignment.</p></div>
          </div>
          <p className="mt-4 leading-7"><strong>Your earlier payment is credited toward an upgrade on the same file.</strong> Moving from the $150 file review to the $250 written opinion costs another $100, plus tax.</p>
        </section>
        <section aria-labelledby="before-paid-work">
          <h2 id="before-paid-work" className="text-2xl font-bold leading-snug text-slate-950">When you may not need paid appraisal work yet</h2>
          <p className="mt-4 leading-7">Start by asking for the full vehicle valuation report and checking its basic details.</p>
          <p className="mt-3 leading-7">If you identify a straightforward error, give your ICBC claims representative the supporting record and ask for it to be reviewed. That may clarify the issue before you decide whether to obtain independent help.</p>
          <p className="mt-3 leading-7">If the details appear correct and the comparable vehicles reasonably match yours, an independent review may support the existing offer.</p>
          <p className="mt-3 leading-7"><strong>A higher settlement is not guaranteed.</strong> The purpose of an independent review is to explain what the evidence supports, including its limitations.</p>
        </section>
        <section aria-labelledby="request-review" className="rounded-xl border border-sky-200 bg-sky-50 p-5 sm:p-8">
          <h2 id="request-review" className="text-2xl font-bold leading-snug text-slate-950">Unsure which option fits your situation?</h2>
          <p className="mt-4 leading-7">Tell Rob Fournier about your vehicle, the offer, what concerns you and any response date you have been given. We will discuss the appropriate scope and fee before paid work begins.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Link href={enquiryUrl} className={`${action} bg-slate-900 text-white hover:bg-slate-700`}>Request an ICBC total-loss offer review</Link><a href="tel:+17789082804" className={`${action} border border-slate-400 bg-white text-slate-900 hover:bg-sky-100`}>Call 778-908-2804</a></div>
          <p className="mt-4 text-sm leading-6 text-slate-600">Submitting an enquiry does not book or pay for a report. Supporting documents can be uploaded privately on our website after your enquiry.</p>
        </section>
      </div>
    </article>
  </main>;
}
