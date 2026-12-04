'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

const statusCodes = [
  { code: 200, desc: 'OK', descZh: '请求成功' },
  { code: 201, desc: 'Created', descZh: '已创建' },
  { code: 204, desc: 'No Content', descZh: '无内容' },
  { code: 301, desc: 'Moved Permanently', descZh: '永久重定向' },
  { code: 302, desc: 'Found', descZh: '临时重定向' },
  { code: 304, desc: 'Not Modified', descZh: '未修改' },
  { code: 400, desc: 'Bad Request', descZh: '错误请求' },
  { code: 401, desc: 'Unauthorized', descZh: '未授权' },
  { code: 403, desc: 'Forbidden', descZh: '禁止访问' },
  { code: 404, desc: 'Not Found', descZh: '未找到' },
  { code: 405, desc: 'Method Not Allowed', descZh: '方法不允许' },
  { code: 429, desc: 'Too Many Requests', descZh: '请求过多' },
  { code: 500, desc: 'Internal Server Error', descZh: '服务器内部错误' },
  { code: 502, desc: 'Bad Gateway', descZh: '网关错误' },
  { code: 503, desc: 'Service Unavailable', descZh: '服务不可用' },
];

export default function HttpStatusCodeReference({ lang }: Props) {
  const [filter, setFilter] = useState('');
  const filtered = statusCodes.filter(s => s.code.toString().includes(filter) || s.desc.toLowerCase().includes(filter.toLowerCase()) || s.descZh.includes(filter));

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'HTTP Status Code Reference')}</h3>
      <input value={filter} onChange={e => setFilter(e.target.value)} placeholder={_(lang, 'Search status codes...')} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', marginBottom: 'var(--spacing-md)' }} />
      <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
        {filtered.map(s => (
          <div key={s.code} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)' }}>
            <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.9rem', color: s.code < 400 ? 'var(--color-success, #27ae60)' : 'var(--color-danger, #e74c3c)', minWidth: '40px' }}>{s.code}</span>
            <span style={{ fontSize: '0.85rem', flex: 1 }}>{_(lang, s.desc)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}