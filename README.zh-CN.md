# WrightKit

纯静态在线工具站：12 个分类、287 个浏览器端工具，6 种语言，导出为纯 HTML。

**中文 | [English](README.md)**

## 做什么

- 287 个完全在浏览器里运行的工具：转换、计算器、开发者工具、文本/图片/PDF、哈希、小游戏。
- 6 种语言（英语、简体中文、德语、西班牙语、法语、印地语），按语言分路由，带 hreflang 与本地化 meta。
- PDF、图片、哈希等重逻辑工具按需加载依赖，保证首屏体积。
- 构建期生成 SEO 产物：5 个 sitemap 共 1,894 条 URL、`llms.txt`、每页标题/描述/关键词。

## 技术栈

- 框架：Next.js 14（App Router）+ TypeScript
- 输出：静态导出（`output: 'export'`），带尾斜杠
- 样式：Tailwind 体系下的全局 CSS，明暗双主题
- 内容：每个工具一份 JSON（`locales/<语言>/<分类>/<工具>.json`）
- 托管：Cloudflare Pages（换任何静态托管也能跑）

## 目录结构

```
app/(en)/            英文路由：[category]/[tool]、数据页、指南
app/de|es|fr|hi|zh/  各语言路由树
components/          页头页脚、计算器组件、广告位、Cookie 同意、嵌入模式
lib/                 i18n、hreflang、分类、广告位、统计、辅助函数
locales/             每个工具每种语言一份 JSON + 分类/页面索引
public/              静态资源、robots.txt、ads.txt、headers、redirects
scripts/             构建辅助：sitemap、llms.txt、IndexNow、审计、测试
styles/              全局样式
screenshots/         README 截图
```

## 使用

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # 静态导出到 out/（并生成 sitemap、llms.txt）
npm run build:full     # 构建 + 语言一致性检查
npm run lint
npm run indexnow       # 提交变更 URL（需 IndexNow key）
./deploy.sh            # 构建 + 部署 Cloudflare Pages + IndexNow
```

本地开发用 `npm run dev` 即可；线上产物是 `out/` 目录。

## 配置项

| 名称 | 位置 | 说明 |
|---|---|---|
| `NEXT_BUILD_WORKERS` | 环境变量 | 限制静态导出并发；内存紧张时设 `2` 防 OOM |
| `CLOUDFLARE_API_TOKEN` | 环境变量（`deploy.sh` 注入） | Pages 部署令牌 |
| `CLOUDFLARE_ACCOUNT_ID` | 环境变量（`deploy.sh` 注入） | Cloudflare 账户 |
| `cloudflare.txt` | 仓库根目录，已忽略提交 | `deploy.sh` 读取的两行：账户 / 令牌 |
| `locales/<语言>/<分类>/<工具>.json` | 仓库 | 工具文案：标题、描述、简介、FAQ、示例 |
| `public/_headers`、`public/_redirects` | 仓库 | Cloudflare Pages 的响应头与跳转规则 |

`package.json` 脚本：`prebuild`（抓汇率）、`build`、`postbuild`（sitemap + llms）、`indexnow`、`fix-lang`。

## 截图

均来自构建产物的实际页面，不是示意图。

| 英文首页（浅色） | 英文首页（深色） |
|---|---|
| ![home-light](screenshots/01-home-en-light.png) | ![home-dark](screenshots/02-home-en-dark.png) |

| 工具页 | 分类列表 |
|---|---|
| ![tool](screenshots/03-tool-emi-en.png) | ![all](screenshots/04-all-tools-en.png) |

| 中文首页 | 移动端 |
|---|---|
| ![zh](screenshots/05-home-zh.png) | ![mobile](screenshots/06-mobile-home.png) |

## 说明

- 没有后端：所有工具在浏览器里跑，不上传数据。
- `deploy.sh` 会顺带用 IndexNow 提交变更 URL；整站重建会因 chunk 哈希变化导致提交量暴增，属正常现象。
- 页面数量多，构建时间与内存随页面数增长；低配机器用 `NEXT_BUILD_WORKERS=2`。