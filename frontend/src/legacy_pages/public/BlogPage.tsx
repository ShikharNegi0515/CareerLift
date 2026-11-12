'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '@/utils/date';
import {
  Search, Calendar, Clock, Tag, ChevronLeft, ChevronRight,
  ArrowRight, Loader2, BookOpen, Sparkles, TrendingUp,
  BookmarkCheck, Share2, Compass, ShieldCheck, Flame, Filter
} from 'lucide-react';
import api from '@/api/client';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt?: string;
  category?: string;
  authorName?: string;
  views: number;
  createdAt: string;
  status: string;
}

const PAGE_SIZE = 6;

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const res = await api.get<BlogPost[]>('/blog');
        setPosts(res.data);
      } catch (err) {
        console.error('Failed to load blog posts', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const readTime = (post: BlogPost) => {
    const words = (post.excerpt || post.title || '').split(' ').length;
    return `${Math.max(3, Math.ceil(words / 15))} min read`;
  };

  const categories = ['All', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))];

  const featured = posts[0];
  const listPosts = posts.slice(1);

  const filtered = listPosts.filter((p) => {
    if (keyword && !p.title.toLowerCase().includes(keyword.toLowerCase()) && !(p.excerpt || '').toLowerCase().includes(keyword.toLowerCase())) {
      return false;
    }
    if (selectedCategory !== 'All' && p.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-[#f8fcfe] py-8 sm:py-12 px-4 sm:px-6 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Header ── */}
        <div className="text-center max-w-3xl mx-auto space-y-3 pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00a7b5]/10 border border-[#00a7b5]/30 text-[#008b97] text-xs font-mono font-bold uppercase tracking-wider shadow-2xs">
            <Sparkles size={13} className="text-[#00a7b5]" />
            <span>US Tech Career Intelligence &amp; Playbooks</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Engineering Career <span className="bg-gradient-to-r from-[#00a7b5] to-blue-600 bg-clip-text text-transparent">Insights</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Tactical breakdowns on US compensation negotiations, H-1B visa sponsorships, staff promotion playbooks, and modern system design.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500">
            <Loader2 size={36} className="animate-spin mx-auto mb-3 text-[#00a7b5]" />
            <p className="text-sm font-bold">Loading career insights...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="py-20 text-center text-slate-500 bg-white rounded-3xl border border-slate-200">
            <BookOpen size={44} className="mx-auto mb-3 text-slate-400" />
            <p className="text-base font-bold text-slate-700">No blog posts published yet.</p>
          </div>
        ) : (
          <>
            {/* ── Featured Hero Article ── */}
            {featured && (
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#f0fbfb] to-[#e6f7f8] border-2 border-[#00a7b5]/30 shadow-md p-6 sm:p-10 group hover:border-[#00a7b5] transition-all">
                <div className="max-w-3xl space-y-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#00a7b5] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                      <Flame size={12} /> Featured Guide
                    </span>
                    {featured.category && (
                      <span className="px-3 py-1 rounded-full bg-white border border-[#00a7b5]/30 text-[#008b97] text-[11px] font-bold shadow-2xs">
                        {featured.category}
                      </span>
                    )}
                    <span className="text-xs text-slate-500 font-mono flex items-center gap-1 ml-auto">
                      <Clock size={13} className="text-[#00a7b5]" /> {readTime(featured)}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight group-hover:text-[#008b97] transition-colors">
                    <Link to={`/blog/${featured.slug}`}>
                      {featured.title}
                    </Link>
                  </h2>

                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed line-clamp-3">
                    {featured.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-2 flex-wrap gap-4">
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      {featured.authorName && (
                        <span className="font-bold text-slate-800">By {featured.authorName}</span>
                      )}
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <Calendar size={13} />
                        {formatDate(featured.createdAt)}
                      </span>
                    </div>

                    <Link
                      to={`/blog/${featured.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/20 group-hover:translate-x-1"
                    >
                      <span>Read Full Guide</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* ── Category Filter Pills & Search Bar ── */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat!);
                        setPage(1);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#00a7b5] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Search Box */}
              <div className="relative w-full md:w-72 shrink-0">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles or topics..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#00a7b5] focus:ring-4 focus:ring-[#00a7b5]/15 transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* ── Articles Grid & Sidebar Layout ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Articles Grid (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                {filtered.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500">
                    <p className="font-bold text-slate-700 text-base">No articles match your search.</p>
                    <button
                      onClick={() => {
                        setKeyword('');
                        setSelectedCategory('All');
                      }}
                      className="mt-3 text-xs font-bold text-[#00a7b5] hover:underline"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {paginated.map((post) => (
                      <Link
                        key={post.id}
                        to={`/blog/${post.slug}`}
                        className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-[#00a7b5]/50 transition-all flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            {post.category && (
                              <span className="px-2.5 py-1 rounded-full bg-[#00a7b5]/10 text-[#008b97] font-bold text-[10px] uppercase tracking-wider border border-[#00a7b5]/20">
                                {post.category}
                              </span>
                            )}
                            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                              <Clock size={12} /> {readTime(post)}
                            </span>
                          </div>

                          <h3 className="font-extrabold text-base text-slate-900 group-hover:text-[#008b97] transition-colors leading-snug mb-2">
                            {post.title}
                          </h3>

                          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-4">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                          <span className="font-medium truncate max-w-[150px]">
                            {post.authorName ? post.authorName : 'CareerLift Editorial'}
                          </span>
                          <span className="font-extrabold text-[#008b97] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                            Read <ArrowRight size={12} />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          p === page
                            ? 'bg-[#00a7b5] text-white shadow-xs'
                            : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Sidebar (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Popular Topics Widget */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
                    <TrendingUp size={16} className="text-[#00a7b5]" />
                    <span>Popular US Tech Playbooks</span>
                  </h4>

                  <div className="space-y-3">
                    {posts.slice(0, 4).map((p) => (
                      <Link
                        key={p.id}
                        to={`/blog/${p.slug}`}
                        className="block group"
                      >
                        <span className="text-xs font-bold text-slate-800 group-hover:text-[#008b97] transition-colors leading-snug line-clamp-2">
                          {p.title}
                        </span>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span>{p.category}</span>
                          <span>&bull;</span>
                          <span>{readTime(p)}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Salary Benchmark CTA Widget */}
                <div className="bg-gradient-to-br from-[#e6f7f8] via-white to-white rounded-3xl p-6 border border-[#b2e9ec] shadow-sm space-y-3">
                  <div className="w-8 h-8 rounded-xl bg-[#00a7b5] text-white flex items-center justify-center font-bold">
                    $
                  </div>
                  <h4 className="font-black text-base text-slate-900 leading-snug">
                    Benchmark Your Compensation
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Explore California and NYC mandatory disclosures with our interactive US Tech Salary &amp; Equity calculator.
                  </p>
                  <Link
                    to="/salaries"
                    className="inline-flex items-center gap-1.5 font-extrabold text-xs text-[#008b97] hover:text-[#006f79] pt-1 group"
                  >
                    <span>Open 2026 Salary Tool</span>
                    <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>

              </div>

            </div>
          </>
        )}

      </div>
    </div>
  );
}
