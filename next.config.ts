import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL || (process.env.NODE_ENV === "development" ? "http://localhost:8080" : "");
if (!backendUrl) {
  // Stops the build, so that a site without a working /api never goes live.
  throw new Error("BACKEND_URL is not set. See README.md.");
}

const nextConfig: NextConfig = {
  // The browser only talks to this site. That makes the login cookies first-party, so no CORS is needed.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
