import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allows an isolated build (e.g. for automated tests) alongside a running dev server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  serverExternalPackages: ["@electric-sql/pglite", "pg", "sharp"],
  // SQL migrations are read from disk at runtime, so include them in the server bundle.
  outputFileTracingIncludes: { "/**": ["./db/migrations/*.sql"] },
  experimental: { serverActions: { bodySizeLimit: "40mb" } },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    qualities: [75, 80],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      { source: "/images/gh/:file", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/video/:file", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
};

export default nextConfig;
