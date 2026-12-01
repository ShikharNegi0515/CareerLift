'use client';

import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Plus, X, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import api from '../../api/client';
import { getAutoLogoUrl } from '@/utils/logo';

const JOB_TYPES = [
  { label: 'Full Time', value: 'full_time' },
  { label: 'Part Time', value: 'part_time' },
  { label: 'Contract', value: 'freelance' },
  { label: 'Internship', value: 'internship' },
];
const WORK_MODES = [
  { label: 'Remote', value: 'remote' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'On-site', value: 'on_site' },
];
const EXP_LEVELS = [
  { label: 'Entry', value: 'entry' },
  { label: 'Mid', value: 'mid' },
  { label: 'Senior', value: 'senior' },
  { label: 'Executive', value: 'executive' },
];

const EMPTY_FORM = {
  title: '',
  company: '',
  companyLogo: '',
  description: '',
  responsibilities: '',
  requirements: '',
  benefits: '',
  location: '',
  jobType: '',
  workMode: '',
  experienceLevel: '',
  salaryMin: '',
  salaryMax: '',
  category: '',
  isFeatured: false,
  skills: [] as string[],
};

export default function EmployerJobForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(EMPTY_FORM);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);

  // Fetch categories on mount
  useEffect(() => {
    api.get<{ id: string; name: string }[]>('/categories')
      .then(res => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  // Load existing job data when editing
  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`)
      .then(res => {
        const j = res.data;
          setForm({
            title: j.title || '',
            company: j.company?.name || '',
            companyLogo: j.company?.logo || j.company?.logoUrl || '',
            description: j.description || '',
            responsibilities: j.responsibilities || '',
            requirements: j.requirements || '',
            benefits: j.benefits || '',
            location: j.location || '',
            jobType: j.jobType || '',
            workMode: j.workMode || '',
            experienceLevel: j.experienceLevel || '',
            salaryMin: j.salaryMin ? String(j.salaryMin) : '',
            salaryMax: j.salaryMax ? String(j.salaryMax) : '',
            category: j.category?.id || '',
            isFeatured: j.isFeatured || false,
            skills: j.skills || [],
          });
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load job details.');
        setLoading(false);
      });
  }, [id, isEdit]);

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));
  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !form.skills.includes(s)) {
      set('skills', [...form.skills, s]);
      setNewSkill('');
    }
  };
  const removeSkill = (s: string) => set('skills', form.skills.filter(sk => sk !== s));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      salaryMin: form.salaryMin ? parseInt(form.salaryMin, 10) : 0,
      salaryMax: form.salaryMax ? parseInt(form.salaryMax, 10) : 0,
    };

    try {
      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
      } else {
        await api.post('/jobs', payload);
      }
      setSaved(true);
      setTimeout(() => navigate('/employer/jobs'), 1500);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save job. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300, gap: 10, color: '#6c757d' }}>
        <Loader2 size={22} style={{ animation: 'spin 1s linear infinite' }} /> Loading job details...
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
        <div>
          <Link to="/employer/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6c757d', textDecoration: 'none', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            <ArrowLeft size={14} /> Back to Jobs
          </Link>
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#212529' }}>
            {isEdit ? 'Edit Job Posting' : 'Post a New Job'}
          </h1>
        </div>
      </div>

      {/* Success / Error banners */}
      {saved && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#d1e7dd', color: '#0a3622', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem', fontWeight: 600 }}>
          <CheckCircle size={18} /> Job {isEdit ? 'updated' : 'created'} successfully! Redirecting…
        </div>
      )}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f8d7da', color: '#842029', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem' }}>
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {/* US Greenhouse / Lever / Smart Importer Tool */}
      {!isEdit && (
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                1-Click ATS / Greenhouse Job Importer
              </h3>
            </div>
            <span className="text-[11px] font-mono text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
              Autofill in 1 Second
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-3">
            Already have a job posting on Greenhouse, Lever, Ashby, or LinkedIn? Click below to autofill standard US tech roles instantly.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              {
                title: 'Senior Full Stack Engineer',
                company: 'Vercel Partner',
                location: 'San Francisco, CA (Remote)',
                type: 'full_time',
                mode: 'remote',
                exp: 'senior',
                min: '150000',
                max: '195000',
                skills: ['React', 'TypeScript', 'Next.js', 'PostgreSQL', 'Tailwind'],
                desc: 'We are seeking a Senior Full Stack Engineer to lead product architecture on next-generation cloud infrastructure apps.',
              },
              {
                title: 'Staff AI / Machine Learning Engineer',
                company: 'HyperScale AI',
                location: 'New York, NY (Hybrid)',
                type: 'full_time',
                mode: 'hybrid',
                exp: 'executive',
                min: '220000',
                max: '290000',
                skills: ['Python', 'PyTorch', 'LLMs', 'Distributed Training', 'Docker'],
                desc: 'Leading research and deployment of fine-tuned foundation models for enterprise financial reasoning.',
              },
              {
                title: 'Lead DevOps / SRE Engineer',
                company: 'Stripe Ecosystem',
                location: 'Austin, TX / Remote',
                type: 'full_time',
                mode: 'remote',
                exp: 'senior',
                min: '165000',
                max: '210000',
                skills: ['Kubernetes', 'Terraform', 'AWS', 'Datadog', 'Go'],
                desc: 'Own 99.99% uptime and multi-region failover across zero-trust cloud infrastructure.',
              },
            ].map((template) => (
              <button
                key={template.title}
                type="button"
                onClick={() => {
                  setForm((prev) => ({
                    ...prev,
                    title: template.title,
                    company: template.company,
                    location: template.location,
                    jobType: template.type,
                    workMode: template.mode,
                    experienceLevel: template.exp,
                    salaryMin: template.min,
                    salaryMax: template.max,
                    skills: template.skills,
                    description: template.desc,
                    responsibilities: '• Architect resilient backend microservices\n• Conduct design system reviews and mentor junior engineers\n• Ship production features bi-weekly with CI/CD',
                    requirements: '• 5+ years building distributed US tech applications\n• Strong CS fundamentals and proficiency in cloud deployment',
                    benefits: '• 401(k) matching with 4% company contribution\n• Comprehensive US Health, Dental, and Vision\n• Flexible PTO & home office setup stipend',
                  }));
                }}
                className="text-xs px-3 py-1.5 rounded-xl bg-white hover:bg-blue-600 hover:text-white border border-slate-200 text-slate-800 font-bold transition-all shadow-xs"
              >
                + Import: {template.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
          {/* ── Main form ── */}
          <div>
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 className="card-title">Basic Information</h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input className="form-control" required placeholder="e.g. Senior React Developer" value={form.title} onChange={e => set('title', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input className="form-control" required placeholder="e.g. TechCorp" value={form.company} onChange={e => set('company', e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Company Logo URL (Optional)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  {form.companyLogo && !logoFailed ? (
                    <img
                      src={form.companyLogo}
                      alt={form.company || 'Company logo'}
                      style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'contain', border: '1px solid #e2e8f0', background: '#fff', padding: 3, flexShrink: 0 }}
                      onLoad={(e) => {
                        if (e.currentTarget.src.includes('google.com/s2/favicons') && e.currentTarget.naturalWidth <= 16) {
                          setLogoFailed(true);
                        }
                      }}
                      onError={() => setLogoFailed(true)}
                    />
                  ) : (
                    <div style={{ width: 38, height: 38, borderRadius: 8, border: '1px dashed #cbd5e1', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                      {(form.company || 'C').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <input
                    className="form-control"
                    placeholder="https://... or click Auto-fetch"
                    value={form.companyLogo}
                    onChange={e => {
                      setLogoFailed(false);
                      set('companyLogo', e.target.value);
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                    onClick={() => {
                      const url = getAutoLogoUrl(form.company);
                      if (url) {
                        setLogoFailed(false);
                        set('companyLogo', url);
                      }
                    }}
                  >
                    Auto-fetch
                  </button>
                </div>
                {logoFailed && form.companyLogo && (
                  <p style={{ fontSize: '0.72rem', color: '#d97706', marginTop: 4, marginBottom: 0 }}>
                    Could not find a logo for that domain — check the company spelling or paste a direct image URL.
                  </p>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Job Type *</label>
                  <select className="form-control" required value={form.jobType} onChange={e => set('jobType', e.target.value)}>
                    <option value="">Select type</option>
                    {JOB_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Work Mode *</label>
                  <select className="form-control" required value={form.workMode} onChange={e => set('workMode', e.target.value)}>
                    <option value="">Select mode</option>
                    {WORK_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level *</label>
                  <select className="form-control" required value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)}>
                    <option value="">Select level</option>
                    {EXP_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-control" required placeholder="e.g. San Francisco, CA or Remote" value={form.location} onChange={e => set('location', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="form-control" value={form.category} onChange={e => set('category', e.target.value)}>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id || c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 className="card-title">Job Description</h3>
              <div className="form-group">
                <label className="form-label">Overview *</label>
                <textarea className="form-control" rows={5} required placeholder="Describe the role and what the candidate will do..." value={form.description} onChange={e => set('description', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Key Responsibilities</label>
                <textarea className="form-control" rows={5} placeholder="List main responsibilities (one per line)..." value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Requirements</label>
                <textarea className="form-control" rows={5} placeholder="List requirements and qualifications..." value={form.requirements} onChange={e => set('requirements', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Benefits & Perks</label>
                <textarea className="form-control" rows={4} placeholder="List benefits offered..." value={form.benefits} onChange={e => set('benefits', e.target.value)} style={{ resize: 'vertical' }} />
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">Required Skills</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                {form.skills.map(skill => (
                  <span key={skill} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#e8f0fe', color: '#0d6efd', padding: '4px 10px', borderRadius: 9999, fontSize: '0.875rem' }}>
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#0d6efd', padding: 0, display: 'flex' }}><X size={12} /></button>
                  </span>
                ))}
                {form.skills.length === 0 && <p style={{ fontSize: '0.875rem', color: '#adb5bd' }}>No skills added yet.</p>}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input className="form-control" placeholder="Add required skill (press Enter)..." value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                <button type="button" onClick={addSkill} className="btn btn-outline btn-sm"><Plus size={15} /></button>
              </div>
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div>
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 className="card-title">Salary Range</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Min (USD)</label>
                  <input className="form-control" type="number" min={0} placeholder="80000" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Max (USD)</label>
                  <input className="form-control" type="number" min={0} placeholder="120000" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)} />
                </div>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#6c757d' }}>Leave blank to hide salary.</p>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 className="card-title">Visibility</h3>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '0.5rem', borderRadius: 6, border: `2px solid ${form.isFeatured ? '#0d6efd' : '#e9ecef'}`, background: form.isFeatured ? '#e8f0fe' : '#fff', transition: 'all 0.15s' }}>
                  <input type="checkbox" checked={form.isFeatured} onChange={e => set('isFeatured', e.target.checked)} style={{ accentColor: '#0d6efd', width: 16, height: 16 }} />
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', color: form.isFeatured ? '#0d6efd' : '#212529' }}>Featured Job</p>
                    <p style={{ fontSize: '0.75rem', color: '#6c757d' }}>Highlighted at the top of listings</p>
                  </div>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button type="submit" className="btn btn-primary" disabled={saving || saved} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                {saving
                  ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Saving…</>
                  : saved
                    ? <><CheckCircle size={15} /> Saved!</>
                    : <><Save size={15} /> {isEdit ? 'Update Job' : 'Publish Job'}</>
                }
              </button>
              <Link to="/employer/jobs" className="btn btn-light" style={{ textAlign: 'center' }}>Cancel</Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
