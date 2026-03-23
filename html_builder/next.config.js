/** @type {import('next').NextConfig} */
const nextConfig = {
  swcMinify: false,
  // Disable Turbopack on Windows to avoid module_wrap.cc assertion crash
  bundler: 'webpack',
}

module.exports = nextConfig
