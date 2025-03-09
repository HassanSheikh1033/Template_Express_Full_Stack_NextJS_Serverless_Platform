/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["localhost"],
  },
  webpack: (config) => {
    config.externals = [...config.externals, { canvas: "canvas" }];
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      dns: false,
      tls: false,
      net: false,
      "utf-8-validate": false,
      bufferutil: false,
    };
    return config;
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
