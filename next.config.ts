import type { NextConfig } from "next";

// 모든 페이지에 붙이는 기본 보안 헤더.
// Content-Security-Policy는 AdSense가 쓰는 도메인이 자주 바뀌어 광고가 깨지기 쉬우므로 넣지 않는다.
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
