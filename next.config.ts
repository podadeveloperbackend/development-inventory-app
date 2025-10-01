import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, // matikan strict mode (opsional, biasanya untuk development)
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;
