'use client';

import { formatDate } from '@/utils/date';
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Building2, Trash2, Loader2, ExternalLink, MapPin,
  Mail, Briefcase, CheckCircle2, FileText, Archive, Eye,
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import api from '@/api/client';
import type { Job } from '@/types';
import DeleteConfirmModal from '@/components/common/DeleteConfirmModal';

export default function AdminJobs() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [actionId, setActionId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get<Job[]>('/admin/jobs');
      setJobs(res.data);
    } catch (err) {
      console.error('Failed to load admin jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      setActionId(id);
      await api.put(`/admin/jobs/${id}/status`, { status: newStatus });
      setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: newStatus as any } : j)));
    } catch (err) {
      console.error('Failed to update job status', err);
    } finally {
      setActionId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/admin/jobs/${deleteTarget.id}`);
      setJobs((prev) => prev.filter((j) => j.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete job', err);
    } finally {
      setIsDeleting(false);
      setActionId(null);
    }
  };

  const counts = useMemo(() => ({
    All: jobs.length,
    published: jobs.filter((j) => j.status === 'published').length,
    draft: jobs.filter((j) => j.status === 'draft').length,
    closed: jobs.filter((j) => j.status === 'closed').length,
    totalViews: jobs.reduce((acc, j) => acc + (j.viewCount || (j as any).viewsCount || 0), 0),
  }), [jobs]);

  const filtered = useMemo(() => jobs.filter((j) => {
    if (filter !== 'All' && j.status !== filter) return false;
    const term = search.trim().toLowerCase();
    if (!term) return true;
    const title = (j.title || '').toLowerCase();
    const company = (j.company?.name || '').toLowerCase();
    const poster = (j.posterEmail || '').toLowerCase();
    const loc = ((j as any).location || '').toLowerCase();
    return title.includes(term) || company.includes(term) || poster.includes(term) || loc.includes(term);
  }), [jobs, filter, search]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={32} className="animate-spin text-[#00a7b5]" />
        <p className="text-xs font-semibold text-slate-500">Loading job listings...</p>
      </div>
    );
  }

  const jobMeta = deleteTarget
    ? [
      deleteTarget.company?.name,
      (deleteTarget as any).location,
      formatDate(deleteTarget.createdAt),
      deleteTarget.status,
    ].filter(Boolean).join('  ·  ')
    : '';

  const colCount = isSuperAdmin ? 7 : 6;

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete this job posting?"
        itemName={deleteTarget?.title || ''}
        itemMeta={jobMeta}
        chips={['Job posting', 'All applications', 'View analytics', 'Candidate saves']}
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />

      {/* ── TOP KPI STRIP ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Jobs</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.All}</p>
            <span className="text-[11px] font-medium text-slate-500">All platform roles</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
            <Briefcase size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block">Published</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.published}</p>
            <span className="text-[11px] font-medium text-emerald-600">Live to candidates</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">Drafts</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.draft}</p>
            <span className="text-[11px] font-medium text-slate-500">Unpublished roles</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Closed</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.closed}</p>
            <span className="text-[11px] font-medium text-slate-500">Archived postings</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
            <Archive size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between col-span-2 sm:col-span-1">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Views</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.totalViews.toLocaleString()}</p>
            <span className="text-[11px] font-medium text-indigo-600">Across all listings</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Eye size={20} />
          </div>
        </div>
      </div>

      {/* ── MAIN JOBS PANEL ── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#121224] tracking-tight">
              Job Moderation &amp; Management
            </h1>
            <p className="text-xs text-[#474d6a] mt-0.5">
              Review all job postings across CareerLift, update status, or moderate listings.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/80 self-start sm:self-auto">
            Showing <strong className="text-[#121224]">{filtered.length}</strong> of {jobs.length}
          </span>
        </div>

        {/* Search & Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs by title, company, location, or poster email..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs font-medium text-[#121224] placeholder:text-slate-400 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'published', 'draft', 'closed'] as const).map((f) => {
              const active = filter === f;
              const count = counts[f];
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold capitalize transition-all cursor-pointer ${
                    active
                      ? 'bg-teal-50 border-teal-500 text-teal-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{f}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Jobs Table */}
        <div className="border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Job Title</th>
                  <th className="py-3.5 px-4">Company</th>
                  {isSuperAdmin && <th className="py-3.5 px-4">Posted By</th>}
                  <th className="py-3.5 px-4">Views</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Posted</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((j) => {
                  const companyName = j.company?.name || 'Independent';
                  const companyLogo = j.company?.logo || (j.company as any)?.logoUrl;
                  const companyInitial = companyName.trim().charAt(0).toUpperCase() || 'C';
                  const views = j.viewCount || (j as any).viewsCount || 0;
                  const busy = actionId === j.id;

                  return (
                    <tr key={j.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          to={`/jobs/${j.slug || j.id}`}
                          className="group inline-flex items-center gap-1.5 font-bold text-[#121224] hover:text-[#00a7b5] transition-colors"
                        >
                          <span className="truncate max-w-[260px]">{j.title}</span>
                          <ExternalLink size={12} className="text-slate-400 group-hover:text-[#00a7b5] shrink-0" />
                        </Link>
                        {(j as any).location && (
                          <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                            <MapPin size={10} />
                            <span>{(j as any).location}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-teal-700 font-bold text-[11px] flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                            {companyLogo ? (
                              <img
                                src={companyLogo}
                                alt={companyName}
                                className="w-full h-full object-contain rounded"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                              />
                            ) : (
                              companyInitial
                            )}
                          </div>
                          <span className="font-semibold text-[#474d6a] truncate max-w-[160px]">{companyName}</span>
                        </div>
                      </td>

                      {isSuperAdmin && (
                        <td className="py-3.5 px-4">
                          {j.posterEmail ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-700">
                              <Mail size={11} className="text-slate-400 shrink-0" />
                              <span className="truncate max-w-[180px]">{j.posterEmail}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Not available</span>
                          )}
                        </td>
                      )}

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-[#474d6a] font-semibold">
                          <Eye size={12} className="text-slate-400" />
                          {views}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${
                          j.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : j.status === 'draft'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            j.status === 'published'
                              ? 'bg-emerald-500'
                              : j.status === 'draft'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`} />
                          {j.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {formatDate(j.createdAt)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <select
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 focus:bg-white focus:border-[#00a7b5] outline-none cursor-pointer disabled:opacity-50"
                            value={j.status}
                            disabled={busy}
                            onChange={(e) => handleStatusChange(j.id, e.target.value)}
                          >
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="closed">Closed</option>
                          </select>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeleteTarget(j)}
                            title="Delete job"
                            className="w-8 h-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 inline-flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={colCount} className="py-12 text-center">
                      <Building2 size={32} className="mx-auto text-slate-300 mb-2" />
                      <p className="text-xs font-semibold text-slate-500">No jobs found matching your filters.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
