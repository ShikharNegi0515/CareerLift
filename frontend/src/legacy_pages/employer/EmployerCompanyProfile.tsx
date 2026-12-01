'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Save, Building2, MapPin, Globe, CheckCircle, Camera,
  Loader2, AlertCircle, Mail, Phone, Users, Calendar,
  Briefcase, TrendingUp, Shield, Sparkles, Eye, ExternalLink,
} from 'lucide-react';
import api from '@/api/client';
import { getAutoLogoUrl } from '@/utils/logo';

const defaultForm = {
  companyName: '',
  logoUrl: '',
  description: '',
  industry: 'Technology',
  size: '50-200 employees',
  foundedYear: '',
  website: '',
  location: '',
  email: '',
  phone: '',
};

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'E-commerce',
  'Marketing', 'Manufacturing', 'Consulting', 'Real Estate',
  'Media & Entertainment', 'Logistics', 'Government', 'Non-profit', 'Other',
];

const SIZES = [
  '1-10 employees', '11-50 employees', '50-200 employees',
  '201-500 employees', '501-1000 employees', '1000+ employees',
];

function completeness(f: typeof defaultForm): number {
  const fields = [
    !!f.companyName.trim(),
    !!f.description.trim(),
    !!f.industry,
    !!f.size,
    !!f.foundedYear,
    !!f.location.trim(),
    !!f.email.trim(),
    !!f.phone.trim(),
    !!f.website.trim(),
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CO';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function CompletenessBar({ pct }: { pct: number }) {
  const color = pct < 40 ? '#f59e0b' : pct < 75 ? '#3b82f6' : '#10b981';
  const label = pct < 40 ? 'Getting started' : pct < 75 ? 'Looking good' : pct < 100 ? 'Almost there!' : 'Complete!';
  return (
    <div style={{
      background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
      padding: '1rem 1.25rem', marginBottom: '1.25rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          Profile Completeness
        </span>
        <span style={{
          fontSize: '0.8rem', fontWeight: 700, color,
          background: `${color}15`, padding: '2px 10px', borderRadius: 99,
        }}>
          {pct}% — {label}
        </span>
      </div>
      <div style={{ background: '#f1f5f9', borderRadius: 99, height: 8, overflow: 'hidden' }}>
        <div style={{
          width: `${pct}%`, height: '100%', background: color,
          borderRadius: 99, transition: 'width 0.4s ease, background 0.4s ease',
        }} />
      </div>
    </div>
  );
}

export default function EmployerCompanyProfile() {
  const [form, setForm] = useState(defaultForm);
  const [savedForm, setSavedForm] = useState(defaultForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const pct = useMemo(() => completeness(form), [form]);
  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(savedForm), [form, savedForm]);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await api.get('/companies/my-company');
        if (res.data) {
          const c = res.data;
          const loaded = {
            companyName: c.name || '',
            logoUrl: c.logo || c.logoUrl || '',
            description: c.description || '',
            industry: c.industry || 'Technology',
            size: c.size || '50-200 employees',
            foundedYear: c.foundedYear ? String(c.foundedYear) : '',
            website: c.website || '',
            location: c.location || '',
            email: c.email || '',
            phone: c.phone || '',
          };
          setForm(loaded);
          setSavedForm(loaded);
        } else {
          setIsNew(true);
        }
      } catch (err: any) {
        if (err.response?.status === 404) {
          setIsNew(true);
        } else {
          setError(err.response?.data?.message || 'Failed to load company profile. Please refresh the page.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, []);

  const focusField = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el.focus(), 200);
    }
  };

  const handleSave = async () => {
    if (!form.companyName.trim()) {
      setError('Company name is required.');
      focusField('field-companyName');
      return;
    }

    setSaving(true);
    setSavedOk(false);
    setError(null);

    const normalizedWebsite = normalizeUrl(form.website);

    try {
      const payload: any = {
        name: form.companyName.trim(),
        logo: form.logoUrl.trim() || undefined,
        description: form.description,
        industry: form.industry,
        size: form.size,
        website: normalizedWebsite,
        location: form.location,
        email: form.email,
        phone: form.phone,
      };
      if (form.foundedYear) {
        payload.foundedYear = parseInt(form.foundedYear, 10);
      }

      await api.put('/companies/my-company', payload);
      const updated = { ...form, companyName: form.companyName.trim(), website: normalizedWebsite };
      setForm(updated);
      setSavedForm(updated);
      setSavedOk(true);
      setIsNew(false);
      setTimeout(() => setSavedOk(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save company profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '40vh', gap: 12 }}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#00a7b5' }} />
        <span style={{ color: '#6c757d', fontSize: '0.9rem' }}>Loading company profile…</span>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.625rem 0.9rem', borderRadius: 8,
    border: '1.5px solid #e2e8f0', fontSize: '0.875rem',
    outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s',
    background: '#fff', color: '#0f172a',
  };

  return (
    <div className="animate-fadeIn">

      {/* ── Page header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap',
      }}>
        <div>
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>
            Company Profile
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginTop: 4, marginBottom: 0 }}>
            {isNew ? 'Set up your company to start posting jobs and attracting talent.' : 'Manage how your company appears to job seekers.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isDirty && !saving && !savedOk && (
            <span style={{
              fontSize: '0.75rem', fontWeight: 600, color: '#b45309',
              background: '#fef3c7', border: '1px solid #fde68a',
              padding: '4px 10px', borderRadius: 99,
            }}>
              Unsaved changes
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving || !form.companyName.trim()}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '0.625rem 1.4rem', borderRadius: 10, border: 'none',
              cursor: saving || !form.companyName.trim() ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: '0.875rem', transition: 'all 0.2s',
              background: savedOk ? '#10b981' : saving ? '#94a3b8' : !form.companyName.trim() ? '#cbd5e1' : '#00a7b5',
              color: '#fff',
              boxShadow: savedOk || saving || !form.companyName.trim() ? 'none' : '0 4px 14px rgba(0,167,181,0.35)',
            }}
          >
            {saving ? (
              <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
            ) : savedOk ? (
              <><CheckCircle size={15} /> Saved!</>
            ) : (
              <><Save size={15} /> {isNew ? 'Create Profile' : 'Save Changes'}</>
            )}
          </button>
        </div>
      </div>

      {/* ── Completeness bar ── */}
      <CompletenessBar pct={pct} />

      {/* ── Banners ── */}
      {isNew && (
        <div style={{
          background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
          border: '1px solid #fcd34d', borderRadius: 10,
          padding: '0.875rem 1.1rem', marginBottom: '1.25rem',
          display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', color: '#92400e',
        }}>
          <span style={{ fontSize: '1.2rem' }}>🏢</span>
          <div>
            <strong>Welcome!</strong> Only <strong>Company Name</strong> is required to get started.
            Fill in the rest whenever you're ready.
          </div>
        </div>
      )}

      {savedOk && (
        <div style={{
          background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)',
          border: '1px solid #6ee7b7', borderRadius: 10,
          padding: '0.875rem 1.1rem', marginBottom: '1.25rem',
          display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.875rem', color: '#065f46',
        }}>
          <CheckCircle size={16} color="#10b981" />
          Company profile saved successfully!
        </div>
      )}

      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 10,
          padding: '0.875rem 1.1rem', marginBottom: '1.25rem',
          display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: '#7f1d1d',
        }}>
          <AlertCircle size={16} color="#ef4444" style={{ marginTop: 1, flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* ── Main grid ── */}
      <div className="company-profile-grid">

        {/* ── Left column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', minWidth: 0 }}>

          {/* Basic Info card */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: '#f0f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={17} color="#00a7b5" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Basic Information</h3>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Only Company Name is required</span>
              </div>
            </div>

            {/* Logo + Company Name row */}
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              <div style={{
                position: 'relative', width: 88, height: 88, flexShrink: 0,
                borderRadius: 14, background: form.logoUrl ? '#fff' : 'linear-gradient(135deg, #f0f9fa, #e0f2fe)',
                border: form.logoUrl ? '1px solid #e2e8f0' : '2px dashed #bae6fd',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', gap: 2, padding: form.logoUrl ? 6 : 0,
              }}>
                {form.logoUrl && !logoFailed ? (
                  <img
                    src={form.logoUrl}
                    alt={form.companyName || 'Company logo'}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 10 }}
                    onLoad={(e) => {
                      if (e.currentTarget.src.includes('google.com/s2/favicons') && e.currentTarget.naturalWidth <= 16) {
                        setLogoFailed(true);
                      }
                    }}
                    onError={() => setLogoFailed(true)}
                  />
                ) : (
                  <>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0284c7', letterSpacing: '0.02em' }}>
                      {getInitials(form.companyName)}
                    </span>
                    <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#64748b' }}>Logo</span>
                  </>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 220 }}>
                <label htmlFor="field-companyName" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  Company Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  id="field-companyName"
                  style={{
                    ...inputStyle,
                    borderColor: !form.companyName.trim() && error ? '#ef4444' : '#e2e8f0',
                  }}
                  value={form.companyName}
                  onChange={e => setForm({ ...form, companyName: e.target.value })}
                  placeholder="e.g. Acme Corp"
                  onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                  onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                />
                <p style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: 4, marginBottom: 10 }}>
                  Used to identify your company across the platform
                </p>

                <label htmlFor="field-logoUrl" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  Company Logo URL <span style={{ fontSize: '0.72rem', fontWeight: 400, color: '#9ca3af' }}>(optional)</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    id="field-logoUrl"
                    style={inputStyle}
                    value={form.logoUrl}
                    onChange={e => {
                      setLogoFailed(false);
                      setForm({ ...form, logoUrl: e.target.value });
                    }}
                    placeholder="https://... or click Auto-fetch"
                    onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                    onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const url = getAutoLogoUrl(form.companyName, form.website);
                      if (url) {
                        setLogoFailed(false);
                        setForm(prev => ({ ...prev, logoUrl: url }));
                      }
                    }}
                    style={{
                      padding: '0.55rem 0.85rem',
                      borderRadius: 10,
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    Auto-fetch
                  </button>
                </div>
              </div>
            </div>

            {/* About */}
            <div>
              <label htmlFor="field-description" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                <span>About the Company <span style={{ fontSize: '0.72rem', fontWeight: 400, color: '#94a3b8' }}>(optional)</span></span>
                <span style={{ fontSize: '0.72rem', color: form.description.length > 800 ? '#ef4444' : '#9ca3af' }}>
                  {form.description.length}/1000
                </span>
              </label>
              <textarea
                id="field-description"
                style={{
                  ...inputStyle,
                  resize: 'vertical', minHeight: 130, lineHeight: 1.6, fontFamily: 'inherit',
                }}
                maxLength={1000}
                rows={5}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Tell job seekers about your culture, mission, and what makes you unique…"
                onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
              />
            </div>
          </div>

          {/* Company Details card */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.25rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Briefcase size={17} color="#7c3aed" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>Company Details</h3>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>All optional — fill in what you know</span>
              </div>
            </div>

            <div className="company-details-grid">
              <div>
                <label htmlFor="field-industry" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <TrendingUp size={12} color="#7c3aed" /> Industry
                </label>
                <select
                  id="field-industry"
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={form.industry}
                  onChange={e => setForm({ ...form, industry: e.target.value })}
                >
                  {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="field-size" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <Users size={12} color="#7c3aed" /> Company Size
                </label>
                <select
                  id="field-size"
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  value={form.size}
                  onChange={e => setForm({ ...form, size: e.target.value })}
                >
                  {SIZES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="field-foundedYear" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <Calendar size={12} color="#7c3aed" /> Founded Year
                </label>
                <input
                  id="field-foundedYear"
                  style={inputStyle}
                  type="number"
                  min="1900"
                  max={new Date().getFullYear()}
                  value={form.foundedYear}
                  onChange={e => setForm({ ...form, foundedYear: e.target.value })}
                  placeholder="e.g. 2015"
                  onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                  onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                />
              </div>

              <div>
                <label htmlFor="field-location" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <MapPin size={12} color="#7c3aed" /> Headquarters
                </label>
                <input
                  id="field-location"
                  style={inputStyle}
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="City, Country"
                  onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                  onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                />
              </div>

              <div>
                <label htmlFor="field-email" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <Mail size={12} color="#7c3aed" /> Contact Email
                </label>
                <input
                  id="field-email"
                  style={inputStyle}
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="jobs@company.com"
                  onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                  onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                />
              </div>

              <div>
                <label htmlFor="field-phone" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                  <Phone size={12} color="#7c3aed" /> Contact Phone
                </label>
                <input
                  id="field-phone"
                  style={inputStyle}
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  onFocus={e => (e.target.style.borderColor = '#00a7b5')}
                  onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Live Candidate Preview card */}
          <div style={{
            background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0',
            padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Eye size={14} color="#2563eb" />
              </div>
              <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>Candidate Preview</h3>
            </div>

            <div style={{
              background: '#f8fafc', borderRadius: 10, padding: '1rem',
              border: '1px solid #e2e8f0',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                  background: form.logoUrl && !logoFailed ? '#fff' : 'linear-gradient(135deg, #00a7b5, #0284c7)',
                  border: form.logoUrl && !logoFailed ? '1px solid #e2e8f0' : 'none',
                  padding: form.logoUrl && !logoFailed ? 4 : 0,
                  color: '#fff', fontWeight: 800, fontSize: '0.9rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden',
                }}>
                  {form.logoUrl && !logoFailed ? (
                    <img
                      src={form.logoUrl}
                      alt={form.companyName || 'Company logo'}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 6 }}
                    />
                  ) : (
                    getInitials(form.companyName)
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {form.companyName.trim() || 'Your Company Name'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {form.industry || 'Industry'} • {form.size || 'Company Size'}
                  </div>
                </div>
              </div>

              {form.description.trim() ? (
                <p style={{
                  fontSize: '0.78rem', color: '#475569', lineHeight: 1.5, margin: '0 0 10px 0',
                  display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                }}>
                  {form.description}
                </p>
              ) : (
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic', margin: '0 0 10px 0' }}>
                  No description added yet.
                </p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.72rem', color: '#64748b' }}>
                {form.location.trim() && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', padding: '3px 8px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                    <MapPin size={11} /> {form.location}
                  </span>
                )}
                {form.foundedYear && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', padding: '3px 8px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
                    <Calendar size={11} /> Est. {form.foundedYear}
                  </span>
                )}
                {form.website.trim() && (
                  <a
                    href={normalizeUrl(form.website)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#fff', padding: '3px 8px', borderRadius: 6, border: '1px solid #e2e8f0', color: '#0284c7', textDecoration: 'none' }}
                  >
                    <Globe size={11} /> Website <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Website card */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.875rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Globe size={14} color="#16a34a" />
              </div>
              <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>Links &amp; Social</h3>
            </div>
            <label htmlFor="field-website" style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>
              Company Website
            </label>
            <input
              id="field-website"
              style={inputStyle}
              type="url"
              value={form.website}
              onChange={e => setForm({ ...form, website: e.target.value })}
              placeholder="https://yourcompany.com"
              autoComplete="off"
              onFocus={e => (e.target.style.borderColor = '#16a34a')}
              onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
            />
          </div>

          {/* Interactive Field Checklist */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.875rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: '#faf5ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="#7c3aed" />
              </div>
              <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>Field Checklist</h3>
            </div>
            {[
              { id: 'field-companyName', label: 'Company Name', done: !!form.companyName.trim(), required: true },
              { id: 'field-description', label: 'About the Company', done: !!form.description.trim(), required: false },
              { id: 'field-industry', label: 'Industry', done: !!form.industry, required: false },
              { id: 'field-size', label: 'Company Size', done: !!form.size, required: false },
              { id: 'field-foundedYear', label: 'Founded Year', done: !!form.foundedYear, required: false },
              { id: 'field-location', label: 'Headquarters', done: !!form.location.trim(), required: false },
              { id: 'field-email', label: 'Contact Email', done: !!form.email.trim(), required: false },
              { id: 'field-phone', label: 'Contact Phone', done: !!form.phone.trim(), required: false },
              { id: 'field-website', label: 'Website', done: !!form.website.trim(), required: false },
            ].map(({ id, label, done, required }) => (
              <button
                key={id}
                type="button"
                onClick={() => focusField(id)}
                style={{
                  width: '100%', background: 'transparent', border: 'none', borderBottom: '1px solid #f1f5f9',
                  display: 'flex', alignItems: 'center', gap: 8, padding: '0.45rem 0.25rem',
                  cursor: 'pointer', textAlign: 'left', borderRadius: 4,
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                  background: done ? '#10b981' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.3s',
                }}>
                  {done && <CheckCircle size={12} color="#fff" strokeWidth={2.5} />}
                </div>
                <span style={{ fontSize: '0.8rem', color: done ? '#374151' : '#64748b', flex: 1, fontWeight: done ? 500 : 400 }}>
                  {label}
                </span>
                {required && !done && (
                  <span style={{ fontSize: '0.68rem', background: '#fef2f2', color: '#ef4444', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>
                    Required
                  </span>
                )}
                {!required && !done && (
                  <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>optional</span>
                )}
              </button>
            ))}
          </div>

          {/* Why complete card */}
          <div style={{
            borderRadius: 14, padding: '1.25rem', border: 'none',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.875rem' }}>
              <Shield size={16} color="#38bdf8" />
              <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>Why Complete Your Profile?</h3>
            </div>
            {[
              { icon: '📈', text: 'Candidates are ', highlight: '3x more likely', end: ' to apply to complete profiles.' },
              { icon: '🤝', text: 'Builds ', highlight: 'trust and employer brand', end: '.' },
              { icon: '🤖', text: 'Powers AI matching with candidates seeking your culture.', highlight: null, end: '' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: i < 2 ? '0.6rem' : 0, alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.9rem', flexShrink: 0 }}>{item.icon}</span>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>
                  {item.text}
                  {item.highlight && <strong style={{ color: '#38bdf8' }}>{item.highlight}</strong>}
                  {item.end}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .company-profile-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 330px;
          gap: 1.5rem;
          align-items: start;
        }
        .company-details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        @media (max-width: 960px) {
          .company-profile-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .company-details-grid {
            grid-template-columns: 1fr;
          }
        }
        .hover-overlay:hover { opacity: 1 !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
