import React from 'react';
import NextLink from 'next/link';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string;
  href?: string;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, children, ...props }, ref) => {
    const targetUrl = to || href || '#';
    return (
      <NextLink ref={ref} href={targetUrl} {...props}>
        {children}
      </NextLink>
    );
  }
);

Link.displayName = 'Link';

export function useNavigate() {
  return (path: string) => {
    if (typeof window !== 'undefined') {
      window.location.href = path;
    }
  };
}

export function useLocation() {
  if (typeof window !== 'undefined') {
    return {
      pathname: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
    };
  }
  return { pathname: '/', search: '', hash: '' };
}

export function useParams<T extends Record<string, string>>(): T {
  return {} as T;
}

export function useSearchParams(): [URLSearchParams, (params: URLSearchParams | Record<string, string>) => void] {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const setParams = (newParams: URLSearchParams | Record<string, string>) => {
      const q = new URLSearchParams(newParams).toString();
      window.history.pushState(null, '', `${window.location.pathname}?${q}`);
    };
    return [params, setParams];
  }
  return [new URLSearchParams(), () => {}];
}

export default {
  Link,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
};
