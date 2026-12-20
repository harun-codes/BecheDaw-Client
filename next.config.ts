import type { NextConfig } from "next";

const backendURL = (
  process.env.BACKEND_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true
  },

  cacheComponents: true,

  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css"
      }
    }
  },

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      }
    ]
  },

  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${backendURL}/api/auth/:path*`
      }
    ];
  }
};

export default nextConfig;