import type { NextConfig } from "next";

const isElectronBuild = process.env.ELECTRON_BUILD === 'true';

const nextConfig: NextConfig = {
  ...(isElectronBuild && {
    output: 'export',
    images: {
      unoptimized: true,
    },
  }),
};

export default nextConfig;
