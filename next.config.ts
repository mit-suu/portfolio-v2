import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is one static page: public/index.html with its files in public/site.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/index.html" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
