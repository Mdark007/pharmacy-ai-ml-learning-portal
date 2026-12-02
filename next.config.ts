import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // Custom domain configuration - set ASSET_PREFIX in .env for production
  assetPrefix: process.env.ASSET_PREFIX || '',
  // Proper trailing slash for consistency
  trailingSlash: true,
  // Compression settings
  compress: true,
  // ETag configuration
  poweredByHeader: false,
};

export default nextConfig;