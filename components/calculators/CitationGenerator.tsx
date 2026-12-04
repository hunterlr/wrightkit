'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import { CopyButton, DownloadButton, ResultActions } from './ResultActions';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

type CitationStyle = 'apa' | 'mla' | 'chicago' | 'harvard' | 'ieee';

interface CitationData {
  author: string;
  title: string;
  year: string;
  publisher: string;
  url: string;
  accessDate: string;
}

function generateCitation(style: CitationStyle, data: CitationData): string {
  const { author, title, year, publisher, url, accessDate } = data;
  const authorFormatted = author ? author.trim() : 'n.a.';
  const titleFormatted = title ? title.trim() : 'Untitled';
  const yearFormatted = year || 'n.d.';

  switch (style) {
    case 'apa':
      return authorFormatted + ' (' + yearFormatted + '). ' + titleFormatted + '. ' + ( publisher ? publisher + '.' : '' ) + ( url ? ' Retrieved ' + (accessDate || 'n.d.') + ', from ' + url : '' );
    case 'mla':
      return authorFormatted + '. "' + titleFormatted + '." ' + (publisher ? publisher + ', ' : '') + (year ? year + '.' : '') + ( url ? ' Web. ' + (accessDate || 'n.d.') + ' <' + url + '>.' : '' );
    case 'chicago':
      return authorFormatted + '. "' + titleFormatted + '." ' + (publisher ? publisher + ', ' : '') + (year ? year + '.' : '') + ( url ? ' Accessed ' + (accessDate || 'n.d.') + '. ' + url + '.' : '' );
    case 'harvard': {
      const lastName = authorFormatted.split(' ').pop() || authorFormatted;
      return lastName + ', ' + (authorFormatted !== authorFormatted.split(' ').pop() ? authorFormatted[0] + '.' : '') + ' (' + yearFormatted + ') ' + titleFormatted + '. ' + (publisher || 's.n.') + '.' + ( url ? ' Available at: ' + url + ' (Accessed: ' + (accessDate || 'n.d.') + ')' : '' );
    }
    case 'ieee':
      return authorFormatted + ', "' + titleFormatted + '," ' + (publisher ? publisher + ', ' : '') + (year ? year + '.' : '') + ( url ? ' [Online]. Available: ' + url : '' );
    default:
      return authorFormatted + '. ' + titleFormatted + '. ' + yearFormatted;
  }
}

export default function CitationGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [style, setStyle] = useState<CitationStyle>('apa');
  const [data, setData] = useState<CitationData>({ author: '', title: '', year: '', publisher: '', url: '', accessDate: '' });
  const [bibliography, setBibliography] = useState<string[]>([]);
  function update(field: keyof CitationData, value: string) {
    setData(prev => ({ ...prev, [field]: value }));
  }

  const citation = useMemo(() => {
    return generateCitation(style, data);
  }, [style, data]);

  const styles: { key: CitationStyle; label: string }[] = [
    { key: 'apa', label: 'APA 7th' },
    { key: 'mla', label: 'MLA 9th' },
    { key: 'chicago', label: 'Chicago 17th' },
    { key: 'harvard', label: 'Harvard' },
    { key: 'ieee', label: 'IEEE' },
  ];

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Citation Generator') }</h3>
        <div style={{ display:'flex',flexWrap:'wrap',gap:'var(--spacing-xs)',marginBottom:'var(--spacing-md)' }}>
          {styles.map(s => (
            <button key={s.key} onClick={() => setStyle(s.key)} style={{ padding:'var(--spacing-xs) var(--spacing-sm)',background:style===s.key?'var(--color-primary)':'var(--color-bg)',color:style===s.key?'#fff':'var(--color-text)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',fontSize:'0.875rem',cursor:'pointer',fontWeight:style===s.key?600:400 }}>
              {s.label}
            </button>
          ))}
        </div>
        <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))',gap:'var(--spacing-md)',marginBottom:'var(--spacing-md)' }}>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Author') }</label>
            <input type="text" value={data.author} onChange={e=>update('author', e.target.value)} placeholder="John Smith" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Title') }</label>
            <input type="text" value={data.title} onChange={e=>update('title', e.target.value)} placeholder="Article title" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Year') }</label>
            <input type="text" value={data.year} onChange={e=>update('year', e.target.value)} placeholder="2024" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Publisher') }</label>
            <input type="text" value={data.publisher} onChange={e=>update('publisher', e.target.value)} placeholder="Publisher" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>URL</label>
            <input type="text" value={data.url} onChange={e=>update('url', e.target.value)} placeholder="https://..." style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
          <div>
            <label style={{ display:'block',marginBottom:'var(--spacing-xs)',fontSize:'0.875rem',color:'var(--color-text-secondary)' }}>{ _(lang, 'Access Date') }</label>
            <input type="text" value={data.accessDate} onChange={e=>update('accessDate', e.target.value)} placeholder="June 30, 2026" style={{ width:'100%',padding:'var(--spacing-sm)',border:'1px solid var(--color-border)',borderRadius:'var(--radius-sm)',background:'var(--color-bg)',color:'var(--color-text)',fontSize:'0.9rem' }} />
          </div>
        </div>
        <div style={{ padding:'var(--spacing-md)',background:'var(--color-primary-light)',borderRadius:'var(--radius-md)',border:'1px solid var(--color-border)' }}>
          <div style={{ fontSize:'0.75rem',color:'var(--color-text-muted)',marginBottom:'var(--spacing-xs)' }}>{styles.find(s => s.key === style)?.label} { _(lang, 'Format') }</div>
          <div style={{ fontSize:'0.95rem',fontFamily:'Georgia, serif',lineHeight:1.6,color:'var(--color-text)' }}>{citation}</div>
          <div style={{ fontSize:'0.8rem',color:'var(--color-text-secondary)',marginTop:'var(--spacing-sm)' }}>
            {_(lang, 'In-text citation')}: <code style={{ fontFamily:'monospace' }}>{style === 'ieee' ? `[${bibliography.length + 1}]` : `(${(data.author.split(',')[0] || data.author || 'Author').trim()}, ${data.year || 'n.d.'})`}</code>
          </div>
          <ResultActions>
            <CopyButton lang={lang} text={citation} label="Copy Citation" />
            <button type="button" onClick={() => setBibliography(b => b.includes(citation) ? b : [...b, citation])} disabled={!citation} style={{ padding:'var(--spacing-xs) var(--spacing-md)',background:'var(--color-primary)',color:'#fff',border:'none',borderRadius:'var(--radius-sm)',fontSize:'0.75rem',cursor:citation?'pointer':'not-allowed',fontWeight:600,opacity:citation?1:0.5 }}>
              {_(lang, 'Add to Bibliography')}
            </button>
            <DownloadButton lang={lang} filename="citation.txt" mime="text/plain" content={citation} label="Download" />
          </ResultActions>
          {bibliography.length > 0 && (
            <div style={{ marginTop:'var(--spacing-md)',paddingTop:'var(--spacing-sm)',borderTop:'1px solid var(--color-border)' }}>
              <div style={{ fontSize:'0.75rem',fontWeight:600,color:'var(--color-text-secondary)',marginBottom:'var(--spacing-xs)' }}>{_(lang, 'Bibliography')} ({bibliography.length})</div>
              <ol style={{ margin:0,paddingLeft:'var(--spacing-lg)',fontSize:'0.8rem',lineHeight:1.6,color:'var(--color-text)' }}>
                {bibliography.map((b, i) => (
                  <li key={i} style={{ marginBottom:'var(--spacing-xs)' }}>
                    {b}{' '}
                    <button type="button" onClick={() => setBibliography(list => list.filter((_, j) => j !== i))} aria-label={_(lang, 'Remove')} style={{ background:'none',border:'none',cursor:'pointer',color:'var(--color-text-muted)',fontSize:'0.8rem' }}>×</button>
                  </li>
                ))}
              </ol>
              <ResultActions>
                <CopyButton lang={lang} text={bibliography.join('\n\n')} label="Copy result" />
                <DownloadButton lang={lang} filename="bibliography.txt" mime="text/plain" content={bibliography.join('\n\n')} label="Download" />
              </ResultActions>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
