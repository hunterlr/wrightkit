'use client';

import { useEffect } from 'react';

/**
 * Embed mode: pages opened with a `#embed` fragment hide the site chrome
 * (header, footer, cookie banner, cross-links) so the tool can be dropped
 * into a third-party page through an iframe.
 *
 * A fragment is used instead of a query string on purpose: fragments are
 * never sent to the server and are not indexed as separate URLs, so the
 * embedded view can never be mistaken for a duplicate page.
 */
export default function EmbedMode() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const apply = () => {
      if (window.location.hash.toLowerCase().startsWith('#embed')) {
        document.documentElement.setAttribute('data-embed', '1');
      } else {
        document.documentElement.removeAttribute('data-embed');
      }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  return null;
}
