"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface LanguageSwitcherProps {
  lang: string;
}

const ALL_LANGS = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "hi", label: "हिन्दी" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "zh", label: "中文" },
];

export default function LanguageSwitcher({ lang }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const current = ALL_LANGS.find((l) => l.code === lang) || ALL_LANGS[0];

  function getLangHref(targetLang: string): string {
    // Remove any existing language prefix
    let path = pathname;
    for (const l of ALL_LANGS) {
      if (l.code === "en") continue;
      if (path.startsWith(`/${l.code}/`) || path === `/${l.code}`) {
        path = path.slice(l.code.length + 1) || "/";
        break;
      }
    }
    // The 404 route has no localised counterpart (only /404/ is exported), so
    // switching language there used to link to /es/_not-found/ — a 404 URL.
    if (path.startsWith("/_not-found") || path.startsWith("/404")) {
      return targetLang === "en" ? "/" : `/${targetLang}/`;
    }
    // Data pages are published in English only; prefixing them produced
    // /es/data/... links with no matching page.
    if (path === "/data" || path.startsWith("/data/")) {
      return path;
    }
    if (targetLang === "en") return path;
    return `/${targetLang}${path}`;
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  // Navigating with the browser back/forward keys should not leave the menu open.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function onTriggerKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
      window.requestAnimationFrame(() => itemRefs.current[0]?.focus());
    }
  }

  function onPanelKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const links = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
    if (links.length === 0) return;
    const idx = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = e.key === "ArrowDown" ? idx + 1 : idx - 1;
    links[(next + links.length) % links.length]?.focus();
  }

  return (
    <>
      <style>{`
        .lang-switch { position: relative; flex-shrink: 0; }
        .lang-switch-trigger { display: inline-flex; align-items: center; gap: 4px; background: none; border: 1px solid var(--color-border); border-radius: var(--radius-sm); cursor: pointer; padding: var(--spacing-xs); color: var(--color-text); font-size: 0.75rem; font-weight: 600; line-height: 1; }
        .lang-switch-trigger:hover { background: var(--color-bg-tertiary); }
        .lang-switch-caret { font-size: 0.625rem; color: var(--color-text-muted); }
        .lang-switch-panel { position: absolute; top: calc(100% + 6px); right: 0; display: none; min-width: 150px; max-width: 70vw; padding: var(--spacing-xs); background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-sm); box-shadow: var(--shadow-lg); z-index: 102; }
        .lang-switch-panel.open { display: block; }
        .lang-switch-item { display: flex; align-items: center; justify-content: space-between; gap: var(--spacing-sm); padding: 8px 10px; border-radius: var(--radius-sm); font-size: 0.8125rem; color: var(--color-text-secondary); text-decoration: none; white-space: nowrap; }
        .lang-switch-item:hover { background: var(--color-bg-tertiary); color: var(--color-text); text-decoration: none; }
        .lang-switch-item.is-current { color: var(--color-primary); font-weight: 600; }
        .lang-switch-code { font-size: 0.6875rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
      `}</style>
      <div className="lang-switch" ref={rootRef}>
        <button
          ref={triggerRef}
          type="button"
          className="lang-switch-trigger"
          aria-haspopup="true"
          aria-expanded={open}
          aria-label={`Language: ${current.label}`}
          onClick={() => setOpen((v) => !v)}
          onKeyDown={onTriggerKeyDown}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          {current.code.toUpperCase()}
          <span className="lang-switch-caret" aria-hidden="true">▾</span>
        </button>

        <div className={`lang-switch-panel${open ? " open" : ""}`} onKeyDown={onPanelKeyDown}>
          {ALL_LANGS.map((l, i) =>
            l.code === lang ? (
              <span
                key={l.code}
                className="lang-switch-item is-current"
                aria-current="true"
              >
                {l.label}
                <span className="lang-switch-code">{l.code.toUpperCase()}</span>
              </span>
            ) : (
              <Link
                key={l.code}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                href={getLangHref(l.code)}
                className="lang-switch-item"
                hrefLang={l.code}
                prefetch={false}
                onClick={() => setOpen(false)}
              >
                {l.label}
                <span className="lang-switch-code">{l.code.toUpperCase()}</span>
              </Link>
            )
          )}
        </div>
      </div>
    </>
  );
}