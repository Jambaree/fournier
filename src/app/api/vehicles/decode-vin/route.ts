import { NextRequest, NextResponse } from "next/server";
import { decodeVehicleVin, VinLookupError } from "@/lib/vehicle-vin";

const HEADERS = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ message: "Send a VIN in a JSON request." }, { status: 415, headers: HEADERS });
  }
  const declaredSize = Number(request.headers.get("content-length") || 0);
  if (declaredSize > 1024) {
    return NextResponse.json({ message: "The lookup request is too large." }, { status: 413, headers: HEADERS });
  }
  let input: { vin?: unknown; modelYear?: unknown };
  try {
    const body = await request.text();
    if (body.length > 1024) {
      return NextResponse.json({ message: "The lookup request is too large." }, { status: 413, headers: HEADERS });
    }
    input = JSON.parse(body);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid input");
  } catch {
    return NextResponse.json({ message: "Check the VIN and try again, or enter the details manually." }, { status: 400, headers: HEADERS });
  }

  try {
    const result = await decodeVehicleVin(input.vin, input.modelYear);
    return NextResponse.json(result, { headers: HEADERS });
  } catch (error) {
    const status = error instanceof VinLookupError ? error.status : 502;
    const message = error instanceof VinLookupError
      ? error.message
      : "Vehicle lookup is unavailable. Please enter the details manually.";
    // Do not put customer VINs or upstream response bodies in application logs.
    return NextResponse.json({ message }, { status, headers: HEADERS });
  }
}
