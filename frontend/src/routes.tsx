import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { UserRole } from '@/types';

// Layouts (loaded eagerly)
import PublicLayout from '@/components/layout/PublicLayout';
import AuthLayout from '@/components/layout/AuthLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';

// Public pages (lazy loaded)
const HomePage = lazy(() => import('@/pages/public/HomePage'));
const JobsPage = lazy(() => import('@/pages/public/JobsPage'));
const JobDetailPage = lazy(() => import('@/pages/public/JobDetailPage'));
const CompaniesPage = lazy(() => import('@/pages/public/CompaniesPage'));
const CompanyDetailPage = lazy(() => import('@/pages/public/CompanyDetailPage'));
const BlogPage = lazy(() => import('@/pages/public/BlogPage'));
const BlogPostPage = lazy(() => import('@/pages/public/BlogPostPage'));
const AboutPage = lazy(() => import('@/pages/public/AboutPage'));
const ContactPage = lazy(() => import('@/pages/public/ContactPage'));
const SalaryCalculatorPage = lazy(() => import('@/pages/public/SalaryCalculatorPage'));
const PrivacyPolicyPage = lazy(() => import('@/pages/public/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('@/pages/public/TermsPage'));
const SecurityTrustPage = lazy(() => import('@/pages/public/SecurityTrustPage'));
const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'));

// Auth pages (lazy loaded)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/public/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/public/ResetPasswordPage'));
const GoogleCallbackPage = lazy(() => import('@/pages/public/GoogleCallbackPage'));
const UnsubscribePage = lazy(() => import('@/pages/public/UnsubscribePage'));

// Job Seeker dashboard (lazy loaded)
const SeekerDashboard = lazy(() => import('@/pages/seeker/SeekerDashboard'));
const SeekerProfile = lazy(() => import('@/pages/seeker/SeekerProfile'));
const SeekerApplications = lazy(() => import('@/pages/seeker/SeekerApplications'));
const SeekerSavedJobs = lazy(() => import('@/pages/seeker/SeekerSavedJobs'));
const SeekerResumes = lazy(() => import('@/pages/seeker/SeekerResumes'));
const SeekerRecommendations = lazy(() => import('@/pages/seeker/SeekerRecommendations'));
const SeekerSettings = lazy(() => import('@/pages/seeker/SeekerSettings'));
const MessagesInterviewsPage = lazy(() => import('@/pages/common/MessagesInterviewsPage'));

// Employer dashboard (lazy loaded)
const EmployerDashboard = lazy(() => import('@/pages/employer/EmployerDashboard'));
const EmployerJobs = lazy(() => import('@/pages/employer/EmployerJobs'));
const EmployerJobForm = lazy(() => import('@/pages/employer/EmployerJobForm'));
const EmployerApplicants = lazy(() => import('@/pages/employer/EmployerApplicants'));
const EmployerCompanyProfile = lazy(() => import('@/pages/employer/EmployerCompanyProfile'));
const EmployerSettings = lazy(() => import('@/pages/employer/EmployerSettings'));
const EmployerOnboarding = lazy(() => import('@/pages/employer/EmployerOnboarding'));
const SeekerOnboarding = lazy(() => import('@/legacy_pages/seeker/SeekerOnboarding'));

// Admin dashboard (lazy loaded)
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('@/pages/admin/AdminUsers'));
const AdminJobs = lazy(() => import('@/pages/admin/AdminJobs'));
const AdminCompanies = lazy(() => import('@/pages/admin/AdminCompanies'));
const AdminCategories = lazy(() => import('@/pages/admin/AdminCategories'));
const AdminBlog = lazy(() => import('@/pages/admin/AdminBlog'));
const AdminSupport = lazy(() => import('@/pages/admin/AdminSupport'));
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'));
const AdminRecruiterInvites = lazy(() => import('@/pages/admin/AdminRecruiterInvites'));
const AdminNewsletter = lazy(() => import('@/pages/admin/AdminNewsletter'));

// ================================
// ROUTE GUARDS
// ================================

function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: UserRole[] }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="skeleton w-8 h-8 rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

// ================================
// APP ROUTES
// ================================

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-8 h-8 border-4 border-[#00a7b5]/30 border-t-[#00a7b5] rounded-full animate-spin" />
        </div>
      }
    >
      <Routes>
      {/* Public and Auth routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:slug" element={<JobDetailPage />} />
        {/* Companies directory restricted to Admins / Super Admins */}
        <Route
          path="/companies"
          element={
            <RequireAuth roles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
              <CompaniesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/companies/:slug"
          element={
            <RequireAuth roles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
              <CompanyDetailPage />
            </RequireAuth>
          }
        />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/salaries" element={<SalaryCalculatorPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/security" element={<SecurityTrustPage />} />
      </Route>

      {/* Auth pages — no Navbar / Footer / Ticker */}
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={<GuestOnly><LoginPage /></GuestOnly>}
        />
        <Route
          path="/register"
          element={<GuestOnly><RegisterPage /></GuestOnly>}
        />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unsubscribe" element={<UnsubscribePage />} />
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
      </Route>

      {/* Job Seeker dashboard */}
      <Route
        path="/dashboard"
        element={
          <RequireAuth roles={[UserRole.JOB_SEEKER]}>
            <DashboardLayout role="seeker" />
          </RequireAuth>
        }
      >
        <Route index element={<SeekerDashboard />} />
        <Route path="profile" element={<SeekerProfile />} />
        <Route path="applications" element={<SeekerApplications />} />
        <Route path="messages" element={<MessagesInterviewsPage />} />
        <Route path="saved-jobs" element={<SeekerSavedJobs />} />
        <Route path="resumes" element={<SeekerResumes />} />
        <Route path="recommendations" element={<SeekerRecommendations />} />
        <Route path="settings" element={<SeekerSettings />} />
      </Route>

      {/* Seeker route aliases */}
      <Route path="/seeker/resumes" element={<Navigate to="/dashboard/resumes" replace />} />
      <Route path="/seeker/profile" element={<Navigate to="/dashboard/profile" replace />} />
      <Route path="/seeker/applications" element={<Navigate to="/dashboard/applications" replace />} />
      <Route path="/seeker/saved-jobs" element={<Navigate to="/dashboard/saved-jobs" replace />} />
      <Route path="/seeker/*" element={<Navigate to="/dashboard" replace />} />

      {/* Job Seeker Onboarding (Standalone) */}
      <Route
        path="/onboarding/profile"
        element={
          <RequireAuth roles={[UserRole.JOB_SEEKER]}>
            <SeekerOnboarding />
          </RequireAuth>
        }
      />

      {/* Employer Onboarding (Standalone) */}
      <Route
        path="/employer/onboarding"
        element={
          <RequireAuth roles={[UserRole.EMPLOYER]}>
            <EmployerOnboarding />
          </RequireAuth>
        }
      />

      {/* Employer dashboard */}
      <Route
        path="/employer"
        element={
          <RequireAuth roles={[UserRole.EMPLOYER]}>
            <DashboardLayout role="employer" />
          </RequireAuth>
        }
      >
        <Route index element={<EmployerDashboard />} />
        <Route path="jobs" element={<EmployerJobs />} />
        <Route path="jobs/new" element={<EmployerJobForm />} />
        <Route path="jobs/:id/edit" element={<EmployerJobForm />} />
        <Route path="jobs/:id/applicants" element={<EmployerApplicants />} />
        <Route path="applicants" element={<EmployerApplicants />} />
        <Route path="messages" element={<MessagesInterviewsPage />} />
        <Route path="company" element={<EmployerCompanyProfile />} />
        <Route path="settings" element={<EmployerSettings />} />
      </Route>

      {/* Admin dashboard */}
      <Route
        path="/admin"
        element={
          <RequireAuth roles={[UserRole.ADMIN, UserRole.SUPER_ADMIN]}>
            <DashboardLayout role="admin" />
          </RequireAuth>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="jobs" element={<AdminJobs />} />
        <Route path="companies" element={<AdminCompanies />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="support" element={<AdminSupport />} />
        <Route path="recruiter-invites" element={<AdminRecruiterInvites />} />
        <Route path="newsletter" element={<AdminNewsletter />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
}
