import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['@prisma/client', 'prisma'],
  outputFileTracingIncludes: {
    '/*': ['./prisma/**/*'],
    '/api/**/*': ['./prisma/**/*'],
  },
};

export default nextConfig;
