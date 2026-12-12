export const CUSTOMER_COOKIE = process.env.NODE_ENV === "production" ? "__Host-fournier-customer" : "fournier-customer";
export const CUSTOMER_SESSION_SECONDS = 12 * 60 * 60;
export const CUSTOMER_ACTIONS = ["register", "login", "forgot", "reset", "logout"] as const;
export type CustomerAction = typeof CUSTOMER_ACTIONS[number];
export function validCustomerSession(value: unknown): value is string {
  return typeof value === "string" && !value.includes("\n") && !value.includes("\r") && /^[1-9][0-9]{0,11}:[a-zA-Z0-9]{43}$/.test(value);
}
export function isCustomerAction(value: unknown): value is CustomerAction {
  return typeof value === "string" && (CUSTOMER_ACTIONS as readonly string[]).includes(value);
}
export function isAccountOrigin(origin: string | null, requestUrl: string): boolean {
  try { const target = new URL(requestUrl); return origin === target.origin && (target.origin === "https://www.rfautogroup.com" || (process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(target.hostname))); } catch { return false; }
}
