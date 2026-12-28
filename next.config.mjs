import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodePublicAssets } from "./scripts/decode-public-assets.mjs";

// public/ 아래 .b64 텍스트로 올린 영상 등 바이너리를 빌드 시작 때 복원한다.
// (GitHub 커넥터가 UTF-8 텍스트만 push할 수 있어 만든 길, 2026-12-25)
try {
  decodePublicAssets(path.dirname(fileURLToPath(import.meta.url)));
} catch {
  // 복원 실패가 빌드 전체를 막지 않게 둔다. build 스크립트에서도 한 번 더 돈다.
}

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
      // 대표 주소를 통일하며 모든 하위 경로와 쿼리를 그대로 넘긴다.
      // www 호스트에서만 동작하므로 다른 도메인·개발 미리보기에는 영향 없음.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.btstango\\.com" }],
        destination: "https://btstango.com/:path*",
        permanent: true,
      },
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
