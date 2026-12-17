import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import WebsiteAnalytics from "@/components/analytics/WebsiteAnalytics";
import Footer from "@/components/layout/Footer";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "Fournier Auto Group",
  description: "Independent Vehicle Examiners",
  other: {
    "business-profile-verification": "9csaPe9jGNs27mQ6oPetPMl-Q2GccNeODWRPyuFbCPg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="font-sans">
        <Header />
        {children}
        <Footer />
        <WebsiteAnalytics />
      </body>
    </html>
  );
}
