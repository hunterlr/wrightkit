'use client';
import { _ } from '@/lib/i18n';
import { useState, useEffect } from 'react';

interface Props { lang: string; toolSlug: string; dateLabel?: string; }

interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
}

interface ExchangeRateData {
  base: string;
  date: string;
  fetchedAt: string;
  rates: Record<string, number>;
  fallback?: boolean;
}

const API_URL = 'https://open.er-api.com/v6/latest/USD';


function formatDate(dateStr: string, lang: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const tz = typeof navigator !== 'undefined'
    ? (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
    : 'UTC';
  const localeMap: Record<string, string> = { zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-BR' };
  const locale = localeMap[lang] || 'en-US';
  const opts: Intl.DateTimeFormatOptions = {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
    timeZone: tz, timeZoneName: 'short',
  };
  const parts = new Intl.DateTimeFormat(locale, opts).formatToParts(d);
  const get = (t: string) => parts.find(p => p.type === t)?.value || '';
  if (lang === 'zh') {
    return get('year') + '年' + get('month') + '月' + get('day') + '日 ' + get('hour') + ':' + get('minute') + ' (' + get('timeZoneName') + ')';
  }
  return get('month') + ' ' + get('day') + ', ' + get('year') + ', ' + get('hour') + ':' + get('minute') + ' (' + get('timeZoneName') + ')';
}


export default function CurrencyConverter({ lang, toolSlug: _t, dateLabel }: Props) {
  const [currencies, setCurrencies] = useState<CurrencyInfo[]>([]);
  const [rateData, setRateData] = useState<ExchangeRateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [result, setResult] = useState<number | null>(null);
  const labelMap: Record<string,string>={zh:'汇率日期',es:'Fecha de tasa',fr:'Date du taux',de:'Kursdatum',pt:'Data da taxa'};
  const label = labelMap[lang] || 'Rates from';

  useEffect(() => {
    let cancelled = false;

    async function loadCurrencies() {
      try {
        const res = await fetch('/currencies.json');
        const data: CurrencyInfo[] = await res.json();
        if (!cancelled) setCurrencies(data);
      } catch {
        if (!cancelled) setCurrencies([
          { code: 'USD', name: 'US Dollar', symbol: '$' },
          { code: 'EUR', name: 'Euro', symbol: '€' },
        ]);
      }
    }

    async function loadRates() {
      try {
        setLoading(true);
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (data.result === 'success' && data.rates) {
          if (!cancelled) {
            setRateData({
              base: data.base_code || 'USD',
              date: data.time_last_update_utc || new Date().toISOString().split('T')[0],
              fetchedAt: new Date().toISOString(),
              rates: data.rates,
            });
          }
        } else {
          throw new Error('Invalid response');
        }
      } catch {
        if (!cancelled) {
          setRateData({
            base: 'USD',
            date: new Date().toISOString().split('T')[0],
            fetchedAt: new Date().toISOString(),
            rates: { USD:1, EUR:0.88, GBP:0.76, JPY:161.78, CNY:6.81, AUD:1.45, CAD:1.42, CHF:0.81, INR:94.46, MXN:17.55 },
            fallback: true,
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCurrencies();
    loadRates();
    return () => { cancelled = true; };
  }, []);

  const rates = rateData?.rates ?? {};
  const symbolMap = Object.fromEntries(currencies.map(c => [c.code, c.symbol]));

  function calculate() {
    const a = parseFloat(amount);
    if (!a || !rates[from] || !rates[to]) return;
    const usdAmount = a / rates[from];
    setResult(usdAmount * rates[to]);
  }

  function swap() { setFrom(to); setTo(from); setResult(null); }

  const fmt = (n: number) => n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const searchPlaceholder = _(lang, 'Search currency...');

  if (loading) {
    return (
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Currency Converter')}</h3>
        <div style={{ textAlign: 'center', padding: 'var(--spacing-lg)', color: 'var(--color-text-secondary)' }}>
          {_(lang, 'Loading rates...')}
        </div>
      </div>
    );
  }

  return (
    <>
      <datalist id="currency-list">
        {currencies.map(c => <option key={c.code} value={`${c.code} (${symbolMap[c.code] || ''})`} />)}
      </datalist>
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Currency Converter')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Amount')}</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            <button onClick={swap} style={{ padding: 'var(--spacing-sm)', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '1.2rem' }}>⇄</button>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'From')}</label>
            <input list="currency-list" value={from} onChange={e => { setFrom(e.target.value.split(' ')[0]); setResult(null); }} placeholder={searchPlaceholder} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'To')}</label>
            <input list="currency-list" value={to} onChange={e => { setTo(e.target.value.split(' ')[0]); setResult(null); }} placeholder={searchPlaceholder} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Convert')}</button>
          </div>
        </div>
        {result !== null && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{amount} {from} =</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-success)' }}>{symbolMap[to] || ''}{fmt(result)} {to}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)', marginTop: 'var(--spacing-xs)' }}>
              1 {from} = {fmt(rates[to] / rates[from])} {to}
            </div>
          </div>
        )}
        {rateData && (
          <div style={{ marginTop: 'var(--spacing-sm)', textAlign: 'center', fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>
            {labelMap[lang] || 'Rates from'}: {formatDate(rateData.date || rateData.fetchedAt, lang)}
            {rateData.fallback && <span style={{ color: 'var(--color-warning)' }}> ({_(lang, 'fallback')})</span>}
          </div>
        )}
      </div>
    </>
  );
}