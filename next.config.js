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
      "example.com",
      "image.webtoon.sotatek.works",
      "image.smiletoon.com",
      "dev-image.smiletoon.com",
      "dev-api.smiletoon.com",
      "ai-image.smiletoon.com",
      "thumbs.dreamstime.com",
      "64.62.132.61",
      "admin-image.smiletoon.com",
    ],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "64.62.132.61",
        port: "8080",
      },
    ],
  },
  // webpack(config, { dev, isServer }) {
  //   if (dev && !isServer) {
  //     config.watchOptions = {
  //       poll: 1000,
  //       aggregateTimeout: 300,
  //     };
  //   }
  //   return config;
  // },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      include: /.*\.svg$/, // this allows icon.svg in app dir to work. All SVGs to be handled by SVGR are in src/assets
      use: ["@svgr/webpack"],
    });

    return config;
  },
};

module.exports = nextConfig;
