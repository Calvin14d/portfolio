import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  output: 'export',
  // Export every route as <route>/index.html so direct URLs like /admin/
  // resolve reliably on GitHub Pages (which serves folder indexes).
  trailingSlash: true,
  // Only use the /portfolio prefix in production (GitHub Pages)
  basePath: isProd ? '/portfolio' : '',
  assetPrefix: isProd ? '/portfolio/' : '',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
