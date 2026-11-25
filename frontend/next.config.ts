import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  typescript: {
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      {
        source: '/employer',
        destination: '/employer/dashboard',
        permanent: false,
      },
      {
        source: '/seeker',
        destination: '/dashboard',
        permanent: false,
      },
      {
        source: '/seeker/dashboard',
        destination: '/dashboard',
        permanent: false,
      },
      {
        source: '/seeker/applications',
        destination: '/dashboard/applications',
        permanent: false,
      },
      {
        source: '/seeker/messages',
        destination: '/dashboard/messages',
        permanent: false,
      },
      {
        source: '/seeker/profile',
        destination: '/dashboard/profile',
        permanent: false,
      },
      {
        source: '/seeker/recommendations',
        destination: '/dashboard/recommendations',
        permanent: false,
      },
      {
        source: '/seeker/resumes',
        destination: '/dashboard/resumes',
        permanent: false,
      },
      {
        source: '/seeker/saved',
        destination: '/dashboard/saved-jobs',
        permanent: false,
      },
      {
        source: '/seeker/settings',
        destination: '/dashboard/settings',
        permanent: false,
      },
      {
        source: '/admin/dashboard',
        destination: '/admin',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
