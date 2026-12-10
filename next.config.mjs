/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
    ],
    localPatterns: [
      { pathname: "/api/media/file/**" },
      { pathname: "/logo/**" },
      { pathname: "/images/**" },
    ],
  },
};
export default nextConfig;
