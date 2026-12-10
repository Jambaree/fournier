export type DocumentUploadSession = {
  token: string;
  expires_at: string;
  upload_url: string;
  reference: string;
  max_file_bytes: number;
  max_total_bytes: number;
  max_files: number;
};

export function parseDocumentSession(value: unknown): DocumentUploadSession | null {
  if (!value || typeof value !== "object") return null;
  const s = value as Record<string, unknown>;
  if (typeof s.token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(s.token)) return null;
  if (s.upload_url !== "https://fournierwp.wpenginepowered.com/wp-json/fournier-documents/v1/upload") return null;
  if (typeof s.reference !== "string" || !/^RF-\d+$/.test(s.reference)) return null;
  if (typeof s.expires_at !== "string" || !Number.isFinite(Date.parse(s.expires_at))) return null;
  if (s.max_file_bytes !== 10485760 || s.max_total_bytes !== 62914560 || s.max_files !== 12) return null;
  return s as DocumentUploadSession;
}

export function documentFileError(file: Pick<File, "name" | "size">): string | null {
  if (!/\.(pdf|jpe?g|png|heic|heif)$/i.test(file.name)) return "Choose a PDF, JPG, PNG, HEIC or HEIF file.";
  if (!file.size || file.size > 10485760) return "Each file must be between 1 byte and 10 MB.";
  return null;
}

export function parseDocumentLink(fragment: string): DocumentUploadSession | null {
  const value = new URLSearchParams(fragment.replace(/^#/, "")).get("documents");
  if (!value || value.length > 1800 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  try {
    const session = parseDocumentSession(JSON.parse(atob(value.replace(/-/g, "+").replace(/_/g, "/"))));
    return session && Date.parse(session.expires_at) > Date.now() ? session : null;
  } catch { return null; }
}

export const REVIEW_FIELDS = [
  { key: "vin", label: "VIN (17 characters)", numeric: false },
  { key: "year", label: "Vehicle year", numeric: true },
  { key: "make", label: "Make", numeric: false },
  { key: "model", label: "Model", numeric: false },
  { key: "trim", label: "Trim", numeric: false },
  { key: "mileage_km", label: "Odometer (km, digits only)", numeric: true },
  { key: "icbc_value", label: "ICBC stated vehicle value (CAD)", numeric: true },
  { key: "settlement_offer", label: "Settlement offer (CAD)", numeric: true },
  { key: "claim_number", label: "Claim number", numeric: false },
  { key: "report_date", label: "Report date", numeric: false },
] as const;
export type ReviewField = typeof REVIEW_FIELDS[number]["key"];
export type DocumentReviewGrant = { id: string; token: string; expires_at: string; extract_url: string; save_url: string; pdf_text_supported: boolean };
export function parseReviewGrant(value: unknown): DocumentReviewGrant | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const base = "https://fournierwp.wpenginepowered.com/wp-json/fournier-documents/v1/";
  if (typeof v.id !== "string" || !/^[a-f0-9-]{36}$/.test(v.id) || typeof v.token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(v.token)) return null;
  if (v.extract_url !== base + "extract" || v.save_url !== base + "review" || typeof v.pdf_text_supported !== "boolean" || typeof v.expires_at !== "string" || !Number.isFinite(Date.parse(v.expires_at))) return null;
  return v as DocumentReviewGrant;
}
export function parseReviewSuggestions(value: unknown): Partial<Record<ReviewField, string>> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Partial<Record<ReviewField, string>> = {};
  for (const { key } of REVIEW_FIELDS) {
    const v = (value as Record<string, unknown>)[key];
    if (typeof v === "string" && v.length <= 160) result[key] = v;
  }
  return result;
}
