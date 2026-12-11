"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ANALYTICS_CHOICE_EVENT, ANALYTICS_CHOICE_KEY, GA_MEASUREMENT_ID, analyticsPage, analyticsReferrer, browserPrivacyOptOut, hasAnalyticsConsent, isCompanyPhoneLink, sendAnalyticsEvent } from "@/lib/analytics";

let initialized = false;
let lastPage = "";

export default function WebsiteAnalytics() {
  const pathname = usePathname();
  const [showChoice, setShowChoice] = useState(false);

  useEffect(() => {
    const sync = () => {
      const consent = hasAnalyticsConsent();
      (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = !consent || !analyticsPage(location.pathname);
      window.fournierAnalyticsEnabled = consent;
      if (!consent) {
        let chosen = false;
        try { chosen = !!localStorage.getItem(ANALYTICS_CHOICE_KEY); } catch { chosen = true; }
        setShowChoice(!chosen && !browserPrivacyOptOut() && !!analyticsPage(location.pathname));
        return;
      }
      setShowChoice(false);
      const page = analyticsPage(location.pathname);
      if (!page) return;
      if (!initialized) {
        window.dataLayer = window.dataLayer || [];
        // gtag's command queue uses Arguments objects, as required by Google's snippet.
        // eslint-disable-next-line prefer-rest-params -- Google requires an Arguments command queue.
        window.gtag = function () { window.dataLayer?.push(arguments); };
        window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
        window.gtag("js", new Date());
        window.gtag("set", { ...page, page_referrer: analyticsReferrer(document.referrer) });
        window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false, ...page, page_referrer: analyticsReferrer(document.referrer), allow_google_signals: false, allow_ad_personalization_signals: false });
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
        script.dataset.fournierAnalytics = "true";
        document.head.appendChild(script);
        initialized = true;
      }
      window.gtag?.("set", { ...page, page_referrer: analyticsReferrer(document.referrer) });
      if (lastPage !== page.page_location) {
        sendAnalyticsEvent("page_view", location.pathname);
        lastPage = page.page_location;
      }
    };
    sync();
    window.addEventListener(ANALYTICS_CHOICE_EVENT, sync);
    window.addEventListener("storage", sync);
    const phoneClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a[href]")?.getAttribute("href");
      if (href && isCompanyPhoneLink(href)) sendAnalyticsEvent("phone_click", location.pathname);
    };
    document.addEventListener("click", phoneClick);
    return () => {
      window.removeEventListener(ANALYTICS_CHOICE_EVENT, sync);
      window.removeEventListener("storage", sync);
      document.removeEventListener("click", phoneClick);
    };
  }, [pathname]);

  const choose = (accepted: boolean) => {
    try { localStorage.setItem(ANALYTICS_CHOICE_KEY, accepted ? "accepted" : "declined"); } catch { /* Continue without optional analytics. */ }
    if (!accepted) {
      window.fournierAnalyticsEnabled = false;
      (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];
        if (!/^_ga(?:_|$)/.test(name)) continue;
        for (const domain of ["", ";domain=.rfautogroup.com", ";domain=www.rfautogroup.com"]) document.cookie = `${name}=;max-age=0;path=/${domain};SameSite=Lax`;
      }
      lastPage = "";
    }
    setShowChoice(false);
    window.dispatchEvent(new Event(ANALYTICS_CHOICE_EVENT));
  };

  return <>
    <div className="bg-slate-900 px-6 pb-5 text-center text-sm text-white">
      <button type="button" className="min-h-11 underline underline-offset-4 focus-visible:outline-2" onClick={() => setShowChoice(value => !value)}>Analytics preferences</button>
    </div>
    {showChoice && <section aria-labelledby="analytics-choice-title" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-800 shadow-lg sm:p-5">
      <h2 id="analytics-choice-title" className="font-bold text-slate-950">Optional website analytics</h2>
      <p className="mt-2 leading-6">With your permission, Google Analytics uses cookies to measure page visits, successful enquiries and phone-link clicks. We exclude form contents and document details. You can use the website without analytics and change your choice below.</p>
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" className="min-h-11 rounded-md bg-slate-900 px-4 py-2 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => choose(true)}>Allow analytics</button><button type="button" className="min-h-11 rounded-md border border-slate-500 px-4 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => choose(false)}>No thanks</button></div>
    </section>}
  </>;
}
