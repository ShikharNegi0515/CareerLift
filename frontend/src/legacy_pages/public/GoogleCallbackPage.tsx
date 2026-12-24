'use client';

import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import api from '@/api/client';
import { Loader2, AlertCircle } from 'lucide-react';

/**
 * Landing page for the Google OAuth callback.
 * The backend redirects here with ?token=<accessToken>&isNew=<bool>
 * We store the token and refresh the user profile, then redirect.
 */
export default function GoogleCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const [error, setError] = useState('');
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    // Read token: first check cookie (secure method), fallback to URL query param if present
    const getCookie = (name: string) => {
      if (typeof document === 'undefined') return null;
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
      return match ? match[2] : null;
    };

    const hashParams = typeof window !== 'undefined' && window.location.hash
      ? new URLSearchParams(window.location.hash.slice(1))
      : null;
    const urlParams = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : searchParams;
    const token = hashParams?.get('token') || getCookie('access_token') || urlParams.get('token') || searchParams.get('token');

    if (!token) {
      setError('No authentication token received. Please try signing in again.');
      return;
    }

    const finish = async () => {
      try {
        // Clear any stale token before storing the new one to prevent cross-account data leakage
        localStorage.removeItem('access_token');
        document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';

        localStorage.setItem('access_token', token);
        document.cookie = `access_token=${token}; path=/; max-age=604800; SameSite=Lax`;
        await refreshUser();

        // Check user role from stored profile or payload to route to right destination
        const hashRedirect = hashParams?.get('redirect');
        const cookieRedirect = getCookie('post_login_redirect');
        const savedRedirect =
          hashRedirect ||
          (typeof window !== 'undefined' ? localStorage.getItem('post_login_redirect') : null) ||
          (cookieRedirect ? decodeURIComponent(cookieRedirect) : null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('post_login_redirect');
          document.cookie = 'post_login_redirect=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
        }
        const safeRedirect = savedRedirect && savedRedirect.startsWith('/') && !savedRedirect.startsWith('//')
          ? savedRedirect
          : null;

        let target = safeRedirect || '/';
        let role = '';
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          role = payload.role || '';
        } catch {
          role = '';
        }

        if (!safeRedirect) {
          if (role === 'employer') {
            target = '/employer';
          } else if (role === 'admin' || role === 'super_admin') {
            target = '/admin';
          } else {
            target = '/';
          }
        }

        // Redirect job seekers with incomplete profiles to onboarding
        if (!role || role === 'job_seeker') {
          try {
            const profileRes = await api.get('/users/profile');
            const fetchedRole = profileRes.data?.user?.role;
            if (!role && fetchedRole) role = fetchedRole;
            const profile = profileRes.data?.profile;
            const isIncomplete = !profile?.phone || !profile?.headline || !profile?.location;
            if ((role === 'job_seeker' || fetchedRole === 'job_seeker') && isIncomplete) {
              if (safeRedirect && typeof window !== 'undefined') {
                localStorage.setItem('post_onboarding_redirect', safeRedirect);
              }
              target = '/onboarding/profile';
            }
          } catch (err) {
            console.error('[GoogleCallback] Profile check failed:', err);
          }
        }

        // Force direct window location redirect to ensure full session state is loaded
        if (typeof window !== 'undefined') {
          window.location.replace(target);
        } else {
          navigate(target, { replace: true });
        }
      } catch (err: any) {
        if (err?.response?.status === 401) {
          localStorage.removeItem('access_token');
          document.cookie = 'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
        }
        setError('Failed to complete sign-in. Please try again.');
      }
    };

    void finish();
  }, [navigate, refreshUser, searchParams]);

  if (error) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0f172a',
          color: '#fff',
          gap: '1rem',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <AlertCircle size={48} color="#ef4444" />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Sign-in failed</h2>
        <p style={{ color: '#94a3b8', maxWidth: 360, textAlign: 'center' }}>{error}</p>
        <button
          onClick={() => navigate('/login', { replace: true })}
          style={{
            marginTop: '0.5rem',
            padding: '0.6rem 1.5rem',
            borderRadius: '0.5rem',
            background: '#ea7600',
            color: '#fff',
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        color: '#fff',
        gap: '1rem',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <Loader2 size={48} color="#ea7600" style={{ animation: 'spin 1s linear infinite' }} />
      <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Completing sign-in with Google…</p>
    </div>
  );
}
