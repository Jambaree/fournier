import DepreciationFaq from "@/components/depreciation/DepreciationFaq";
import AcceleratedDepreciationPage from "@/components/depreciation/AcceleratedDepreciationPage";
import { isIntakeAcceptingSubmissions } from "@/lib/intake-readiness";
import { getAppraisalServiceForPath, getServiceRequestUrl } from "@/lib/appraisal-services";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPageByUri, getAllPages, type AcfButton } from "@/lib/wordpress";
import BlockRenderer from "@/components/blocks/BlockRenderer";
import YoastHead from "@/components/seo/YoastHead";
import TotalLossGuideLink from "@/components/total-loss/TotalLossGuideLink";
import ProfessionalReferralPage from "@/components/professional-referrals/ProfessionalReferralPage";
import { PROFESSIONAL_REFERRAL_SEO } from "@/lib/professional-referrals";
import TotalLossPage from "@/components/total-loss/TotalLossPage";
import GravityFormBlock from "@/components/gravity-form/GravityFormBlock";
import { prioritizeTotalLossOnHomepage } from "@/lib/home-service-priority";
import { isMarketingPage, publicPageUrl, marketingPageDescription, TOTAL_LOSS_SEO } from "@/lib/public-seo";

type Props = {
  params: Promise<{ slug?: string[] }>;
};

export async function generateStaticParams() {
  const pages = await getAllPages();

  return pages.map((page) => ({
    slug: page.uri === "/" ? undefined : page.uri.replace(/^\/|\/$/g, "").split("/"),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const uri = slug ? `/${slug.join("/")}/` : "/";
  const page = await getPageByUri(uri);

  if (!page) return {};

  const seo = page.seo;
  const isTotalLoss = uri === "/vehicle-write-off/";
  const customSeo = isTotalLoss ? TOTAL_LOSS_SEO : uri === "/law-firm-resources/" ? PROFESSIONAL_REFERRAL_SEO : uri === "/accelerated-depreciation/" ? { title: "Post-Repair Vehicle Valuation & Diminished Value | Fournier", description: "Understand your vehicle’s value after repairs or undisclosed damage. Independent valuation evidence for resale decisions, negotiations and appropriate disputes." } : undefined;
  const title = customSeo?.title || seo?.title || page.title;
  const description = customSeo?.description || marketingPageDescription(uri, seo?.metaDesc);
  const canonical = publicPageUrl(uri);

  return {
    title,
    description,
    alternates: { canonical },
    ...(!isMarketingPage(uri) ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: customSeo ? title : seo?.opengraphTitle || title,
      description: customSeo ? description : seo?.opengraphDescription || description,
      url: canonical,
      siteName: seo?.opengraphSiteName || "Fournier Auto Group",
      type: (seo?.opengraphType as "website" | "article") || "website",
      ...(uri === "/accelerated-depreciation/" ? { images: [{ url: publicPageUrl("/images/depreciation/highlander-rear-bumper-before-repair-v2.webp"), width: 1600, height: 900, alt: "Highlander rear-corner damage before repairs" }] } : seo?.opengraphImage?.sourceUrl ? { images: [{ url: seo.opengraphImage.sourceUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: customSeo ? title : seo?.opengraphTitle || title,
      description: customSeo ? description : seo?.opengraphDescription || description,
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const uri = slug ? `/${slug.join("/")}/` : "/";
  const page = await getPageByUri(uri);

  if (!page) {
    notFound();
  }

  if (uri === "/law-firm-resources/") {
    return <ProfessionalReferralPage />;
  }

  if (uri === "/vehicle-write-off/") {
    // Reuse the form assigned in WordPress. Never substitute the unfinished upload intake (6).
    const formId = page.blocks?.find((block) => block.__typename === "form" && block.formid && block.formid !== 6)?.formid;
    const canonical = publicPageUrl(uri);
    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebPage", "@id": `${canonical}#webpage`, url: canonical, name: TOTAL_LOSS_SEO.title, description: TOTAL_LOSS_SEO.description },
        { "@type": "Service", "@id": `${canonical}#service`, name: "ICBC total-loss appraisal and offer review", url: canonical, serviceType: "Independent vehicle appraisal", areaServed: { "@type": "AdministrativeArea", name: "British Columbia" }, provider: { "@type": "Organization", name: "Fournier Auto Group", url: publicPageUrl("/") } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: publicPageUrl("/") },
          { "@type": "ListItem", position: 2, name: "Appraisal services", item: publicPageUrl("/vehicle-appraisal-services") },
          { "@type": "ListItem", position: 3, name: "ICBC total-loss appraisal", item: canonical },
        ] },
      ],
    };
    return <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <TotalLossPage enquiryForm={formId
        ? <GravityFormBlock formId={formId} compact selectedService="total-loss" />
        : <p className="leading-7">Please <Link className="font-bold text-sky-800 underline" href="/contact">contact us about your ICBC offer</Link> or call <a className="font-bold text-sky-800 underline" href="tel:+17789082804">778-908-2804</a>.</p>} />
    </>;
  }

  if (uri === "/faq/") {
    // Historical ICBC recovery testimonials do not describe current crash coverage.
    const blocks = (page.blocks || []).filter(block => block.__typename !== "reviews");
    const split = ["hero", "content"].includes(blocks[0]?.__typename) ? 1 : 0;
    return <main><BlockRenderer blocks={blocks.slice(0, split)} /><DepreciationFaq /><BlockRenderer blocks={blocks.slice(split)} /><TotalLossGuideLink /></main>;
  }

  if (uri === "/accelerated-depreciation/") return <AcceleratedDepreciationPage />;
  const intakeReady = isIntakeAcceptingSubmissions(6);
  const service = getAppraisalServiceForPath(uri);
  const intakeUrl = service ? getServiceRequestUrl(service.key) : "/request-appraisal";

  // Send the legacy homepage services button to the complete service directory.
  const blocks = page.blocks?.map((block) => {
    if (uri === "/vehicle-appraisal-services/" && block.__typename === "cards") {
      const isLoss = (item: Record<string, unknown>) => {
        const link = item.link as { url?: string } | undefined;
        return link?.url ? getAppraisalServiceForPath(link.url)?.key === "total-loss" : false;
      };
      return { ...block, items: block.items ? [...block.items.filter(isLoss), ...block.items.filter((item) => !isLoss(item))] : block.items };
    }
    if (uri === "/" && block.__typename === "texteditor") {
      return { ...block, flex: block.flex?.map((part) => {
        const text = (part as Record<string, unknown>).text;
        return { ...part, ...(typeof text === "string" ? { text: prioritizeTotalLossOnHomepage(text) } : {}) };
      }) };
    }
    if (intakeReady && block.__typename === "hero" && (service || uri === "/vehicle-appraisal-services/")) {
      return {
        ...block,
        buttons: [{ button: { title: "START REQUEST", url: intakeUrl, target: "" }, variant: "filled" }],
      };
    }
    if (uri !== "/" || block.__typename !== "postcards") return block;

    return {
      ...block,
      items: block.items?.map((item) => ({
        ...item,
        buttons: (item.buttons as AcfButton[] | undefined)?.map((button) => {
          const link = button.button;
          const isLegacyServicesLink =
            link.title.trim().toUpperCase() === "VEHICLE SERVICES" &&
            ["/vehicle-write-off", "/vehicle-write-off/"].includes(link.url);

          return isLegacyServicesLink
            ? { ...button, button: { ...link, url: "/vehicle-appraisal-services/" } }
            : button;
        }),
      })),
    };
  });

  const isPst = uri === "/vehicle-valuations/pst-vehicle-appraisals/";
  const firstBlock = blocks?.[0];
  const pstHero = isPst && firstBlock?.__typename === "hero" ? firstBlock : undefined;
  // Keep the CMS checklist editable, but show it below the two-column hero.
  const assessmentStart = pstHero?.subline?.search(/<h2\b[^>]*\bid=["']free-used-car-tax-check["'][^>]*>/i) ?? -1;
  const assessment = assessmentStart >= 0 ? pstHero?.subline?.slice(assessmentStart) : undefined;
  const pstIntro = pstHero && assessment ? {
    ...pstHero,
    headline: pstHero.headline === "Being taxed on more than you paid for a used car in BC?"
      ? "Taxed on more than you paid for your used car?"
      : pstHero.headline,
    subline: pstHero.subline?.slice(0, assessmentStart).trim().replace(
      /<p>When you buy a used vehicle privately in British Columbia,[\s\S]*?<\/p>/,
      "<p>Bought a used car privately in B.C.?</p><p>If the value Autoplan used doesn’t reflect your car’s mileage, condition or needed repairs, a FIN 320 appraisal may help.</p>",
    ),
  } : undefined;

  return (
    <>
      {page.seo?.schema?.raw && <YoastHead schema={page.seo.schema.raw} />}
      <main>
        {pstIntro && assessment && blocks ? (
          <>
            <BlockRenderer blocks={[pstIntro]} heroLayout="split" />
            <section aria-labelledby="free-used-car-tax-check" className="mx-auto max-w-3xl px-6 pt-10 text-slate-800 sm:pt-12">
              <div
                className="space-y-4 text-base leading-relaxed [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
                dangerouslySetInnerHTML={{ __html: assessment }}
              />
            </section>
            <BlockRenderer blocks={blocks.slice(1)} />
          </>
        ) : blocks && blocks.length > 0 ? (
          <BlockRenderer
            blocks={blocks}
            heroLayout={uri === "/vehicle-appraisal-services/" || isPst ? "split" : undefined}
            intakeLinksEnabled={uri === "/vehicle-appraisal-services/" && intakeReady}
            primaryContactHeading={uri === "/contact/"}
          />
        ) : (
          <section className="py-12">
            <div className="container mx-auto max-w-4xl px-5">
              <h1 className="mb-8 text-4xl font-bold">{page.title}</h1>
              {page.content && (
                <div
                  className="prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: uri === "/" ? prioritizeTotalLossOnHomepage(page.content) : page.content }}
                />
              )}
            </div>
          </section>
        )}
        {["/faq/", "/vehicle-appraisal-services/"].includes(uri) && <TotalLossGuideLink />}
      </main>
    </>
  );
}
