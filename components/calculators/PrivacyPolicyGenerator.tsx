'use client';
import { _ } from '@/lib/i18n';
import { useState, useMemo } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function PrivacyPolicyGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [country, setCountry] = useState('');
  const [collectsEmail, setCollectsEmail] = useState(true);
  const [collectsIP, setCollectsIP] = useState(true);
  const [usesAnalytics, setUsesAnalytics] = useState(true);
  const [generated, setGenerated] = useState(false);

  const policy = useMemo(() => {
    if (!siteName) return '';
    const dataTypes = [];
    if (collectsEmail) dataTypes.push(_(lang, 'email addresses'));
    if (collectsIP) dataTypes.push(_(lang, 'IP addresses'));
    const dataList = dataTypes.length > 0 ? dataTypes.join(_(lang, ', ')) : (_(lang, 'none'));
    return `${_(lang, 'Privacy Policy')} - ${siteName}

${_(lang, 'Effective date: ')}${new Date().toLocaleDateString()}

${_(lang, '1. Information We Collect')}
${`We collect the following types of data: ${dataList}`}
${usesAnalytics ? (_(lang, 'We use analytics tools to understand how visitors use our site.')) : ''}

${_(lang, '2. How We Use Information')}
${_(lang, 'We use collected information to provide services, improve user experience, and send relevant updates.')}

${_(lang, '3. Information Sharing')}
${_(lang, 'We do not sell, trade, or transfer your personal information to third parties.')}

${_(lang, '4. Contact Us')}
${`For privacy concerns, contact: ${siteUrl || '[your email]'}`}
${country ? (`\nThis policy complies with local laws in ${country}.`) : ''}`;
  }, [siteName, siteUrl, country, collectsEmail, collectsIP, usesAnalytics, lang]);

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Privacy Policy Generator')}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Site Name')}</label>
          <input type="text" value={siteName} onChange={e => setSiteName(e.target.value)} placeholder="My Website" style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Site URL')}</label>
          <input type="url" value={siteUrl} onChange={e => setSiteUrl(e.target.value)} placeholder="https://example.com" style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
        </div>
      </div>
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Country')}</label>
        <input type="text" value={country} onChange={e => setCountry(e.target.value)} placeholder={_(lang, 'e.g. United States')} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.85rem' }} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.8rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={collectsEmail} onChange={e => setCollectsEmail(e.target.checked)} />{_(lang, 'Collects Email')}
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.8rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={collectsIP} onChange={e => setCollectsIP(e.target.checked)} />{_(lang, 'Collects IP')}
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', fontSize: '0.8rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={usesAnalytics} onChange={e => setUsesAnalytics(e.target.checked)} />{_(lang, 'Uses Analytics')}
        </label>
      </div>
      {siteName && (
        <button onClick={() => setGenerated(true)} style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
          {_(lang, 'Generate Policy')}
        </button>
      )}
      {generated && policy && (
        <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', lineHeight: 1.6, color: 'var(--color-text)', fontFamily: 'inherit' }}>{policy}</pre>
        </div>
      )}
    </div>
  );
}