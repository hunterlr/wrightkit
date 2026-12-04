'use client';
import { useEffect } from 'react';

const STORAGE_KEY = 'wrightkit_recent_tools';

export interface RecentTool {
  cat: string;
  slug: string;
  lang: string;
  ts: number;
}

export function readRecentTools(lang: string): RecentTool[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as RecentTool[];
    return all.filter((r) => r.lang === lang).slice(0, 10);
  } catch {
    return [];
  }
}

export default function RecentToolsTracker({ lang, category, tool }: { lang: string; category: string; tool: string }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let all: RecentTool[] = raw ? JSON.parse(raw) : [];
      all = all.filter((r) => !(r.cat === category && r.slug === tool));
      all.unshift({ cat: category, slug: tool, lang, ts: Date.now() });
      all = all.slice(0, 30);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // localStorage unavailable — skip silently
    }
  }, [lang, category, tool]);
  return null;
}
