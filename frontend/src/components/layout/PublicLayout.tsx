'use client';

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MarketTickerRibbon from './MarketTickerRibbon';

export default function PublicLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <MarketTickerRibbon />
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
