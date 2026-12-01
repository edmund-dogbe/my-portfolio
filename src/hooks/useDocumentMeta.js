import { useEffect } from 'react';
import { SITE_URL } from '../config/constants';

function setMeta(selector, attribute, value) {
  document.querySelector(selector)?.setAttribute(attribute, value);
}

/** The prerendered 404 page has no canonical link, so client navigation away from it must add one. */
function setCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!url) { link?.remove(); return; }
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.append(link);
  }
  link.href = url;
}

/**
 * Per-page title, description, canonical URL, and robots rule for the client-rendered routes.
 * Pass `indexable: false` for pages search engines should drop (the 404 page); it has no canonical URL.
 */
export default function useDocumentMeta({ title, description, path, indexable = true }) {
  useEffect(() => {
    const url = new URL(path, SITE_URL).href;
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="robots"]', 'content', indexable ? 'index, follow' : 'noindex');
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setCanonical(indexable ? url : null);
  }, [title, description, path, indexable]);
}
