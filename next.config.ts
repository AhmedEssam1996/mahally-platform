import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {
    // payment receipts are uploaded through a server action (max 5 MB + form overhead)
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
