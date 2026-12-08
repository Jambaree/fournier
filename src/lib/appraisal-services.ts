import type { GravityForm } from "./gravity-forms";

export const APPRAISAL_SERVICES = [
  { key: "pst", label: "PST Vehicle Appraisal", path: "/vehicle-valuations/pst-vehicle-appraisals" },
  { key: "total-loss", label: "Total Loss / Insurance Valuation", path: "/vehicle-write-off" },
  { key: "estate", label: "Estate Appraisal", path: null },
  { key: "divorce", label: "Divorce Appraisal", path: null },
  { key: "other", label: "Other / Help me choose", path: null },
  { key: "diminished-value", label: "Accelerated Depreciation / Diminished Value", path: "/accelerated-depreciation" },
] as const;

export type AppraisalServiceKey = typeof APPRAISAL_SERVICES[number]["key"];

export function getAppraisalService(key: unknown) {
  return APPRAISAL_SERVICES.find((service) => service.key === key);
}

export function getAppraisalServiceForPath(path: string) {
  try {
    const url = new URL(path, "https://www.rfautogroup.com");
    if (!["www.rfautogroup.com", "rfautogroup.com"].includes(url.hostname)) return undefined;
    return APPRAISAL_SERVICES.find((service) => service.path === url.pathname.replace(/\/$/, ""));
  } catch {
    return undefined;
  }
}

export function getServiceRequestUrl(key: AppraisalServiceKey): string {
  return `/request-appraisal?service=${key}`;
}

export function getInitialIntakeValues(form: GravityForm, serviceKey: unknown): Record<string, string> | undefined {
  if (form.id !== 6 && !(form.id === 8 && serviceKey === "total-loss")) return undefined;
  const service = getAppraisalService(serviceKey);
  const field = form.fields.find((field) => field.id === 1 && field.type === "select");
  if (!service || !field) return undefined;
  const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const choice = field.choices?.find((choice) => normalize(choice.text) === normalize(service.label)
    || (form.id === 8 && serviceKey === "total-loss" && normalize(choice.text) === "icbc total loss offer review"));
  return choice ? { [`input_${field.id}`]: choice.value } : undefined;
}
