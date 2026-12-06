import type { NextConfig } from "next";

/** GitHub Pages 项目站点路径，本地开发仍可通过 / 直接访问 */
const basePath = "/nanchong-pig-prototype";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: `${basePath}/`,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
