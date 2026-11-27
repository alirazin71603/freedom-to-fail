import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Fallback when a build can't download an image: readers load it from Wikimedia directly.
    remotePatterns: [{ protocol: "https", hostname: "upload.wikimedia.org" }],
  },
  // The content manager (Decap CMS) lives at /admin.
  async redirects() {
    return [{ source: "/admin", destination: "/admin/index.html", permanent: false }];
  },
};

export default nextConfig;
