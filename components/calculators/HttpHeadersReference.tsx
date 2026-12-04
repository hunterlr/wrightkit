'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const commonHeaders = [
  { header: 'Content-Type', descEn: 'Specifies the media type of the resource', descZh: '指定资源的媒体类型', example: 'application/json' },
  { header: 'Authorization', descEn: 'Credentials for authenticating the client', descZh: '客户端身份验证凭据', example: 'Bearer <token>' },
  { header: 'Cache-Control', descEn: 'Directives for caching mechanisms', descZh: '缓存机制指令', example: 'no-cache' },
  { header: 'User-Agent', descEn: 'Information about the client software', descZh: '客户端软件信息', example: 'Mozilla/5.0' },
  { header: 'Accept', descEn: 'Media types acceptable for the response', descZh: '响应可接受的媒体类型', example: 'text/html' },
  { header: 'Content-Length', descEn: 'Size of the request body in bytes', descZh: '请求体字节大小', example: '348' },
  { header: 'Access-Control-Allow-Origin', descEn: 'Specifies allowed origins for CORS', descZh: '指定 CORS 允许的来源', example: '*' },
  { header: 'Set-Cookie', descEn: 'Sends cookies from the server to the client', descZh: '服务器向客户端发送 Cookie', example: 'id=abc; Path=/' },
];

export default function HttpHeadersReference({ lang, toolSlug: _t }: Props) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(0);
  const filtered = commonHeaders.filter(h => h.header.toLowerCase().includes(search.toLowerCase()));
  const current = filtered[selected] || filtered[0];
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTTP Headers Reference')}</h3>
      <input type="text" value={search} onChange={e => { setSearch(e.target.value); setSelected(0); }} placeholder={_(lang, 'Search headers...')} style={{ width: '100%', padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.875rem', marginBottom: 'var(--spacing-md)', boxSizing: 'border-box' }} />
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 0, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <div style={{ borderRight: '1px solid var(--color-border)', background: 'var(--color-bg)' }}>
          {filtered.map((h, i) => (
            <button key={i} onClick={() => setSelected(i)} style={{ display: 'block', width: '100%', padding: 'var(--spacing-sm)', border: 'none', borderBottom: '1px solid var(--color-border)', background: selected === i ? 'var(--color-primary-light, #f0f7ff)' : 'transparent', textAlign: 'left', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'monospace', color: 'var(--color-text)' }}>
              {h.header}
            </button>
          ))}
        </div>
        <div style={{ padding: 'var(--spacing-md)' }}>
          {current && (
            <>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, fontFamily: 'monospace', marginBottom: 'var(--spacing-sm)' }}>{current.header}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>{_(lang, current.descEn)}</div>
              <div style={{ fontSize: '0.8rem', fontFamily: 'monospace', padding: 'var(--spacing-sm)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                {_(lang, 'Example')}: {current.header}: {current.example}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}