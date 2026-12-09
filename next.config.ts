import type { NextConfig } from "next";
const browserDemo = process.env.PETMEMORIALS_MODE === "browser" || process.env.VERCEL === "1";
const config: NextConfig = {
  pageExtensions: [browserDemo ? "demo.tsx" : "local.tsx", browserDemo ? "demo.ts" : "local.ts", "tsx", "ts"],
  experimental: { serverActions: { bodySizeLimit: "20mb" } },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ] }];
  },
};
export default config;
