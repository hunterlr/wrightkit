import Link from 'next/link';

interface ToolCardProps {
  lang: string;
  category: string;
  slug: string;
  title: string;
}

const categoryEmoji: Record<string, string> = {
  finance: '\u{1F4B0}',
  health: '\u{2764}\u{FE0F}',
  'text-tools': '\u{270F}\u{FE0F}',
  'developer-tools': '\u{1F4BB}',
  converters: '\u{1F504}',
  other: '\u{1F9F0}',
  calculators: '\u{1F9EA}',
  'hash-tools': '\u{1F512}',
  'image-tools': '\u{1F5BC}\u{FE0F}',
  'pdf-tools': '\u{1F4C4}',
  charts: '\u{1F4CA}',
  games: '\u{1F3AE}',
};

const toolCardStyles = `
  .tool-card-link {
    display: block;
    padding: var(--spacing-md);
    background: var(--color-card-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-sm);
    text-decoration: none;
    color: inherit;
    transition: box-shadow 0.2s, transform 0.2s;
  }
  .tool-card-link:hover {
    box-shadow: var(--shadow-lg);
    transform: translateY(-2px);
  }
`;

export default function ToolCard({ lang, category, slug, title }: ToolCardProps) {
  const prefix = lang === 'en' ? '' : `/${lang}`;
  const emoji = categoryEmoji[category] ?? '\u{1F9F0}';

  return (
    <>
      <style>{toolCardStyles}</style>
      <Link href={`${prefix}/${category}/${slug}/`} className="tool-card-link">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
          }}
        >
          <span
            style={{
              fontSize: '1.5rem',
              lineHeight: 1,
              flexShrink: 0,
            }}
            aria-hidden
          >
            {emoji}
          </span>
          <h3
            style={{
              fontSize: '0.9375rem',
              fontWeight: 600,
              color: 'var(--color-text)',
              margin: 0,
            }}
          >
            {title}
          </h3>
        </div>
      </Link>
    </>
  );
}
