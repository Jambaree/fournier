"use client";

import { useId, useRef, useState } from "react";
import { parseReviewSuggestions, REVIEW_FIELDS, type DocumentReviewGrant, type ReviewField } from "@/lib/private-documents";

type Props = { grant: DocumentReviewGrant; file: File; reference: string };
export default function DocumentReviewForm({ grant, file, reference }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Partial<Record<ReviewField, string>>>({});
  const busy = useRef(false);

  async function start() {
    if (busy.current) return;
    busy.current = true; setOpen(true); setReading(true); setError("");
    try {
      if (!grant.pdf_text_supported) { setMessage("Automatic extraction here supports searchable PDFs. Please enter any details you know below. Your file is already saved privately."); return; }
      if (file.size > 5242880) { setMessage("This PDF is larger than the 5 MB extraction limit. Your file is already saved; you can enter its details below."); return; }
      const data = new FormData(); data.append("document", file);
      const response = await fetch(grant.extract_url, { method: "POST", credentials: "omit", referrerPolicy: "no-referrer", headers: { "X-Fournier-Review-Token": grant.token }, body: data, signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "We could not extract this document. You can enter its details below.");
      setFields(parseReviewSuggestions(result.suggestions));
      setMessage(typeof result.message === "string" ? result.message : "Review the suggested details before saving.");
    } catch (e) {
      setMessage("Your file remains saved privately. Automatic extraction was unavailable; please enter the details you know below.");
      setError(e instanceof Error && e.name !== "TypeError" && e.name !== "TimeoutError" ? e.message : "The document could not be read automatically.");
    } finally { busy.current = false; setReading(false); }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current || !confirmed || saved) return;
    busy.current = true; setSaving(true); setError("");
    try {
      const response = await fetch(grant.save_url, { method: "POST", credentials: "omit", referrerPolicy: "no-referrer", headers: { "Content-Type": "application/json", "X-Fournier-Review-Token": grant.token }, body: JSON.stringify({ fields, confirmed: true }), signal: AbortSignal.timeout(30000) });
      const result = await response.json();
      if (!response.ok || result.saved !== true || result.reference !== reference) throw new Error(typeof result.message === "string" ? result.message : "We could not confirm the reviewed details were saved. Please retry.");
      setSaved(true);
    } catch (e) { setError(e instanceof Error && e.name !== "TypeError" && e.name !== "TimeoutError" ? e.message : "We could not confirm whether these details were saved. Retry uses the same review reference."); }
    finally { busy.current = false; setSaving(false); }
  }

  if (!open) return <button type="button" onClick={() => void start()} className="mt-3 min-h-12 rounded border border-slate-400 px-4 py-2 font-semibold">{grant.pdf_text_supported ? "Read PDF and review details" : "Add document details"}</button>;
  return (
    <div className="mt-4 rounded border border-slate-300 bg-slate-50 p-4">
      <h4 id={`${id}-title`} className="text-lg font-bold">Review document details</h4>
      {reading ? <p role="status" className="mt-2">Reading this PDF privately on our hosting…</p> : <>
        <p className="mt-2 text-sm leading-6">{message}</p>
        <p className="mt-2 text-sm leading-6">Check every value against your document. Correct errors and leave anything unknown blank. Nothing in this section is saved until you confirm below.</p>
        <form aria-labelledby={`${id}-title`} onSubmit={event => void save(event)} className="mt-4 space-y-4">
          <fieldset disabled={saving || saved} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            {REVIEW_FIELDS.map(field => <div key={field.key} className="min-w-0">
              <label htmlFor={`${id}-${field.key}`} className="block text-sm font-semibold">{field.label}</label>
              <input id={`${id}-${field.key}`} name={`review_${field.key}`} type={field.key === "report_date" ? "date" : "text"} inputMode={field.numeric ? "decimal" : "text"} maxLength={field.key === "vin" ? 17 : 80} value={fields[field.key] || ""} onChange={event => { setFields(current => ({ ...current, [field.key]: event.target.value })); setConfirmed(false); }} className="mt-1 min-h-12 w-full min-w-0 rounded border border-slate-400 bg-white px-3 py-2 text-base disabled:bg-slate-100" />
            </div>)}
          </fieldset>
          {error && <p role="alert" className="font-semibold text-red-800">{error}</p>}
          {saved ? <p role="status" className="font-semibold text-green-800">Reviewed details saved for {reference}.</p> : <>
            <label className="flex min-h-12 items-start gap-3 text-sm leading-6"><input type="checkbox" checked={confirmed} disabled={saving} onChange={e => setConfirmed(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" /><span>I have checked these details and corrected any errors.</span></label>
            <button type="submit" disabled={saving || !confirmed || !Object.values(fields).some(v => v?.trim())} className="min-h-12 rounded bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-50">{saving ? "Saving reviewed details…" : "Save reviewed details"}</button>
          </>}
          <p className="text-sm leading-6">Confirmed document details are added to your enquiry. Your original enquiry information is kept for review.</p>
        </form>
      </>}
    </div>
  );
}
