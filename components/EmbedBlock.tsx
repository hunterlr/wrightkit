'use client';

import { _ } from '@/lib/i18n';
import { SITE_URL } from '@/lib/site';
import { CopyButton } from '@/components/calculators/ResultActions';

interface EmbedBlockProps {
  lang: string;
  /** Canonical path of the tool page, with a trailing slash, e.g. /finance/emi-calculator/ */
  path: string;
  title: string;
}

/**
 * "Embed this tool" block. The snippet points at the same page with a
 * `#embed` fragment, which switches the page into a chrome-free view.
 */
export default function EmbedBlock({ lang, path, title }: EmbedBlockProps) {
  const pageUrl = `${SITE_URL}${path}`;
  const embedUrl = `${pageUrl}#embed`;
  const safeTitle = title.replace(/"/g, '&quot;');
  const snippet = [
    `<iframe src="${embedUrl}" width="100%" height="620" style="border:1px solid #e2e8f0;border-radius:10px" loading="lazy" title="${safeTitle}"></iframe>`,
    `<p style="font:12px system-ui,sans-serif;margin:6px 0 0"><a href="${pageUrl}">${safeTitle}</a> — WrightKit</p>`,
  ].join('\n');

  return (
    <section data-noembed style={{ marginTop: 'var(--spacing-xl)' }}>
      <details style={{ background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)' }}>
        <summary style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-text)' }}>
          {_(lang, 'Embed this tool')}
        </summary>
        <p style={{ marginTop: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          {_(lang, 'Copy the HTML below to show this tool on your site. It loads from wrightkit.com, so updates apply automatically.')}
        </p>
        <pre style={{ margin: 0, padding: 'var(--spacing-sm)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)', overflowX: 'auto', fontSize: '0.8rem', lineHeight: 1.6 }}>
          <code>{snippet}</code>
        </pre>
        <div style={{ marginTop: 'var(--spacing-sm)' }}>
          <CopyButton lang={lang} text={snippet} label="Copy Code" />
        </div>
      </details>
    </section>
  );
}
