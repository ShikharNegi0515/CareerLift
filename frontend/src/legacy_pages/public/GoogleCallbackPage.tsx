'use client';

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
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

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setError('No authentication token received. Please try signing in again.');
      return;
    }

    const finish = async () => {
      try {
        localStorage.setItem('access_token', token);
        await refreshUser();
        // Redirect to dashboard — user is now logged in
        navigate('/', { replace: true });
      } catch {
        localStorage.removeItem('access_token');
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
