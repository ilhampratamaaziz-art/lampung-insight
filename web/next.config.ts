import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const frontendRoot =
  typeof __dirname === "string"
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Explicitly pin Turbopack root to `web/` so Next.js 16 does not scan
  // unrelated ancestor lockfiles (e.g. a home-directory package-lock.json).
  turbopack: {
    root: frontendRoot,
  },
  // Development-only routes (*.dev.tsx, e.g. /ui-preview/page.dev.tsx) are
  // active in `next dev` and explicitly excluded from production `next build` (`out/`).
  pageExtensions: isDev ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
};

export default nextConfig;
