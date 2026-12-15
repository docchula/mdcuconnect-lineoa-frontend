import type { NextConfig } from "next";

// Dev only: the backend runs separately, so proxy /api to it. In production,
// Traefik routes /api to the backend on the same domain, so no rewrite is needed.
const devBackendUrl = (process.env.DEV_BACKEND_URL || "http://localhost:8000").replace(/\/$/, "");
const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  // Minimal self-contained server (.next/standalone/server.js) for the Docker image
  output: "standalone",

  // Allow dev tunnels (Cloudflare quick tunnel / ngrok) to load dev assets for LIFF testing
  allowedDevOrigins: ["*.trycloudflare.com", "*.ngrok-free.dev"],

  async rewrites() {
    if (!isDev) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${devBackendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
