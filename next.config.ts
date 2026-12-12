import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  // libSQL ships native code for local SQLite files: keep it out of the bundle
  serverExternalPackages: ["@libsql/client"],
  experimental: {
    // receipts/images go through server actions; Vercel's request limit is 4.5 MB
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
