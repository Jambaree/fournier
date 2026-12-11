import Link from "next/link";
import { ICBC_GUIDE_PATH } from "@/lib/icbc-guide";

export default function TotalLossGuideLink() {
  return <aside aria-labelledby="icbc-guide-title" className="mx-auto my-10 max-w-4xl rounded-xl border border-sky-200 bg-sky-50 p-6 text-slate-900">
    <h2 id="icbc-guide-title" className="text-2xl font-bold">ICBC write-off offer lower than expected?</h2>
    <p className="mt-3 leading-7">Check the vehicle details, comparable listings and records behind the valuation before deciding whether you need an independent appraisal.</p>
    <Link className="mt-3 inline-flex min-h-12 items-center font-bold text-sky-800 underline underline-offset-4" href={ICBC_GUIDE_PATH}>Read the ICBC offer review checklist</Link>
  </aside>;
}
