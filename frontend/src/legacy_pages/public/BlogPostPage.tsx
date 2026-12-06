'use client';

import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, Tag, ArrowLeft, Loader2, AlertCircle, Eye, Share2, BookOpen } from 'lucide-react';
import api from '@/api/client';
import { formatDate } from '@/utils/date';
import SeoHead from '@/components/common/SeoHead';
import { buildArticleSchema, buildBreadcrumbSchema } from '@/utils/seoSchema';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  content: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  authorName?: string;
  views: number;
  createdAt: string;
}

// Curated photo pools matching the blog list page
const PHOTO_POOLS: Record<string, string[]> = {
  'Compensation & Offers': [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1543286386-713bdd548da4?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=600&fit=crop&auto=format',
  ],
  'Visa & Immigration': [
    'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1200&h=600&fit=crop&auto=format',
  ],
  'AI & Engineering': [
    'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&h=600&fit=crop&auto=format',
  ],
  'Career Growth': [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=1200&h=600&fit=crop&auto=format',
  ],
  'Tech Interviews': [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1565106430482-8f6e74349ca1?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1573495627361-d9b87960b12d?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&h=600&fit=crop&auto=format',
  ],
  'Career Advice': [
    'https://images.unsplash.com/photo-1543269665-7821e259cba7?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1531498860502-7c67cf519b9e?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1491975474562-1f4e30bc9468?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=1200&h=600&fit=crop&auto=format',
  ],
  Education: [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1491841651911-c44c30b94687?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200&h=600&fit=crop&auto=format',
    'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200&h=600&fit=crop&auto=format',
  ],
};

const DEFAULT_PHOTOS = [
  'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&h=600&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1200&h=600&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&h=600&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&h=600&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&h=600&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=600&fit=crop&auto=format',
];

function getPostPhoto(post: BlogPost): string {
  const pool = (post.category && PHOTO_POOLS[post.category]) ? PHOTO_POOLS[post.category] : DEFAULT_PHOTOS;
  const idx = (post.id || post.slug || '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 0xfffff, 0) % pool.length;
  return pool[idx];
}

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  'Compensation & Offers': { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  'Tech Interviews':       { bg: '#ede9fe', text: '#5b21b6', border: '#c4b5fd' },
  'Visa & Immigration':    { bg: '#dcfce7', text: '#166534', border: '#86efac' },
  'AI & Engineering':      { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd' },
  'Career Growth':         { bg: '#fce7f3', text: '#9d174d', border: '#f9a8d4' },
  'Remote Work':           { bg: '#f0f9ff', text: '#0c4a6e', border: '#7dd3fc' },
};

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchPost = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get<BlogPost>(`/blog/${slug}`);
        setPost(res.data);

        // Count 1 view per browser session (prevents SSR/StrictMode/refresh inflation)
        const viewKey = `viewed_blog_${slug}`;
        if (typeof window !== 'undefined' && !sessionStorage.getItem(viewKey)) {
          sessionStorage.setItem(viewKey, '1');
          api.post(`/blog/${slug}/view`).catch(() => {});
        }
      } catch (err: any) {
        setError(err.response?.status === 404 ? 'Article not found.' : 'Failed to load article.');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [slug]);

  const wordCount = post ? post.content.replace(/<[^>]*>/g, '').split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 220));

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 12, color: '#6b7280' }}>
        <Loader2 size={28} className="animate-spin" style={{ color: '#6366f1' }} />
        <span style={{ fontSize: '1rem', fontWeight: 500 }}>Loading article…</span>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16 }}>
        <AlertCircle size={48} style={{ color: '#ef4444' }} />
        <p style={{ fontWeight: 700, fontSize: '1.2rem', color: '#1f2937' }}>{error || 'Article not found.'}</p>
        <Link to="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.6rem 1.25rem', background: '#6366f1', color: '#fff', borderRadius: 10, fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Blog
        </Link>
      </div>
    );
  }

  const publishedDate = formatDate(post.createdAt);
  const catStyle = post.category ? (categoryColors[post.category] || { bg: '#f3f4f6', text: '#374151', border: '#d1d5db' }) : null;
  const initials = post.authorName ? post.authorName.split(' ').slice(0, 2).map(n => n[0]).join('') : '?';

  // Generate a consistent gradient avatar color based on author name
  const avatarColors = [
    ['#6366f1', '#8b5cf6'], ['#0ea5e9', '#06b6d4'], ['#10b981', '#059669'],
    ['#f59e0b', '#ef4444'], ['#ec4899', '#8b5cf6'], ['#14b8a6', '#0ea5e9'],
  ];
  const avatarColor = avatarColors[(post.authorName?.charCodeAt(0) || 0) % avatarColors.length];

  const blogSchema = [
    buildArticleSchema({
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      authorName: post.authorName,
      datePublished: post.createdAt,
      url: `/blog/${post.slug || post.id}`,
    }),
    buildBreadcrumbSchema([
      { name: 'Home', item: '/' },
      { name: 'Blog', item: '/blog' },
      { name: post.title, item: `/blog/${post.slug || post.id}` },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={post.title}
        description={post.excerpt || `${post.title} - CareerLift tech blog.`}
        canonicalPath={`/blog/${post.slug || post.id}`}
        ogType="article"
        schema={blogSchema}
        schemaId="blog-posting-schema"
      />
      <style>{`
        .blog-content { font-family: 'Georgia', 'Times New Roman', serif; }
        .blog-content h2 { font-family: 'Inter', sans-serif; font-size: 1.5rem; font-weight: 800; color: #111827; margin: 2.5rem 0 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid #e5e7eb; }
        .blog-content h3 { font-family: 'Inter', sans-serif; font-size: 1.2rem; font-weight: 700; color: #1f2937; margin: 2rem 0 0.75rem; }
        .blog-content h4 { font-family: 'Inter', sans-serif; font-size: 1rem; font-weight: 700; color: #374151; margin: 1.5rem 0 0.5rem; }
        .blog-content p { font-size: 1.08rem; line-height: 1.85; color: #374151; margin-bottom: 1.4rem; }
        .blog-content ul, .blog-content ol { padding-left: 1.5rem; margin-bottom: 1.4rem; }
        .blog-content li { font-size: 1.05rem; line-height: 1.8; color: #374151; margin-bottom: 0.5rem; }
        .blog-content strong { color: #111827; font-weight: 700; }
        .blog-content em { color: #4b5563; font-style: italic; }
        .blog-content blockquote { margin: 2rem 0; padding: 1.25rem 1.5rem; background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border-left: 4px solid #0ea5e9; border-radius: 0 12px 12px 0; font-style: italic; color: #0c4a6e; font-size: 1.08rem; line-height: 1.7; }
        .blog-content .highlight-box { background: linear-gradient(135deg, #f5f3ff, #ede9fe); border: 1px solid #c4b5fd; border-radius: 12px; padding: 1.25rem 1.5rem; margin: 1.5rem 0; }
        .blog-content .highlight-box strong { color: #5b21b6; }
        .blog-content code { background: #f3f4f6; color: #6366f1; padding: 0.15em 0.45em; border-radius: 5px; font-family: 'Fira Mono', monospace; font-size: 0.9em; }
        .blog-content table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; font-size: 0.95rem; }
        .blog-content th { background: #6366f1; color: #fff; padding: 0.75rem 1rem; text-align: left; font-family: 'Inter', sans-serif; font-weight: 700; font-size: 0.9rem; }
        .blog-content td { padding: 0.7rem 1rem; border-bottom: 1px solid #e5e7eb; color: #374151; }
        .blog-content tr:nth-child(even) td { background: #f9fafb; }
        .blog-content a { color: #6366f1; text-decoration: underline; }
        .toc-link { display: block; padding: 0.35rem 0.75rem; color: #4b5563; font-size: 0.88rem; border-radius: 6px; text-decoration: none; transition: all 0.15s; border-left: 2px solid transparent; }
        .toc-link:hover { background: #f0f9ff; color: #6366f1; border-left-color: #6366f1; }
        .share-btn { display: inline-flex; align-items: center; gap: 6px; padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.85rem; font-weight: 600; cursor: pointer; border: 1.5px solid; transition: all 0.2s; text-decoration: none; }
        .share-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
      `}</style>

      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0c4a6e 100%)',
        padding: '4rem 1.5rem 5rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(99,102,241,0.15) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(14,165,233,0.12) 0%, transparent 50%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 820, margin: '0 auto', position: 'relative' }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', textDecoration: 'none' }}>Home</Link>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>/</span>
            <Link to="/blog" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', textDecoration: 'none' }}>Blog</Link>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.8rem' }}>/</span>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem' }}>{post.category}</span>
          </div>

          {/* Category Badge */}
          {catStyle && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '0.3rem 0.9rem', borderRadius: 999, background: catStyle.bg, color: catStyle.text, border: `1px solid ${catStyle.border}`, fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '1.25rem' }}>
              <Tag size={11} />
              {post.category}
            </span>
          )}

          {/* Title */}
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 900, color: '#ffffff', lineHeight: 1.25, letterSpacing: '-0.02em', marginBottom: '1.5rem' }}>
            {post.title}
          </h1>

          {/* Meta row */}
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${avatarColor[0]}, ${avatarColor[1]})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0, border: '2px solid rgba(255,255,255,0.2)' }}>
                {initials}
              </div>
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.88rem', fontWeight: 600 }}>{post.authorName}</span>
            </div>
            <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.2)' }} />
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.6)', fontSize: '0.83rem' }}>
              <Calendar size={13} /> {publishedDate}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.6)', fontSize: '0.83rem' }}>
              <Clock size={13} /> {readTime} min read
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.6)', fontSize: '0.83rem' }}>
              <Eye size={13} /> {post.views.toLocaleString()} views
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ background: '#f8fafc', minHeight: '60vh', padding: '0 1rem 4rem' }}>
        <div style={{ maxWidth: 1060, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 280px', gap: '2.5rem', paddingTop: '2.5rem', alignItems: 'start' }}
          className="blog-layout">
          
          <style>{`
            @media (max-width: 900px) {
              .blog-layout { grid-template-columns: 1fr !important; }
              .blog-sidebar { display: none !important; }
            }
          `}</style>

          {/* Article Body */}
          <article style={{ background: '#ffffff', borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
            {/* Featured Article Image */}
            <div style={{ width: '100%', height: '360px', position: 'relative', overflow: 'hidden', background: '#e2e8f0' }}>
              <img
                src={getPostPhoto(post)}
                alt={post.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 60%)' }} />
              {post.category && (
                <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.5rem' }}>
                  <span style={{ padding: '0.35rem 0.85rem', borderRadius: 999, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.03em', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.2)' }}>
                    {post.category}
                  </span>
                </div>
              )}
            </div>

            {/* Excerpt / Lead */}
            {post.excerpt && (
              <div style={{ padding: '2rem 2.5rem 0' }}>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.15rem', lineHeight: 1.75, color: '#4b5563', fontWeight: 500, fontStyle: 'italic', borderLeft: '4px solid #6366f1', paddingLeft: '1.25rem', margin: 0 }}>
                  {post.excerpt}
                </p>
              </div>
            )}

            {/* Content */}
            <div
              className="blog-content"
              style={{ padding: '2rem 2.5rem 2.5rem' }}
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div style={{ padding: '1.5rem 2.5rem', borderTop: '1px solid #f1f5f9', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {post.tags.map((tag, i) => (
                  <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.3rem 0.8rem', background: '#f3f4f6', color: '#6b7280', borderRadius: 999, fontSize: '0.82rem', fontWeight: 600, fontFamily: 'Inter, sans-serif' }}>
                    <Tag size={10} /> {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Share bar */}
            <div style={{ padding: '1.5rem 2.5rem', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.88rem', fontWeight: 700, color: '#374151', marginRight: 4 }}>Share:</span>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer"
                className="share-btn" style={{ background: '#e7f0fd', color: '#1d9bf0', borderColor: '#bfdbfe' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.259 5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                Twitter / X
              </a>
              <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noopener noreferrer"
                className="share-btn" style={{ background: '#e8f4fd', color: '#0a66c2', borderColor: '#bfdbfe' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                LinkedIn
              </a>
              <button onClick={handleShare} className="share-btn" style={{ background: copied ? '#dcfce7' : '#f3f4f6', color: copied ? '#16a34a' : '#6b7280', borderColor: copied ? '#86efac' : '#e5e7eb', border: '1.5px solid' }}>
                <Share2 size={14} /> {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            {/* Author Box */}
            {post.authorName && (
              <div style={{ margin: '0 2.5rem 2.5rem', padding: '1.5rem', background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', borderRadius: 14, border: '1px solid #c4b5fd', display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: `linear-gradient(135deg, ${avatarColor[0]}, ${avatarColor[1]})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.2rem', flexShrink: 0, boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
                  {initials}
                </div>
                <div>
                  <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, color: '#1f2937', fontSize: '1rem', marginBottom: 3 }}>{post.authorName}</div>
                  <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', color: '#6366f1', fontWeight: 600, marginBottom: 8 }}>Career Advisor & Industry Expert · CareerLift</div>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
                    Helping tech professionals navigate compensation, career transitions, and growth with data-driven strategies and real-world experience.
                  </div>
                </div>
              </div>
            )}

            {/* Back to Blog */}
            <div style={{ padding: '0 2.5rem 2.5rem' }}>
              <Link to="/blog" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.65rem 1.25rem', background: '#f3f4f6', color: '#374151', borderRadius: 10, fontWeight: 600, textDecoration: 'none', fontSize: '0.9rem', fontFamily: 'Inter, sans-serif', border: '1px solid #e5e7eb', transition: 'all 0.2s' }}>
                <ArrowLeft size={15} /> Back to All Articles
              </Link>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="blog-sidebar" style={{ position: 'sticky', top: '1.5rem' }}>
            {/* Reading Progress */}
            <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: '1.25rem', border: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem' }}>
                <BookOpen size={16} style={{ color: '#6366f1' }} />
                <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.85rem', color: '#374151' }}>Article Info</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Read Time', value: `${readTime} min` },
                  { label: 'Word Count', value: `${wordCount.toLocaleString()} words` },
                  { label: 'Category', value: post.category || 'General' },
                  { label: 'Total Views', value: post.views.toLocaleString() },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8rem', color: '#9ca3af' }}>{item.label}</span>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', fontWeight: 700, color: '#374151' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 14, padding: '1.25rem', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', marginBottom: '1.25rem', border: '1px solid #f1f5f9' }}>
                <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: '0.85rem', color: '#374151', marginBottom: '0.75rem' }}>Topics</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {post.tags.map((tag, i) => (
                    <span key={i} style={{ padding: '0.25rem 0.65rem', background: '#f5f3ff', color: '#6366f1', borderRadius: 999, fontSize: '0.78rem', fontWeight: 600, fontFamily: 'Inter, sans-serif', border: '1px solid #ddd6fe' }}>{tag}</span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 14, padding: '1.5rem', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1rem', marginBottom: 6 }}>Find Your Next Role</div>
              <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.82rem', opacity: 0.85, marginBottom: '1.25rem', lineHeight: 1.5 }}>
                Browse thousands of tech jobs and negotiate the salary you deserve.
              </div>
              <Link to="/jobs" style={{ display: 'block', background: '#fff', color: '#6366f1', padding: '0.6rem', borderRadius: 8, fontWeight: 700, fontSize: '0.88rem', textDecoration: 'none', fontFamily: 'Inter, sans-serif' }}>
                Browse Jobs →
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
