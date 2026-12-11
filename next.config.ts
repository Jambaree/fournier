import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/p/ive-assessment.html", destination: "/vehicle-appraisal-services", permanent: true },
      { source: "/p/british-columbia-court-cases.html", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
