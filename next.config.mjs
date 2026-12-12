import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    root: path.dirname(fileURLToPath(import.meta.url)),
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
    ];
  },
};

export default nextConfig;
