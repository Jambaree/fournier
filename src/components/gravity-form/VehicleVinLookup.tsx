"use client";

import { useEffect, useRef, useState } from "react";
import { useWatch, type Control, type FieldValues, type UseFormGetValues, type UseFormSetValue, type UseFormSetFocus } from "react-hook-form";
import type { VehicleFieldMap } from "@/lib/vehicle-form-fields";
import { isLookupVin, normalizeVin, type VinLookupResult } from "@/lib/vehicle-vin";

type Props = {
  fields: VehicleFieldMap;
  control: Control<FieldValues>;
  getValues: UseFormGetValues<FieldValues>;
  setValue: UseFormSetValue<FieldValues>;
  setFocus: UseFormSetFocus<FieldValues>;
  disabled?: boolean;
};

export default function VehicleVinLookup({ fields, control, getValues, setValue, setFocus, disabled }: Props) {
  const vin = normalizeVin(useWatch({ control, name: fields.vin, defaultValue: "" }));
  const [result, setResult] = useState<VinLookupResult | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [applied, setApplied] = useState(false);
  const version = useRef(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    version.current += 1;
    controller.current?.abort();
    setResult(null);
    setMessage("");
    setBusy(false);
    setApplied(false);
    return () => {
      version.current += 1;
      controller.current?.abort();
    };
  }, [vin]);

  async function lookup() {
    if (!isLookupVin(vin)) {
      setMessage("Enter a 17-character VIN for lookup, or use manual entry for an older vehicle or serial number.");
      return;
    }
    const current = ++version.current;
    controller.current?.abort();
    controller.current = new AbortController();
    setBusy(true);
    setResult(null);
    setMessage("");
    setApplied(false);
    try {
      const response = await fetch("/api/vehicles/decode-vin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vin, modelYear: getValues(fields.year) || undefined }),
        signal: controller.current.signal,
      });
      const data = await response.json();
      if (current !== version.current) return;
      if (!response.ok || !data.vehicle) {
        setMessage(data.message || "No match was found. You can enter the vehicle details manually.");
        return;
      }
      setResult(data as VinLookupResult);
    } catch {
      if (current === version.current) {
        setMessage("Vehicle lookup is unavailable. You can still enter and submit the vehicle details manually.");
      }
    } finally {
      if (current === version.current) setBusy(false);
    }
  }

  function applyDetails() {
    if (!result || normalizeVin(getValues(fields.vin)) !== vin) return;
    for (const key of ["year", "make", "model", "trim"] as const) {
      // An absent trim must never erase a customer's own entry or be inferred from a series.
      if (result.vehicle[key]) {
        setValue(fields[key], result.vehicle[key], { shouldDirty: true, shouldValidate: true });
      }
    }
    setApplied(true);
    setMessage(result.vehicle.trim
      ? "Vehicle details applied. Check every field and make any corrections before submitting."
      : "Year, make and model applied. Enter or confirm the trim manually; any existing trim entry has been kept.");
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-slate-800" aria-label="Vehicle VIN lookup" aria-busy={busy}>
      <p className="font-bold">Find vehicle details from the VIN</p>
      <p className="mt-2 text-sm leading-6">
        Optional: lookup sends your VIN and any entered year to NHTSA in the United States.
        You can enter all vehicle details manually instead.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={lookup} disabled={busy || disabled} className="rounded bg-sky-800 px-4 py-3 font-bold text-white disabled:opacity-50">
          {busy ? "Looking up vehicle…" : "Look up vehicle"}
        </button>
        <button type="button" disabled={disabled} onClick={() => setFocus(fields.year)} className="rounded border border-slate-400 px-4 py-3 font-semibold">
          Enter manually
        </button>
      </div>
      {result && (
        <div className="mt-4 rounded border border-slate-200 bg-white p-4">
          <p className="font-bold">Review the lookup result</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt>Year</dt><dd>{result.vehicle.year}</dd>
            <dt>Make</dt><dd>{result.vehicle.make}</dd>
            <dt>Model</dt><dd>{result.vehicle.model}</dd>
            <dt>Trim</dt><dd>{result.vehicle.trim || "Not supplied — enter manually"}</dd>
          </dl>
          <p className="mt-3 text-sm leading-6">Applying replaces existing year, make, model and available trim values. You can edit them afterward.</p>
          <button type="button" disabled={applied || disabled} onClick={applyDetails} className="mt-3 rounded border border-primary px-4 py-3 font-semibold disabled:opacity-50">
            {applied ? "Details applied" : "Apply vehicle details"}
          </button>
        </div>
      )}
      {message && <p role="status" aria-live="polite" className="mt-3 text-sm leading-6">{message}</p>}
    </div>
  );
}
