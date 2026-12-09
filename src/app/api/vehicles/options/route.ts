import { NextRequest, NextResponse } from "next/server";
import { parseVehicleOptions, vehicleOptionsUrl } from "@/lib/vehicle-options";

// Netlify's Next.js adapter varies route responses on framework query keys.
// Keep these parameter-dependent responses out of shared/browser caches;
// upstream public catalogue fetches remain cached by their complete URL.
const HEADERS = {
  "Cache-Control": "private, no-store",
  "CDN-Cache-Control": "no-store",
  "Netlify-CDN-Cache-Control": "no-store",
  "Netlify-Vary": "query=kind|makeId|year",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const kind = params.get("kind");
  let url: URL;
  try {
    url = vehicleOptionsUrl(kind, params.get("makeId"), params.get("year"));
  } catch {
    return NextResponse.json({ message: "Check the make and year, or enter the vehicle details manually." }, { status: 400, headers: HEADERS });
  }
  try {
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Provider unavailable");
    const options = parseVehicleOptions(await response.json(), kind as "makes" | "models");
    return NextResponse.json(options, { headers: HEADERS });
  } catch {
    return NextResponse.json({ message: "Vehicle lists are unavailable. You can still type all vehicle details manually." }, { status: 502, headers: HEADERS });
  }
}
