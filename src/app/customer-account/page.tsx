import type { Metadata } from "next";
import CustomerAccount from "@/components/customer-account/CustomerAccount";
export const metadata: Metadata = { title: "Your Customer Account | Fournier", robots: { index: false, follow: false, noarchive: true }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default function CustomerAccountPage() { return <CustomerAccount accountPage />; }
