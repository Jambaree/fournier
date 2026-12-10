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
