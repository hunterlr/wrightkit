'use client';

import { useEffect, useState, useCallback } from 'react';

interface CookieTexts {
  title: string;
  description: string;
  necessary: string;
  analytics: string;
  marketing: string;
  acceptAll: string;
  rejectAll: string;
  savePreferences: string;
}

interface CookieConsentProps {
  lang: string;
  cookieTexts?: CookieTexts;
}

interface ConsentState {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

const STORAGE_KEY = 'cookieConsent';

const hoverStyles = `
  .cookie-btn-primary { padding: var(--spacing-xs) var(--spacing-md); background: var(--color-primary); color: #fff; border: none; border-radius: var(--radius-sm); font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: background 0.15s; }
  .cookie-btn-primary:hover { background: var(--color-primary-hover); }
  .cookie-btn-outline { padding: var(--spacing-xs) var(--spacing-md); background: transparent; color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: background 0.15s; }
  .cookie-btn-outline:hover { background: var(--color-bg-tertiary); }
  .cookie-btn-secondary { padding: var(--spacing-xs) var(--spacing-md); background: transparent; color: var(--color-secondary); border: 1px solid var(--color-secondary); border-radius: var(--radius-sm); font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: background 0.15s; }
  .cookie-btn-secondary:hover { background: var(--color-primary-light); }
`;

export default function CookieConsent({ lang, cookieTexts }: CookieConsentProps) {
  const [visible, setVisible] = useState(false);
  const [preferences, setPreferences] = useState<ConsentState>({
    necessary: true,
    analytics: false,
    marketing: false,
  });
  const [animatingOut, setAnimatingOut] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const timer = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveAndClose = useCallback(
    (prefs: ConsentState) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      setAnimatingOut(true);
      setTimeout(() => {
        setVisible(false);
        setAnimatingOut(false);
      }, 300);
    },
    [],
  );

  const handleAcceptAll = useCallback(() => {
    saveAndClose({ necessary: true, analytics: true, marketing: true });
  }, [saveAndClose]);

  const handleRejectAll = useCallback(() => {
    saveAndClose({ necessary: true, analytics: false, marketing: false });
  }, [saveAndClose]);

  const handleSavePreferences = useCallback(() => {
    saveAndClose(preferences);
  }, [saveAndClose, preferences]);

  if (!visible) return null;

  return (
    <>
      <style>{hoverStyles}</style>
      <div
        className="cookie-consent"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          background: 'var(--color-card-bg)',
          borderTop: '1px solid var(--color-border)',
          boxShadow: '0 -4px 16px var(--color-card-shadow)',
          padding: 'var(--spacing-md) var(--spacing-lg)',
          transition: 'transform 0.3s ease, opacity 0.3s ease',
          transform: animatingOut ? 'translateY(100%)' : 'translateY(0)',
          opacity: animatingOut ? 0 : 1,
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-md)',
          }}
        >
          <div>
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 600,
                marginBottom: 'var(--spacing-xs)',
                color: 'var(--color-text)',
              }}
            >
              {cookieTexts?.title || 'Cookie Consent'}
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', margin: 0 }}>
              {cookieTexts?.description || ''}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--spacing-md)',
              alignItems: 'center',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-xs)',
                fontSize: '0.875rem',
                color: 'var(--color-text)',
                cursor: 'not-allowed',
                opacity: 0.7,
              }}
            >
              <input
                type="checkbox"
                checked={preferences.necessary}
                disabled
                style={{ accentColor: 'var(--color-primary)' }}
              />
              {cookieTexts?.necessary || 'Necessary'}
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-xs)',
                fontSize: '0.875rem',
                color: 'var(--color-text)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, analytics: e.target.checked }))
                }
                style={{ accentColor: 'var(--color-primary)' }}
              />
              {cookieTexts?.analytics || 'Analytics'}
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-xs)',
                fontSize: '0.875rem',
                color: 'var(--color-text)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={(e) =>
                  setPreferences((prev) => ({ ...prev, marketing: e.target.checked }))
                }
                style={{ accentColor: 'var(--color-primary)' }}
              />
              {cookieTexts?.marketing || 'Marketing'}
            </label>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--spacing-sm)',
            }}
          >
            <button onClick={handleAcceptAll} className="cookie-btn-primary">
              {cookieTexts?.acceptAll || 'Accept All'}
            </button>
            <button onClick={handleRejectAll} className="cookie-btn-outline">
              {cookieTexts?.rejectAll || 'Reject All'}
            </button>
            <button onClick={handleSavePreferences} className="cookie-btn-secondary">
              {cookieTexts?.savePreferences || 'Save Preferences'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
