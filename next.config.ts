import type { NextConfig } from "next";

const supabase = process.env.SUPABASE_URL && new URL(process.env.SUPABASE_URL).hostname;
// In a GitHub Codespace the site is opened at <name>-3000.app.github.dev, not localhost.
const codespace = process.env.CODESPACES === "true" ? ["*.app.github.dev"] : [];

const nextConfig: NextConfig = {
  ...(process.env.QA_NEXT_DIST_DIR ? { distDir: process.env.QA_NEXT_DIST_DIR } : {}),
  allowedDevOrigins: codespace,
  cacheComponents: true,
  partialPrefetching: true,
  // Login, password and profile forms carry only text.
  experimental: { serverActions: { bodySizeLimit: "50kb", allowedOrigins: codespace } },
  images: {
    remotePatterns: [
      // YouTube thumbnails for films that have no poster yet
      { protocol: "https", hostname: "i.ytimg.com" },
      // Film posters from TMDB
      { protocol: "https", hostname: "image.tmdb.org" },
      // Photos uploaded in the Studio, and profile photos
      ...(supabase ? [{ protocol: "https" as const, hostname: supabase, pathname: "/storage/v1/object/public/media/**" }] : []),
    ],
  },
  // Other websites can't show ours inside theirs, to trick someone into clicking. The Studio can't be framed at all.
  headers: async () => [
    { source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }, { key: "X-Content-Type-Options", value: "nosniff" }] },
    { source: "/studio/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'none'" }, { key: "Cache-Control", value: "private, no-store" }, { key: "Referrer-Policy", value: "same-origin" }] },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
