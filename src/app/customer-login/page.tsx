import type { Metadata } from "next";
import CustomerAccount from "@/components/customer-account/CustomerAccount";
export const metadata: Metadata = { title: "Customer Sign In | Fournier", description: "Sign in or request a customer account with Fournier Auto Group. New accounts require approval.", robots: { index: false, follow: false, noarchive: true }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default function CustomerLoginPage() { return <CustomerAccount />; }
