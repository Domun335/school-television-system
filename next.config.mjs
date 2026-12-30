/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['*.*.*.*', '*.local', '*.lan', 'localhost', '127.0.0.1'],
  ...(process.env.DOCKER_BUILD === 'true' ? { output: 'standalone' } : {}),
}

export default nextConfig
