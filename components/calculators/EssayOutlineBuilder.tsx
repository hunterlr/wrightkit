'use client';
import { _ } from '@/lib/i18n';
import { useState, useCallback } from 'react';

interface Props { lang: string; toolSlug: string; }

interface OutlineSection {
  id: string;
  title: string;
  content: string;
  level: number;
}

const ESSAY_TYPES = ['argumentative', 'expository', 'compare-contrast', 'narrative'] as const;

export default function EssayOutlineBuilder({ lang, toolSlug: _t }: Props) {
  const [topic, setTopic] = useState('');
  const [essayType, setEssayType] = useState<typeof ESSAY_TYPES[number]>('argumentative');
  const [pointCount, setPointCount] = useState(3);
  const [outline, setOutline] = useState<OutlineSection[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const typeLabels: Record<string, { zh: string; en: string }> = {
    'argumentative': { zh: '议论文', en: 'Argumentative Essay' },
    'expository': { zh: '说明文', en: 'Expository Essay' },
    'compare-contrast': { zh: '对比分析', en: 'Compare & Contrast' },
    'narrative': { zh: '记叙文', en: 'Narrative Essay' }
  };

  const generateOutline = useCallback(() => {
    const title = topic || (_(lang, 'My Essay Topic'));
    const sections: OutlineSection[] = [];

    sections.push({
      id: 'introduction',
      title:_(lang, 'Introduction'),
      content: `Hook & background → Thesis statement on "${title}" → Essay roadmap`,
      level: 0
    });

    for (let i = 1; i <= pointCount; i++) {
      const pointLabel = `Paragraph ${i}`;
      sections.push({
        id: `body-${i}`,
        title: `${pointLabel} — Point ${i}`,
        content:_(lang, 'Topic sentence → Evidence/Quote → Analysis → Transition'),
        level: 1
      });
    }

    sections.push({
      id: 'conclusion',
      title:_(lang, 'Conclusion'),
      content:_(lang, 'Restate thesis → Synthesize key arguments → Closing thought & implications'),
      level: 0
    });

    setOutline(sections);
  }, [topic, pointCount, lang]);

  const startEdit = (section: OutlineSection) => {
    setEditingId(section.id);
    setEditValue(section.content);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setOutline(prev => prev.map(s => s.id === editingId ? { ...s, content: editValue } : s));
    setEditingId(null);
    setEditValue('');
  };

  const exportOutline = useCallback(() => {
    if (outline.length === 0) return;
    const title = topic || (_(lang, 'Essay Outline'));
    const lines = outline.map(s => {
      const indent = s.level === 1 ? '  ' : '';
      return `${indent}[${s.title}]\n${indent}  ${s.content}`;
    });
    const fullText = `${title}\n\n${lines.join('\n\n')}`;
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `essay-outline-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [outline, topic, lang]);

  const inputStyle: React.CSSProperties = { width: '100%', padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: '1rem' };
  const btnStyle: React.CSSProperties = { padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '1rem', cursor: 'pointer', fontWeight: 600 };
  const labelStyle: React.CSSProperties = { display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', color: 'var(--color-text-secondary)' };

  return (
    <div data-calc-enhanced style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Essay Outline Builder')}</h3>

      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={labelStyle}>{_(lang, 'Essay Topic / Title')}</label>
        <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder={_(lang, 'Enter your essay topic...')} style={inputStyle} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={labelStyle}>{_(lang, 'Essay Type')}</label>
          <select value={essayType} onChange={e => setEssayType(e.target.value as typeof essayType)} style={inputStyle}>
            {ESSAY_TYPES.map(t => (
              <option key={t} value={t}>{_(lang, typeLabels[t].en)}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>{`Number of Points: ${pointCount}`}</label>
          <input type="range" min={2} max={6} value={pointCount} onChange={e => setPointCount(parseInt(e.target.value))} style={{ width: '100%' }} />
        </div>
      </div>

      <button onClick={generateOutline} style={{ ...btnStyle, width: '100%' }}>{_(lang, 'Generate Outline')}</button>

      {outline.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-md)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)' }}>
            {_(lang, '💡 Click any section to edit its content')}
          </p>
          {outline.map(section => (
            <div
              key={section.id}
              onClick={() => startEdit(section)}
              style={{
                padding: 'var(--spacing-md)',
                marginBottom: 'var(--spacing-xs)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                background: section.level === 0 ? 'var(--color-bg)' : 'transparent',
                cursor: 'pointer',
                paddingLeft: section.level === 0 ? 'var(--spacing-md)' : 'calc(var(--spacing-md) + 24px)'
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>{section.title}</div>
              {editingId === section.id ? (
                <div>
                  <textarea value={editValue} onChange={e => setEditValue(e.target.value)} style={{ ...inputStyle, minHeight: '60px', marginBottom: 'var(--spacing-xs)', fontFamily: 'inherit' }} />
                  <button onClick={saveEdit} style={{ ...btnStyle, width: 'auto', padding: '4px 16px', fontSize: '0.85rem' }}>
                    {_(lang, 'Save')}
                  </button>
                </div>
              ) : (
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{section.content}</div>
              )}
            </div>
          ))}
          <button onClick={exportOutline} style={{ ...btnStyle, width: '100%', marginTop: 'var(--spacing-md)', background: 'var(--color-text-secondary)' }}>
            {_(lang, '📥 Export as TXT')}
          </button>
        </div>
      )}
    </div>
  );
}