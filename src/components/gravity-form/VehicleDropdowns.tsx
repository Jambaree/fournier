"use client";

import { useEffect, useState } from "react";
import { useWatch, type Control, type FieldValues } from "react-hook-form";
import type { VehicleFieldMap } from "@/lib/vehicle-form-fields";
import type { VehicleMakeOption } from "@/lib/vehicle-options";

export default function VehicleDropdowns({ fields, control, listId }: { fields: VehicleFieldMap; control: Control<FieldValues>; listId: string }) {
  const [enabled, setEnabled] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [makes, setMakes] = useState<VehicleMakeOption[]>([]);
  const [modelList, setModelList] = useState<{ key: string; models: string[] }>({ key: "", models: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const year = String(useWatch({ control, name: fields.year }) || "").trim();
  const make = String(useWatch({ control, name: fields.make }) || "").trim();
  const selectedMake = makes.find((item) => item.name.toLowerCase() === make.toLowerCase());
  const modelKey = `${selectedMake?.id || ""}:${year}`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch("/api/vehicles/options?kind=makes", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) })
      .then(async (response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data) => { if (controller.signal.aborted) return; setMakes(data.makes || []); setMessage(data.makes?.length ? "Vehicle suggestions are ready. Choose a year and make below, then a model. You can always type your own details." : "No makes were returned. You can type your vehicle details manually."); })
      .catch(() => { if (!controller.signal.aborted) setMessage("Vehicle lists are unavailable. You can still type all details manually."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [enabled, attempt]);

  useEffect(() => {
    if (!enabled || !selectedMake || (year && !/^\d{4}$/.test(year))) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ kind: "models", makeId: String(selectedMake.id), ...(year ? { year } : {}) });
      fetch(`/api/vehicles/options?${params}`, { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) })
        .then(async (response) => { if (!response.ok) throw new Error(); return response.json(); })
        .then((data) => { if (controller.signal.aborted) return; setModelList({ key: modelKey, models: data.models || [] }); setMessage(!data.models?.length ? "No matching models were returned. Type your model and trim manually." : year && +year > 1995 ? "Model suggestions updated for this make and year. Keep or edit any details you have entered." : "Model suggestions cover all years for this make. Confirm the model and trim for your vehicle."); })
        .catch(() => { if (!controller.signal.aborted) setMessage("Model suggestions are unavailable. Keep typing your vehicle details manually."); });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [enabled, selectedMake, year, modelKey]);

  return <div className="my-4">
    <button type="button" disabled={loading || makes.length > 0} onClick={() => { setLoading(true); setEnabled(true); setAttempt((value) => value + 1); }} className="min-h-12 rounded-md border border-slate-400 px-4 py-3 text-base font-semibold focus-visible:outline-2 focus-visible:outline-sky-700 disabled:opacity-60">{loading ? "Loading vehicle lists…" : makes.length > 0 ? "Vehicle suggestions enabled" : enabled ? "Try vehicle suggestions again" : "Use vehicle dropdown suggestions"}</button>
    <p className="mt-2 text-sm leading-6 text-slate-600">No VIN? Choose a year, make and model below, or type your own details. Confirm trim manually.</p>
    {message && <p role="status" className="mt-2 text-sm leading-6 text-slate-700">{message}</p>}
    <datalist id={`${listId}-year`}>{Array.from({ length: new Date().getFullYear() + 3 - 1900 }, (_, index) => new Date().getFullYear() + 2 - index).map((value) => <option key={value} value={value} />)}</datalist>
    <datalist id={`${listId}-make`}>{makes.map((item) => <option key={item.id} value={item.name} />)}</datalist>
    <datalist id={`${listId}-model`}>{modelList.key === modelKey && modelList.models.map((model) => <option key={model} value={model} />)}</datalist>
  </div>;
}
