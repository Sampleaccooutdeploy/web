import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ['@supabase/auth-js', '@supabase/ssr'],
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', '172.16.0.2:3000', '127.0.0.1:3000'],
    },
  },
};

export default nextConfig;
