export const PUBLIC_SITE_URL = "https://www.rfautogroup.com";

export function publicPageUrl(uri: string): string {
  const path = new URL(uri, PUBLIC_SITE_URL).pathname.replace(/\/+$/, "") || "/";
  return `${PUBLIC_SITE_URL}${path}`;
}

export function isMarketingPage(uri: string): boolean {
  const path = new URL(uri, PUBLIC_SITE_URL).pathname.replace(/\/+$/, "");
  return !["/footer", "/request-appraisal", "/customer-login", "/customer-account"].includes(path)
    && !/^\/(?:test-form|portal-preview|api)(?:\/|$)/.test(path);
}

export const TOTAL_LOSS_SEO = {
  title: "ICBC Total Loss Appraisal & Write-Off Offer Review | Fournier",
  description: "Is your ICBC write-off offer fair? Get an independent vehicle valuation review in BC. File reviews from $150 plus tax, with written opinions and formal reports available.",
};

// Fill known gaps without replacing descriptions supplied by the CMS.
const PAGE_DESCRIPTION_FALLBACKS: Readonly<Record<string, string>> = {
  "/": "Independent ICBC total-loss offer reviews and vehicle appraisals in BC. Compare services and request an appraisal from Fournier Auto Group.",
  "/about": "Meet Rob Fournier and learn how Fournier Auto Group approaches independent vehicle appraisals, ICBC total-loss reviews and valuation evidence in BC.",
  "/reviews": "Read client feedback on Fournier Auto Group's vehicle appraisals and help with ICBC and diminished-value matters, including communication and reports.",
  "/faq": "Answers about vehicle appraisals in BC, ICBC write-off offers, valuation evidence and choosing the right review from Fournier Auto Group.",
  "/contact": "Contact Fournier Auto Group about an ICBC total-loss offer review or vehicle appraisal in BC. Call 778-908-2804 or send an enquiry online.",
};

export function marketingPageDescription(uri: string, cmsDescription?: string): string | undefined {
  return cmsDescription?.trim() || PAGE_DESCRIPTION_FALLBACKS[new URL(publicPageUrl(uri)).pathname];
}

export function buildMarketingSitemap(pages: { uri: string; modified?: string }[], contentUpdates: Readonly<Record<string, string>> = {}) {
  const unique = new Map<string, { url: string; lastModified?: string }>();
  for (const page of pages) {
    if (!isMarketingPage(page.uri)) continue;
    const url = publicPageUrl(page.uri);
    const candidates = [page.modified, contentUpdates[new URL(url).pathname]]
      .filter((value): value is string => !!value && Number.isFinite(Date.parse(value)));
    const modified = candidates.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
    const previous = unique.get(url);
    if (!previous || (modified && (!previous.lastModified || Date.parse(modified) > Date.parse(previous.lastModified)))) {
      unique.set(url, { url, ...(modified ? { lastModified: modified } : {}) });
    }
  }
  return [...unique.values()];
}
