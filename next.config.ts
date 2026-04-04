import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse pulls in native @napi-rs/canvas + pdfjs-dist; keep them external so Turbopack can bundle the app route.
  serverExternalPackages: [
    "pdf-parse",
    "@napi-rs/canvas",
    "pdfjs-dist",
    "@xenova/transformers",
  ],
};

export default nextConfig;
