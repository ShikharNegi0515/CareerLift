'use client';

import { Outlet } from 'react-router-dom';

/** Bare layout for auth pages — no Navbar, no Footer, no Ticker. */
export default function AuthLayout() {
  return <Outlet />;
}
