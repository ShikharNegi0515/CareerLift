import type { Metadata } from 'next';
import Script from 'next/script';
import '@/index.css';
import { Providers } from './providers';
import LayoutWrapper from '@/components/layout/LayoutWrapper';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  referrer: 'no-referrer',
  title: 'PagaarUSA — The AI-Powered Tech Job & ATS Platform',
  description:
    'PagaarUSA connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
  icons: {
    icon: '/images/pagaarusa-favicon.png?v=6',
    apple: '/images/pagaarusa-favicon.png?v=6',
  },
  openGraph: {
    title: 'PagaarUSA — Fast-Track Technical Hiring',
    description: 'Find verified engineering roles or hire top 2% pre-vetted talent in days.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        {/* Google Analytics 4 — only loads when GA_ID is set */}
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}', {
                  page_path: window.location.pathname,
                  send_page_view: true,
                });
              `}
            </Script>
          </>
        )}
      </head>
      <body className="antialiased bg-slate-50 text-slate-800">
        <Providers>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
