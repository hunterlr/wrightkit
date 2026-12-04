'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function DematChargesCalculator({ lang, toolSlug: _toolSlug }: Props) {
  const [tradeValue, setTradeValue] = useState('100000');
  const [brokerageRate, setBrokerageRate] = useState('0.03');
  const [txnChargeRate, setTxnChargeRate] = useState('0.00345');
  const [gstRate, setGstRate] = useState('18');
  const [stampDutyRate, setStampDutyRate] = useState('0.015');
  const [result, setResult] = useState<{ totalCharges: number; brokerage: number; txnCharge: number; gstAmt: number; stampDuty: number; sebiFee: number; netAmount: number } | null>(null);

  function calculate() {
    const val = parseFloat(tradeValue);
    const br = parseFloat(brokerageRate) / 100;
    const txn = parseFloat(txnChargeRate) / 100;
    const gst = parseFloat(gstRate) / 100;
    const sd = parseFloat(stampDutyRate) / 100;
    if (!val) return;
    const brokerage = val * br;
    const txnCharge = val * txn;
    const gstAmt = (brokerage + txnCharge) * gst;
    const stampDuty = val * sd;
    const sebiFee = val * 0.0001;
    const totalCharges = brokerage + txnCharge + gstAmt + stampDuty + sebiFee;
    const netAmount = val - totalCharges;
    setResult({ brokerage, txnCharge, gstAmt, stampDuty, sebiFee, totalCharges, netAmount });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);
  function pct(n: number) { return (n * 100).toFixed(2) + '%'; }

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Demat Account Charges Calculator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Trade Value')} ({cur})</label>
            <input type="number" value={tradeValue} onChange={e => setTradeValue(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Brokerage Rate (%)')}</label>
            <input type="number" value={brokerageRate} onChange={e => setBrokerageRate(e.target.value)} step="0.001" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Transaction Tax (%)')}</label>
            <input type="number" value={txnChargeRate} onChange={e => setTxnChargeRate(e.target.value)} step="0.001" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'GST (%)')}</label>
            <input type="number" value={gstRate} onChange={e => setGstRate(e.target.value)} step="0.1" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Stamp Duty (%)')}</label>
            <input type="number" value={stampDutyRate} onChange={e => setStampDutyRate(e.target.value)} step="0.001" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Calculate')}</button>
          </div>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', textAlign: 'center' }}>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.brokerage)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Brokerage')}</div></div>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.txnCharge)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Transaction Tax')}</div></div>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.stampDuty)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Stamp Duty')}</div></div>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-primary)' }}>{cur}{fmt(result.gstAmt)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'GST')}</div></div>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{cur}{fmt(result.totalCharges)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Total Charges')}</div></div>
              <div><div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text)' }}>{cur}{fmt(result.netAmount)}</div><div style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Net Receipt')}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}