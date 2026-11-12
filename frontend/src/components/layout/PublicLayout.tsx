'use client';

import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import MarketTickerRibbon from './MarketTickerRibbon';

export default function PublicLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <MarketTickerRibbon />
      <Navbar />
      <main style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
