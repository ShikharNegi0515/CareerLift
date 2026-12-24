'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const Loader = ({ text = 'Loading...' }: { text?: string }) => (
  <div className="w-full min-h-[70vh] bg-slate-50/50 flex flex-col items-center justify-center py-20 px-4">
    <div className="relative flex items-center justify-center mb-4">
      <div className="w-12 h-12 rounded-full border-2 border-slate-200 border-t-[#00a7b5] animate-spin" />
      <div className="absolute w-2 h-2 rounded-full bg-[#00a7b5]" />
    </div>
    <span className="text-xs font-semibold text-slate-500 tracking-wide font-sans animate-pulse">
      {text}
    </span>
  </div>
);

// Public Pages
export const ClientHomePage = dynamic(
  () => import('@/legacy_pages/public/HomePage'),
  { ssr: false, loading: () => <Loader text="Loading PagaarUSA..." /> }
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

export const ClientResumeAnalyzerPage = dynamic(
  () => import('@/legacy_pages/public/ResumeAnalyzerPage'),
  { ssr: false, loading: () => <Loader text="Loading ATS resume auditor..." /> }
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

export const ClientEmployerRegisterPage = dynamic(
  () => import('@/legacy_pages/public/EmployerRegisterPage'),
  { ssr: false, loading: () => <Loader text="Loading..." /> }
);

// ─── Seeker Portal ───────────────────────────────────────────
export const ClientSeekerDashboard = dynamic(
  () => import('@/legacy_pages/seeker/SeekerDashboard'),
  { ssr: false, loading: () => <Loader text="Loading Seeker Portal..." /> }
);

export const ClientSeekerApplications = dynamic(
  () => import('@/legacy_pages/seeker/SeekerApplications'),
  { ssr: false, loading: () => <Loader text="Loading Applications..." /> }
);

export const ClientSeekerSavedJobs = dynamic(
  () => import('@/legacy_pages/seeker/SeekerSavedJobs'),
  { ssr: false, loading: () => <Loader text="Loading Saved Jobs..." /> }
);

export const ClientSeekerProfile = dynamic(
  () => import('@/legacy_pages/seeker/SeekerProfile'),
  { ssr: false, loading: () => <Loader text="Loading Profile..." /> }
);

export const ClientSeekerResumes = dynamic(
  () => import('@/legacy_pages/seeker/SeekerResumes'),
  { ssr: false, loading: () => <Loader text="Loading ATS Resumes..." /> }
);

export const ClientSeekerRecommendations = dynamic(
  () => import('@/legacy_pages/seeker/SeekerRecommendations'),
  { ssr: false, loading: () => <Loader text="Loading AI Matches..." /> }
);

export const ClientSeekerSettings = dynamic(
  () => import('@/legacy_pages/seeker/SeekerSettings'),
  { ssr: false, loading: () => <Loader text="Loading Settings..." /> }
);

export const ClientSeekerOnboarding = dynamic(
  () => import('@/legacy_pages/seeker/SeekerOnboarding'),
  { ssr: false, loading: () => <Loader text="Loading Onboarding..." /> }
);

// ─── Employer Portal ─────────────────────────────────────────
export const ClientEmployerDashboard = dynamic(
  () => import('@/legacy_pages/employer/EmployerDashboard'),
  { ssr: false, loading: () => <Loader text="Loading ATS Workspace..." /> }
);

export const ClientEmployerJobs = dynamic(
  () => import('@/legacy_pages/employer/EmployerJobs'),
  { ssr: false, loading: () => <Loader text="Loading Job Posts..." /> }
);

export const ClientEmployerJobForm = dynamic(
  () => import('@/legacy_pages/employer/EmployerJobForm'),
  { ssr: false, loading: () => <Loader text="Loading Job Creator..." /> }
);

export const ClientEmployerApplicants = dynamic(
  () => import('@/legacy_pages/employer/EmployerApplicants'),
  { ssr: false, loading: () => <Loader text="Loading Kanban Candidates..." /> }
);

export const ClientEmployerCompanyProfile = dynamic(
  () => import('@/legacy_pages/employer/EmployerCompanyProfile'),
  { ssr: false, loading: () => <Loader text="Loading Company Profile..." /> }
);

export const ClientEmployerOnboarding = dynamic(
  () => import('@/legacy_pages/employer/EmployerOnboarding'),
  { ssr: false, loading: () => <Loader text="Loading Onboarding..." /> }
);

export const ClientEmployerSettings = dynamic(
  () => import('@/legacy_pages/employer/EmployerSettings'),
  { ssr: false, loading: () => <Loader text="Loading Settings..." /> }
);

// ─── Admin Portal ────────────────────────────────────────────
export const ClientAdminDashboard = dynamic(
  () => import('@/legacy_pages/admin/AdminDashboard'),
  { ssr: false, loading: () => <Loader text="Loading Admin Console..." /> }
);

export const ClientAdminJobs = dynamic(
  () => import('@/legacy_pages/admin/AdminJobs'),
  { ssr: false, loading: () => <Loader text="Loading Jobs Management..." /> }
);

export const ClientAdminCompanies = dynamic(
  () => import('@/legacy_pages/admin/AdminCompanies'),
  { ssr: false, loading: () => <Loader text="Loading Companies Management..." /> }
);

export const ClientAdminUsers = dynamic(
  () => import('@/legacy_pages/admin/AdminUsers'),
  { ssr: false, loading: () => <Loader text="Loading User Directory..." /> }
);

export const ClientAdminCategories = dynamic(
  () => import('@/legacy_pages/admin/AdminCategories'),
  { ssr: false, loading: () => <Loader text="Loading Categories..." /> }
);

export const ClientAdminNewsletter = dynamic(
  () => import('@/legacy_pages/admin/AdminNewsletter'),
  { ssr: false, loading: () => <Loader text="Loading Newsletter..." /> }
);

export const ClientAdminSupport = dynamic(
  () => import('@/legacy_pages/admin/AdminSupport'),
  { ssr: false, loading: () => <Loader text="Loading Support Tickets..." /> }
);

export const ClientAdminBlog = dynamic(
  () => import('@/legacy_pages/admin/AdminBlog'),
  { ssr: false, loading: () => <Loader text="Loading Blog Admin..." /> }
);

export const ClientAdminSettings = dynamic(
  () => import('@/legacy_pages/admin/AdminSettings'),
  { ssr: false, loading: () => <Loader text="Loading Admin Settings..." /> }
);

// ── Extra public routes ──────────────────────────────────────────────────
export const ClientForgotPasswordPage = dynamic(
  () => import('@/legacy_pages/public/ForgotPasswordPage'),
  { ssr: false }
);
export const ClientResetPasswordPage = dynamic(
  () => import('@/legacy_pages/public/ResetPasswordPage'),
  { ssr: false }
);
export const ClientGoogleCallbackPage = dynamic(
  () => import('@/legacy_pages/public/GoogleCallbackPage'),
  { ssr: false }
);
export const ClientPrivacyPolicyPage = dynamic(
  () => import('@/legacy_pages/public/PrivacyPolicyPage'),
  { ssr: false }
);
export const ClientTermsPage = dynamic(
  () => import('@/legacy_pages/public/TermsPage'),
  { ssr: false }
);
export const ClientSecurityTrustPage = dynamic(
  () => import('@/legacy_pages/public/SecurityTrustPage'),
  { ssr: false }
);
export const ClientUnsubscribePage = dynamic(
  () => import('@/legacy_pages/public/UnsubscribePage'),
  { ssr: false }
);
export const ClientNotFoundPage = dynamic(
  () => import('@/legacy_pages/public/NotFoundPage'),
  { ssr: false }
);

// ── Admin extra ──────────────────────────────────────────────────────────
export const ClientAdminRecruiterInvites = dynamic(
  () => import('@/legacy_pages/admin/AdminRecruiterInvites'),
  { ssr: false }
);

// ── Common (Messages & Interviews) ────────────────────────────────────────
export const ClientMessagesInterviewsPage = dynamic(
  () => import('@/legacy_pages/common/MessagesInterviewsPage'),
  { ssr: false }
);

// ── Public: Job Alerts ─────────────────────────────────────────────────────
export const ClientJobAlertsPage = dynamic(
  () => import('@/legacy_pages/public/JobAlertsPage'),
  { ssr: false }
);
