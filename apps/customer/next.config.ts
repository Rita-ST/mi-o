import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Our shared packages are TypeScript source, so Next compiles them too.
  transpilePackages: ["@milo/ui", "@milo/config", "@milo/core"],
};

export default nextConfig;
