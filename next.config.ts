import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '',
  allowedDevOrigins: ['192.168.18.7', '192.168.0.101'],
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [480, 960, 1280, 1600],
    imageSizes: [80, 128, 256, 384],
  },
};

export default nextConfig;
