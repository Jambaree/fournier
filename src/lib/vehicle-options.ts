export type VehicleMakeOption = { id: number; name: string };

export function vehicleOptionsUrl(kind: string | null, makeId?: string | null, year?: string | null): URL {
  const base = "https://vpic.nhtsa.dot.gov/api/vehicles/";
  if (kind === "makes") return new URL(`${base}GetAllMakes?format=json`);
  if (kind !== "models" || !makeId || !/^[1-9]\d{0,6}$/.test(makeId)) throw new Error("Choose a make from the list to load models.");
  if (year && (!/^\d{4}$/.test(year) || +year < 1900 || +year > new Date().getFullYear() + 2)) throw new Error("Enter a valid vehicle year, or leave it blank.");
  // vPIC's year-filtered model endpoint supports years after 1995.
  return new URL(year && +year > 1995
    ? `${base}GetModelsForMakeIdYear/makeId/${makeId}/modelyear/${year}?format=json`
    : `${base}GetModelsForMakeId/${makeId}?format=json`);
}

export function parseVehicleOptions(data: unknown, kind: "makes" | "models"): { makes?: VehicleMakeOption[]; models?: string[] } {
  if (!data || typeof data !== "object" || !("Results" in data) || !Array.isArray(data.Results)) throw new Error("Vehicle list unavailable.");
  const rows = data.Results as Array<Record<string, unknown>>;
  if (kind === "makes") {
    const makes = new Map<number, VehicleMakeOption>();
    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const id = Number(row.Make_ID);
      const name = typeof row.Make_Name === "string" ? row.Make_Name.trim() : "";
      if (Number.isSafeInteger(id) && id > 0 && name && name.length < 150) makes.set(id, { id, name });
    }
    return { makes: [...makes.values()].sort((a, b) => a.name.localeCompare(b.name)) };
  }
  return { models: [...new Set(rows.filter((row) => row && typeof row === "object").map((row) => typeof row.Model_Name === "string" ? row.Model_Name.trim() : "").filter((name) => name && name.length < 150))].sort((a, b) => a.localeCompare(b)) };
}
