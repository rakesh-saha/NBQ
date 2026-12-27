import type { NextConfig } from "next";

const repoName = "NBQ";
const isGitHubActions = process.env.GITHUB_ACTIONS === "true";
const apiProxyTarget = (process.env.API_PROXY_TARGET || "http://localhost:8080").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  trailingSlash: false,
  basePath: isGitHubActions ? `/${repoName}` : "",
  assetPrefix: isGitHubActions ? `/${repoName}/` : "",
  images: {
    unoptimized: true,
  },
  experimental: {
    agentFeedback: true,
    proxyClientMaxBodySize: "50mb",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
