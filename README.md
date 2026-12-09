# WrightKit

Static site with 287 browser-only utilities across 12 categories and 6 languages, exported to plain HTML.

**English | [中文](README.zh-CN.md)**

## What it does

- 287 tools that run entirely in the browser: converters, calculators, developer tools, text/image/PDF utilities, hash tools, games.
- 6 locales (English, 简体中文, Deutsch, Español, Français, हिन्दी) with per-locale routing, hreflang and localized metadata.
- Tools with heavy logic (PDF, image, hashing) load their libraries lazily, so the first paint stays small.
- SEO artefacts generated at build time: 5 sitemaps covering 1,894 URLs, `llms.txt`, per-page titles/descriptions/keywords.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router), TypeScript |
| Output | Static export (`output: 'export'`), trailing slashes |
| Styling | Tailwind-based global CSS, light/dark themes |
| Content | JSON locale files per tool (`locales/<lang>/<category>/<tool>.json`) |
| Hosting | Cloudflare Pages (any static host works) |

## Project structure

```
app/(en)/            English routes: [category]/[tool], data pages, guides
app/de|es|fr|hi|zh/  localized route trees
components/          UI: header/footer, calculators, ads, consent, embed mode
lib/                 i18n, hreflang, categories, ad slots, analytics, helpers
locales/             one JSON per tool per language + category/page indexes
public/              static assets, robots.txt, ads.txt, headers, redirects
scripts/             build helpers: sitemap, llms.txt, IndexNow, audits, tests
styles/              global CSS
screenshots/         README captures
```

## Usage

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # static export into out/ (+ sitemaps, llms.txt)
npm run build:full     # build + language consistency check
npm run lint
npm run indexnow       # submit changed URLs (needs IndexNow key)
./deploy.sh            # build + deploy to Cloudflare Pages + IndexNow
```

`npm run dev` is enough for local work; production output is the `out/` directory.

## Configuration

| Name | Where | Meaning |
|---|---|---|
| `NEXT_BUILD_WORKERS` | env | Cap static-export workers; set to `2` on memory-tight machines to avoid OOM |
| `CLOUDFLARE_API_TOKEN` | env (set by `deploy.sh`) | Pages deploy token |
| `CLOUDFLARE_ACCOUNT_ID` | env (set by `deploy.sh`) | Cloudflare account |
| `cloudflare.txt` | repo root, git-ignored | Two lines read by `deploy.sh`: 账户 / 令牌 |
| `locales/<lang>/<category>/<tool>.json` | repo | Tool copy: title, description, intro, FAQ, examples |
| `public/_headers`, `public/_redirects` | repo | Cloudflare Pages headers and redirect rules |

Scripts in `package.json`: `prebuild` (fetch exchange rates), `build`, `postbuild` (sitemap + llms), `indexnow`, `fix-lang`.

## Screenshots

| Home (EN, light) | Home (EN, dark) |
|---|---|
| ![home-light](screenshots/01-home-en-light.png) | ![home-dark](screenshots/02-home-en-dark.png) |

| Tool page | Category listing |
|---|---|
| ![tool](screenshots/03-tool-emi-en.png) | ![all](screenshots/04-all-tools-en.png) |

| 中文首页 | Mobile |
|---|---|
| ![zh](screenshots/05-home-zh.png) | ![mobile](screenshots/06-mobile-home.png) |

Captured from the built site, not mock-ups.

## Notes

- No backend: every tool runs client-side; nothing is uploaded to a server.
- `deploy.sh` also submits changed URLs through IndexNow; a full rebuild changes chunk hashes and inflates the submission count.
- Build time and memory grow with the number of pages; on a low-memory machine use `NEXT_BUILD_WORKERS=2`.