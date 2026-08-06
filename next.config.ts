import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Windows 개발 환경의 작은 페이징 파일에서도 build worker가 안정적으로 실행되도록 제한합니다.
    cpus: 2,
  },
};

export default nextConfig;
