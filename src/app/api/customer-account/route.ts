import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import { CUSTOMER_COOKIE, CUSTOMER_SESSION_SECONDS, isAccountOrigin, isCustomerAction, validCustomerSession } from "@/lib/customer-accounts";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers });
async function wordpress(action: string, data: Record<string, unknown> = {}) {
  const base = process.env.NEXT_PUBLIC_WORDPRESS_URL;
  const key = process.env.GRAVITY_FORMS_API_KEY;
  const secret = process.env.GRAVITY_FORMS_API_SECRET;
  if (!base || !key || !secret) throw Error("unavailable");
  const result = await fetch(`${base}/wp-json/gf/v2/fournier-accounts/${action}`, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json", Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
    body: JSON.stringify(data),
  });
  const body = await result.json();
  return { status: result.status, ok: result.ok, body };
}
export async function GET() {
  try {
    const status = await wordpress("status");
    if (!status.ok || status.body.enabled !== true) return json({ available: status.ok && typeof status.body.enabled === "boolean", enabled: false, customer: null });
    const session = (await cookies()).get(CUSTOMER_COOKIE)?.value;
    if (!validCustomerSession(session)) return json({ available: true, enabled: true, customer: null });
    const account = await wordpress("session", { session });
    return json({ available: true, enabled: true, customer: account.ok && account.body.approved === true ? account.body.customer : null });
  } catch { return json({ available: false, enabled: false, customer: null }); }
}
export async function POST(request: NextRequest) {
  if (!isAccountOrigin(request.headers.get("origin"), request.url)) return json({ message: "This request could not be verified. Refresh the page and try again." }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ message: "Use the customer account form." }, 415);
  try {
    const text = await request.text();
    if (text.length > 8192) return json({ message: "The request is too large." }, 413);
    const input = JSON.parse(text);
    if (!isCustomerAction(input.action)) return json({ message: "Choose an account action." }, 400);
    const { action } = input;
    if (action === "register") {
      if (input.consent !== true) return json({ message: "Please confirm that you want to request a customer account." }, 400);
      const captchaSecret = process.env.RECAPTCHA_SECRET_KEY;
      if (!captchaSecret || typeof input.recaptchaToken !== "string" || input.recaptchaToken.length > 4096) return json({ message: "Please refresh and try the account request again." }, 400);
      const verification = await fetch("https://www.google.com/recaptcha/api/siteverify", { method: "POST", body: new URLSearchParams({ secret: captchaSecret, response: input.recaptchaToken }), signal: AbortSignal.timeout(10000) });
      const captcha = await verification.json();
      if (captcha.success !== true || captcha.action !== "customer_register" || typeof captcha.score !== "number" || captcha.score < 0.5 || !["www.rfautogroup.com", "rfautogroup.com"].includes(captcha.hostname)) return json({ message: "The account request could not be verified. Please try again or contact us." }, 400);
    }
    const client = createHmac("sha256", process.env.GRAVITY_FORMS_API_SECRET || "not-configured").update(request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-real-ip") || "unknown").digest("hex");
    const fields: Record<string, unknown> = { client };
    for (const field of ["email", "name", "password", "login", "key"]) if (typeof input[field] === "string") fields[field] = input[field];
    if (action === "logout") fields.session = (await cookies()).get(CUSTOMER_COOKIE)?.value || "";
    const result = await wordpress(action, fields);
    const response = json({ message: result.ok ? result.body.message || "Signed in." : [400, 401, 429].includes(result.status) ? result.body.message : "Customer accounts are temporarily unavailable. Please try again later." }, result.ok ? 200 : [400, 401, 429].includes(result.status) ? result.status : 503);
    if (action === "login" && result.ok) {
      if (!validCustomerSession(result.body.session)) return json({ message: "Unable to sign in. Please try again later." }, 503);
      response.cookies.set(CUSTOMER_COOKIE, result.body.session, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: CUSTOMER_SESSION_SECONDS });
    }
    if (action === "logout") response.cookies.set(CUSTOMER_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
    return response;
  } catch { return json({ message: "Customer accounts are temporarily unavailable. Please try again later or contact us." }, 503); }
}
