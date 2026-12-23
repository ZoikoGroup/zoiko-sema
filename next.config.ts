import type { NextConfig } from "next";

// The legacy URL redirects that used to live here (e.g. /terms -> /terms-of-service)
// are now handled by the web server (Caddy), because static export
// does not support Next.js redirects(). See the Caddyfile block for zoikosema.com.

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
