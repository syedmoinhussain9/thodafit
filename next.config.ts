import withSerwistInit from "@serwist/next";
import type { NextConfig } from "next";

const BUILD_REVISION = process.env.VERCEL_GIT_COMMIT_SHA ?? "phase-0";

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV !== "production",
  reloadOnOnline: false,
  additionalPrecacheEntries: [
    { url: "/", revision: BUILD_REVISION },
    { url: "/onboarding", revision: BUILD_REVISION },
    { url: "/my-stuff", revision: BUILD_REVISION },
    { url: "/profile", revision: BUILD_REVISION },
    { url: "/manifest.webmanifest", revision: BUILD_REVISION },
    { url: "/icons/icon-192.png", revision: BUILD_REVISION },
    { url: "/icons/icon-512.png", revision: BUILD_REVISION },
    { url: "/icons/icon-512-maskable.png", revision: BUILD_REVISION },
  ],
});

const isDev = process.env.NODE_ENV !== "production";

const CSP_POLICY = [
  "default-src 'self'",
  // Webpack dev mode requires 'unsafe-eval' for eval-source-map / Fast Refresh; production stays strict.
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), camera=(), microphone=(), notifications=()",
          },
          {
            key: "Content-Security-Policy",
            value: CSP_POLICY,
          },
        ],
      },
    ];
  },
};

export default withSerwist(nextConfig);
