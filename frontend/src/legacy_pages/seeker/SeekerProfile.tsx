'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  User,
  Plus,
  Save,
  X,
  MapPin,
  Phone,
  Globe,
  CheckCircle2,
  Link2,
  Loader2,
  AlertCircle,
  Sparkles,
  Briefcase,
  FileText,
  Mail,
  Code2,
  Circle,
} from 'lucide-react';
import api from '@/api/client';

const JOB_TYPE_MAP: Record<string, string> = {
  'Full Time': 'full_time',
  'Part Time': 'part_time',
  Contract: 'freelance',
  Internship: 'internship',
};
const JOB_TYPE_REVERSE: Record<string, string> = {
  full_time: 'Full Time',
  part_time: 'Part Time',
  freelance: 'Contract',
  internship: 'Internship',
};
const WORK_MODE_MAP: Record<string, string> = {
  Remote: 'remote',
  Hybrid: 'hybrid',
  'On-site': 'on_site',
};
const WORK_MODE_REVERSE: Record<string, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  on_site: 'On-site',
};

const defaultForm = {
  headline: '',
  bio: '',
  phone: '',
  location: '',
  website: '',
  linkedin: '',
  github: '',
  skills: [] as string[],
  preferredTypes: [] as string[],
  preferredModes: [] as string[],
};

export default function SeekerProfile() {
  const { user } = useAuth();

  const [form, setForm] = useState(defaultForm);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Profile completeness
  const completenessItems = [
    { label: 'Professional headline', done: !!form.headline.trim() },
    { label: 'Bio summary filled', done: !!form.bio.trim() },
    { label: '3+ skills added', done: form.skills.length >= 3 },
    { label: 'Location set', done: !!form.location.trim() },
    { label: 'LinkedIn URL added', done: !!form.linkedin.trim() },
  ];
  const completenessScore = Math.round(
    (completenessItems.filter((i) => i.done).length / completenessItems.length) * 100
  );

  // Fetch profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        const profile = res.data.profile;
        if (profile) {
          setForm({
            headline: profile.headline || '',
            bio: profile.bio || '',
            phone: profile.phone || '',
            location: profile.location || '',
            website: profile.website || '',
            linkedin: profile.linkedinUrl || '',
            github: profile.githubUrl || '',
            skills: Array.isArray(profile.skills) ? profile.skills : [],
            preferredTypes: Array.isArray(profile.preferredJobTypes)
              ? profile.preferredJobTypes.map((t: string) => JOB_TYPE_REVERSE[t] || t)
              : [],
            preferredModes: Array.isArray(profile.preferredWorkModes)
              ? profile.preferredWorkModes.map((m: string) => WORK_MODE_REVERSE[m] || m)
              : [],
          });
        }
      } catch (err) {
        console.error('Failed to load profile', err);
        setError('Could not load your profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSavedOk(false);
    setError(null);

    try {
      await api.put('/users/profile', {
        headline: form.headline,
        bio: form.bio,
        phone: form.phone,
        location: form.location,
        website: form.website,
        linkedinUrl: form.linkedin,
        githubUrl: form.github,
        skills: form.skills,
        preferredJobTypes: form.preferredTypes.map((t) => JOB_TYPE_MAP[t] || t),
        preferredWorkModes: form.preferredModes.map((m) => WORK_MODE_MAP[m] || m),
      });
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !form.skills.includes(trimmed)) {
      setForm({ ...form, skills: [...form.skills, trimmed] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) =>
    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const toggleType = (t: string) =>
    setForm({
      ...form,
      preferredTypes: form.preferredTypes.includes(t)
        ? form.preferredTypes.filter((x) => x !== t)
        : [...form.preferredTypes, t],
    });

  const toggleMode = (m: string) =>
    setForm({
      ...form,
      preferredModes: form.preferredModes.includes(m)
        ? form.preferredModes.filter((x) => x !== m)
        : [...form.preferredModes, m],
    });

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/40 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-teal-500/10';
  const labelClass = 'block text-xs font-semibold text-slate-700 mb-1.5';

  const scoreColor =
    completenessScore >= 80
      ? 'text-emerald-600'
      : completenessScore >= 50
        ? 'text-[#00a7b5]'
        : 'text-rose-500';
  const barColor =
    completenessScore >= 80
      ? 'bg-emerald-500'
      : completenessScore >= 50
        ? 'bg-gradient-to-r from-[#00a7b5] to-teal-500'
        : 'bg-rose-500';

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user?.email?.split('@')[0] || 'Job Seeker';
  const initials = `${user?.firstName?.[0] || user?.email?.[0] || 'U'}${user?.lastName?.[0] || ''}`.toUpperCase();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-500">
        <Loader2 size={28} className="animate-spin text-[#00a7b5]" />
        <p className="text-sm font-medium">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn max-w-6xl mx-auto pb-10">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight m-0">
            My Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1 m-0">
            Keep your details polished so recruiters can discover and shortlist you faster.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${savedOk
              ? 'bg-emerald-600 shadow-emerald-600/20'
              : 'bg-gradient-to-r from-[#00a7b5] to-[#008b97] hover:from-[#0097a4] hover:to-[#007c87] shadow-teal-500/25'
            }`}
        >
          {saving ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Saving...
            </>
          ) : savedOk ? (
            <>
              <CheckCircle2 size={16} /> Changes Saved
            </>
          ) : (
            <>
              <Save size={16} /> Save Changes
            </>
          )}
        </button>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          <AlertCircle size={17} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        {/* ── Left Column ── */}
        <div className="space-y-6">
          {/* Basic Information */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            {/* Subtle Profile Banner */}
            <div className="h-16 bg-gradient-to-r from-[#0F2A5E] via-[#0c4a6e] to-[#00a7b5]" />
            <div className="px-6 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-8 mb-6 relative z-10">
                <div className="relative shrink-0">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#00a7b5] to-[#007a85] text-white font-extrabold text-2xl flex items-center justify-center ring-4 ring-white shadow-md">
                      {initials}
                    </div>
                  )}
                  <span
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center"
                    title="Active Profile"
                  />
                </div>
                <div className="flex-1 min-w-0 pt-1 sm:pt-10 pb-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900 truncate m-0">
                      {displayName}
                    </h2>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-teal-50 text-[#008b97] border border-teal-200/60">
                      Job Seeker
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1 m-0">
                    <Mail size={13} className="text-slate-400" />
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-5">
                <div>
                  <label className={labelClass}>Professional Headline</label>
                  <div className="relative">
                    <Briefcase size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      className={inputClass}
                      value={form.headline}
                      onChange={(e) => setForm({ ...form, headline: e.target.value })}
                      placeholder="e.g. Senior React Developer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700 m-0">About / Bio</label>
                    <span className="text-[11px] text-slate-400">{form.bio.length} chars</span>
                  </div>
                  <textarea
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-teal-500/10 resize-y min-h-[110px]"
                    rows={4}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Share a brief summary of your experience, achievements, and what you're looking for next..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className={labelClass}>Phone Number</label>
                    <div className="relative">
                      <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        className={inputClass}
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Location</label>
                    <div className="relative">
                      <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        className={inputClass}
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="City, State or Country"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Links & Social Profiles */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                <Link2 size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">Online Presence</h3>
                <p className="text-xs text-slate-500 m-0">Add links to your portfolio and professional profiles.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Personal Website / Portfolio</label>
                <div className="relative">
                  <Globe size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={inputClass}
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://yoursite.com"
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>LinkedIn Profile</label>
                <div className="relative">
                  <Link2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={inputClass}
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/you"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>GitHub Profile</label>
                <div className="relative">
                  <Code2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    className={inputClass}
                    type="url"
                    value={form.github}
                    onChange={(e) => setForm({ ...form, github: e.target.value })}
                    placeholder="https://github.com/you"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 m-0">Skills & Expertise</h3>
                  <p className="text-xs text-slate-500 m-0">Add at least 5 skills to improve job matching.</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                {form.skills.length} added
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-4 min-h-[34px]">
              {form.skills.length === 0 ? (
                <p className="text-xs text-slate-400 italic m-0 py-1.5">
                  No skills added yet. Start typing below to add your first skill.
                </p>
              ) : (
                form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200/70 text-[#007a85] px-3 py-1 text-xs font-semibold"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 hover:bg-teal-200/60 text-teal-600 transition-colors cursor-pointer bg-transparent border-0 flex items-center"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))
              )}
            </div>

            <div className="flex gap-2">
              <input
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/40 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-teal-500/10"
                placeholder="Add a skill (e.g. React, Python, SQL)..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
              />
              <button
                type="button"
                onClick={addSkill}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-[#00a7b5] hover:text-[#00a7b5] text-slate-700 text-sm font-semibold transition-all cursor-pointer shrink-0"
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </section>

          {/* Job Preferences */}
          <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                <User size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 m-0">Job Preferences</h3>
                <p className="text-xs text-slate-500 m-0">Help us tailor recommendations to what you want.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>Preferred Job Types</label>
                <div className="flex flex-wrap gap-2">
                  {['Full Time', 'Part Time', 'Contract', 'Internship'].map((t) => {
                    const active = form.preferredTypes.includes(t);
                    return (
                      <button
                        type="button"
                        key={t}
                        onClick={() => toggleType(t)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${active
                            ? 'bg-teal-50 border-[#00a7b5] text-[#007a85] shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className={labelClass}>Preferred Work Mode</label>
                <div className="flex flex-wrap gap-2">
                  {['Remote', 'Hybrid', 'On-site'].map((m) => {
                    const active = form.preferredModes.includes(m);
                    return (
                      <button
                        type="button"
                        key={m}
                        onClick={() => toggleMode(m)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${active
                            ? 'bg-teal-50 border-[#00a7b5] text-[#007a85] shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ── Right Sticky Sidebar ── */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* Completeness Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 m-0">Profile Strength</h3>
              <span className={`text-xl font-extrabold tracking-tight ${scoreColor}`}>
                {completenessScore}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                style={{ width: `${completenessScore}%` }}
              />
            </div>

            <ul className="space-y-2.5 m-0 p-0 list-none">
              {completenessItems.map((item) => (
                <li
                  key={item.label}
                  className={`flex items-center gap-2.5 text-xs font-medium ${item.done ? 'text-slate-800' : 'text-slate-400'
                    }`}
                >
                  {item.done ? (
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  ) : (
                    <Circle size={16} className="text-slate-300 shrink-0" />
                  )}
                  <span className={item.done ? 'line-through decoration-slate-300 text-slate-500' : ''}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pro Tip Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#0F2A5E] to-[#007a85] p-6 text-white shadow-sm">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center mb-3.5">
              <Sparkles size={18} className="text-teal-200" />
            </div>
            <h3 className="text-sm font-bold text-white m-0 mb-1.5">Stand out to employers</h3>
            <p className="text-xs text-slate-200/90 leading-relaxed m-0 mb-4">
              Candidates with a clear bio, 5+ skills, and an uploaded resume receive{' '}
              <strong className="text-white">3x more views</strong> from hiring teams.
            </p>
            <Link
              to="/dashboard/resumes"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white no-underline transition-colors"
            >
              <FileText size={14} /> Manage Resumes
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
