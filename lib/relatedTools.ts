import { categoryToolMap } from './categoryTools'

// Deterministic rotation helper.
//
// The related-tools block used to take the first twelve slugs of a category on
// every page, so those twelve collected hundreds of internal links (every page
// in the category linked to them) while the remaining pages got a handful.
// Starting the window at a hash of the current slug spreads the links evenly:
// over all pages of a category every sibling ends up with the same number.
export function rotatePool(pool: string[], seed: string, count: number): string[] {
  if (pool.length <= count) return pool
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  const start = h % pool.length
  const out: string[] = []
  for (let i = 0; i < count; i++) out.push(pool[(start + i) % pool.length])
  return out
}

export function getRelatedSlugs(category: string, currentSlug: string, count = 12): string[] {
  const tools = categoryToolMap[category] || []
  return rotatePool(
    tools.filter((slug) => slug !== currentSlug),
    currentSlug,
    count,
  )
}
