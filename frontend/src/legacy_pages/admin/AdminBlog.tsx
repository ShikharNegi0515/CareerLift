'use client';

import { formatDate } from '@/utils/date';
import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Edit, Trash2, Eye, Loader2, X, AlertCircle,
  BookOpen, Search, CheckCircle2, FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '@/api/client';
import DeleteConfirmModal from '@/components/common/DeleteConfirmModal';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  category?: string;
  status: 'draft' | 'published' | 'archived';
  authorName?: string;
  views: number;
  createdAt: string;
}

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit/Create Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState({
    title: '', slug: '', category: '', excerpt: '', content: '',
    status: 'published' as 'draft' | 'published' | 'archived',
  });
  const [submitting, setSubmitting] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<BlogPost[]>('/blog/admin/all');
      setPosts(res.data);
    } catch (err: any) {
      console.error('Failed to load blog posts', err);
      setError(err.response?.data?.message || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const openCreateModal = () => {
    setEditingPost(null);
    setFormData({ title: '', slug: '', category: 'Career Advice', excerpt: '', content: '', status: 'published' });
    setModalOpen(true);
  };

  const openEditModal = (p: BlogPost) => {
    setEditingPost(p);
    setFormData({ title: p.title, slug: p.slug, category: p.category || '', excerpt: p.excerpt || '', content: p.content, status: p.status });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;
    setSubmitting(true);
    try {
      if (editingPost) {
        await api.put(`/blog/${editingPost.id}`, formData);
      } else {
        await api.post('/blog', formData);
      }
      setModalOpen(false);
      fetchPosts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save post');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/blog/${deleteTarget.id}`);
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete post');
    } finally {
      setIsDeleting(false);
    }
  };

  const counts = useMemo(() => ({
    all: posts.length,
    published: posts.filter((p) => p.status === 'published').length,
    draft: posts.filter((p) => p.status === 'draft').length,
    archived: posts.filter((p) => p.status === 'archived').length,
    totalViews: posts.reduce((acc, p) => acc + (p.views || 0), 0),
  }), [posts]);

  const filtered = useMemo(() => posts.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      p.title?.toLowerCase().includes(term) ||
      p.category?.toLowerCase().includes(term) ||
      p.authorName?.toLowerCase().includes(term)
    );
  }), [posts, statusFilter, search]);

  const blogMeta = deleteTarget
    ? [`By ${deleteTarget.authorName || 'Admin'}`, deleteTarget.category || 'General', `${deleteTarget.views || 0} views`, formatDate(deleteTarget.createdAt)].join('  ·  ')
    : '';

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete this article?"
        subtitle="The post will be permanently removed from the blog. This cannot be undone."
        itemName={deleteTarget?.title || ''}
        itemMeta={blogMeta}
        chips={['Blog article', 'SEO slug', 'View count data', 'Reader comments']}
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        accentFrom="#0ea5e9"
        accentTo="#6366f1"
      />

      {/* ── TOP KPI STRIP ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Articles</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.all}</p>
            <span className="text-[11px] font-medium text-slate-500">Blog &amp; SEO guides</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center shrink-0">
            <BookOpen size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block">Published</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.published}</p>
            <span className="text-[11px] font-medium text-emerald-600">Live to readers</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block">Drafts</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.draft}</p>
            <span className="text-[11px] font-medium text-slate-500">In progress</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Total Views</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#121224] mt-1">{counts.totalViews.toLocaleString()}</p>
            <span className="text-[11px] font-medium text-indigo-600">Organic readership</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Eye size={20} />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* ── MAIN BLOG PANEL ── */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#121224] tracking-tight">
              Blog Content
            </h1>
            <p className="text-xs text-[#474d6a] mt-0.5">
              Publish career articles, industry guides, and SEO resources.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus size={14} /> New Post
          </button>
        </div>

        {/* Search & Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles by title, category, or author..."
              className="w-full bg-slate-50/80 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2 text-xs font-medium text-[#121224] placeholder:text-slate-400 focus:bg-white focus:border-[#00a7b5] outline-none transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { key: 'all', label: 'All' },
              { key: 'published', label: 'Published' },
              { key: 'draft', label: 'Draft' },
              { key: 'archived', label: 'Archived' },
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

        {loading ? (
          <div className="py-12 text-center">
            <Loader2 size={28} className="animate-spin text-[#00a7b5] mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">Loading articles...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center border border-slate-200/80 rounded-xl">
            <BookOpen size={32} className="text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">
              {posts.length === 0 ? 'No blog posts found.' : 'No articles match your filters.'}
            </p>
          </div>
        ) : (
          <div className="border border-slate-200/90 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Article</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Views</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[#121224]">{p.title}</div>
                        <div className="text-[11px] text-[#474d6a] mt-0.5">
                          By {p.authorName || 'Admin'} · {formatDate(p.createdAt)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#474d6a] text-[11px] font-semibold">
                          {p.category || 'General'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${
                          p.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : p.status === 'draft'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            p.status === 'published'
                              ? 'bg-emerald-500'
                              : p.status === 'draft'
                              ? 'bg-amber-500'
                              : 'bg-slate-400'
                          }`} />
                          {p.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-[#474d6a] font-semibold">
                          <Eye size={12} className="text-slate-400" />
                          {p.views || 0}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            to={`/blog/${p.slug}`}
                            target="_blank"
                            title="View Public Article"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#00a7b5] hover:border-teal-300 inline-flex items-center justify-center transition-colors"
                          >
                            <Eye size={13} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            title="Edit"
                            className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#00a7b5] hover:border-teal-300 inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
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
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#121224]">
                {editingPost ? 'Edit Article' : 'New Article'}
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
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">Article Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Navigating Technical Interviews"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">Category</label>
                  <input
                    type="text"
                    placeholder="e.g. Career Advice"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition cursor-pointer"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">Short Excerpt</label>
                <textarea
                  rows={2}
                  placeholder="Brief preview of this article..."
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#121224] focus:bg-white focus:border-[#00a7b5] outline-none transition resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#474d6a] mb-1.5">Article Content *</label>
                <textarea
                  rows={7}
                  required
                  placeholder="Write your article body here..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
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
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : editingPost ? 'Update' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
