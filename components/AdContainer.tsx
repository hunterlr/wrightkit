'use client';

import { useEffect, useState, useRef } from 'react';
import { adsConfig } from '@/lib/ads';

interface AdContainerProps {
  slot: 'top' | 'sidebar' | 'inContent' | 'bottom';
  lang: string;
}

const dimensions: Record<AdContainerProps['slot'], { width: number; height: number }> = {
  top: { width: 728, height: 90 },
  sidebar: { width: 300, height: 250 },
  inContent: { width: 336, height: 280 },
  bottom: { width: 728, height: 90 },
};

export default function AdContainer({ slot, lang: _lang }: AdContainerProps) {
  const [timedOut, setTimedOut] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const config = adsConfig[slot];
  const dim = dimensions[slot];

  useEffect(() => {
    if (!config.enabled) return;

    // Start a 5-second timeout to auto-hide if ad fails to load
    timerRef.current = setTimeout(() => {
      setTimedOut(true);
    }, 5000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [config.enabled]);

  // If ads are disabled, render nothing at all — reserving height would only
  // leave a blank gap above every tool.
  if (!config.enabled) {
    return null;
  }

  // If timed out (ad failed to load), hide
  if (timedOut) {
    return (
      <div
        style={{
          width: '100%',
          minHeight: dim.height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-hidden
      />
    );
  }

  // Reserved slot rendering
  if (config.mode === 'reserved') {
    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--spacing-sm) 0',
        }}
      >
        <span
          style={{
            fontSize: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--color-text-muted)',
            marginBottom: 4,
          }}
        >
          Advertisement
        </span>
        <div
          style={{
            width: dim.width,
            maxWidth: '100%',
            height: dim.height,
            background: 'var(--color-ad-bg)',
            border: '1px dashed var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            color: 'var(--color-text-muted)',
            overflow: 'hidden',
          }}
          data-ad-slot={slot}
        >
          Ad Slot ({slot})
        </div>
      </div>
    );
  }

  // Fallback (mode 'none' but enabled) — just show empty space
  return (
    <div
      style={{
        width: '100%',
        minHeight: dim.height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-hidden
    />
  );
}
