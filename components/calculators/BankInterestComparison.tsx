'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _, getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

const sampleBanks = [
  { name: 'Chase Bank', rate: 4.25 },
  { name: 'Bank of America', rate: 3.9 },
  { name: 'Wells Fargo', rate: 4.5 },
  { name: 'Citibank', rate: 4.1 },
  { name: 'HSBC', rate: 4.75 },
];

export default function BankInterestComparison({ lang, toolSlug: _toolSlug }: Props) {
  const [principal, setPrincipal] = useState('100000');
  const [years, setYears] = useState('5');
  const [customRate, setCustomRate] = useState('4.0');
  const [result, setResult] = useState<{ name: string; rate: number; maturity: number; interest: number } | null>(null);
  const [allScenarios, setAllScenarios] = useState<{ name: string; rate: number; maturity: number; interest: number }[]>([]);

  function calculate() {
    const P = parseFloat(principal);
    const n = parseFloat(years);
    if (!P || !n) return;

    const scenarios = sampleBanks.map(bank => {
      const bankMaturity = P * Math.pow(1 + bank.rate / 100, n);
      const bankInterest = bankMaturity - P;
      return { name: bank.name, rate: bank.rate, maturity: bankMaturity, interest: bankInterest };
    });

    const cRate = parseFloat(customRate) || 0;
    const customMaturity = P * Math.pow(1 + cRate / 100, n);
    const customInterest = customMaturity - P;
    scenarios.push({ name: _(lang, 'Custom Rate') , rate: cRate, maturity: customMaturity, interest: customInterest });

    const highest = scenarios.reduce((max, s) => s.interest > max.interest ? s : max, scenarios[0]);
    setResult(highest);
    setAllScenarios(scenarios);
  }

  function format(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }); }
  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{ _(lang, 'Bank Interest Comparison') }</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Deposit Amount') } ({getCurrencySymbol(lang)})</label>
            <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Term (Years)') }</label>
            <input type="number" value={years} onChange={e => setYears(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{ _(lang, 'Custom Rate') } (%)</label>
            <input type="number" value={customRate} onChange={e => setCustomRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{ _(lang, 'Compare') }</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-sm)' }}>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)' }}>{ _(lang, 'Best Choice') }: {result.name} ({result.rate}%)</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{getCurrencySymbol(lang)}{format(result.interest)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Interest Earned') }</div>
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-text)' }}>{getCurrencySymbol(lang)}{format(result.maturity)}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'Maturity Amount') }</div>
              </div>
            </div>
          </div>
        )}
        {allScenarios.length > 0 && (
          <div style={{ marginTop: 'var(--spacing-md)', display: 'grid', gap: 'var(--spacing-xs)' }}>
            <h4 style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{ _(lang, 'All Comparisons') }</h4>
            {allScenarios.map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--spacing-xs) var(--spacing-sm)', background: i % 2 === 0 ? 'var(--color-bg)' : 'transparent', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.8rem' }}>{s.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{s.rate}%</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{getCurrencySymbol(lang)}{format(s.maturity)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
