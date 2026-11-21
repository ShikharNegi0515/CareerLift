'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function DashboardRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() || '';

  const role: 'seeker' | 'employer' | 'admin' = pathname.startsWith('/admin')
    ? 'admin'
    : pathname.startsWith('/employer')
      ? 'employer'
      : 'seeker';

  return <DashboardLayout role={role}>{children}</DashboardLayout>;
}

