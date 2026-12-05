# WrightKit

**English** | [中文](#中文摘要)

> 287 browser-based utilities across 12 categories and 6 languages, shipped as a fully static site.

**[wrightkit.com](https://wrightkit.com)** · English | [简体中文](README.zh-CN.md)

<p align="center">
  <img src="screenshots/01-home-en-light.png" width="49%">
  <img src="screenshots/02-home-en-dark.png" width="49%">
</p>

## Why I built it

Most online utility sites are the same: three ad slots above the fold, a sign-up wall, and a form that quietly posts your JSON or PDF to a server you've never heard of. For things like formatting a JSON blob, converting 12 cm to inches, or checking an EMI, that's a bad trade.

WrightKit takes the opposite approach. Every tool runs entirely in the browser — nothing is uploaded, nothing is stored. The whole site is pre-rendered HTML, so it loads fast, works offline once cached, and is indexable by search engines without a runtime.

## What's inside

| Category | Tools | Examples |
|---|---:|---|
| Finance | 76 | EMI, SIP, income tax, GST, loan comparison |
| Developer tools | 75 | JSON formatter, regex tester, JWT decoder, cron builder |
| Text tools | 30 | Word counter, diff, case converter, readability |
| Converters | 29 | Units, temperature, roman numerals, timestamps |
| Health | 17 | BMI, BMR, body fat, pregnancy, sleep |
| Other | 13 | Pomodoro, resume builder, privacy policy generator |
| Calculators | 11 | Scientific, percentage, dates, quadratic solver |
| Hash tools | 8 | MD5, SHA-1/256/512, bcrypt, HMAC, CRC32 |
| Charts | 7 | Line, bar, pie, scatter, histogram, bubble |
| Games | 7 | 2048, minesweeper, snake, tic-tac-toe |
| Image tools | 7 | Compress, convert, crop, watermark, resize |
| PDF tools | 7 | Split/merge, rotate, reorder, extract text, compress |
| **Total** | **287** | |

Screenshots: [tool page](screenshots/03-tool-emi-en.png) · [all tools](screenshots/04-all-tools-en.png) · [Chinese UI](screenshots/05-home-zh.png) · [mobile](screenshots/06-mobile-home.png)

## How it's built

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | File-based routing maps 1:1 to `/{locale}/{category}/{tool}` — no router config to keep in sync with 287 tools |
| Language | TypeScript | Tool metadata is typed; adding a tool without the right fields fails the build |
| Output | Static export (`output: 'export'`) | 1,896 pre-rendered pages, deployable to any CDN / object storage |
| Styling | CSS custom properties | One `[data-theme="dark"]` block flips the whole site |
| i18n | Path prefix + per-tool JSON | Default locale unprefixed, others under `/zh`, `/de`, `/es`, `/fr`, `/hi` |
| Tests | Playwright | Smoke tests over rendered pages, plus scripts that assert no hard-coded CJK in English pages |

### Design decisions

**Static export instead of SSR.** Search traffic is the whole point of a tool site. With 287 tools × 6 languages, a server-rendered setup means 1,700+ cold render paths to keep warm; a pre-rendered export means the CDN just serves files. The cost is no server-side personalization, which this product doesn't need.

**One message file per tool, not one per language.** A single `en.json` with 287 tools becomes a 600 KB file that every contributor edits and every merge conflicts on. Splitting by category and tool keeps diffs local, and the build fails loudly if a locale file is missing a key.

**Theme resolved before first paint.** The `data-theme` attribute is written into the HTML at build time rather than toggled after hydration. The naive approach — read `localStorage` in a `useEffect` — gives a white flash on every navigation, which is very visible on a dark-theme site.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000

npm run build    # static export → out/  (1,896 pages)
npm start        # serve the built output locally
```

Deploy: the `out/` directory is a plain static site. `wrangler.toml` is configured for Cloudflare Pages (`pages_build_output_dir = "out"`); Vercel, Netlify and GitHub Pages work the same way.

## Project structure

```
app/[lang]/[category]/[tool]/   # route tree — one page per tool per locale
components/calculators/         # 287 tool components, client-side
components/page/                # shells: header, footer, cards, search
lib/toolCardData.ts             # tool registry (id, category, i18n keys, SEO)
lib/i18n.ts                     # locale resolution and message loading
locales/{en,zh,de,es,fr,hi}/    # per-category, per-tool message files
scripts/                        # build-time SEO + verification scripts
```

## Notes

- A few tools call public APIs (IP lookup, WHOIS, DNS, SSL check) — those need network access; everything else is offline-capable.
- Ad slots are part of the layout but carry no live ad code in this repository.

## License

MIT

---

## 中文摘要

287 个纯浏览器端工具，12 个分类、6 种语言，整站静态导出，**没有后端、没有埋点**。

做这个的原因：市面上的在线工具站差不多都是三块广告、一个注册墙，然后把你粘进去的 JSON 或 PDF
悄悄发到某台服务器。转个 JSON、换个单位、算个 EMI 而已，这笔交易不划算。

WrightKit 反过来：所有工具在浏览器里跑，不上传、不保存。整站预渲染成 HTML，加载快、能离线、
搜索引擎不用执行 JS 也能收录。

完整中文说明见 [README.zh-CN.md](README.zh-CN.md)。
