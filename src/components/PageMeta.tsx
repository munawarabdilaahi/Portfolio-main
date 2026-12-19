import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://injo.so';
const PAGE_JSON_LD_ID = 'page-structured-data';

type SchemaPageType =
  | 'ProfilePage'
  | 'AboutPage'
  | 'CollectionPage'
  | 'WebPage'
  | 'ContactPage';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
  pageType?: SchemaPageType;
  breadcrumbName?: string;
}

const ensureHeadElement = <K extends keyof HTMLElementTagNameMap>(
  selector: string,
  tagName: K,
  attrs: Record<string, string>,
): HTMLElementTagNameMap[K] => {
  let el = document.querySelector(selector) as HTMLElementTagNameMap[K] | null;
  if (!el) {
    el = document.createElement(tagName);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    document.head.appendChild(el);
  }
  return el;
};

export const PageMeta = ({
  title,
  description,
  noIndex = false,
  pageType = 'WebPage',
  breadcrumbName,
}: PageMetaProps) => {
  const location = useLocation();

  useEffect(() => {
    document.title = title;

    const normalizedPath =
      location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;

    const setMetaTag = (
      selector: string,
      tagName: 'meta' | 'link',
      baseAttrs: Record<string, string>,
      attr: string,
      value: string,
    ) => {
      const el = ensureHeadElement(selector, tagName, baseAttrs);
      el.setAttribute(attr, value);
    };

    setMetaTag('meta[name="description"]', 'meta', { name: 'description' }, 'content', description);
    setMetaTag('meta[property="og:title"]', 'meta', { property: 'og:title' }, 'content', title);
    setMetaTag('meta[property="og:description"]', 'meta', { property: 'og:description' }, 'content', description);
    setMetaTag('meta[name="twitter:title"]', 'meta', { name: 'twitter:title' }, 'content', title);
    setMetaTag('meta[name="twitter:description"]', 'meta', { name: 'twitter:description' }, 'content', description);

    const robotsMeta = document.querySelector('meta[name="robots"]');
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    const ogUrlMeta = document.querySelector('meta[property="og:url"]');
    const existingJsonLd = document.getElementById(PAGE_JSON_LD_ID);

    if (noIndex) {
      if (robotsMeta) {
        robotsMeta.setAttribute('content', 'noindex, nofollow');
      } else {
        const meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        meta.setAttribute('content', 'noindex, nofollow');
        document.head.appendChild(meta);
      }
      canonicalLink?.remove();
      ogUrlMeta?.remove();
      existingJsonLd?.remove();
      return;
    }

    if (robotsMeta) {
      robotsMeta.remove();
    }

    setMetaTag('meta[property="og:url"]', 'meta', { property: 'og:url' }, 'content', canonicalUrl);
    setMetaTag('link[rel="canonical"]', 'link', { rel: 'canonical' }, 'href', canonicalUrl);

    const breadcrumbs = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
    ];

    if (normalizedPath !== '/' && breadcrumbName) {
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbName,
        item: canonicalUrl,
      });
    }

    const pageGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': pageType,
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          description,
          inLanguage: 'en',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#person` },
          mainEntity: { '@id': `${SITE_URL}/#person` },
          breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: breadcrumbs,
        },
      ],
    };

    const script =
      (existingJsonLd as HTMLScriptElement | null) ||
      (() => {
        const el = document.createElement('script');
        el.id = PAGE_JSON_LD_ID;
        el.type = 'application/ld+json';
        document.head.appendChild(el);
        return el;
      })();

    script.textContent = JSON.stringify(pageGraph);
  }, [title, description, noIndex, pageType, breadcrumbName, location.pathname]);

  return null;
};

export default PageMeta;
