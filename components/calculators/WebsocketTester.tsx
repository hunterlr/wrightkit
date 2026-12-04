'use client';
import { _ } from '@/lib/i18n';
import { useState, useRef } from 'react';

interface Props { lang: string; toolSlug: string; }

export default function WebsocketTester({ lang }: Props) {
  const [url, setUrl] = useState('wss://echo.websocket.org');
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  function connect() {
    if (wsRef.current) wsRef.current.close();
    const ws = new WebSocket(url);
    wsRef.current = ws;
    ws.onopen = () => { setConnected(true); setMessages(prev => prev.concat('[*] ' + (_(lang, 'Connected')))); };
    ws.onmessage = (e) => setMessages(prev => prev.concat('[<-] ' + e.data));
    ws.onclose = () => { setConnected(false); setMessages(prev => prev.concat('[*] ' + (_(lang, 'Disconnected')))); };
    ws.onerror = () => setMessages(prev => prev.concat('[*] Error'));
  }

  function send() {
    if (wsRef.current && connected) {
      wsRef.current.send(input);
      setMessages(prev => prev.concat('[->] ' + input));
      setInput('');
    }
  }

  function disconnect() {
    wsRef.current?.close();
  }

  return (
    <div style={{ background: 'var(--color-card-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', boxShadow: 'var(--shadow-md)' }}>
      <h3 style={{ marginBottom: 'var(--spacing-md)' }}>{_(lang, 'WebSocket Tester')}</h3>
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <input value={url} onChange={e => setUrl(e.target.value)} style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '0.85rem' }} />
          {!connected ? (
            <button onClick={connect} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Connect')}</button>
          ) : (
            <button onClick={disconnect} style={{ padding: 'var(--spacing-sm) var(--spacing-md)', background: 'var(--color-danger, #e74c3c)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 600 }}>{_(lang, 'Disconnect')}</button>
          )}
        </div>
        <div style={{ padding: 'var(--spacing-xs) var(--spacing-sm)', background: 'var(--color-surface)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: connected ? 'var(--color-success, #27ae60)' : 'var(--color-text-secondary)' }}>
          {connected ? (_(lang, 'Connected')) : (_(lang, 'Disconnected'))}
        </div>
        <div style={{ height: '200px', overflowY: 'auto', padding: 'var(--spacing-md)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', fontFamily: 'monospace', fontSize: '0.75rem' }}>
          {messages.map((msg, i) => <div key={i} style={{ marginBottom: '2px' }}>{msg}</div>)}
          {messages.length === 0 && <div style={{ color: 'var(--color-text-muted)' }}>{_(lang, 'Messages will appear here')}</div>}
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder={_(lang, 'Type message...')} disabled={!connected} style={{ flex: 1, padding: 'var(--spacing-sm) var(--spacing-md)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: 'var(--color-bg)', color: 'var(--color-text)' }} />
          <button onClick={send} disabled={!connected} style={{ padding: 'var(--spacing-sm) var(--spacing-lg)', background: connected ? 'var(--color-primary)' : 'var(--color-border)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', cursor: connected ? 'pointer' : 'not-allowed', fontWeight: 600 }}>{_(lang, 'Send')}</button>
        </div>
      </div>
    </div>
  );
}