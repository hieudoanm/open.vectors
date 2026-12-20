import type { NextConfig } from 'next';

const NODE_ENV = process.env.NODE_ENV ?? 'development';

const nextConfig: NextConfig = {
  transpilePackages: ['@vectors/maps'],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
      },
    },
  },

  output: 'export',
  trailingSlash: true,
  // GitHub Pages project site lives under /open.vectors/
  basePath: NODE_ENV === 'production' ? '/open.vectors' : '',
  assetPrefix: NODE_ENV === 'production' ? '/open.vectors' : '',
  images: { unoptimized: true },
};

export default nextConfig;
