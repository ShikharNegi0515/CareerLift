'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const Loader = ({ text = 'Loading...' }: { text?: string }) => (
  <div className="min-h-screen bg-[#03060a] flex items-center justify-center text-teal-400 font-mono">
    {text}
  </div>
);

export const ClientHomePage = dynamic(
  () => import('@/legacy_pages/public/HomePage'),
  { ssr: false, loading: () => <Loader text="Loading CareerLift..." /> }
);

export const ClientJobsPage = dynamic(
  () => import('@/legacy_pages/public/JobsPage'),
  { ssr: false, loading: () => <Loader text="Loading verified opportunities..." /> }
);

export const ClientJobDetailPage = dynamic(
  () => import('@/legacy_pages/public/JobDetailPage'),
  { ssr: false, loading: () => <Loader text="Loading job posting details..." /> }
);

export const ClientCompaniesPage = dynamic(
  () => import('@/legacy_pages/public/CompaniesPage'),
  { ssr: false, loading: () => <Loader text="Loading companies..." /> }
);

export const ClientCompanyDetailPage = dynamic(
  () => import('@/legacy_pages/public/CompanyDetailPage'),
  { ssr: false, loading: () => <Loader text="Loading company details..." /> }
);

export const ClientBlogPage = dynamic(
  () => import('@/legacy_pages/public/BlogPage'),
  { ssr: false, loading: () => <Loader text="Loading articles..." /> }
);

export const ClientBlogPostPage = dynamic(
  () => import('@/legacy_pages/public/BlogPostPage'),
  { ssr: false, loading: () => <Loader text="Loading article..." /> }
);

export const ClientSalaryCalculatorPage = dynamic(
  () => import('@/legacy_pages/public/SalaryCalculatorPage'),
  { ssr: false, loading: () => <Loader text="Loading salary benchmarks..." /> }
);

export const ClientAboutPage = dynamic(
  () => import('@/legacy_pages/public/AboutPage'),
  { ssr: false, loading: () => <Loader text="Loading..." /> }
);

export const ClientContactPage = dynamic(
  () => import('@/legacy_pages/public/ContactPage'),
  { ssr: false, loading: () => <Loader text="Loading..." /> }
);

export const ClientLoginPage = dynamic(
  () => import('@/legacy_pages/public/LoginPage'),
  { ssr: false, loading: () => <Loader text="Loading..." /> }
);

export const ClientRegisterPage = dynamic(
  () => import('@/legacy_pages/public/RegisterPage'),
  { ssr: false, loading: () => <Loader text="Loading..." /> }
);

