import { NextRequest, NextResponse } from "next/server";
import { parseVehicleOptions, vehicleOptionsUrl } from "@/lib/vehicle-options";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const kind = params.get("kind");
  let url: URL;
  try {
    url = vehicleOptionsUrl(kind, params.get("makeId"), params.get("year"));
  } catch {
    return NextResponse.json({ message: "Check the make and year, or enter the vehicle details manually." }, { status: 400 });
  }
  try {
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Provider unavailable");
    const options = parseVehicleOptions(await response.json(), kind as "makes" | "models");
    return NextResponse.json(options, { headers: { "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return NextResponse.json({ message: "Vehicle lists are unavailable. You can still type all vehicle details manually." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
