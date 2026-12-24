import type { NextConfig } from "next";

const defaultBackendUrl =
  process.env.NODE_ENV === "production" ? "https://mini-lms-backend.up.railway.app" : "http://localhost:8080";
const backendUrl = process.env.BACKEND_URL ?? defaultBackendUrl;

const nextConfig: NextConfig = {
  // The browser only talks to this site. That makes the login cookies first-party, so no CORS is needed.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
