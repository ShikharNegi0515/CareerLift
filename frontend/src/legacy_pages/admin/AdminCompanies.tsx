'use client';

import { formatDate } from '@/utils/date';
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Building2, CheckCircle2, Clock, Eye, Trash2,
  Loader2, AlertCircle, ExternalLink, MapPin, Briefcase,
} from 'lucide-react';
import api from '@/api/client';
import DeleteConfirmModal from '@/components/common/DeleteConfirmModal';

export default function AdminCompanies() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/companies');
      setCompanies(res.data);
    } catch (err: any) {
      console.error('Failed to load companies', err);
      setError('Failed to load companies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const handleToggleVerification = async (id: string, currentStatus: boolean) => {
    try {
      setActionLoading(id);
      await api.put(`/admin/companies/${id}/verify`, { isVerified: !currentStatus });
      setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, isVerified: !currentStatus } : c)));
    } catch (err) {
      console.error('Failed to update verification', err);
    } finally {
      setActionLoading(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/admin/companies/${deleteTarget.id}`);
      setCompanies((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete company', err);
    } finally {
      setIsDeleting(false);
      setActionLoading(null);
    }
  };

  const counts = useMemo(() => {
    const verified = companies.filter((c) => !!c.isVerified).length;
    const pending = companies.length - verified;
    const totalJobs = companies.reduce((acc, c) => acc + (c.jobs?.length || 0), 0);
    return { all: companies.length, verified, pending, totalJobs };
  }, [companies]);

  const filtered = useMemo(() => companies.filter((c) => {
    if (statusFilter === 'verified' && !c.isVerified) return false;
    if (statusFilter === 'pending' && c.isVerified) return false;
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      c.name?.toLowerCase().includes(term) ||
      c.industry?.toLowerCase().includes(term) ||
      c.location?.toLowerCase().includes(term)
    );
  }), [companies, statusFilter, search]);

  const companyMeta = deleteTarget
    ? [deleteTarget.industry, deleteTarget.location, `${deleteTarget.jobs?.length || 0} active jobs`].filter(Boolean).join('  ·  ')
    : '';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 size={32} className="animate-spin text-[#00a7b5]" />
        <p className="text-xs font-semibold text-slate-500">Loading registered companies...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete this company?"
        itemName={deleteTarget?.name || ''}
        itemMeta={companyMeta}
        chips={['Company profile', 'All job listings', 'Employee accounts', 'Application history']}
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        accentFrom="#ef4444"
        accentTo="#f97316"
      />

      {/* ── TOP KPI STRIP ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Companies</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.all}</p>
            <span className="text-[11px] font-medium text-slate-500">Registered organizations</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
            <Building2 size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block">Verified</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.verified}</p>
            <span className="text-[11px] font-medium text-emerald-600">Trusted employers</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">Pending Review</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.pending}</p>
            <span className="text-[11px] font-medium text-slate-500">Awaiting verification</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Jobs</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.totalJobs}</p>
            <span className="text-[11px] font-medium text-indigo-600">Across all companies</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Briefcase size={20} />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* ── MAIN COMPANIES PANEL ── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#121224] tracking-tight">
              Registered Companies
            </h1>
            <p className="text-xs text-[#474d6a] mt-0.5">
              Manage registered employers and click status badges to verify or unverify profiles.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/80 self-start sm:self-auto">
            Showing <strong className="text-[#121224]">{filtered.length}</strong> of {companies.length}
          </span>
        </div>

        {/* Search & Verification Filter Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies by name, industry, or location..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs font-medium text-[#121224] placeholder:text-slate-400 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { key: 'all', label: 'All' },
              { key: 'verified', label: 'Verified' },
              { key: 'pending', label: 'Pending' },
            ] as const).map(({ key, label }) => {
              const active = statusFilter === key;
              const count = counts[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-teal-50 border-teal-500 text-teal-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>{label}</span>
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

        {/* Companies Table */}
        <div className="border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Company</th>
                  <th className="py-3.5 px-4">Industry</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Jobs</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const jobCount = c.jobs?.length || 0;
                  const isVerified = !!c.isVerified;
                  const isRowBusy = actionLoading === c.id;
                  const companyLogo = c.logo || c.logoUrl;
                  const companyInitial = (c.name || 'CO').replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || 'CO';

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden p-1">
                            {companyLogo ? (
                              <img
                                src={companyLogo}
                                alt={c.name}
                                className="w-full h-full object-contain rounded-lg"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                              />
                            ) : (
                              companyInitial
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#121224] truncate max-w-[200px]">{c.name}</div>
                            {c.website && (
                              <a
                                href={c.website.startsWith('http') ? c.website : `https://${c.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#00a7b5] hover:underline inline-flex items-center gap-1 mt-0.5 max-w-[200px] truncate"
                              >
                                <span className="truncate">{c.website.replace(/^https?:\/\//, '')}</span>
                                <ExternalLink size={10} className="shrink-0" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-[#474d6a] font-medium">{c.industry || '—'}</td>

                      <td className="py-3.5 px-4 text-[#474d6a]">
                        {c.location ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={11} className="text-slate-400 shrink-0" />
                            <span className="truncate max-w-[150px]">{c.location}</span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-[#121224] font-bold text-[11px]">
                          {jobCount}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleVerification(c.id, isVerified)}
                          disabled={isRowBusy}
                          title="Click to toggle verification"
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-50 ${
                            isVerified
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isVerified ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          {isVerified ? 'Verified' : 'Pending'}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {c.createdAt ? formatDate(c.createdAt) : '—'}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            to={`/companies/${c.slug || c.id}`}
                            title="View Public Profile"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#00a7b5] hover:border-teal-300 inline-flex items-center justify-center transition-colors"
                          >
                            <Eye size={13} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            disabled={isRowBusy}
                            title="Delete Company"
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
                    <td colSpan={7} className="py-12 text-center">
                      <Building2 size={32} className="mx-auto text-slate-300 mb-2" />
                      <p className="text-xs font-semibold text-slate-500">No companies found matching your filters.</p>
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
