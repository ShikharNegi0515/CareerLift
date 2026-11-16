'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import PublicLayout from '@/components/layout/PublicLayout';

const NO_LAYOUT_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/unsubscribe',
  '/auth/',
  '/seeker',
  '/employer',
  '/admin',
  '/dashboard',
];

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isBare = NO_LAYOUT_PREFIXES.some(prefix => 
    pathname === prefix || pathname.startsWith(prefix + '/')
  );

  if (isBare) {
    return <>{children}</>;
  }

  return <PublicLayout>{children}</PublicLayout>;
}

