import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
  },
  async headers() {
    return [{
      source: "/sw.js",
      headers: [
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
      ],
    }];
  },
  // 공유된 옛 주소가 404로 막히지 않게 초급 상세로 넘긴다.
  async redirects() {
    return [
      {
        source: "/courses/principiante-2027",
        destination: "/classes/beginner",
        permanent: false,
      },
      {
        source: "/courses/beginner",
        destination: "/classes/beginner",
        permanent: false,
      },
      // 보라 배경 옛 로고 주소는 흰 바탕 로고로 넘긴다(2026-12-16).
      {
        source: "/logo.jpg",
        destination: "/logo-white.svg",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
