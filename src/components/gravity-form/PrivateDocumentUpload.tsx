"use client";

import { useId, useRef, useState } from "react";
import { documentFileError, parseReviewGrant, type DocumentReviewGrant, type DocumentUploadSession } from "@/lib/private-documents";

import DocumentReviewForm from "./DocumentReviewForm";

type Upload = { review?: DocumentReviewGrant; id: string; file: File; status: "ready" | "uploading" | "saved" | "error"; error?: string };

export default function PrivateDocumentUpload({ session }: { session: DocumentUploadSession }) {
  const [items, setItems] = useState<Upload[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const inputId = useId();
  const update = (id: string, patch: Partial<Upload>) => setItems(current => current.map(item => item.id === id ? { ...item, ...patch } : item));

  function select(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files);
    const fileError = selected.map(documentFileError).find(Boolean);
    if (fileError) { setError(fileError); return; }
    if (items.length + selected.length > session.max_files) { setError("You can upload up to 12 files. Remove an unsent file to make room."); return; }
    if ([...items.map(i => i.file), ...selected].reduce((sum, file) => sum + file.size, 0) > session.max_total_bytes) { setError("Keep the combined file size within 60 MB."); return; }
    setError("");
    setItems(current => [...current, ...selected.map(file => ({ id: crypto.randomUUID(), file, status: "ready" as const }))]);
  }

  async function upload() {
    if (sending.current) return;
    if (Date.now() >= Date.parse(session.expires_at)) { setError(`Your upload session has expired. Your enquiry is saved. Contact info@rfautogroup.com with reference ${session.reference} to continue.`); return; }
    sending.current = true; setBusy(true); setError("");
    try {
      for (const item of items.filter(i => i.status === "ready" || i.status === "error")) {
        update(item.id, { status: "uploading", error: undefined });
        try {
          const data = new FormData(); data.append("document", item.file); data.append("upload_id", item.id);
          const response = await fetch(session.upload_url, { method: "POST", credentials: "omit", referrerPolicy: "no-referrer", headers: { "X-Fournier-Upload-Token": session.token }, body: data, signal: AbortSignal.timeout(120000) });
          const result = await response.json();
          if (!response.ok || result.saved !== true || result.reference !== session.reference) throw new Error(typeof result.message === "string" ? result.message : "The file was not confirmed saved. Please retry.");
          update(item.id, { status: "saved", review: parseReviewGrant(result.review) || undefined });
        } catch (e) {
          update(item.id, { status: "error", error: e instanceof Error && e.name !== "TimeoutError" && e.name !== "TypeError" ? e.message : "We could not confirm this upload. Retry uses the same file reference to avoid duplicates." });
        }
      }
    } finally { sending.current = false; setBusy(false); }
  }

  const unsent = items.some(i => i.status === "ready" || i.status === "error");
  return (
    <section aria-labelledby={`${inputId}-heading`} className="mt-6 rounded-md border border-slate-300 bg-white p-5 text-slate-900 sm:p-7">
      <h3 id={`${inputId}-heading`} className="text-xl font-bold">Upload supporting documents</h3>
      <p className="mt-2 leading-7">Your enquiry is saved. Reference: <strong>{session.reference}</strong>. Add documents here without leaving this page.</p>
      <p className="mt-2 leading-7">Start with ICBC’s settlement offer and valuation report. You can also add vehicle photos, maintenance records, repair estimates and relevant vehicle history.</p>
      <p className="mt-2 text-sm leading-6">Files are stored privately on our hosting and can be downloaded by authorised website administrators. Please include only relevant records and remove unrelated personal information. Do not upload banking details, payment cards or driver’s licences.</p>
      <label htmlFor={inputId} className="mt-5 block font-semibold">Choose documents or iPhone photos</label>
      <input id={inputId} type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,.heif" multiple disabled={busy} aria-describedby={`${inputId}-limits`} onChange={e => { select(e.target.files); e.target.value = ""; }} className="mt-2 block min-h-12 w-full max-w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-3 file:py-3 file:font-semibold" />
      <p id={`${inputId}-limits`} className="mt-2 text-sm leading-6">PDF, JPG, PNG, HEIC or HEIF. Up to 10 MB each, 12 files and 60 MB total. This upload session lasts one hour; keep this page open until uploads finish.</p>
      {error && <p role="alert" className="mt-3 font-semibold text-red-800">{error}</p>}
      <ul aria-live="polite" className="mt-4 space-y-3">
        {items.map(item => <li key={item.id} className="rounded border border-slate-200 p-3">
          <p className="break-all font-semibold">{item.file.name}</p>
          <p className="text-sm">{item.status === "saved" ? "Saved privately" : item.status === "uploading" ? "Uploading…" : item.status === "error" ? "Needs retry" : "Ready to upload"}</p>
          {item.status === "saved" && item.review && <DocumentReviewForm grant={item.review} file={item.file} reference={session.reference} />}
          {item.error && <p className="mt-1 text-sm text-red-800">{item.error}</p>}
          {!busy && item.status !== "saved" && <button type="button" className="mt-1 min-h-11 px-2 text-sm underline" onClick={() => setItems(current => current.filter(i => i.id !== item.id))}>Remove {item.file.name}</button>}
        </li>)}
      </ul>
      {unsent && <button type="button" onClick={() => void upload()} disabled={busy} className="mt-5 min-h-12 rounded bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Uploading documents…" : "Upload documents"}</button>}
      {items.length > 0 && items.every(i => i.status === "saved") && <p role="status" className="mt-4 font-semibold text-green-800">All selected documents are saved privately and linked to {session.reference}.</p>}
      <p className="mt-4 text-sm leading-6">Documents are optional at this stage. If you need help or your session expires, contact <a href="mailto:info@rfautogroup.com" className="underline">info@rfautogroup.com</a> and quote your reference. No paid work begins until the scope and fee are agreed.</p>
    </section>
  );
}
