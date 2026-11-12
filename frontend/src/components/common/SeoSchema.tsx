'use client';

import { useEffect } from 'react';

interface SeoSchemaProps {
  schema: Record<string, any> | Array<Record<string, any>>;
  id?: string;
}

/**
 * SeoSchema Component
 * Dynamically injects JSON-LD Structured Data into <head>
 * for Google Rich Snippets (JobPosting, Organization, BreadcrumbList, FAQPage)
 * and enables fast Google indexing & AEO/GEO engine discovery.
 */
export default function SeoSchema({ schema, id = 'google-json-ld' }: SeoSchemaProps) {
  useEffect(() => {
    if (!schema) return;

    let scriptTag = document.getElementById(id) as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = id;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    try {
      scriptTag.textContent = JSON.stringify(schema);
    } catch (e) {
      console.error('Failed to stringify SEO Schema:', e);
    }

    return () => {
      const el = document.getElementById(id);
      if (el) {
        el.remove();
      }
    };
  }, [schema, id]);

  return null;
}

