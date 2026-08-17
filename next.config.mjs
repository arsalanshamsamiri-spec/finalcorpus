/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Nothing exotic: a standard App Router project. Vercel needs no extra
  // configuration beyond the environment variables listed in .env.example.
  headers: async () => [
    {
      // Long-lived caching for the static globe land-mask + any real photos
      // dropped into public/images (they're content-addressed by filename).
      source: "/data/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
};

export default nextConfig;
