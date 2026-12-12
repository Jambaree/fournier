import type { Metadata } from "next";
import Link from "next/link";
import { ICBC_TOTAL_LOSS_POST_PATH, ICBC_TOTAL_LOSS_POST_DATE, ICBC_TOTAL_LOSS_POST_SEO } from "@/lib/icbc-total-loss-post";
import { ICBC_GUIDE_PATH } from "@/lib/icbc-guide";
import { publicPageUrl } from "@/lib/public-seo";

const url = publicPageUrl(ICBC_TOTAL_LOSS_POST_PATH);
const headline = "ICBC has written off your vehicle. What should you do next?";
const enquiryUrl = "/vehicle-write-off#request-write-off-review";
const action = "inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700";
const textLink = "font-semibold text-sky-800 underline underline-offset-4";

export const metadata: Metadata = {
  ...ICBC_TOTAL_LOSS_POST_SEO,
  alternates: { canonical: url },
  openGraph: { ...ICBC_TOTAL_LOSS_POST_SEO, url, type: "article", siteName: "Fournier Auto Group", publishedTime: ICBC_TOTAL_LOSS_POST_DATE, modifiedTime: ICBC_TOTAL_LOSS_POST_DATE },
  twitter: { card: "summary", ...ICBC_TOTAL_LOSS_POST_SEO },
};

export default function IcbcTotalLossPost() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, headline, description: ICBC_TOTAL_LOSS_POST_SEO.description, datePublished: ICBC_TOTAL_LOSS_POST_DATE, dateModified: ICBC_TOTAL_LOSS_POST_DATE, inLanguage: "en-CA", author: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/about") }, publisher: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/") } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: publicPageUrl("/") },
        { "@type": "ListItem", position: 2, name: "ICBC total-loss appraisal", item: publicPageUrl("/vehicle-write-off") },
        { "@type": "ListItem", position: 3, name: "ICBC total loss: what to do next", item: url },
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
          <p className="mt-5 text-lg leading-8">Losing your vehicle is stressful enough. Understanding the valuation shouldn’t add to the confusion. These five checks can help you understand the offer and decide what help you need.</p>
          <p className="mt-5 text-sm leading-6 text-slate-600">By <Link href="/about" className="underline">Fournier Auto Group</Link> · Published <time dateTime={ICBC_TOTAL_LOSS_POST_DATE}>December 11, 2026</time> · 3-minute read</p>
          <Link href={enquiryUrl} className={`${action} mt-6 bg-slate-900 text-white hover:bg-slate-700`}>Ask us to review your ICBC offer</Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl space-y-10 px-6 py-10 sm:py-14">
        <section aria-labelledby="get-report">
          <h2 id="get-report" className="text-2xl font-bold leading-snug text-slate-950">1. Ask for the full vehicle valuation report</h2>
          <p className="mt-4 leading-7">The settlement figure alone doesn’t show how the value was calculated. Ask your ICBC claims representative for the full report and an explanation of the offer. Keep the documents together so you can refer to the same figures during later discussions.</p>
        </section>
        <section aria-labelledby="check-details">
          <h2 id="check-details" className="text-2xl font-bold leading-snug text-slate-950">2. Check that the report describes your vehicle correctly</h2>
          <p className="mt-4 leading-7">Look at the trim, options, kilometres and condition before the loss. Note anything that appears incorrect or missing, and gather a record that helps explain it. A dated photo, equipment record or service invoice can make a concern easier to check.</p>
        </section>
        <section aria-labelledby="check-comparables">
          <h2 id="check-comparables" className="text-2xl font-bold leading-snug text-slate-950">3. Look closely at the comparable vehicles</h2>
          <p className="mt-4 leading-7">Are they similar to yours? Differences in equipment, mileage, condition and location deserve consideration. An advertised asking price is useful evidence, but it isn’t necessarily a completed sale price.</p>
          <p className="mt-3 leading-7">Save the listings and the dates you found them. Focus on examples that help explain your vehicle’s value, including meaningful differences, rather than simply collecting the highest prices.</p>
        </section>
        <section aria-labelledby="gather-records">
          <h2 id="gather-records" className="text-2xl font-bold leading-snug text-slate-950">4. Gather supporting records</h2>
          <p className="mt-4 leading-7">Pre-loss photos, maintenance records and relevant listings can help explain your concerns. Organize each record around the point it supports: equipment, kilometres, condition or a comparable vehicle.</p>
          <p className="mt-3 leading-7">If you need a more detailed way to work through the numbers, use our <Link href={ICBC_GUIDE_PATH} className={textLink}>ICBC low-offer valuation checklist</Link>.</p>
        </section>
        <section aria-labelledby="choose-help">
          <h2 id="choose-help" className="text-2xl font-bold leading-snug text-slate-950">5. Decide what help the file actually needs</h2>
          <p className="mt-4 leading-7">You may need an explanation of the offer, a written opinion with comparables, or a formal appraisal report. Start by discussing the question you need answered. You do not necessarily need to begin with a formal report.</p>
          <p className="mt-3 leading-7">An independent review may support the existing offer or identify evidence for a different value. The purpose is to help you make an informed decision; a higher settlement is not guaranteed.</p>
          <p className="mt-3 leading-7"><Link href="/vehicle-write-off#review-options" className={textLink}>Compare our ICBC offer-review services and fees</Link>.</p>
          <p className="mt-3 leading-7">Considering paid help? <Link href="/is-an-icbc-total-loss-appraisal-worth-it" className="font-semibold text-sky-800 underline underline-offset-4">Find out when an independent ICBC appraisal is worth the cost</Link>.</p>
        </section>
        <aside aria-labelledby="icbc-process" className="border-l-4 border-sky-600 pl-5">
          <h2 id="icbc-process" className="text-xl font-bold text-slate-950">Questions about the dispute process?</h2>
          <p className="mt-3 leading-7">Use <a href="https://icbc.com/claims/disputes-appeals/Vehicle-valuation-disputes" className={textLink}>ICBC’s current vehicle valuation dispute guidance</a> for the official process. Ask your claims representative to clarify any response date or next step you are unsure about.</p>
        </aside>
        <section aria-labelledby="request-review" className="rounded-xl border border-sky-200 bg-sky-50 p-5 sm:p-8">
          <h2 id="request-review" className="text-2xl font-bold leading-snug text-slate-950">Need help understanding your ICBC total-loss offer?</h2>
          <p className="mt-4 leading-7">Tell Rob Fournier about your vehicle, what concerns you about the offer and any response date you have been given. We will discuss the appropriate scope and fee before paid work begins.</p>
          <div className="mt-5 flex flex-wrap gap-3"><Link href={enquiryUrl} className={`${action} bg-slate-900 text-white hover:bg-slate-700`}>Go to the ICBC total-loss enquiry form</Link><a href="tel:+17789082804" className={`${action} border border-slate-400 bg-white text-slate-900 hover:bg-sky-100`}>Call 778-908-2804</a></div>
          <p className="mt-4 text-sm leading-6 text-slate-600">Submitting an enquiry does not book or pay for a report. Supporting documents can be uploaded privately on our website after your enquiry.</p>
        </section>
      </div>
    </article>
  </main>;
}
