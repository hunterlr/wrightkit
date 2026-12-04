'use client';
import Link from 'next/link';
import ThemeToggle from './ThemeToggle';
import SearchBox from './SearchBox';
import LanguageSwitcher from './LanguageSwitcher';
import { useState, useRef, useEffect } from 'react';
import enCommon from '@/locales/en/common.json';
import zhCommon from '@/locales/zh/common.json';
import esCommon from '@/locales/es/common.json';
import hiCommon from '@/locales/hi/common.json';
import frCommon from '@/locales/fr/common.json';
import deCommon from '@/locales/de/common.json';
import { categoryToolMap, allCategorySlugs } from '@/lib/categoryTools';
const commonByLang: Record<string, Record<string, unknown>> = { en: enCommon, zh: zhCommon, es: esCommon, hi: hiCommon, fr: frCommon, de: deCommon };
function t(lang: string, _category: string, key: string): string {
  const cat = commonByLang[lang] as Record<string, unknown> | undefined;
  if (cat) {
    const parts = key.split('.');
    let cur: unknown = cat;
    for (const p of parts) { if (cur && typeof cur === 'object' && p in cur) cur = (cur as Record<string, unknown>)[p]; else return key; }
    if (typeof cur === 'string') return cur;
  }
  return key;
}

interface HeaderProps {
  lang: string;
  category?: string;
}

const allCategories = allCategorySlugs.filter(cat => (categoryToolMap[cat] || []).length > 0);

export default function Header({ lang, category }: HeaderProps) {
  const prefix = lang === 'en' ? '' : '/' + lang;

  const commonData = commonByLang[lang] as Record<string, unknown> | undefined;
  const toolTitles = (commonData?.tools as Record<string, string> | undefined) ?? {};
  const categoryTitles = (commonData?.categories as Record<string, string> | undefined) ?? {};

  const desktopFeaturedCategories = ['calculators', 'finance', 'health'];
  const dropdownCategories = allCategories.filter((cat) => !desktopFeaturedCategories.includes(cat) && (categoryToolMap[cat] || []).length > 0);
  const visibleCategories = allCategories.filter(
    (cat) => (categoryToolMap[cat] || []).length > 0
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && dropdownOpen) {
        setDropdownOpen(false);
        moreBtnRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'var(--color-bg)',
        borderBottom: '1px solid var(--color-border)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        backgroundClip: 'padding-box',
      }}
    >
      <style>{`
        .header-inner { display: flex; align-items: center; justify-content: space-between; max-width: 1200px; margin: 0 auto; padding: 0 var(--spacing-md); height: 56px; gap: var(--spacing-sm); }
        .header-logo { font-size: 1.125rem; font-weight: 700; color: var(--color-text); text-decoration: none; display: flex; align-items: center; gap: var(--spacing-xs); flex-shrink: 0; }
        .header-logo:hover { color: var(--color-primary); text-decoration: none; }
        .header-search { flex: 1; max-width: 280px; min-width: 100px; }
        .header-search input { width: 100%; padding: var(--spacing-xs) var(--spacing-sm); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-bg-tertiary); color: var(--color-text); font-size: 0.875rem; outline: none; transition: border-color 0.15s; }
        .header-search input:focus { border-color: var(--color-primary); }
        .desktop-nav-wrap { flex: 1; overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none; }
        .desktop-nav-wrap::-webkit-scrollbar { display: none; }
        .header-nav { display: flex; align-items: center; gap: 2px; }
        .header-nav-link { font-size: 0.8125rem; color: var(--color-text-secondary); text-decoration: none; padding: 4px 10px; border-radius: var(--radius-sm); white-space: nowrap; transition: background 0.15s, color 0.15s; flex-shrink: 0; }
        .header-nav-link:hover { background: var(--color-bg-tertiary); color: var(--color-text); text-decoration: none; }
        .header-nav-link.active { color: var(--color-primary); background: var(--color-primary-light); }
        .header-actions { display: flex; align-items: center; gap: var(--spacing-sm); flex-shrink: 0; }
        .lang-link { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: var(--color-text-muted); text-decoration: none; padding: var(--spacing-xs); border-radius: var(--radius-sm); transition: color 0.15s; }
        .lang-link:hover { color: var(--color-text); text-decoration: none; }
        .lang-link.active-lang { color: var(--color-primary); }
        .mobile-toggle { display: none; background: none; border: none; cursor: pointer; padding: var(--spacing-xs); color: var(--color-text); }
        .more-btn { font-size: 0.8125rem; padding: 4px 10px; white-space: nowrap; list-style: none; cursor: pointer; color: var(--color-text-secondary); border-radius: var(--radius-sm); transition: background 0.15s, color 0.15s; background: none; border: none; }
        .more-btn:hover { background: var(--color-bg-tertiary); color: var(--color-text); }
        .dropdown-panel { position: absolute; top: 100%; left: 0; display: none; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); z-index: 101; min-width: 180px; padding: var(--spacing-xs); max-height: calc(100vh - 64px); overflow-y: auto; }
        .dropdown-panel.open { display: block; }
        .dropdown-item { display: block; padding: 6px 12px !important; border-radius: var(--radius-sm); }
        #header-menu-checkbox { display: none; }
        @media (max-width: 900px) {
          .desktop-nav-wrap { display: none; }
          .more-wrapper { display: none; }
          .mobile-toggle { display: inline-flex; align-items: center; justify-content: center; }
          .header-search { max-width: 100%; }
          .header-nav.mobile-open { display: flex; flex-direction: column; position: absolute; top: 56px; left: 0; right: 0; background: var(--color-bg); border-bottom: 1px solid var(--color-border); box-shadow: var(--shadow-md); padding: var(--spacing-sm) var(--spacing-md); gap: var(--spacing-xs); z-index: 99; }
        }
        @media (max-width: 360px) {
          .header-inner { padding: 0 var(--spacing-sm); gap: var(--spacing-xs); }
          .header-search { min-width: 60px; }
        }
        @media (max-width: 900px) {
          #header-menu-checkbox:not(:checked) ~ .mobile-nav-wrap .header-nav.mobile-open { display: none !important; }
          #header-menu-checkbox:checked ~ .mobile-nav-wrap .header-nav.mobile-open { display: flex !important; }
        }
        @media (min-width: 901px) {
          #header-menu-checkbox:not(:checked) ~ .mobile-nav-wrap .header-nav.mobile-open { display: none !important; }
        }
      `}</style>

      <input type="checkbox" id="header-menu-checkbox" />

      <div className="header-inner">
        <Link href={`${prefix}/`} className="header-logo">
          WrightKit
        </Link>

        <div className="header-search">
          <SearchBox lang={lang} prefix={prefix} toolTitles={toolTitles} categoryTitles={categoryTitles} />
        </div>

        <div className="desktop-nav-wrap">
          <nav className="header-nav">
            <Link href={`${prefix}/all-tools/`} className={`header-nav-link ${category === 'all-tools' ? 'active' : ''}`}>
              {t(lang, 'common', 'nav.tools')}
            </Link>
            <Link href={`${prefix}/guides/`} className={`header-nav-link ${category === 'guides' ? 'active' : ''}`}>
              {t(lang, 'common', 'nav.guides')}
            </Link>
            {desktopFeaturedCategories.map((cat) => (
              <Link key={cat} href={`${prefix}/${cat}/`} className={`header-nav-link ${category === cat ? 'active' : ''}`}>
                {t(lang, 'common', `categories.${cat}`)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="header-actions">
          <div className="more-wrapper" style={{ position: 'relative' }} ref={moreRef}>
            <button ref={moreBtnRef} className="more-btn" aria-haspopup="true" aria-expanded={dropdownOpen} onClick={() => setDropdownOpen((v) => !v)}>
              {t(lang, 'common', 'nav.more')} ▾
            </button>
            <div className={`dropdown-panel${dropdownOpen ? ' open' : ''}`}>
              {dropdownCategories.map((cat) => (
                <Link key={cat} href={`${prefix}/${cat}/`} className={`header-nav-link dropdown-item ${category === cat ? 'active' : ''}`} onClick={() => setDropdownOpen(false)}>
                  {t(lang, 'common', `categories.${cat}`)}
                </Link>
              ))}
            </div>
          </div>
          <ThemeToggle />
          <LanguageSwitcher lang={lang} />
          <label htmlFor="header-menu-checkbox" className="mobile-toggle" aria-label="Toggle menu">
            <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </label>
        </div>
      </div>

      <div className="mobile-nav-wrap">
        <nav className="header-nav mobile-open" >
          <Link href={prefix + '/all-tools/'} className={'header-nav-link ' + (category === 'all-tools' ? 'active' : '')}>
            {t(lang, 'common', 'nav.tools')}
          </Link>
          <Link href={prefix + '/guides/'} className={'header-nav-link ' + (category === 'guides' ? 'active' : '')}>
            {t(lang, 'common', 'nav.guides')}
          </Link>
          {visibleCategories.map((cat) => (
            <Link key={cat} href={prefix + '/' + cat + '/'} className={'header-nav-link ' + (category === cat ? 'active' : '')}>
              {t(lang, 'common', 'categories.' + cat)}
            </Link>
          ))}
          <label htmlFor="header-menu-checkbox" className="lang-link" style={{ cursor: 'pointer', marginTop: 'var(--spacing-xs)' }}>
            {t(lang, 'common', 'nav.close')}
          </label>
        </nav>
      </div>

    </header>
  );
}