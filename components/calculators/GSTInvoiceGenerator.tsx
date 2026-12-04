'use client';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';
import { _,  getCurrencySymbol } from '@/lib/i18n';

interface Props { lang: string; toolSlug: string; }

export default function GSTInvoiceGenerator({ lang, toolSlug: _toolSlug }: Props) {
  const [customerName, setCustomerName] = useState('');
  const [gstin, setGstin] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('0');
  const [gstRate, setGstRate] = useState('18');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [result, setResult] = useState<{ baseAmount: number; gstAmount: number; cgst: number; sgst: number; total: number; invoiceNo: string; date: string } | null>(null);

  function calculate() {
    const qty = parseFloat(quantity);
    const price = parseFloat(unitPrice);
    const r = parseFloat(gstRate) / 100;
    if (!qty || !price) return;
    const baseAmount = qty * price;
    const gstAmount = baseAmount * r;
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    const total = baseAmount + gstAmount;
    const dateStr = invoiceDate || new Date().toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US');
    setResult({ baseAmount, gstAmount, cgst, sgst, total, invoiceNo: 'INV-' + Date.now().toString().slice(-6), date: dateStr });
  }

  function fmt(n: number) { return n.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }); }
  const cur = getCurrencySymbol(lang);

  return (
    <div>
      <AdContainer slot="top" lang={lang} />
      <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
        <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'GST Invoice Generator')}</h3>
        <div style={{ display: 'grid', gap: 'var(--spacing-md)', gridTemplateColumns: '1fr 1fr' }}>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Customer Name')}</label>
            <input type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Customer GSTIN')}</label>
            <input type="text" value={gstin} onChange={e => setGstin(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Item / Service Description')}</label>
            <input type="text" value={itemName} onChange={e => setItemName(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Quantity')}</label>
            <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Unit Price')} ({cur})</label>
            <input type="number" value={unitPrice} onChange={e => setUnitPrice(e.target.value)} step="0.01" style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'GST Rate (%)')}</label>
            <select value={gstRate} onChange={e => setGstRate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }}>
              <option value="0">0%</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
              <option value="28">28%</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{_(lang, 'Invoice Date')}</label>
            <input type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' }} />
          </div>
        </div>
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <button onClick={calculate} style={{ width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Generate Invoice')}</button>
        </div>
        {result && (
          <div style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-lg)', background: 'var(--color-primary-light)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.875rem' }}>
            <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{_(lang, 'GST INVOICE')}</div>
              <div style={{ color: 'var(--color-text-secondary)', marginTop: '4px' }}>{_(lang, 'Invoice No')}: {result.invoiceNo}</div>
              <div style={{ color: 'var(--color-text-secondary)' }}>{_(lang, 'Date')}: {result.date}</div>
            </div>
            <div style={{ borderBottom: '1px dashed var(--color-border)', paddingBottom: 'var(--spacing-sm)', marginBottom: 'var(--spacing-sm)' }}>
              <div><strong>{_(lang, 'Bill To')}:</strong> {customerName || '---'}</div>
              {gstin && <div><strong>GSTIN:</strong> {gstin}</div>}
              <div><strong>{_(lang, 'Item')}:</strong> {itemName || '---'}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>{_(lang, 'Base Amount')}</span><span>{cur}{fmt(result.baseAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>CGST</span><span>{cur}{fmt(result.cgst)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span>SGST</span><span>{cur}{fmt(result.sgst)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-border)', marginTop: 'var(--spacing-sm)', paddingTop: 'var(--spacing-sm)', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>{_(lang, 'Grand Total')}</span><span style={{ color: 'var(--color-primary)' }}>{cur}{fmt(result.total)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}