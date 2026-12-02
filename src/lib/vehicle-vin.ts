export type DecodedVehicle = {
  year: string;
  make: string;
  model: string;
  trim: string;
};

export type VinLookupResult = {
  vehicle: DecodedVehicle;
  source: "NHTSA vPIC";
  warnings: string[];
};

export class VinLookupError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "VinLookupError";
    this.status = status;
  }
}

export function normalizeVin(value: unknown): string {
  return typeof value === "string" ? value.trim().toUpperCase() : "";
}

export function isLookupVin(value: string): boolean {
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(value);
}

function cleanValue(value: unknown): string {
  if (typeof value !== "string") return "";
  const text = value.trim();
  return /^(not applicable|n\/a|null|unknown)$/i.test(text) ? "" : text;
}

export async function decodeVehicleVin(
  input: unknown,
  modelYear?: unknown,
  request: typeof fetch = fetch,
): Promise<VinLookupResult> {
  const vin = normalizeVin(input);
  if (!isLookupVin(vin)) {
    throw new VinLookupError("For lookup, enter a 17-character VIN without I, O or Q. You can also enter vehicle details manually.", 400);
  }

  const year = modelYear === undefined || modelYear === "" ? "" : String(modelYear);
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1981 || Number(year) > new Date().getFullYear() + 2)) {
    throw new VinLookupError("Check the vehicle year, or leave it blank and try again. Older vehicles can be entered manually.", 400);
  }

  const url = new URL(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${vin}`);
  url.searchParams.set("format", "json");
  if (year) url.searchParams.set("modelyear", year);

  let response: Response;
  let data: { Results?: unknown[] };
  try {
    response = await request(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Provider unavailable");
    data = await response.json();
  } catch {
    throw new VinLookupError("Vehicle lookup is temporarily unavailable. You can continue by entering the details manually.", 502);
  }

  const row = data?.Results?.[0];
  if (!row || typeof row !== "object") {
    throw new VinLookupError("No reliable match was returned. Check the VIN or enter the vehicle details manually.", 422);
  }
  const values = row as Record<string, unknown>;
  // A successful HTTP request can still contain a VIN decoding error.
  const codes = typeof values.ErrorCode === "string" ? values.ErrorCode.split(",").map((code) => code.trim()) : [];
  if (!codes.length || codes.some((code) => code !== "0")) {
    throw new VinLookupError("The VIN could not be decoded reliably. Check the VIN and vehicle year, or enter the details manually.", 422);
  }

  const vehicle = {
    year: cleanValue(values.ModelYear),
    make: cleanValue(values.Make),
    model: cleanValue(values.Model),
    trim: cleanValue(values.Trim),
  };
  if (!/^\d{4}$/.test(vehicle.year) || !vehicle.make || !vehicle.model) {
    throw new VinLookupError("The lookup did not identify the year, make and model completely. Please enter the details manually.", 422);
  }

  return {
    vehicle,
    source: "NHTSA vPIC",
    warnings: vehicle.trim ? [] : ["Trim was not supplied by the lookup. Enter or confirm the trim manually."],
  };
}
