import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return ["/customer-login", "/customer-account", "/api/customer-account"].map(source => ({ source, headers: [
      { key: "Cache-Control", value: "private, no-store, max-age=0" },
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ] }));
  },
  async redirects() {
    return [
      { source: "/p/ive-assessment.html", destination: "/vehicle-appraisal-services", permanent: true },
      { source: "/p/british-columbia-court-cases.html", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
