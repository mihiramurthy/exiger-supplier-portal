import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  async redirects() {
    return [
      {
        source: "/dashboard/:path*",
        destination: "/work",
        permanent: true,
      },
      {
        source: "/tasks/:path*",
        destination: "/work/:path*",
        permanent: true,
      },
      {
        source: "/risk-analysis/:path*",
        destination: "/analytics/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
