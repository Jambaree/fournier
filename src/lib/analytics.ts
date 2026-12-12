// Existing GA4 property. Only fixed event parameters and known public routes are allowed.
export const GA_MEASUREMENT_ID = "G-SS8192TLL0";
export const ANALYTICS_CHOICE_KEY = "fournier-analytics-choice-v1";
export const ANALYTICS_CHOICE_EVENT = "fournier-analytics-choice";
const PUBLIC_PAGES: Readonly<Record<string, { title: string; group: string }>> = {
  "/": { title: "Fournier Auto Group", group: "home" },
  "/vehicle-write-off": { title: "ICBC total-loss offer review", group: "icbc_total_loss" },
  "/icbc-offer-too-low": { title: "ICBC low-offer valuation checklist", group: "icbc_total_loss" },
  "/icbc-total-loss-what-to-do-next": { title: "ICBC total loss: what to do next", group: "icbc_total_loss" },
  "/is-an-icbc-total-loss-appraisal-worth-it": { title: "Is an ICBC appraisal worth the cost?", group: "icbc_total_loss" },
  "/contact": { title: "Contact Fournier Auto Group", group: "contact" },
  "/about": { title: "About Fournier Auto Group", group: "about" },
  "/reviews": { title: "Fournier client reviews", group: "reviews" },
  "/faq": { title: "Vehicle appraisal questions", group: "faq" },
  "/vehicle-appraisal-services": { title: "Vehicle appraisal services", group: "services" },
  "/accelerated-depreciation": { title: "Diminished-value appraisals", group: "diminished_value" },
  "/vehicle-valuations/pst-vehicle-appraisals": { title: "PST vehicle appraisals", group: "pst" },
  "/law-firm-resources": { title: "Professional appraisal referrals", group: "professional_referrals" },
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fournierAnalyticsEnabled?: boolean;
  }
}

export function analyticsPage(path: string) {
  // Never use arbitrary titles, queries or fragments in measurement.
  const pathname = path.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  const page = PUBLIC_PAGES[pathname];
  return page ? { page_location: `https://www.rfautogroup.com${pathname === "/" ? "/" : pathname}`, page_title: page.title, content_group: page.group } : undefined;
}

export function analyticsReferrer(value: string): string {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (["www.rfautogroup.com", "rfautogroup.com"].includes(url.hostname)) return analyticsPage(url.pathname)?.page_location || "";
    if (/^(?:www\.)?(?:google\.(?:com|ca|co\.uk)|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(url.hostname)) return url.origin + "/";
    return "";
  } catch { return ""; }
}

export function browserPrivacyOptOut(): boolean {
  return typeof navigator !== "undefined" && (navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
}

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined" || browserPrivacyOptOut()) return false;
  try { return localStorage.getItem(ANALYTICS_CHOICE_KEY) === "accepted"; } catch { return false; }
}

export function sendAnalyticsEvent(name: "page_view" | "icbc_enquiry_success" | "phone_click", path: string) {
  try {
    if (!hasAnalyticsConsent() || !window.fournierAnalyticsEnabled || !window.gtag) return;
    const page = analyticsPage(path);
    if (!page) return;
    window.gtag("event", name, {
      send_to: GA_MEASUREMENT_ID,
      ...page,
      page_referrer: analyticsReferrer(document.referrer),
      ...(name === "icbc_enquiry_success" ? { service_type: "icbc_total_loss", form_id: "8" } : {}),
      ...(name === "phone_click" ? { contact_method: "phone" } : {}),
    });
  } catch { /* Optional measurement must never interrupt the enquiry or phone link. */ }
}

export function trackSuccessfulIcbcEnquiry(formId: number, service: unknown, accepted: unknown) {
  if (formId === 8 && service === "ICBC Total Loss Offer Review" && accepted === true) {
    sendAnalyticsEvent("icbc_enquiry_success", window.location.pathname);
  }
}

export function isCompanyPhoneLink(href: string): boolean {
  return href.toLowerCase().startsWith("tel:") && ["7789082804", "17789082804"].includes(href.slice(4).replace(/[+\s().-]/g, ""));
}
