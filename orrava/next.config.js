/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Permissions-Policy',
            value: 'camera=*, microphone=*, clipboard-write=*, autoplay=*, geolocation=*'
          }
        ]
      }
    ]
  }
}

module.exports = nextConfig
