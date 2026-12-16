import path from "path";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {},
  serverExternalPackages: ["@node-rs/argon2", "pg", "sharp"],
  poweredByHeader: false,
  agentRules: false,
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.1.*"],
  experimental: {
    agentUpgrade: false,
  },
  transpilePackages: ["@canaveda/config", "@canaveda/theme", "@canaveda/ui"],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.resolve.alias = {
        "@/lib": path.join(__dirname, "src/lib"),
        "@/components": path.join(__dirname, "src/components"),
      };
    }
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "192.168.1.*",
        port: "3001",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
