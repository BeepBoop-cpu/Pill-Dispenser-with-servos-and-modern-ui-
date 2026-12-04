/** @type {import('next').NextConfig} */
const nextConfig = {
  // NOTE: Do NOT set output: "export" here during development — it disables all
  // API routes (including /api/device/proxy) causing 500 errors on every servo command.
  // Only add `output: "export"` when building a static bundle for Capacitor/Android:
  //   output: "export",
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
