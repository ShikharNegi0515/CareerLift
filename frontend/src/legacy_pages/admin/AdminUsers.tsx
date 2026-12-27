'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Users, UserCheck, Briefcase, ShieldAlert, Clock, Search,
  Download, Eye, Trash2, Edit2, CheckCircle2, AlertCircle,
  Loader2, Phone, Mail, Building, X, ChevronLeft, ChevronRight,
  Filter, Sparkles, Shield, AlertTriangle, FileText, ExternalLink
} from 'lucide-react';
import { UserRole } from '@/types';
import api from '@/api/client';
import { useAuth } from '@/store/auth';
import { formatDate } from '@/utils/date';

interface UserItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: string;
  seekerProfile?: {
    id?: string;
    headline?: string;
    phone?: string;
    location?: string;
  };
  resumes?: {
    id: string;
    fileName: string;
    fileUrl: string;
    fileSize: number;
    isDefault: boolean;
    createdAt: string;
  }[];
  employerProfile?: {
    id?: string;
    title?: string;
    company?: {
      id?: string;
      name?: string;
      location?: string;
    };
  };
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [verifiedFilter, setVerifiedFilter] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals / State
  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const isSuperAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get<UserItem[]>('/admin/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Failed to load users', err);
    } finally {
      setLoading(false);
    }
  };

  // Top Metrics Calculation
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const joinedToday = users.filter((u) => new Date(u.createdAt).getTime() >= startOfToday).length;
    const jobSeekers = users.filter((u) => u.role === UserRole.JOB_SEEKER).length;
    const recruiters = users.filter((u) => u.role === UserRole.EMPLOYER).length;
    const adminAccounts = users.filter(
      (u) => u.role === UserRole.ADMIN || u.role === UserRole.SUPER_ADMIN
    ).length;

    return { totalUsers, joinedToday, jobSeekers, recruiters, adminAccounts };
  }, [users]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    const now = new Date().getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    return users.filter((u) => {
      // Role filter
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;

      // Verification filter
      if (verifiedFilter === 'verified' && !u.isEmailVerified) return false;
      if (verifiedFilter === 'pending' && u.isEmailVerified) return false;

      // Date filter
      if (dateFilter !== 'all') {
        const userTime = new Date(u.createdAt).getTime();
        if (dateFilter === 'today' && now - userTime > oneDay) return false;
        if (dateFilter === 'week' && now - userTime > 7 * oneDay) return false;
        if (dateFilter === 'month' && now - userTime > 30 * oneDay) return false;
      }

      // Keyword Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
        const email = (u.email || '').toLowerCase();
        const company = (u.employerProfile?.company?.name || '').toLowerCase();
        const title = (
          u.seekerProfile?.headline ||
          u.employerProfile?.title ||
          ''
        ).toLowerCase();
        const phone = (u.seekerProfile?.phone || '').toLowerCase();

        if (
          !fullName.includes(q) &&
          !email.includes(q) &&
          !company.includes(q) &&
          !title.includes(q) &&
          !phone.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [users, roleFilter, verifiedFilter, dateFilter, search]);

  // Paginated Slices
  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  // Excel / CSV Export
  const downloadUsersCsv = () => {
    const headers = [
      'ID',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Role',
      'Designation / Headline',
      'Company Name',
      'Status',
      'Joined Date',
    ];

    // Formula Injection Sanitizer: Prepend single quote if field starts with =, +, -, @, or tab
    const sanitizeCsvField = (val: string) => {
      const clean = (val || '').replace(/"/g, '""');
      if (/^[=+\-@\t\r]/.test(clean)) {
        return `"'${clean}"`;
      }
      return `"${clean}"`;
    };

    const rows = filteredUsers.map((u) => [
      sanitizeCsvField(u.id),
      sanitizeCsvField(u.firstName),
      sanitizeCsvField(u.lastName),
      sanitizeCsvField(u.email),
      sanitizeCsvField(u.seekerProfile?.phone || ''),
      sanitizeCsvField(u.role),
      sanitizeCsvField(u.employerProfile?.title || u.seekerProfile?.headline || ''),
      sanitizeCsvField(u.employerProfile?.company?.name || ''),
      sanitizeCsvField(u.isEmailVerified ? 'Verified' : 'Pending'),
      sanitizeCsvField(new Date(u.createdAt).toISOString()),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pagaarusa_users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Role Update Handler
  const handleSaveRole = async () => {
    if (!editingUser || !selectedRole) return;
    setActionLoading(true);
    setMessage(null);
    try {
      await api.put(`/admin/users/${editingUser.id}/role`, { role: selectedRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === editingUser.id ? { ...u, role: selectedRole as UserRole } : u))
      );
      setMessage({ type: 'success', text: `Role updated to ${selectedRole} successfully.` });
      setEditingUser(null);
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to update user role.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Delete User Handler (opens custom confirmation modal)
  const handleDeleteUser = (u: UserItem) => {
    if (!isSuperAdmin) {
      setMessage({ type: 'error', text: 'Only Super Admin can delete users.' });
      return;
    }
    if (u.id === currentUser?.id) {
      setMessage({ type: 'error', text: 'You cannot delete your own account.' });
      return;
    }
    setDeletingUser(u);
  };

  const confirmDeleteUser = async () => {
    if (!deletingUser) return;
    setActionLoading(true);
    try {
      await api.delete(`/admin/users/${deletingUser.id}`);
      setUsers((prev) => prev.filter((item) => item.id !== deletingUser.id));
      setMessage({ type: 'success', text: 'User deleted successfully.' });
      setDeletingUser(null);
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to delete user.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  // Helper for Initials Avatar (strips parentheticals like "(Guest)" and non-letters)
  const getInitials = (firstName?: string, lastName?: string, email?: string) => {
    const cleanFirst = (firstName || '').replace(/\(.*?\)/g, '').replace(/[^a-zA-Z]/g, '');
    const cleanLast = (lastName || '').replace(/\(.*?\)/g, '').replace(/[^a-zA-Z]/g, '');
    if (cleanFirst && cleanLast) return `${cleanFirst[0]}${cleanLast[0]}`.toUpperCase();
    if (cleanFirst) return cleanFirst.slice(0, 2).toUpperCase();
    if (email) return email.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase() || 'U';
    return 'U';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-9 h-9 animate-spin text-[#00a7b5]" />
        <p className="text-sm font-bold text-slate-500">Loading User Directory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* ── TOP KPI SUMMARY STRIP (Prominent, High-Impact Cards) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* 1. Total Users */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Users
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#121224] tracking-tight">
              {stats.totalUsers}
            </div>
            <span className="text-[11px] font-medium text-slate-500">Registered accounts</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
        </div>

        {/* 2. Joined Today */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all flex items-center justify-between bg-gradient-to-br from-white via-white to-emerald-50/30">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Joined Today
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#121224] tracking-tight flex items-baseline gap-2">
              <span>{stats.joinedToday}</span>
              <span className="text-[11px] font-bold text-emerald-600">Live</span>
            </div>
            <span className="text-[11px] font-medium text-emerald-600/90">New signups in 24h</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Clock size={20} />
          </div>
        </div>

        {/* 3. Job Seekers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Job Seekers
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#121224] tracking-tight">
              {stats.jobSeekers}
            </div>
            <span className="text-[11px] font-medium text-teal-600">Active candidates</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <UserCheck size={20} />
          </div>
        </div>

        {/* 4. Recruiters */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Recruiters
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#121224] tracking-tight">
              {stats.recruiters}
            </div>
            <span className="text-[11px] font-medium text-indigo-600">Hiring accounts</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Briefcase size={20} />
          </div>
        </div>

        {/* 5. Admin Accounts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-md transition-all flex items-center justify-between col-span-2 sm:col-span-1">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Admin Accounts
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#121224] tracking-tight">
              {stats.adminAccounts}
            </div>
            <span className="text-[11px] font-medium text-rose-600">Console security</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ShieldAlert size={20} />
          </div>
        </div>
      </div>

      {/* ── ALERTS BANNER ── */}
      {message && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-bold ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="opacity-60 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── DIRECTORY HEADER & ACTIONS ── */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#121224] tracking-tight flex items-center gap-2">
              <span>Manage User Directory</span>
            </h1>
            <p className="text-xs text-[#474d6a] mt-0.5">
              Filter user segments, verify accounts, manage roles, or export user reports.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Download Users Excel button */}
            <button
              onClick={downloadUsersCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* ── MULTI-CRITERIA FILTERS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
          {/* Universal Search */}
          <div className="relative lg:col-span-2">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, email, company, title..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs font-semibold text-slate-900 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            />
          </div>

          {/* Date Filter */}
          <div>
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            >
              <option value="all">All Dates</option>
              <option value="today">Joined Today</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
            </select>
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            >
              <option value="all">All Roles</option>
              <option value={UserRole.JOB_SEEKER}>Job Seeker</option>
              <option value={UserRole.EMPLOYER}>Recruiter / Employer</option>
              <option value={UserRole.ADMIN}>Admin</option>
              <option value={UserRole.SUPER_ADMIN}>Super Admin</option>
            </select>
          </div>

          {/* Verification Filter */}
          <div>
            <select
              value={verifiedFilter}
              onChange={(e) => {
                setVerifiedFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            >
              <option value="all">All Statuses</option>
              <option value="verified">Verified Only</option>
              <option value="pending">Pending Verification</option>
            </select>
          </div>
        </div>

        {/* ── USERS TABLE ── */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-black uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">USER DETAILS</th>
                  <th className="py-3.5 px-4">STATUS</th>
                  <th className="py-3.5 px-4">ROLE</th>
                  <th className="py-3.5 px-4">JOINED DATE</th>
                  <th className="py-3.5 px-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-semibold">
                      No users match the selected filters.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((u) => {
                    const initials = getInitials(u.firstName, u.lastName, u.email);
                    const isEmployer = u.role === UserRole.EMPLOYER;
                    const company = u.employerProfile?.company?.name;
                    const title = isEmployer
                      ? u.employerProfile?.title || 'Recruiter'
                      : u.seekerProfile?.headline || 'Tech Candidate';
                    const phone = u.seekerProfile?.phone;

                    const isGuest = !isEmployer && `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase().includes('guest');
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                        {/* USER DETAILS */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-start gap-3">
                            {/* Circle Avatar Initials */}
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                                isEmployer
                                  ? 'bg-blue-100 text-blue-700'
                                  : isGuest
                                  ? 'bg-amber-100 text-amber-800'
                                  : u.role === UserRole.SUPER_ADMIN
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {initials}
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-[#121224] text-xs">
                                  {u.firstName || u.lastName ? `${u.firstName || ''} ${u.lastName || ''}`.trim() : 'Anonymous'}
                                </span>
                                {title && (
                                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                    {title}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                                <a
                                  href={`mailto:${u.email}`}
                                  className="hover:text-[#00a7b5] flex items-center gap-1"
                                >
                                  <Mail size={11} className="text-slate-400" />
                                  <span>{u.email}</span>
                                </a>

                                {phone && (
                                  <span className="flex items-center gap-1 text-slate-500 font-mono">
                                    <Phone size={11} className="text-slate-400" />
                                    <span>{phone}</span>
                                  </span>
                                )}
                              </div>

                              {isEmployer && company && (
                                <div className="pt-0.5">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-800 font-semibold text-[11px]">
                                    <Building size={11} className="text-blue-600 shrink-0" />
                                    <span>{company}</span>
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* STATUS */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              u.isEmailVerified
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                u.isEmailVerified ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                            />
                            {u.isEmailVerified ? 'Verified' : 'Pending'}
                          </span>
                        </td>

                        {/* ROLE */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wider border ${
                              u.role === UserRole.SUPER_ADMIN
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : u.role === UserRole.ADMIN
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : isEmployer
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : isGuest
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {u.role === UserRole.SUPER_ADMIN ? 'SUPER ADMIN' : isGuest ? 'GUEST SEEKER' : u.role.replace('_', ' ')}
                          </span>
                        </td>

                        {/* JOINED DATE */}
                        <td className="py-3.5 px-4 font-mono text-slate-600 font-medium">
                          {formatDate(u.createdAt)}
                        </td>

                        {/* ACTIONS (Like Screenshot) */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1 justify-end">
                            {/* View User Dossier */}
                            <button
                              onClick={() => setViewingUser(u)}
                              title="View details"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                            >
                              <Eye size={15} />
                            </button>

                            {/* Edit Role (Super Admin only) */}
                            {isSuperAdmin && u.role !== UserRole.SUPER_ADMIN && (
                              <button
                                onClick={() => {
                                  setEditingUser(u);
                                  setSelectedRole(u.role);
                                }}
                                title="Edit role"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              >
                                <Edit2 size={15} />
                              </button>
                            )}

                            {/* Delete User (Super Admin only) */}
                            {isSuperAdmin && u.role !== UserRole.SUPER_ADMIN && u.id !== currentUser?.id && (
                              <button
                                onClick={() => handleDeleteUser(u)}
                                title="Delete user"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── PAGINATION BAR ── */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-slate-500 font-medium">
              Showing{' '}
              <strong className="text-slate-900">
                {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
              </strong>{' '}
              to{' '}
              <strong className="text-slate-900">
                {Math.min(currentPage * pageSize, filteredUsers.length)}
              </strong>{' '}
              of <strong className="text-slate-900">{filteredUsers.length}</strong> users
            </div>

            <div className="flex items-center gap-2">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>

              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="px-2 font-bold text-slate-700 text-xs">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL: VIEW USER DOSSIER ── */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-lg rounded-3xl border border-slate-200 p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 font-black text-base flex items-center justify-center">
                  {getInitials(viewingUser.firstName, viewingUser.lastName, viewingUser.email)}
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-lg">
                    {viewingUser.firstName} {viewingUser.lastName}
                  </h3>
                  <span className="text-xs font-mono font-bold text-slate-400">ID: {viewingUser.id}</span>
                </div>
              </div>
              <button
                onClick={() => setViewingUser(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-slate-400 font-bold block">Email:</span>
                  <span className="font-semibold text-slate-800">{viewingUser.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Status:</span>
                  <span className="font-bold text-emerald-700">
                    {viewingUser.isEmailVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Role:</span>
                  <span className="font-bold text-slate-800 uppercase">{viewingUser.role}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Joined Date:</span>
                  <span className="font-semibold text-slate-800">{formatDate(viewingUser.createdAt)}</span>
                </div>
              </div>

              {viewingUser.role === UserRole.EMPLOYER && viewingUser.employerProfile && (
                <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-1.5">
                  <span className="text-indigo-900 font-black uppercase text-[10px] tracking-wider block">
                    Employer Information
                  </span>
                  <div>
                    <span className="text-slate-500 font-bold">Designation: </span>
                    <span className="font-semibold text-slate-800">
                      {viewingUser.employerProfile.title || 'Not specified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Company: </span>
                    <span className="font-semibold text-slate-800">
                      {viewingUser.employerProfile.company?.name || 'Unassigned'}
                    </span>
                  </div>
                </div>
              )}

              {viewingUser.role === UserRole.JOB_SEEKER && viewingUser.seekerProfile && (
                <div className="p-3 bg-teal-50/50 rounded-2xl border border-teal-100 space-y-1.5">
                  <span className="text-teal-900 font-black uppercase text-[10px] tracking-wider block">
                    Candidate Profile
                  </span>
                  <div>
                    <span className="text-slate-500 font-bold">Headline: </span>
                    <span className="font-semibold text-slate-800">
                      {viewingUser.seekerProfile.headline || 'Not specified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold">Phone: </span>
                    <span className="font-semibold text-slate-800">
                      {viewingUser.seekerProfile.phone || 'Not provided'}
                    </span>
                  </div>
                </div>
              )}

              {viewingUser.role === UserRole.JOB_SEEKER && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-slate-700 font-black uppercase text-[10px] tracking-wider block">
                    Resumes ({viewingUser.resumes?.length || 0})
                  </span>
                  {viewingUser.resumes && viewingUser.resumes.length > 0 ? (
                    <div className="space-y-1.5">
                      {viewingUser.resumes.map((r) => {
                        const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/api\/?$/, '');
                        const href = r.fileUrl?.startsWith('http') ? r.fileUrl : `${apiBase}${r.fileUrl?.startsWith('/') ? '' : '/'}${r.fileUrl}`;
                        const sizeKb = r.fileSize ? `${Math.max(1, Math.round(r.fileSize / 1024))} KB` : '';
                        return (
                          <div
                            key={r.id}
                            className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText size={14} className="text-[#00a7b5] shrink-0" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-800 truncate">{r.fileName}</span>
                                  {r.isDefault && (
                                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-teal-50 text-[#008b97] border border-teal-200">
                                      Default
                                    </span>
                                  )}
                                </div>
                                {sizeKb && <span className="text-[10px] text-slate-400">{sizeKb}</span>}
                              </div>
                            </div>
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00a7b5] hover:bg-[#008b97] text-white text-[11px] font-bold no-underline shrink-0 transition-colors"
                            >
                              View <ExternalLink size={11} />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic m-0">No resume uploaded yet.</p>
                  )}
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setViewingUser(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: EDIT USER ROLE ── */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-slate-900 text-base">Edit User Role</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Change the system access role for{' '}
              <strong className="text-slate-900">
                {editingUser.firstName} {editingUser.lastName}
              </strong>{' '}
              ({editingUser.email}):
            </p>

            <div className="space-y-2">
              {[
                { role: UserRole.JOB_SEEKER, label: 'Job Seeker (Candidate)' },
                { role: UserRole.EMPLOYER, label: 'Recruiter / Employer' },
                { role: UserRole.ADMIN, label: 'Administrator' },
              ].map((opt) => (
                <label
                  key={opt.role}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs font-bold cursor-pointer transition ${
                    selectedRole === opt.role
                      ? 'border-[#00a7b5] bg-teal-50/60 text-[#007f8a]'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span>{opt.label}</span>
                  <input
                    type="radio"
                    name="role"
                    value={opt.role}
                    checked={selectedRole === opt.role}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="accent-[#00a7b5]"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl text-slate-600 font-bold text-xs hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                disabled={actionLoading}
                onClick={handleSaveRole}
                className="px-5 py-2 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {actionLoading && <Loader2 size={14} className="animate-spin" />}
                <span>Save Role</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deletingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => !actionLoading && setDeletingUser(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Warm gradient header */}
            <div className="relative bg-gradient-to-br from-orange-50 via-rose-50/70 to-amber-50/50 px-6 pt-6 pb-5 border-b border-orange-100/60">
              <button
                disabled={actionLoading}
                onClick={() => setDeletingUser(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-white border border-orange-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
              >
                <X size={15} />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/25 mb-4">
                <AlertTriangle size={22} />
              </div>

              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                Delete this user account?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                This action is <span className="font-bold text-red-500">permanent</span> and cannot be reversed.
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* Target User Card */}
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/80 border border-slate-200 border-l-4 border-l-orange-500">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {getInitials(deletingUser.firstName, deletingUser.lastName, deletingUser.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {deletingUser.firstName} {deletingUser.lastName}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {deletingUser.email} &bull; {deletingUser.role.replace('_', ' ')}
                  </p>
                </div>
              </div>

              {/* Permanently Removes Pills */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Permanently Removes
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'User profile',
                    'Login credentials',
                    'Applications & resumes',
                    'Saved data & messages',
                  ].map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50/80 border border-red-100 text-xs font-medium text-red-600"
                    >
                      <span className="text-red-400 font-bold">&times;</span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  disabled={actionLoading}
                  onClick={() => setDeletingUser(null)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  disabled={actionLoading}
                  onClick={confirmDeleteUser}
                  className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/25 transition-all disabled:opacity-50"
                >
                  {actionLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Deleting…</span>
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} />
                      <span>Yes, Delete It</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
