import type { GravityFormField } from "./gravity-forms";

export type VehicleFieldMap = {
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
};

const LABELS = {
  vin: ["vin", "vin serial number", "vehicle identification number", "vehicle identification number vin", "vin number"],
  year: ["vehicle year", "year", "model year"],
  make: ["make", "vehicle make", "make manufacturer"],
  model: ["model", "vehicle model"],
  trim: ["trim", "trim version", "trim level", "vehicle trim", "trim or conversion optional"],
};

export function getVehicleFieldMap(formId: number, fields: GravityFormField[]): VehicleFieldMap | null {
  if (formId !== 6) return null;
  const result: Partial<VehicleFieldMap> = {};
  for (const key of Object.keys(LABELS) as Array<keyof VehicleFieldMap>) {
    const matches = fields.filter((field) => {
      if (field.visibility === "hidden" || !["text", "number"].includes(field.type)) return false;
      const label = field.label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      return field.cssClass?.split(/\s+/).includes(`vehicle-${key}`) || LABELS[key].includes(label);
    });
    if (matches.length === 1) result[key] = `input_${matches[0].id}`;
  }
  if (!result.vin || !result.year || !result.make || !result.model || !result.trim) return null;
  return result as VehicleFieldMap;
}

// The public enquiry has no WordPress VIN field. Keep the optional VIN in its
// existing message instead of sending an invented Gravity Forms field ID.
export const ENQUIRY_VIN_FIELD = "vehicle_lookup_vin";
export function getEnquiryVehicleFieldMap(formId: number, fields: GravityFormField[]): VehicleFieldMap | null {
  if (formId !== 8) return null;
  const details = getVehicleFieldMap(6, [
    ...fields.filter((field) => !LABELS.vin.includes(field.label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim())),
    { id: -1, type: "text", label: "VIN", isRequired: false, placeholder: "" },
  ]);
  return details ? { ...details, vin: ENQUIRY_VIN_FIELD } : null;
}
export function prepareEnquiryVehicleData(values: Record<string, string>): Record<string, string> {
  const { [ENQUIRY_VIN_FIELD]: vin, ...data } = values;
  if (vin?.trim()) data.input_11 = `VIN / serial number: ${vin.trim().toUpperCase()}\n\n${data.input_11 || ""}`.trim();
  return data;
}
