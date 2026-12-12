"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Mode = "login" | "register" | "forgot" | "reset";
type Customer = { name: string; email: string };
const control = "mt-2 min-h-12 w-full rounded-md border border-slate-400 bg-white px-4 py-3 text-base focus:border-sky-700 focus:outline-2 focus:outline-sky-700";
const primary = "inline-flex min-h-12 items-center justify-center rounded-md bg-slate-900 px-5 py-3 font-bold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700 disabled:opacity-50";

export default function CustomerAccount({ accountPage = false }: { accountPage?: boolean }) {
  const [mode, setMode] = useState<Mode>("login");
  const [ready, setReady] = useState<boolean | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [reset, setReset] = useState({ login: "", key: "" });
  const feedback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fragment = new URLSearchParams(location.hash.slice(1));
    let frame = 0;
    if (fragment.has("key") || fragment.has("login")) {
      const key = fragment.get("key") || "";
      const login = fragment.get("login") || "";
      history.replaceState(null, "", location.pathname);
      if (/^[a-zA-Z0-9]{1,64}$/.test(key) && /^customer_[a-f0-9]{24}$/.test(login)) {
        frame = requestAnimationFrame(() => { setReset({ login, key }); setMode("reset"); });
      } else { frame = requestAnimationFrame(() => { setFailed(true); setMessage("This password link is invalid. Request another link below."); setMode("forgot"); }); }
    }
    let active = true;
    fetch("/api/customer-account", { cache: "no-store", credentials: "same-origin" }).then(r => r.json()).then(data => {
      if (active) { setReady(data.enabled === true); setCustomer(data.customer || null); }
    }).catch(() => { if (active) setReady(false); });
    return () => { active = false; cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => { if (message) feedback.current?.focus(); }, [message]);

  function changeMode(value: Mode) { setMode(value); setMessage(""); setFailed(false); setShowPassword(false); }
  async function registrationToken(): Promise<string> {
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    if (!siteKey) throw Error("Account requests are temporarily unavailable. Please contact us.");
    if (!document.querySelector('script[src*="recaptcha/api.js"]')) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script"); script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
        script.async = true; script.onload = () => resolve(); script.onerror = () => reject(Error("Please refresh and try again.")); document.head.appendChild(script);
      });
    }
    return await new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(() => reject(Error("Please refresh and try again.")), 12000);
      window.grecaptcha.ready(() => { window.grecaptcha.execute(siteKey, { action: "customer_register" }).then(token => { clearTimeout(timeout); resolve(token); }).catch(() => { clearTimeout(timeout); reject(Error("Please refresh and try again.")); }); });
    });
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form);
    if (mode === "reset" && fields.get("password") !== fields.get("confirm_password")) { setFailed(true); setMessage("The passwords do not match. Please check both fields."); return; }
    setBusy(true); setMessage(""); setFailed(false);
    try {
      const response = await fetch("/api/customer-account", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: mode, name: fields.get("name"), email: fields.get("email"), password: fields.get("password"), consent: fields.get("consent") === "yes", ...reset, ...(mode === "register" ? { recaptchaToken: await registrationToken() } : {}) }) });
      const data = await response.json();
      if (!response.ok) throw Error(data.message || "Please try again later.");
      form.reset();
      if (mode === "login") { location.replace(new URL("/customer-account", location.origin).href); return; }
      setMessage(data.message);
      if (mode === "reset") { setReset({ login: "", key: "" }); setMode("login"); }
    } catch (error) { setFailed(true); setMessage(error instanceof Error ? error.message : "Please try again later."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try { const response = await fetch("/api/customer-account", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) }); if (!response.ok) throw Error(); setCustomer(null); setMessage("You are signed out."); }
    catch { setFailed(true); setMessage("Sign-out could not be confirmed. Please try again."); }
    finally { setBusy(false); }
  }
  const title = mode === "register" ? "Request a customer account" : mode === "forgot" ? "Reset your password" : mode === "reset" ? "Set your password" : "Customer sign in";
  return <main className="bg-sky-50 px-5 py-10 text-slate-800 sm:py-16">
    <header className="mx-auto max-w-5xl">
      <p className="text-sm font-bold uppercase tracking-widest text-sky-800">Fournier customer accounts</p>
      <h1 className="mt-4 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">{customer && accountPage ? `Welcome, ${customer.name}` : title}</h1>
    </header>
    <div className="mx-auto mt-8 grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
      <section className="order-2 lg:order-1">
        <h2 className="text-xl font-bold text-slate-950">How account access works</h2>
        <p className="mt-5 leading-7">Request an account with the email address you use for your appraisal enquiry. Rob reviews account requests before approving access.</p>
        <ol className="mt-6 list-decimal space-y-4 pl-5 leading-7 marker:font-bold marker:text-sky-800"><li><strong>Request an account.</strong> Tell us your name and email.</li><li><strong>Wait for approval.</strong> We will email you when your account is approved.</li><li><strong>Set your password.</strong> Use the private email link, then sign in here.</li></ol>
        <p className="mt-6 text-sm leading-6">An account request does not book or pay for appraisal work. Scope and fees are agreed before paid work begins.</p>
        <p className="mt-5 leading-7">New ICBC total-loss enquiry? <Link className="font-semibold text-sky-800 underline underline-offset-4" href="/vehicle-write-off#request-write-off-review">Tell us about your offer</Link>. You can enquire without an account.</p>
        <p className="mt-5 text-sm leading-6">Need help? <a className="font-semibold underline" href="tel:+17789082804">778-908-2804</a> · <a className="break-words font-semibold underline" href="mailto:info@rfautogroup.com">info@rfautogroup.com</a></p>
      </section>
      <section className="order-1 rounded-xl border border-sky-200 bg-white p-5 sm:p-8 lg:order-2" aria-label="Customer account">
        {message && <div ref={feedback} tabIndex={-1} role={failed ? "alert" : "status"} className={`mb-6 rounded-lg border p-4 leading-7 ${failed ? "border-red-300 bg-red-50 text-red-900" : "border-emerald-300 bg-emerald-50 text-emerald-900"}`}>{message}</div>}
        {ready === null ? <p role="status">Checking customer account availability…</p> : !ready ? <div><h2 className="text-xl font-bold text-slate-950">Customer accounts are being prepared</h2><p className="mt-4 leading-7">Please contact us for help with your enquiry. Your existing enquiry and document-upload links can still be used.</p><Link href="/vehicle-write-off#request-write-off-review" className={`${primary} mt-6`}>Go to the ICBC enquiry form</Link></div> : customer ? <div><h2 className="text-2xl font-bold text-slate-950">Your customer account</h2><p className="mt-4 break-words leading-7">Signed in as {customer.email}.</p><p className="mt-4 leading-7">Your account is approved. Contact Rob about your enquiry or the next step for your appraisal.</p><p className="mt-4 leading-7">Existing enquiries and documents are not automatically added to your account. Keep using the private upload link supplied with your enquiry to send supporting records.</p><Link href="/vehicle-write-off#request-write-off-review" className={`${primary} mt-6`}>Start an ICBC enquiry</Link><button onClick={logout} disabled={busy} type="button" className="mt-4 block min-h-12 font-semibold text-sky-800 underline">{busy ? "Signing out…" : "Sign out"}</button></div> : <>
          <h2 className="text-2xl font-bold text-slate-950">{title}</h2>
          {accountPage && <p className="mt-3 leading-7">Please sign in to continue.</p>}
          {mode === "register" && <p className="mt-3 leading-7">Account access starts after Rob approves your request and you set your password.</p>}
          <form key={mode} onSubmit={submit} className="mt-6 space-y-5" aria-busy={busy}>
            {mode === "register" && <label className="block font-semibold" htmlFor="customer-name">Full name<input className={control} id="customer-name" name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>}
            {mode !== "reset" && <label className="block font-semibold" htmlFor="customer-email">Email address<input className={control} id="customer-email" name="email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} /></label>}
            {(mode === "login" || mode === "reset") && <div><label className="block font-semibold" htmlFor="customer-password">{mode === "reset" ? "New password" : "Password"}<input className={control} id="customer-password" name="password" type={showPassword ? "text" : "password"} autoComplete={mode === "reset" ? "new-password" : "current-password"} required minLength={mode === "reset" ? 12 : undefined} maxLength={128} /></label><button type="button" className="min-h-11 font-semibold text-sky-800 underline" aria-controls="customer-password" aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Hide password" : "Show password"}</button>{mode === "reset" && <p className="text-sm leading-6">Use at least 12 characters. A unique passphrase works well.</p>}</div>}
            {mode === "reset" && <label className="block font-semibold" htmlFor="customer-confirm">Confirm new password<input className={control} id="customer-confirm" name="confirm_password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>}
            {mode === "register" && <label className="flex items-start gap-3 text-sm leading-6"><input className="mt-1 h-5 w-5 shrink-0" type="checkbox" name="consent" value="yes" required /><span>I am requesting a customer account and agree that Fournier may use my name and email to review the request and contact me about access.</span></label>}
            <button type="submit" disabled={busy} className={`${primary} w-full`}>{busy ? "Please wait…" : mode === "register" ? "Request account approval" : mode === "forgot" ? "Send password setup link" : mode === "reset" ? "Save password" : "Sign in"}</button>
          </form>
          <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
            {mode !== "register" && <button type="button" className="block min-h-11 text-left font-semibold text-sky-800 underline" onClick={() => changeMode("register")}>New customer? Request an account</button>}
            {mode !== "forgot" && <button type="button" className="block min-h-11 text-left font-semibold text-sky-800 underline" onClick={() => changeMode("forgot")}>Forgot your password?</button>}
            {mode !== "login" && <button type="button" className="block min-h-11 text-left font-semibold text-sky-800 underline" onClick={() => changeMode("login")}>Back to sign in</button>}
          </div>
        </>}
      </section>
    </div>
  </main>;
}
