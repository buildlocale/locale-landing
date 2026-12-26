/** @type {import('next').NextConfig} */
const nextConfig = {
  // This page now lives at buildlocale.com. Send every visitor there (UTM tags carry over).
  // /api stays up so the old leads can still be exported.
  async redirects() {
    return [{ source: "/:path((?!api/).*)", destination: "https://buildlocale.com/", permanent: false }];
  },
};

export default nextConfig;
