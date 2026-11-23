'use client';

import React from 'react';
import NextLink from 'next/link';
import { useRouter, usePathname, useParams as useNextParams, useSearchParams as useNextSearchParams } from 'next/navigation';


interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string;
  href?: string;
  prefetch?: boolean;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, prefetch = true, children, ...props }, ref) => {
    const targetUrl = to || href || '#';
    return (
      <NextLink ref={ref} href={targetUrl} prefetch={prefetch} {...props}>
        {children}
      </NextLink>
    );
  }
);

Link.displayName = 'Link';

type NavigateOptions = { replace?: boolean; state?: unknown };

export function useNavigate() {
  const router = useRouter();
  return (path: string | number, options?: NavigateOptions) => {
    if (typeof path === 'number') {
      // Numeric arg: history back/forward
      window.history.go(path);
      return;
    }
    if (options?.replace) {
      router.replace(path);
    } else {
      router.push(path);
    }
  };
}

export function useLocation() {
  const pathname = usePathname();
  // useNextSearchParams() is Suspense-compatible; fall back to window in SSR-less context
  let search = '';
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const sp = useNextSearchParams();
    search = sp ? `?${sp.toString()}` : '';
  } catch {
    if (typeof window !== 'undefined') search = window.location.search;
  }
  return {
    pathname: pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
    search,
    hash: typeof window !== 'undefined' ? window.location.hash : '',
  };
}

export function useParams<T extends Record<string, string>>(): T {
  // First try Next.js App Router native useParams hook
  let nextParams: any = {};
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    nextParams = useNextParams() || {};
  } catch {
    nextParams = {};
  }

  // Parse params from pathname segments at runtime as fallback/supplement.
  if (typeof window !== 'undefined') {
    const segments = window.location.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] ?? '';
    const secondLast = segments[segments.length - 2] ?? '';

    // If on a static route like /employer/applicants or /jobs, "applicants" / "jobs" is NOT an id or slug
    const knownStaticSegments = new Set([
      'employer', 'seeker', 'admin',
      'applicants', 'company', 'dashboard', 'jobs', 'profile', 'settings',
      'messages', 'recommendations', 'resumes', 'saved-jobs', 'saved',
      'applications', 'users', 'categories', 'blog', 'support', 'newsletter',
      'recruiter-invites', 'onboarding', 'new', 'edit'
    ]);

    // For URLs like /employer/jobs/:id/applicants -> id is secondLast
    if (last === 'applicants' && secondLast && !knownStaticSegments.has(secondLast)) {
      return { ...nextParams, id: secondLast, slug: secondLast, jobId: secondLast } as unknown as T;
    }

    // For URLs like /jobs/:id/edit -> id is secondLast
    if (last === 'edit' && secondLast && !knownStaticSegments.has(secondLast)) {
      return { ...nextParams, id: secondLast, slug: secondLast, jobId: secondLast } as unknown as T;
    }

    // If the last segment is a known static page name, it is NOT a dynamic id or slug
    if (knownStaticSegments.has(last)) {
      return nextParams as T;
    }

    return { slug: last, id: last, [secondLast]: last, ...nextParams } as unknown as T;
  }
  return nextParams as T;
}

export function useSearchParams(): [URLSearchParams, (params: URLSearchParams | Record<string, string>, options?: { replace?: boolean }) => void] {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const setParams = (newParams: URLSearchParams | Record<string, string>, options?: { replace?: boolean }) => {
      const q = new URLSearchParams(newParams as Record<string, string>).toString();
      const targetUrl = q ? `${window.location.pathname}?${q}` : window.location.pathname;
      if (options?.replace) {
        window.history.replaceState(null, '', targetUrl);
      } else {
        window.history.pushState(null, '', targetUrl);
      }
    };
    return [params, setParams];
  }
  return [new URLSearchParams(), () => {}];
}

// NavLink — supports both string className and render-prop `({ isActive }) => string`, plus children as render prop
interface NavLinkRenderProps {
  isActive: boolean;
  isPending?: boolean;
}

interface NavLinkProps extends Omit<LinkProps, 'className' | 'children'> {
  end?: boolean;
  className?: string | ((props: NavLinkRenderProps) => string);
  children?: React.ReactNode | ((props: NavLinkRenderProps) => React.ReactNode);
  prefetch?: boolean;
}

export const NavLink = React.forwardRef<HTMLAnchorElement, NavLinkProps>(
  ({ to, href, end, className, children, prefetch = true, ...props }, ref) => {
    const pathname = usePathname() ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
    const targetUrl = to || href || '#';

    // Active if pathname matches; `end` means exact match
    const isActive = end
      ? pathname === targetUrl
      : pathname === targetUrl || pathname.startsWith(targetUrl + '/');

    const resolvedClass =
      typeof className === 'function' ? className({ isActive }) : className;

    const resolvedChildren =
      typeof children === 'function' ? children({ isActive }) : children;

    return (
      <NextLink ref={ref} href={targetUrl} prefetch={prefetch} className={resolvedClass} {...props}>
        {resolvedChildren}
      </NextLink>
    );
  }
);

NavLink.displayName = 'NavLink';

export const OutletContext = React.createContext<React.ReactNode>(null);

export function Outlet() {
  const content = React.useContext(OutletContext);
  return <>{content}</>;
}

// Named component exports required by App.tsx / routes.tsx
export function BrowserRouter({ children }: { children: React.ReactNode }) {
  // In Next.js App Router, routing is handled natively — this wrapper is a no-op passthrough.
  return <>{children}</>;
}

export function Routes({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function Route(_props: {
  path?: string;
  element?: React.ReactNode;
  index?: boolean;
  children?: React.ReactNode;
}) {
  return null;
}

export function Navigate({ to }: { to: string; replace?: boolean; state?: unknown }) {
  if (typeof window !== 'undefined') {
    window.location.href = to;
  }
  return null;
}

export default {
  Link,
  NavLink,
  Outlet,
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
};
