/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ['lucide-react'],
    // Static export spawns one worker per CPU; on a memory-tight machine that
    // can push the machine into OOM, so allow an explicit lower count.
    ...(process.env.NEXT_BUILD_WORKERS ? { cpus: Number(process.env.NEXT_BUILD_WORKERS) } : {}),
  },
};
module.exports = nextConfig;
