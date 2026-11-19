import type { Metadata } from 'next';
import { ClientResumeAnalyzerPage } from '@/client-wrappers';

export const metadata: Metadata = {
  title: 'Free ATS Resume Checker & Score Optimizer — CareerLift',
  description:
    'Scan your resume against real Applicant Tracking System algorithms. Identify missing keywords, fix formatting flaws, and boost HR interview callbacks instantly.',
  keywords: [
    'ATS resume checker',
    'free resume scanner',
    'resume optimizer',
    'ATS score calculator',
    'resume keyword optimization',
    'tech resume review',
  ],
  openGraph: {
    title: 'Free ATS Resume Checker & Score Optimizer | CareerLift',
    description: 'Instant AI-powered ATS resume audit. Score your resume, find missing keywords, and get hired faster.',
    type: 'website',
  },
};

export default function Page() {
  return <ClientResumeAnalyzerPage />;
}

