import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://injo.so';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

export const PageMeta = ({ title, description, noIndex = false }: PageMetaProps) => {
  const location = useLocation();

  useEffect(() => {
    // Update document title
    document.title = title;

    const normalizedPath =
      location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;

    // Helper to update existing meta/link tags
    const setMetaTag = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute(attr, value);
      }
    };

    setMetaTag('meta[name="description"]', 'content', description);
    setMetaTag('meta[property="og:title"]', 'content', title);
    setMetaTag('meta[property="og:description"]', 'content', description);
    setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', title);
    setMetaTag('meta[name="twitter:description"]', 'content', description);
    setMetaTag('link[rel="canonical"]', 'href', canonicalUrl);

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (noIndex) {
      if (robotsMeta) {
        robotsMeta.setAttribute('content', 'noindex, nofollow');
      } else {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        meta.setAttribute('content', 'noindex, nofollow');
        document.head.appendChild(meta);
      }
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [title, description, noIndex, location.pathname]);

  return null;
};

export default PageMeta;
