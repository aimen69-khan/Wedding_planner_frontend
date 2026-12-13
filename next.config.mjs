/** @type {import('next').NextConfig} */
const BACKEND = process.env.BACKEND_URL || 'https://wedding-planner-backend-nine.vercel.app'

const nextConfig = {
  reactStrictMode: true,
  // Re-write /api and /uploads to the Express backend so the frontend
  // can run on :3000 in dev without CORS, and so server components can
  // call the API with a relative path. In production the same rules
  // let you put a reverse proxy in front, but here we re-write to the
  // backend origin directly.
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND}/api/:path*` },
      { source: '/uploads/:path*', destination: `${BACKEND}/uploads/:path*` },
    ]
  },
  images: {
    // Venue and vendor images are served from the Express backend's
    // /uploads folder, plus a couple of OSS/CDN origins used by image
    // search for demo content. Allow next/image to optimize them all.
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: 'z-cdn.chatglm.cn' },
      { protocol: 'https', hostname: 'mehfilbithao.pk' },
      { protocol: 'https', hostname: 'wedding-planner-backend-nine.vercel.app' },
    ],
  },
}

export default nextConfig
