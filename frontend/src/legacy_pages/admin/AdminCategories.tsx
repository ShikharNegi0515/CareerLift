'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Edit, Trash2, Loader2, X, FolderTree,
  AlertCircle, Search, Briefcase, Tag,
} from 'lucide-react';
import api from '@/api/client';
import DeleteConfirmModal from '@/components/common/DeleteConfirmModal';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  jobCount?: number;
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit/Create Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', icon: '' });
  const [submitting, setSubmitting] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<Category[]>('/categories');
      setCategories(res.data);
    } catch (err: any) {
      console.error('Failed to load categories', err);
      setError(err.response?.data?.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', slug: '', description: '', icon: '' });
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({ name: cat.name, slug: cat.slug || '', description: cat.description || '', icon: cat.icon || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setSubmitting(true);
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, formData);
      } else {
        await api.post('/categories', formData);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/categories/${deleteTarget.id}`);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete category');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalJobs = useMemo(
    () => categories.reduce((acc, c) => acc + (c.jobCount || 0), 0),
    [categories]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(term) ||
        c.slug?.toLowerCase().includes(term) ||
        c.description?.toLowerCase().includes(term)
    );
  }, [categories, search]);

  const categoryMeta = deleteTarget
    ? [`Slug: ${deleteTarget.slug}`, `${deleteTarget.jobCount || 0} active jobs`].join('  ·  ')
    : '';

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete this category?"
        subtitle="All jobs in this category will lose their classification. This cannot be undone."
        itemName={deleteTarget?.name || ''}
        itemMeta={categoryMeta}
        chips={['Category entry', 'Classification on all linked jobs', 'Slug URL']}
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        accentFrom="#8b5cf6"
        accentTo="#6366f1"
      />

      {/* ── TOP KPI STRIP ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Categories</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{categories.length}</p>
            <span className="text-[11px] font-medium text-slate-500">Active job taxonomy</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
            <FolderTree size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Classified Jobs</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{totalJobs}</p>
            <span className="text-[11px] font-medium text-indigo-600">Across all categories</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Briefcase size={20} />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* ── MAIN CATEGORIES PANEL ── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#121224] tracking-tight">
              Job Categories
            </h1>
            <p className="text-xs text-[#474d6a] mt-0.5">
              Manage the job taxonomy used for listings and candidate search.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus size={14} /> Add Category
          </button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories by name, slug, or description..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs font-medium text-[#121224] placeholder:text-slate-400 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <Loader2 size={28} className="animate-spin text-[#00a7b5] mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">Loading categories...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center border border-slate-200/80 rounded-xl">
            <FolderTree size={32} className="text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">
              {categories.length === 0 ? 'No job categories defined yet.' : 'No categories match your search.'}
            </p>
          </div>
        ) : (
          <div className="border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Slug</th>
                    <th className="py-3.5 px-4">Active Jobs</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
                            <Tag size={14} />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-[#121224] block">{c.name}</span>
                            {c.description && (
                              <span className="text-[11px] text-[#474d6a] line-clamp-1">{c.description}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {c.slug}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-[#121224] font-bold text-[11px]">
                          {c.jobCount || 0} jobs
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            title="Edit"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#00a7b5] hover:border-teal-300 inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            title="Delete"
                            className="w-8 h-8 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#121224]">
                {editingCategory ? 'Edit Category' : 'New Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Frontend Development"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">
                  URL Slug (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. frontend-development"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-mono text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Short description of this category..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
