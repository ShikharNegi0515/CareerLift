'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '@/utils/date';
import {
  Search, Calendar, Clock, ChevronLeft, ChevronRight,
  ArrowRight, Loader2, BookOpen, Sparkles, TrendingUp,
  Flame, Eye, Rss, PenLine, Hash, GraduationCap,
  Briefcase, DollarSign, Globe, Cpu, Code2, Lightbulb,
  Trophy,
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

// ─── Curated real photo pools per category (direct Unsplash CDN) ─
// Each pool has 6 photos so different posts in the same category get variety.
const PHOTO_POOLS: Record<string, string[]> = {
  'Compensation & Offers': [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=450&fit=crop&auto=format',
  ],
  'Visa & Immigration': [
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=800&h=450&fit=crop&auto=format',
  ],
  'AI & Engineering': [
    'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&h=450&fit=crop&auto=format',
  ],
  'Career Growth': [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=800&h=450&fit=crop&auto=format',
  ],
  'Tech Interviews': [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1573495627361-d9b87960b12d?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=450&fit=crop&auto=format',
  ],
  'Career Advice': [
    'https://images.unsplash.com/photo-1543269665-7821e259cba7?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1531498860502-7c67cf519b9e?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1491975474562-1f4e30bc9468?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&h=450&fit=crop&auto=format',
  ],
  Education: [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1491841651911-c44c30b94687?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=450&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&h=450&fit=crop&auto=format',
  ],
};

const DEFAULT_PHOTOS = [
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=450&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&h=450&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=450&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=450&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=450&fit=crop&auto=format',
];

function getPostPhoto(post: BlogPost): string {
  const pool = (post.category && PHOTO_POOLS[post.category]) ? PHOTO_POOLS[post.category] : DEFAULT_PHOTOS;
  const idx = post.id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 0xfffff, 0) % pool.length;
  return pool[idx];
}

// ─── Category Config (matches actual DB categories) ─────────────
interface CatConfig {
  icon: React.ElementType;
  pill: string;
  fallbackGrad: string;
  orb1: string;
  orb2: string;
  iconBg: string;
  iconText: string;
}

const CATEGORY_CONFIG: Record<string, CatConfig> = {
  'Compensation & Offers': {
    icon: DollarSign,
    pill: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    fallbackGrad: 'from-emerald-900 via-teal-800 to-cyan-900',
    orb1: 'bg-emerald-400/30', orb2: 'bg-teal-400/20',
    iconBg: 'bg-emerald-400/20', iconText: 'text-emerald-200',
  },
  'Visa & Immigration': {
    icon: Globe,
    pill: 'bg-blue-100 text-blue-700 border-blue-200',
    fallbackGrad: 'from-blue-900 via-sky-800 to-indigo-900',
    orb1: 'bg-blue-400/30', orb2: 'bg-sky-400/20',
    iconBg: 'bg-blue-400/20', iconText: 'text-blue-200',
  },
  'AI & Engineering': {
    icon: Cpu,
    pill: 'bg-orange-100 text-orange-700 border-orange-200',
    fallbackGrad: 'from-orange-900 via-amber-800 to-rose-900',
    orb1: 'bg-orange-400/30', orb2: 'bg-amber-400/20',
    iconBg: 'bg-orange-400/20', iconText: 'text-orange-200',
  },
  'Career Growth': {
    icon: Trophy,
    pill: 'bg-violet-100 text-violet-700 border-violet-200',
    fallbackGrad: 'from-violet-900 via-purple-800 to-indigo-900',
    orb1: 'bg-violet-400/30', orb2: 'bg-purple-400/20',
    iconBg: 'bg-violet-400/20', iconText: 'text-violet-200',
  },
  'Tech Interviews': {
    icon: Code2,
    pill: 'bg-pink-100 text-pink-700 border-pink-200',
    fallbackGrad: 'from-pink-900 via-rose-800 to-purple-900',
    orb1: 'bg-pink-400/30', orb2: 'bg-rose-400/20',
    iconBg: 'bg-pink-400/20', iconText: 'text-pink-200',
  },
  'Career Advice': {
    icon: Lightbulb,
    pill: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    fallbackGrad: 'from-yellow-900 via-amber-800 to-orange-900',
    orb1: 'bg-yellow-400/30', orb2: 'bg-amber-400/20',
    iconBg: 'bg-yellow-400/20', iconText: 'text-yellow-200',
  },
  Education: {
    icon: GraduationCap,
    pill: 'bg-teal-100 text-teal-700 border-teal-200',
    fallbackGrad: 'from-teal-900 via-cyan-800 to-blue-900',
    orb1: 'bg-teal-400/30', orb2: 'bg-cyan-400/20',
    iconBg: 'bg-teal-400/20', iconText: 'text-teal-200',
  },
};

const DEFAULT_CFG: CatConfig = {
  icon: Briefcase,
  pill: 'bg-slate-100 text-slate-700 border-slate-200',
  fallbackGrad: 'from-slate-900 via-slate-700 to-blue-900',
  orb1: 'bg-slate-400/30', orb2: 'bg-blue-400/20',
  iconBg: 'bg-slate-400/20', iconText: 'text-slate-200',
};

function getCfg(cat?: string): CatConfig {
  if (!cat) return DEFAULT_CFG;
  if (CATEGORY_CONFIG[cat]) return CATEGORY_CONFIG[cat];
  const key = Object.keys(CATEGORY_CONFIG).find(k =>
    k.toLowerCase().includes(cat.toLowerCase()) || cat.toLowerCase().includes(k.toLowerCase())
  );
  return key ? CATEGORY_CONFIG[key] : DEFAULT_CFG;
}

function readTime(post: BlogPost): string {
  const words = (post.excerpt || post.title || '').split(' ').length;
  return `${Math.max(3, Math.ceil(words / 15))} min`;
}

// ─── Thumbnail with real Unsplash photo ───────────────────────────
function ArticleThumbnail({ post, size = 'card' }: { post: BlogPost; size?: 'hero' | 'card' | 'mini' }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const cfg = getCfg(post.category);
  const Icon = cfg.icon;

  if (size === 'mini') {
    return (
      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 relative bg-slate-100">
        {!error ? (
          <img
            src={getPostPhoto(post)}
            alt={post.title}
            className="w-full h-full object-cover"
            onError={() => setError(true)}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${cfg.fallbackGrad} flex items-center justify-center`}>
            <Icon size={22} className={cfg.iconText} />
          </div>
        )}
      </div>
    );
  }

  const heightClass = size === 'hero' ? 'h-64 sm:h-[340px]' : 'h-48';
  const roundedClass = size === 'card' ? 'rounded-t-2xl' : 'rounded-2xl';

  return (
    <div className={`w-full ${heightClass} ${roundedClass} overflow-hidden relative`}>
      {/* Skeleton while loading */}
      {!loaded && !error && (
        <div className={`absolute inset-0 bg-gradient-to-br ${cfg.fallbackGrad} animate-pulse`}>
          <div className="absolute inset-0 flex items-center justify-center opacity-30">
            <Icon size={size === 'hero' ? 48 : 32} className="text-white" />
          </div>
        </div>
      )}

      {/* Real photo */}
      {!error && (
        <img
          src={getPostPhoto(post)}
          alt={post.title}
          className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}

      {/* Gradient fallback */}
      {error && (
        <div className={`w-full h-full bg-gradient-to-br ${cfg.fallbackGrad} flex items-center justify-center`}>
          <div className={`w-16 h-16 rounded-2xl ${cfg.iconBg} border border-white/15 flex items-center justify-center`}>
            <Icon size={30} className={cfg.iconText} />
          </div>
        </div>
      )}

      {/* Dark overlay for text readability */}
      {!error && loaded && (
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/20 pointer-events-none" />
      )}

      {/* Category badge — top left */}
      {post.category && (
        <div className="absolute top-3 left-3 z-10">
          <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold border border-white/15">
            {post.category}
          </span>
        </div>
      )}

      {/* Read time — top right */}
      <div className="absolute top-3 right-3 z-10">
        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-[10px] font-bold border border-white/15">
          <Clock size={9} /> {readTime(post)}
        </span>
      </div>
    </div>
  );
}

// Author avatar (initials)
function AuthorAvatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const dim = size === 'sm' ? 'w-7 h-7 text-[10px]' : 'w-10 h-10 text-xs';
  return (
    <div className={`${dim} rounded-full bg-gradient-to-br from-[#00a7b5] to-blue-600 text-white font-black flex items-center justify-center shrink-0 shadow-sm`}>
      {initials}
    </div>
  );
}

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

  const categories = ['All', ...Array.from(new Set(posts.map(p => p.category).filter(Boolean))) as string[]];

  const featured = posts[0];
  const listPosts = posts.slice(1);

  const filtered = listPosts.filter(p => {
    if (keyword && !p.title.toLowerCase().includes(keyword.toLowerCase()) && !(p.excerpt || '').toLowerCase().includes(keyword.toLowerCase())) return false;
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCategoryChange = (cat: string) => { setSelectedCategory(cat); setPage(1); };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">

      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(0,167,181,0.07),transparent)]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-50 to-transparent rounded-full -translate-y-1/2 translate-x-1/3 opacity-70" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00a7b5]/10 border border-[#00a7b5]/25 text-[#008b97] text-[11px] font-bold uppercase tracking-widest mb-5">
            <Rss size={12} className="text-[#00a7b5]" />
            CareerLift Editorial · US Tech Insights
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Engineering Career{' '}
            <span className="bg-gradient-to-r from-[#00a7b5] via-teal-500 to-blue-600 bg-clip-text text-transparent">
              Intelligence
            </span>
          </h1>
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8">
            Tactical playbooks on US compensation, H-1B sponsorships, staff-level promotions, and system design interviews.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-xs">
              <PenLine size={12} className="text-[#00a7b5]" /> {posts.length} Articles
            </span>
            <span className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-xs">
              <TrendingUp size={12} className="text-emerald-500" /> Updated Weekly
            </span>
            <span className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-xs">
              <Sparkles size={12} className="text-blue-500" /> Expert-Curated
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">

        {loading ? (
          /* ── Loading skeletons ── */
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden animate-pulse">
              <div className="grid grid-cols-1 md:grid-cols-2">
                <div className="bg-slate-200 h-72" />
                <div className="p-8 space-y-4">
                  <div className="h-4 bg-slate-200 rounded w-24" />
                  <div className="h-8 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                  <div className="h-4 bg-slate-200 rounded w-5/6" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
                  <div className="bg-slate-200 h-44" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-slate-200 rounded w-20" />
                    <div className="h-5 bg-slate-200 rounded w-full" />
                    <div className="h-5 bg-slate-200 rounded w-4/5" />
                    <div className="h-3 bg-slate-200 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        ) : posts.length === 0 ? (
          <div className="py-32 text-center bg-white rounded-3xl border border-slate-200 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <BookOpen size={28} className="text-slate-400" />
            </div>
            <p className="text-base font-black text-slate-700 mb-1">No articles published yet</p>
            <p className="text-sm text-slate-400">Check back soon — new content drops weekly.</p>
          </div>

        ) : (
          <>
            {/* ── Featured Hero Article ── */}
            {featured && (
              <Link to={`/blog/${featured.slug}`} className="group block">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    {/* Left — Real Photo */}
                    <div className="relative min-h-[260px] md:min-h-[380px]">
                      <ArticleThumbnail post={featured} size="hero" />
                      {/* Featured badge overlaid */}
                      <div className="absolute top-4 left-4 z-20">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00a7b5] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-md">
                          <Flame size={11} /> Featured Guide
                        </span>
                      </div>
                    </div>

                    {/* Right — Content */}
                    <div className="p-7 sm:p-9 flex flex-col justify-between gap-5">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          {featured.category && (() => {
                            const cfg = getCfg(featured.category);
                            const Icon = cfg.icon;
                            return (
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${cfg.pill}`}>
                                <Icon size={11} /> {featured.category}
                              </span>
                            );
                          })()}
                          {featured.views > 0 && (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono ml-auto">
                              <Eye size={11} /> {featured.views.toLocaleString()} views
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight group-hover:text-[#008b97] transition-colors">
                          {featured.title}
                        </h2>

                        {featured.excerpt && (
                          <p className="text-sm text-slate-500 leading-relaxed line-clamp-3">
                            {featured.excerpt}
                          </p>
                        )}
                      </div>

                      <div className="space-y-5">
                        <div className="flex items-center gap-3">
                          <AuthorAvatar name={featured.authorName || 'CL'} size="md" />
                          <div>
                            <p className="text-sm font-black text-slate-800">{featured.authorName || 'CareerLift Editorial'}</p>
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                              <Calendar size={10} /> {formatDate(featured.createdAt)}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00a7b5] text-white text-xs font-extrabold hover:bg-[#009aa7] transition-all shadow-sm w-fit">
                          Read Full Guide <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* ── Search + Filters ── */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={keyword}
                  onChange={e => { setKeyword(e.target.value); setPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/30 focus:border-[#00a7b5] shadow-xs transition-all"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {categories.map(cat => {
                  const cfg = cat === 'All' ? DEFAULT_CFG : getCfg(cat);
                  const Icon = cat === 'All' ? Hash : cfg.icon;
                  const active = selectedCategory === cat;
                  return (
                    <button key={cat} onClick={() => handleCategoryChange(cat)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active ? 'bg-[#00a7b5] text-white border-[#00a7b5] shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}>
                      <Icon size={12} /> {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Main Grid + Sidebar ── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              {/* Article Grid */}
              <div className="lg:col-span-8">
                {paginated.length === 0 ? (
                  <div className="py-20 text-center bg-white rounded-3xl border border-slate-200">
                    <Search size={32} className="mx-auto mb-3 text-slate-300" />
                    <p className="text-sm font-bold text-slate-500">No articles match your search.</p>
                    <button onClick={() => { setKeyword(''); setSelectedCategory('All'); }}
                      className="mt-3 text-xs font-bold text-[#00a7b5] hover:underline cursor-pointer">
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {paginated.map(post => {
                      const cfg = getCfg(post.category);
                      const Icon = cfg.icon;
                      return (
                        <Link key={post.id} to={`/blog/${post.slug}`} className="group block h-full">
                          <article className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-lg hover:border-slate-300 overflow-hidden transition-all duration-300 h-full flex flex-col">
                            {/* Real Photo Thumbnail */}
                            <div className="relative overflow-hidden">
                              <div className="group-hover:scale-105 transition-transform duration-500">
                                <ArticleThumbnail post={post} size="card" />
                              </div>
                            </div>

                            {/* Card body */}
                            <div className="p-5 flex flex-col flex-1 gap-3">
                              {post.category && (
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border w-fit ${cfg.pill}`}>
                                  <Icon size={10} /> {post.category}
                                </span>
                              )}

                              <h3 className="text-base font-black text-slate-900 leading-snug group-hover:text-[#008b97] transition-colors line-clamp-2 flex-1">
                                {post.title}
                              </h3>

                              {post.excerpt && (
                                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                  {post.excerpt}
                                </p>
                              )}

                              <div className="flex items-center justify-between pt-2 mt-auto border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                  <AuthorAvatar name={post.authorName || 'CL'} />
                                  <div>
                                    <span className="text-[11px] font-bold text-slate-700 block leading-tight">
                                      {post.authorName || 'CareerLift'}
                                    </span>
                                    <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                                      <Calendar size={9} /> {formatDate(post.createdAt)}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {post.views > 0 && (
                                    <span className="text-[10px] text-slate-400 flex items-center gap-0.5 font-mono">
                                      <Eye size={10} /> {post.views.toLocaleString()}
                                    </span>
                                  )}
                                  <span className="text-[11px] font-extrabold text-[#00a7b5] flex items-center gap-1 group-hover:gap-1.5 transition-all">
                                    Read <ArrowRight size={11} />
                                  </span>
                                </div>
                              </div>
                            </div>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-6">
                    <button onClick={() => setPage(page - 1)} disabled={page === 1}
                      className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-600 shadow-xs transition-all cursor-pointer">
                      <ChevronLeft size={16} />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs ${p === page ? 'bg-[#00a7b5] text-white border border-[#00a7b5]' : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-700'}`}>
                        {p}
                      </button>
                    ))}
                    <button onClick={() => setPage(page + 1)} disabled={page === totalPages}
                      className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-600 shadow-xs transition-all cursor-pointer">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* ── Sidebar ── */}
              <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">

                {/* Top Playbooks with thumbnails */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <div className="w-7 h-7 rounded-lg bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                      <TrendingUp size={14} />
                    </div>
                    <h4 className="font-black text-sm text-slate-900">Top Playbooks</h4>
                  </div>
                  <div className="space-y-3.5">
                    {posts.slice(0, 5).map(p => {
                      const cfg = getCfg(p.category);
                      return (
                        <Link key={p.id} to={`/blog/${p.slug}`} className="flex items-center gap-3 group">
                          <ArticleThumbnail post={p} size="mini" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-800 group-hover:text-[#008b97] transition-colors line-clamp-2 leading-snug">
                              {p.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-1">
                              {p.category && (
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border-0 ${cfg.pill}`}>
                                  {p.category}
                                </span>
                              )}
                              <span className="text-[10px] text-slate-400 font-mono flex items-center gap-0.5">
                                <Clock size={9} /> {readTime(p)}
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Salary CTA */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-5 shadow-sm">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#00a7b5]/25 rounded-full blur-2xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                  <div className="relative space-y-3">
                    <div className="w-9 h-9 rounded-xl bg-[#00a7b5] text-white flex items-center justify-center font-black text-lg">$</div>
                    <h4 className="font-black text-sm text-white leading-snug">Know Your Market Rate</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Compare Meta vs Stripe vs Google salaries with our interactive 2026 US Tech Compensation tool.
                    </p>
                    <Link to="/salaries"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00a7b5] text-white text-xs font-extrabold hover:bg-[#009aa7] transition-all mt-1">
                      Open Salary Calculator <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>

                {/* Categories */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Hash size={14} />
                    </div>
                    <h4 className="font-black text-sm text-slate-900">Browse Categories</h4>
                  </div>
                  <div className="space-y-1.5">
                    {categories.filter(c => c !== 'All').map(cat => {
                      const cfg = getCfg(cat);
                      const Icon = cfg.icon;
                      const count = posts.filter(p => p.category === cat).length;
                      return (
                        <button key={cat} onClick={() => handleCategoryChange(cat)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            selectedCategory === cat ? `${cfg.pill} border` : 'bg-slate-50 text-slate-600 border-transparent hover:border-slate-200'
                          }`}>
                          <span className="flex items-center gap-2"><Icon size={12} /> {cat}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${selectedCategory === cat ? 'bg-white/60' : 'bg-slate-200 text-slate-500'}`}>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
