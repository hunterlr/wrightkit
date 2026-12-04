'use client';
import { _ } from '@/lib/i18n';
import { useState } from 'react';
import AdContainer from '@/components/AdContainer';

interface Props { lang: string; toolSlug: string; }

const perms = ['Read', 'Write', 'Execute'];
const entityEn = ['Owner', 'Group', 'Public'];
const entityZh = ['所有者', '组', '公共'];

export default function ChmodCalc({ lang, toolSlug: _t }: Props) {
  const entity = [_(lang, 'Owner'), _(lang, 'Group'), _(lang, 'Public')];
  const [owner, setOwner] = useState([true, false, true]);
  const [group, setGroup] = useState([true, false, false]);
  const [pub, setPub] = useState([true, false, false]);
  const calcOctal = (flags: boolean[]) => (flags[0] ? 4 : 0) + (flags[1] ? 2 : 0) + (flags[2] ? 1 : 0);
  const calcSymbolic = (flags: boolean[]) => (flags[0] ? 'r' : '-') + (flags[1] ? 'w' : '-') + (flags[2] ? 'x' : '-');
  const octal = '' + calcOctal(owner) + calcOctal(group) + calcOctal(pub);
  const symbolic = 'd' + calcSymbolic(owner) + calcSymbolic(group) + calcSymbolic(pub);
  const toggle = (setter: React.Dispatch<React.SetStateAction<boolean[]>>, idx: number) => { setter(prev => prev.map((v, i) => i === idx ? !v : v)); };
  const setters = [setOwner, setGroup, setPub];
  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <AdContainer slot="top" lang={lang} />
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'chmod Calculator')}</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 'var(--spacing-md)' }}>
        <thead><tr><th style={{ textAlign: 'left', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{_(lang, 'Permission')}</th>{perms.map(p => <th key={p} style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{p}</th>)}</tr></thead>
        <tbody>
          {[owner, group, pub].map((flags, ei) => (
            <tr key={ei}><td style={{ fontSize: '0.85rem', padding: 'var(--spacing-xs)' }}>{entity[ei]}</td>{flags.map((on, pi) => (<td key={pi} style={{ textAlign: 'center' }}><input type="checkbox" checked={on} onChange={() => toggle(setters[ei], pi)} /></td>))}</tr>
          ))}
        </tbody>
      </table>
      <div style={{ display: 'flex', gap: 'var(--spacing-lg)', flexWrap: 'wrap' }}>
        <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Octal')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'monospace' }}>{octal}</div>
        </div>
        <div style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{_(lang, 'Symbolic')}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'monospace' }}>{symbolic}</div>
        </div>
      </div>
      <div style={{ marginTop: 'var(--spacing-sm)', fontSize: '0.8rem', color: 'var(--color-text-secondary)', fontFamily: 'monospace' }}>chmod {octal} filename</div>
    </div>
  );
}