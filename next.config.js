/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the dev server's incremental bundles separate from production builds.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next-prod",
};

module.exports = nextConfig;
