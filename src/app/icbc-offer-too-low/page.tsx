import type { Metadata } from "next";
import Link from "next/link";
import { ICBC_GUIDE_PATH, ICBC_GUIDE_SEO, ICBC_GUIDE_UPDATED_AT } from "@/lib/icbc-guide";
import { ICBC_TOTAL_LOSS_POST_PATH } from "@/lib/icbc-total-loss-post";
import { publicPageUrl } from "@/lib/public-seo";

const url = publicPageUrl(ICBC_GUIDE_PATH);
export const metadata: Metadata = {
  ...ICBC_GUIDE_SEO,
  alternates: { canonical: url },
  openGraph: { ...ICBC_GUIDE_SEO, url, type: "article", siteName: "Fournier Auto Group", publishedTime: ICBC_GUIDE_UPDATED_AT, modifiedTime: ICBC_GUIDE_UPDATED_AT },
  twitter: { card: "summary", ...ICBC_GUIDE_SEO },
};
const requestUrl = "/vehicle-write-off#request-write-off-review";
const actionClass = "inline-flex min-h-12 items-center justify-center rounded-md px-5 py-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700";

export default function IcbcOfferGuide() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${url}#article`, mainEntityOfPage: url, headline: "ICBC offer too low? Check the vehicle valuation first", description: ICBC_GUIDE_SEO.description, datePublished: ICBC_GUIDE_UPDATED_AT, dateModified: ICBC_GUIDE_UPDATED_AT, author: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/") }, publisher: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/") } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: publicPageUrl("/") },
        { "@type": "ListItem", position: 2, name: "ICBC total-loss appraisal", item: publicPageUrl("/vehicle-write-off") },
        { "@type": "ListItem", position: 3, name: "ICBC offer too low?", item: url },
      ] },
    ],
  };
  return <main className="text-base text-slate-800 [&_a]:scroll-mt-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <header className="border-b border-sky-100 bg-sky-50">
      <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm leading-6"><Link className="underline" href="/">Home</Link><span aria-hidden="true"> / </span><Link className="underline" href="/vehicle-write-off">ICBC total-loss appraisal</Link></nav>
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-sky-800">A valuation checklist for BC vehicle owners</p>
        <h1 className="text-balance text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">ICBC offer too low? Check the vehicle valuation first</h1>
        <p className="mt-5 text-lg leading-8">If your vehicle has been declared a total loss or write-off and the offer seems too low, start with the vehicle details and evidence behind the number. A useful challenge identifies specific differences that another person can check.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link className={`${actionClass} bg-slate-900 text-white hover:bg-slate-700`} href={requestUrl}>Request an independent offer review</Link><a className={`${actionClass} border border-slate-400 bg-white text-slate-900`} href="tel:+17789082804">Call 778-908-2804</a></div>
        <p className="mt-4 text-sm leading-6 text-slate-600">By Fournier Auto Group · Updated <time dateTime={ICBC_GUIDE_UPDATED_AT}>December 11, 2026</time></p>
      </div>
    </header>
    <article className="mx-auto max-w-4xl space-y-10 px-6 py-10 sm:py-14">
      <section aria-labelledby="valuation-report">
        <h2 id="valuation-report" className="text-2xl font-bold leading-snug text-slate-950">1. Get the full valuation report and offer breakdown</h2>
        <p className="mt-4 leading-7">Ask your ICBC claims representative for the report used to value your vehicle and an explanation of the offer. Keep the assessed vehicle value separate from deductions or other items in the payment calculation. If a figure is unclear, ask what it represents before comparing it with an advertised vehicle price.</p>
      </section>
      <section aria-labelledby="vehicle-details">
        <h2 id="vehicle-details" className="text-2xl font-bold leading-snug text-slate-950">2. Check the details of your vehicle before the loss</h2>
        <p className="mt-4 leading-7">Review the year, make, model, trim, drivetrain, factory equipment and kilometres. Check how the report describes pre-loss condition and vehicle history. A different trim or missing option can make a supposedly comparable vehicle a poor match.</p>
        <p className="mt-3 leading-7">Write down each suspected error alongside a supporting record: a build sheet for equipment, a dated odometer photo for kilometres, or photographs showing condition. Include known prior damage or mechanical problems so the comparison remains balanced.</p>
      </section>
      <section aria-labelledby="comparable-vehicles">
        <h2 id="comparable-vehicles" className="text-2xl font-bold leading-snug text-slate-950">3. Collect comparable vehicles someone else can verify</h2>
        <p className="mt-4 leading-7">Look for vehicles with similar trim, equipment, kilometres and condition in the relevant market. Save the listing link, date, seller location, price and vehicle details. Screenshots help preserve information if an advertisement disappears.</p>
        <p className="mt-3 leading-7">An asking price is not proof of a completed sale. Explain meaningful differences instead of selecting only the most expensive examples. For instance, a newer vehicle with fewer kilometres may need a different comparison from one matching your vehicle’s year and trim.</p>
      </section>
      <section aria-labelledby="condition-records">
        <h2 id="condition-records" className="text-2xl font-bold leading-snug text-slate-950">4. Use records to explain condition and equipment</h2>
        <p className="mt-4 leading-7">Pre-loss photographs, service records and receipts can help explain the vehicle you owned. Organize them by the point they support, such as maintenance, an equipment upgrade or a recently replaced component. Money spent on a vehicle does not automatically increase its market value by the same amount.</p>
      </section>
      <section aria-labelledby="valuation-dispute">
        <h2 id="valuation-dispute" className="text-2xl font-bold leading-snug text-slate-950">5. Put specific valuation concerns to ICBC</h2>
        <p className="mt-4 leading-7">Present a short list of the details you believe need correction, with the records and comparables supporting each point. Ask your claims representative to explain how that evidence affects the valuation.</p>
        <p className="mt-3 leading-7">ICBC’s published process starts with the claims representative, followed by a manager review if you remain dissatisfied. Unresolved valuation disputes proceed through vehicle damage arbitration. <a className="font-semibold underline underline-offset-4" href="https://icbc.com/claims/disputes-appeals/Vehicle-valuation-disputes">Read ICBC’s current valuation dispute process</a> and confirm process or deadline questions with your representative.</p>
      </section>
      <section aria-labelledby="independent-review" className="rounded-xl border border-sky-200 bg-sky-50 p-5 sm:p-7">
        <h2 id="independent-review" className="text-2xl font-bold leading-snug text-slate-950">When is an independent appraisal worth considering?</h2>
        <p className="mt-4 leading-7">A review can help when you cannot reconcile the offer with the vehicle details or market evidence. It may also confirm that the current offer is reasonable. We do not guarantee a higher settlement.</p>
        <ul className="mt-4 list-disc space-y-3 pl-5 leading-7">
          <li><strong>$150 plus tax:</strong> a file review to assess the offer and discuss the next step. No written opinion or formal report is included.</li>
          <li><strong>$250 plus tax:</strong> a written opinion by email with comparable vehicle listings.</li>
          <li><strong>From $500 plus tax:</strong> a formal appraisal report, with the scope and quote agreed first.</li>
        </ul>
        <p className="mt-4 leading-7">Your earlier payment is credited toward an upgrade on the same file. <Link className="font-semibold underline underline-offset-4" href="/vehicle-write-off#review-options">Compare the review options and what each includes</Link>.</p>
        <Link className={`${actionClass} mt-5 bg-slate-900 text-white hover:bg-slate-700`} href={requestUrl}>Ask us to review your ICBC offer</Link>
        <p className="mt-3 text-sm leading-6">Submitting an enquiry does not book or pay for a report. We agree the scope and fee before paid work begins.</p>
      </section>
      <aside aria-labelledby="prepare-enquiry">
        <h2 id="prepare-enquiry" className="text-2xl font-bold leading-snug text-slate-950">Ready to ask for a review?</h2>
        <p className="mt-4 leading-7">Have your ICBC offer, valuation report and supporting vehicle records ready. Tell us what concerns you and whether ICBC has given you a response date. You can upload supporting documents privately on our website after submitting your enquiry.</p>
        <p className="mt-3 leading-7">Still getting oriented? <Link className="font-semibold underline underline-offset-4" href={ICBC_TOTAL_LOSS_POST_PATH}>Start with five practical steps after an ICBC total loss</Link>.</p>
        <p className="mt-3 leading-7">Start on our <Link className="font-semibold underline underline-offset-4" href={requestUrl}>ICBC total-loss review form</Link>, or call <a className="font-semibold underline underline-offset-4" href="tel:+17789082804">778-908-2804</a>.</p>
      </aside>
    </article>
  </main>;
}
