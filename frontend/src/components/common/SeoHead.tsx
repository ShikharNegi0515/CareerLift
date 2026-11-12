'use client';

import { useEffect } from 'react';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  schema?: Record<string, any> | Array<Record<string, any>>;
  schemaId?: string;
}

const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://careerlift.com').replace(/\/$/, '');
const DEFAULT_TITLE = 'CareerLift - Modern Job Portal & Career Platform';
const DEFAULT_DESC = 'Discover high-paying US tech jobs, AI roles, and remote engineering positions. Transparent salaries, direct hiring manager applications, and ATS resume intelligence.';
const DEFAULT_IMAGE = `${SITE_URL}/images/hero_pro_bg.jpg`;

/**
 * SeoHead Component
 * Manages document title, meta tags (description, keywords, canonical, OG/Twitter),
 * and JSON-LD structured data on a per-page level.
 */
export default function SeoHead({
  title,
  description = DEFAULT_DESC,
  keywords,
  canonicalPath,
  ogType = 'website',
  ogImage = DEFAULT_IMAGE,
  schema,
  schemaId = 'google-json-ld',
}: SeoHeadProps) {
  useEffect(() => {
    // 1. Title
    const formattedTitle = title ? (title.includes('CareerLift') ? title : `${title} | CareerLift`) : DEFAULT_TITLE;
    document.title = formattedTitle;

    // Helper to set or update meta tag
    const setMeta = (nameOrProp: 'name' | 'property', key: string, content: string) => {
      let meta = document.querySelector(`meta[${nameOrProp}="${key}"]`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(nameOrProp, key);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // 2. Standard Meta Tags
    setMeta('name', 'description', description);
    if (keywords) {
      setMeta('name', 'keywords', keywords);
    }

    // 3. Canonical Link Tag
    const fullCanonicalUrl = canonicalPath
      ? (canonicalPath.startsWith('http') ? canonicalPath : `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`)
      : window.location.href.split('?')[0];

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = fullCanonicalUrl;

    // 4. Open Graph Meta Tags (Social Media & AI Search Previews)
    setMeta('property', 'og:title', formattedTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', fullCanonicalUrl);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:image', ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`);

    // 5. Twitter Card Meta Tags
    setMeta('name', 'twitter:title', formattedTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`);

    // 6. JSON-LD Schema (Structured Data)
    if (schema) {
      let scriptTag = document.getElementById(schemaId) as HTMLScriptElement | null;
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = schemaId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      try {
        scriptTag.textContent = JSON.stringify(schema);
      } catch (e) {
        console.error('Failed to stringify SEO Schema:', e);
      }
    }

    return () => {
      // Clean up specific schema tag on unmount if needed
      if (schemaId) {
        const el = document.getElementById(schemaId);
        if (el) el.remove();
      }
    };
  }, [title, description, keywords, canonicalPath, ogType, ogImage, schema, schemaId]);

  return null;
}

