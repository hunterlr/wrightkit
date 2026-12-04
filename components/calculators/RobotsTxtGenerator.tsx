'use client';

import { _ } from '@/lib/i18n';
import { useState } from 'react';

interface Props { lang: string; toolSlug: string; }

interface RuleEntry {
  id: string;
  path: string;
  type: 'Allow' | 'Disallow';
}

interface AgentGroup {
  id: string;
  userAgent: string;
  rules: RuleEntry[];
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

export default function RobotsTxtGenerator({ lang, toolSlug: _t }: Props) {
  const [allowAll, setAllowAll] = useState(true);
  const [agents, setAgents] = useState<AgentGroup[]>([
    { id: generateId(), userAgent: '*', rules: [{ id: generateId(), path: '/', type: 'Disallow' }] }
  ]);
  const [sitemap, setSitemap] = useState('');
  const [crawlDelay, setCrawlDelay] = useState('');
  const [copied, setCopied] = useState(false);

  function addAgent() {
    setAgents([...agents, { id: generateId(), userAgent: '', rules: [{ id: generateId(), path: '/', type: 'Disallow' }] }]);
  }

  function removeAgent(id: string) {
    setAgents(agents.filter(a => a.id !== id));
  }

  function updateAgentUserAgent(id: string, userAgent: string) {
    setAgents(agents.map(a => a.id === id ? { ...a, userAgent } : a));
  }

  function addRule(agentId: string) {
    setAgents(agents.map(a => a.id === agentId ? { ...a, rules: [...a.rules, { id: generateId(), path: '', type: 'Disallow' }] } : a));
  }

  function updateRule(agentId: string, ruleId: string, field: keyof RuleEntry, value: string) {
    setAgents(agents.map(a => {
      if (a.id !== agentId) return a;
      return { ...a, rules: a.rules.map(r => r.id === ruleId ? { ...r, [field]: value } : r) };
    }));
  }

  function removeRule(agentId: string, ruleId: string) {
    setAgents(agents.map(a => a.id === agentId ? { ...a, rules: a.rules.filter(r => r.id !== ruleId) } : a));
  }

  function generateRobotsTxt(): string {
    const lines: string[] = [];
    if (!allowAll) {
      agents.forEach(agent => {
        const ua = agent.userAgent.trim() || '*';
        lines.push(`User-agent: ${ua}`);
        agent.rules.forEach(rule => {
          if (rule.path.trim()) {
            const type = rule.type || 'Disallow';
            lines.push(`${type}: ${rule.path}`);
          }
        });
        lines.push('');
      });
      if (crawlDelay) {
        lines.push(`Crawl-delay: ${crawlDelay}`);
        lines.push('');
      }
      if (sitemap) {
        lines.push(`Sitemap: ${sitemap}`);
      }
    } else {
      lines.push('User-agent: *');
      lines.push('Allow: /');
      lines.push('');
      if (sitemap) {
        lines.push(`Sitemap: ${sitemap}`);
      }
    }
    return lines.join('\n');
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(generateRobotsTxt());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  function downloadTxt() {
    const text = generateRobotsTxt();
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'robots.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div data-calc-enhanced style={{ background: "var(--color-card-bg)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-lg)", padding: "var(--spacing-lg)", boxShadow: "var(--shadow-md)" }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'Robots.txt Generator')}</h3>

      {/* Allow/Disallow All */}
      <div style={{ marginBottom: 'var(--spacing-md)', padding: 'var(--spacing-sm)', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
        <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-secondary)" }}>
          {_(lang, 'Crawler Access')}
        </label>
        <div style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input type="radio" name="access" checked={allowAll} onChange={() => setAllowAll(true)} />
            {_(lang, 'Allow All')}
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)', cursor: 'pointer', fontSize: '0.875rem' }}>
            <input type="radio" name="access" checked={!allowAll} onChange={() => setAllowAll(false)} />
            {_(lang, 'Disallow All / Custom')}
          </label>
        </div>
      </div>

      {/* Agent Groups */}
      {!allowAll && (
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-sm)' }}>
            <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-text-secondary)" }}>
              {_(lang, 'Crawler Rules')}
            </label>
            <button onClick={addAgent} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', cursor: 'pointer' }}>
              + {_(lang, 'Add User-agent')}
            </button>
          </div>

          {agents.map(agent => (
            <div key={agent.id} style={{ padding: 'var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-sm)', background: 'var(--color-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>User-agent</label>
                {agents.length > 1 && (
                  <button onClick={() => removeAgent(agent.id)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.75rem' }}>✕</button>
                )}
              </div>
              <input type="text" value={agent.userAgent} onChange={e => updateAgentUserAgent(agent.id, e.target.value)} placeholder="*" style={{ width: '100%', padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-card-bg)', color: 'var(--color-text)', fontSize: '0.875rem', marginBottom: 'var(--spacing-xs)' }} />

              {/* Rules */}
              {agent.rules.map(rule => (
                <div key={rule.id} style={{ display: 'flex', gap: 'var(--spacing-xs)', alignItems: 'center', marginBottom: 'var(--spacing-xs)' }}>
                  <select value={rule.type} onChange={e => updateRule(agent.id, rule.id, 'type', e.target.value)} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-card-bg)', color: 'var(--color-text)', fontSize: '0.8rem', fontWeight: 600 }}>
                    <option value="Allow">Allow</option>
                    <option value="Disallow">Disallow</option>
                  </select>
                  <input type="text" value={rule.path} onChange={e => updateRule(agent.id, rule.id, 'path', e.target.value)} placeholder="/path/" style={{ flex: 1, padding: 'var(--spacing-xs) var(--spacing-sm)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-card-bg)', color: 'var(--color-text)', fontSize: '0.8rem' }} />
                  {agent.rules.length > 1 && (
                    <button onClick={() => removeRule(agent.id, rule.id)} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: '0.875rem', padding: 'var(--spacing-xs)' }}>✕</button>
                  )}
                </div>
              ))}

              <button onClick={() => addRule(agent.id)} style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', cursor: 'pointer', color: 'var(--color-primary)' }}>
                + {_(lang, 'Add Rule')}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Sitemap & Crawl-delay */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Sitemap URL')}
          </label>
          <input type="url" value={sitemap} onChange={e => setSitemap(e.target.value)} placeholder="https://example.com/sitemap.xml" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
        <div>
          <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
            {_(lang, 'Crawl-delay (sec)')}
          </label>
          <input type="number" min={0} value={crawlDelay} onChange={e => setCrawlDelay(e.target.value)} placeholder="10" style={{ width: "100%", padding: "var(--spacing-sm) var(--spacing-md)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", fontSize: "1rem" }} />
        </div>
      </div>

      {/* Output */}
      <div style={{ marginBottom: 'var(--spacing-md)' }}>
        <label style={{ display: "block", marginBottom: "var(--spacing-xs)", fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
          {_(lang, 'Generated robots.txt')}
        </label>
        <pre style={{ padding: 'var(--spacing-md)', background: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', whiteSpace: 'pre-wrap', wordWrap: 'break-word', fontFamily: 'monospace', maxHeight: '200px', overflow: 'auto', color: 'var(--color-text)' }}>
          {generateRobotsTxt()}
        </pre>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
        <button onClick={copyToClipboard} style={{ flex: 1, width: "100%", padding: "var(--spacing-sm)", background: "var(--color-primary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
          {copied ? (_(lang, '✓ Copied')) : (_(lang, 'Copy'))}
        </button>
        <button onClick={downloadTxt} style={{ flex: 1, width: "100%", padding: "var(--spacing-sm)", background: "var(--color-secondary)", color: "#fff", border: "none", borderRadius: "var(--radius-sm)", fontSize: "1rem", cursor: "pointer", fontWeight: 600 }}>
          {_(lang, 'Download .txt')}
        </button>
      </div>
    </div>
  );
}