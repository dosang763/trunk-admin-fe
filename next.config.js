/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: false,
  images: {
    domains: [
      "i.ibb.co",
      "fe-toomics-read-to-earn.s3.ap-northeast-2.amazonaws.com",
      "stg-static.sightn.io",
      "static.sightn.io",
      "dev-static.sightn.io",
      "static.flickrz.com",
      "static.staging.flickrz.com",
      "random.imagecdn.app",
    ],
  },
  webpack(config, { dev, isServer }) {
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
