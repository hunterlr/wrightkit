import type { ToolMeta } from './types'
import allComponentStrings from '@/lib/component-strings.json'

// Cache loaded locale data
const localeCache = new Map<string, Record<string, unknown>>()

// Pre-load locales synchronously during build
let localesData: Record<string, Record<string, Record<string, unknown>>> = {}

// Resolve dot-notation keys like 'home.heroTitle' against a nested object
function resolveKey(obj: Record<string, unknown>, key: string): unknown {
  const parts = key.split('.')
  let current: unknown = obj
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return current
}

export function preloadLocalesSync(lang: string, data: Record<string, Record<string, unknown>>): void {
    localesData[lang] = data
}

// Component-level translations (shared across all tools)
// Using the JSON import directly so it's bundled for both server and client
const componentStrings: Record<string, Record<string, string>> = allComponentStrings

export function preloadComponentStrings(_data: Record<string, Record<string, string>>): void {
    // No-op: componentStrings is now the JSON import itself, available in both SSR and CSR
}

export function _(lang: string, en: string): string {
    // Client-side: use window.__COMPONENT_STRINGS__ injected by layout
    // Server-side: use module-level componentStrings
    const cs = (typeof window !== 'undefined' && (window as any).__COMPONENT_STRINGS__) || componentStrings
    const langData = cs[lang]
    if (langData && langData[en]) return langData[en]
    const enData = cs['en']
    if (enData && enData[en]) return enData[en]
    return en
}

export function t(lang: string, category: string, key: string, fallback?: string): string {
    const catData = localesData[lang]?.[category]
    if (catData) {
        const resolved = resolveKey(catData, key)
        if (typeof resolved === 'string') return resolved
    }
    const enCatData = localesData['en']?.[category]
    if (enCatData) {
        const resolved = resolveKey(enCatData, key)
        if (typeof resolved === 'string') return resolved
    }
    return fallback ?? key
}

export function getCommonCategories(lang: string): Record<string, string> {
    const common = localesData[lang]?.['common'] as Record<string, unknown> | undefined
    const categories = common?.['categories']
    if (categories && typeof categories === 'object') return categories as Record<string, string>
    const enCommon = localesData['en']?.['common'] as Record<string, unknown> | undefined
    const enCategories = enCommon?.['categories']
    return enCategories && typeof enCategories === 'object' ? (enCategories as Record<string, string>) : {}
}

export function getCommonTools(lang: string): Record<string, string> {
    const common = localesData[lang]?.['common'] as Record<string, unknown> | undefined
    const tools = common?.['tools']
    if (tools && typeof tools === 'object') return tools as Record<string, string>
    const enCommon = localesData['en']?.['common'] as Record<string, unknown> | undefined
    const enTools = enCommon?.['tools']
    return enTools && typeof enTools === 'object' ? (enTools as Record<string, string>) : {}
}

export function getToolMeta(lang: string, category: string, toolSlug: string): ToolMeta | null {
    // First try the specific category
    const catData = localesData[lang]?.[category]
    const enCatData = localesData['en']?.[category]
    if (catData && typeof catData[toolSlug] === 'object' && catData[toolSlug] !== null) {
        return catData[toolSlug] as ToolMeta
    }
    if (enCatData && typeof enCatData[toolSlug] === 'object' && enCatData[toolSlug] !== null) {
        return enCatData[toolSlug] as ToolMeta
    }

    // Fallback: search across all categories for this tool slug
    const searchCat = lang === 'en' ? 'en' : lang
    if (localesData[searchCat]) {
        for (const cat of Object.keys(localesData[searchCat])) {
            if (cat === 'common') continue // skip common.json
            const catObj = localesData[searchCat][cat]
            if (catObj && typeof catObj[toolSlug] === 'object' && catObj[toolSlug] !== null) {
                return catObj[toolSlug] as ToolMeta
            }
        }
    }

    // Also search English as fallback
    if (lang !== 'en' && localesData['en']) {
        for (const cat of Object.keys(localesData['en'])) {
            if (cat === 'common') continue
            const catObj = localesData['en'][cat]
            if (catObj && typeof catObj[toolSlug] === 'object' && catObj[toolSlug] !== null) {
                return catObj[toolSlug] as ToolMeta
            }
        }
    }

    return null
}

export function formatNumber(lang: string, n: number): string {
    const localeMap: Record<string, string> = {
        zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', fr: 'fr-FR', de: 'de-DE', en: 'en-US'
    };
    return n.toLocaleString(localeMap[lang] || 'en-US');
}

export function getCurrencySymbol(lang: string): string {
  const map: Record<string, string> = { zh: '¥', hi: '₹', es: '€', fr: '€', de: '€' };
  return map[lang] || '$';
}

export function formatDate(lang: string, date: Date): string {
    const localeMap: Record<string, string> = {
        zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', fr: 'fr-FR', de: 'de-DE', en: 'en-US'
    };
    return date.toLocaleDateString(localeMap[lang] || 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
