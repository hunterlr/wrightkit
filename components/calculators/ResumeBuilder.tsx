'use client';

import { _ } from '@/lib/i18n';
import { useState, useEffect } from 'react';

interface Props { lang: string; toolSlug: string; }

interface WorkExperience {
  id: string;
  company: string;
  position: string;
  period: string;
  description: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  period: string;
}

interface ResumeData {
  name: string;
  targetPosition: string;
  email: string;
  phone: string;
  summary: string;
  workExperiences: WorkExperience[];
  educations: Education[];
  skills: string;
}

const STORAGE_KEY = 'resume-builder-data';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function loadFromStorage(): ResumeData | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}

function saveToStorage(data: ResumeData) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore */ }
}

export default function ResumeBuilder({ lang, toolSlug: _t }: Props) {
  const [name, setName] = useState('');
  const [targetPosition, setTargetPosition] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [summary, setSummary] = useState('');
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [skills, setSkills] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) {
      setName(saved.name || '');
      setTargetPosition(saved.targetPosition || '');
      setEmail(saved.email || '');
      setPhone(saved.phone || '');
      setSummary(saved.summary || '');
      setWorkExperiences(saved.workExperiences || []);
      setEducations(saved.educations || []);
      setSkills(saved.skills || '');
    }
  }, []);

  useEffect(() => {
    const data: ResumeData = { name, targetPosition, email, phone, summary, workExperiences, educations, skills };
    saveToStorage(data);
  }, [name, targetPosition, email, phone, summary, workExperiences, educations, skills]);

  function addWork() {
    setWorkExperiences([...workExperiences, { id: generateId(), company: '', position: '', period: '', description: '' }]);
  }

  function updateWork(id: string, field: keyof WorkExperience, value: string) {
    setWorkExperiences(workExperiences.map(w => w.id === id ? { ...w, [field]: value } : w));
  }

  function removeWork(id: string) {
    setWorkExperiences(workExperiences.filter(w => w.id !== id));
  }

  function addEducation() {
    setEducations([...educations, { id: generateId(), school: '', degree: '', period: '' }]);
  }

  function updateEducation(id: string, field: keyof Education, value: string) {
    setEducations(educations.map(e => e.id === id ? { ...e, [field]: value } : e));
  }

  function removeEducation(id: string) {
    setEducations(educations.filter(e => e.id !== id));
  }

  function generateText(): string {
    const lines: string[] = [];
    lines.push(name || (_(lang, 'Name')));
    if (targetPosition) lines.push(targetPosition);
    lines.push('');
    if (email || phone) {
      const contacts = [email, phone].filter(Boolean).join(' | ');
      lines.push(contacts);
      lines.push('');
    }
    if (summary) {
      lines.push(_(lang, 'SUMMARY'));
      lines.push('─'.repeat(40));
      lines.push(summary);
      lines.push('');
    }
    if (workExperiences.length > 0) {
      lines.push(_(lang, 'WORK EXPERIENCE'));
      lines.push('─'.repeat(40));
      workExperiences.forEach(w => {
        if (w.company || w.position) {
          lines.push(`${w.position} - ${w.company}`);
          if (w.period) lines.push(w.period);
          if (w.description) lines.push(w.description);
          lines.push('');
        }
      });
    }
    if (educations.length > 0) {
      lines.push(_(lang, 'EDUCATION'));
      lines.push('─'.repeat(40));
      educations.forEach(e => {
        if (e.school || e.degree) {
          lines.push(`${e.degree} - ${e.school}`);
          if (e.period) lines.push(e.period);
          lines.push('');
        }
      });
    }
    if (skills) {
      lines.push(_(lang, 'SKILLS'));
      lines.push('─'.repeat(40));
      lines.push(skills);
    }
    return lines.join('\n');
  }

  function exportTxt() {
    const text = generateText();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name || 'resume'}_resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyPreview() {
    try {
      await navigator.clipboard.writeText(generateText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Resume Builder')}</h3>

      <div style={{ display: 'grid', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Full Name')}</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={_(lang, 'Enter name')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Target Position')}</label>
          <input type="text" value={targetPosition} onChange={e => setTargetPosition(e.target.value)} placeholder={_(lang, 'Target position')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)' }}>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Phone')}</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+86 xxx xxxx xxxx" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
          </div>
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Summary')}</label>
          <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={3} placeholder={_(lang, 'Brief introduction...')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem", resize: 'vertical' }} />
        </div>
      </div>

      {/* Work Experience */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{_(lang, 'Work Experience')}</h4>
          <button onClick={addWork} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer' }}>+ {_(lang, 'Add')}</button>
        </div>
        {workExperiences.map(w => (
          <div key={w.id} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-sm)', background: 'var(--color-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => removeWork(w.id)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.75rem' }}>✕</button>
            </div>
            <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
              <input type="text" value={w.company} onChange={e => updateWork(w.id, 'company', e.target.value)} placeholder={_(lang, 'Company')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
              <input type="text" value={w.position} onChange={e => updateWork(w.id, 'position', e.target.value)} placeholder={_(lang, 'Position')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
              <input type="text" value={w.period} onChange={e => updateWork(w.id, 'period', e.target.value)} placeholder={_(lang, 'Period (e.g. 2020-2023)')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
              <textarea value={w.description} onChange={e => updateWork(w.id, 'description', e.target.value)} rows={2} placeholder={_(lang, 'Description...')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem", resize: 'vertical' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Education */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{_(lang, 'Education')}</h4>
          <button onClick={addEducation} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', cursor: 'pointer' }}>+ {_(lang, 'Add')}</button>
        </div>
        {educations.map(e => (
          <div key={e.id} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-sm)', background: 'var(--color-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => removeEducation(e.id)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.75rem' }}>✕</button>
            </div>
            <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
              <input type="text" value={e.school} onChange={ev => updateEducation(e.id, 'school', ev.target.value)} placeholder={_(lang, 'School')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
              <input type="text" value={e.degree} onChange={ev => updateEducation(e.id, 'degree', ev.target.value)} placeholder={_(lang, 'Degree')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
              <input type="text" value={e.period} onChange={ev => updateEducation(e.id, 'period', ev.target.value)} placeholder={_(lang, 'Period (e.g. 2016-2020)')} style={{ width: "100%", padding: "var(--spacing-xs) var(--spacing-sm)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-card-bg)", color: "var(--color-text)", fontSize: "0.875rem" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>{_(lang, 'Skills (comma separated)')}</label>
        <input type="text" value={skills} onChange={e => setSkills(e.target.value)} placeholder={_(lang, 'JavaScript, React, Node.js...')} style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
      </div>

      {/* Preview */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--spacing-sm)' }}>{_(lang, 'Preview')}</h4>
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'monospace', maxHeight: '300px', overflow: 'auto' }}>
          {generateText() || (_(lang, 'Resume preview will appear here...'))}
        </pre>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
        <button onClick={copyPreview} style={{ flex: 1, padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
          {copied ? (_(lang, '✓ Copied')) : (_(lang, 'Copy'))}
        </button>
        <button onClick={exportTxt} style={{ flex: 1, padding: "var(--spacing-sm)", background: copied ? "var(--color-primary)" : "var(--color-secondary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
          {_(lang, 'Download .txt')}
        </button>
      </div>
    </div>
  );
}