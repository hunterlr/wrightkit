import { t } from '@/lib/i18n';

interface DataPrivacyProps {
  lang: string;
  category: string;
}

const SENSITIVE_CATEGORIES = ['finance', 'health'];

export default function DataPrivacy({ lang, category }: DataPrivacyProps) {
  if (!SENSITIVE_CATEGORIES.includes(category)) return null;

  return (
    <div
      style={{
        marginTop: 'var(--spacing-xl)',
        padding: 'var(--spacing-md)',
        background: 'var(--color-info)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid color-mix(in srgb, var(--color-info) 30%, transparent)',
      }}
    >
      <h3
        style={{
          fontSize: '0.9375rem',
          fontWeight: 600,
          marginBottom: 'var(--spacing-xs)',
          color: '#fff',
        }}
      >
        {t(lang, 'tool', 'privacy')}
      </h3>
      <p
        style={{
          fontSize: '0.875rem',
          color: 'rgba(255,255,255,0.9)',
          margin: 0,
          lineHeight: 1.5,
        }}
      >
        {t(lang, 'footer', 'dataPrivacy')}
      </p>
    </div>
  );
}
