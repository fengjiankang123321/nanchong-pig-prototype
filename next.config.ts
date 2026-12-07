import type { NextConfig } from "next";

/** 默认保留 GitHub Pages 项目站点路径；EdgeOne 部署时传空值走根路径 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/nanchong-pig-prototype";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: `${basePath}/` } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
