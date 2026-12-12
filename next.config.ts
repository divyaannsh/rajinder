import type { NextConfig } from "next";

// Static export: `npm run build` writes plain HTML/CSS/JS to `out/`, which can be uploaded
// to the company's existing PHP hosting next to submit.php. No Node server is needed.
//
// Images: no image server, so tools/make-image-sizes.mjs (run before dev and build) saves each image
// at several widths, and src/lib/image-loader.ts gives next/image those files for its srcset.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [64, 128, 256, 384, 480],
  },
};

export default nextConfig;
