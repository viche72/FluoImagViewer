/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  async rewrites() {
    return [
      {
        source: '/results/:jobId/:path*',
        destination: '/api/results/:jobId/files/:path*'
      }
    ];
  }
};

module.exports = nextConfig;
