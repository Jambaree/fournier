export const PUBLIC_SITE_URL = "https://www.rfautogroup.com";

export function publicPageUrl(uri: string): string {
  const path = new URL(uri, PUBLIC_SITE_URL).pathname.replace(/\/+$/, "") || "/";
  return `${PUBLIC_SITE_URL}${path}`;
}

export function isMarketingPage(uri: string): boolean {
  const path = new URL(uri, PUBLIC_SITE_URL).pathname.replace(/\/+$/, "");
  return !["/footer", "/request-appraisal"].includes(path)
    && !/^\/(?:test-form|portal-preview|api)(?:\/|$)/.test(path);
}

export const TOTAL_LOSS_SEO = {
  title: "ICBC Total Loss Appraisal & Write-Off Offer Review | Fournier",
  description: "Is your ICBC write-off offer fair? Get an independent vehicle valuation review in BC. File reviews from $150 plus tax, with written opinions and formal reports available.",
};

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
