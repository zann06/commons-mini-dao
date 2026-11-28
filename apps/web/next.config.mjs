/** @type {import('next').NextConfig} */

// `next dev` and `next build` must not share a dist directory. When they do, a
// production build leaves manifests in `.next` that the dev server cannot resolve,
// which surfaces as "Could not find the module ... in the React Client Manifest" and
// `__webpack_modules__[moduleId] is not a function`. Keeping them apart means
// `npm run build` and `npm run test:e2e` can both be run without corrupting the other.
// `next dev` sets NODE_ENV=development, `next build` sets production, so no extra
// dependency or platform-specific env syntax is needed.
const isDev = process.env.NODE_ENV === "development";

const nextConfig = {
  distDir: isDev ? ".next-dev" : ".next",
  reactStrictMode: true,
  transpilePackages: ["three"],
  // The dev overlay badge floats over the sidebar footer in screenshots and demos.
  // Errors still surface in the terminal and in the browser console.
  devIndicators: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
