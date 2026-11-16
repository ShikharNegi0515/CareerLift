import type { Metadata } from 'next';
import '@/index.css';
import { Providers } from './providers';
import LayoutWrapper from '@/components/layout/LayoutWrapper';

export const metadata: Metadata = {
  title: 'CareerLift — The AI-Powered Tech Job & ATS Platform',
  description:
    'CareerLift connects pre-vetted engineers directly with tech decision makers. Zero resume fluff, verified technical skills, and 100% salary transparency upfront.',
  openGraph: {
    title: 'CareerLift — Fast-Track Technical Hiring',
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
      <body className="antialiased bg-[#03060a] text-slate-100">
        <Providers>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
