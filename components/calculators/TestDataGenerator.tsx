'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

export default function TestDataGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [count, setCount] = useState('5');
  const [data, setData] = useState<Array<{ name: string; email: string; phone: string; city: string }>>([]);

  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Martin'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];

  const generate = () => {
    const num = Math.min(50, Math.max(1, parseInt(count) || 1));
    const newData = Array.from({ length: num }, () => {
      const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
      const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
      return {
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com`,
        phone: `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        city: cities[Math.floor(Math.random() * cities.length)],
      };
    });
    setData(newData);
  };

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Test Data Generator')}</h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Number of Records')}</label>
          <input type="number" value={count} onChange={e => setCount(e.target.value)} min="1" max="50" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '0.9rem' }} />
        </div>
        <button onClick={generate} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {_(lang, 'Generate')}
        </button>
      </div>
      {data.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>{_(lang, 'Name')}</th>
                <th style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>{_(lang, 'Email')}</th>
                <th style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>{_(lang, 'Phone')}</th>
                <th style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', textAlign: 'left', color: 'var(--color-text-secondary)' }}>{_(lang, 'City')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: 'var(--spacing-xs) var(--spacing-sm)' }}>{row.name}</td>
                  <td style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem' }}>{row.email}</td>
                  <td style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem' }}>{row.phone}</td>
                  <td style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', fontSize: '0.75rem' }}>{row.city}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}