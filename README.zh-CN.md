# WrightKit

> 287 个纯浏览器端工具，12 个分类、6 种语言，整站静态导出。

**[wrightkit.com](https://wrightkit.com)** · [English](README.md) | 简体中文

<p align="center">
  <img src="screenshots/01-home-en-light.png" width="49%">
  <img src="screenshots/05-home-zh.png" width="49%">
</p>

## 为什么做这个

大多数在线工具站长得一样：首屏三个广告位、一个注册墙，以及一个悄悄把你的 JSON 或 PDF 发往某台陌生服务器的表单。只是格式化一段 JSON、把 12 厘米换算成英寸、或者算一下房贷月供，这代价太高了。

WrightKit 反过来做。所有工具都在浏览器里跑完，不上传、不存储。整站是预渲染的 HTML，所以打开快、缓存后可离线、不依赖运行时也能被搜索引擎抓到。

## 有什么

| 分类 | 工具数 | 举例 |
|---|---:|---|
| 金融 | 76 | EMI、SIP、个税、GST、贷款对比 |
| 开发者工具 | 75 | JSON 格式化、正则测试、JWT 解码、cron 生成 |
| 文本工具 | 30 | 字数统计、文本对比、大小写转换、可读性 |
| 转换工具 | 29 | 单位、温度、罗马数字、时间戳 |
| 健康 | 17 | BMI、BMR、体脂、孕期、睡眠 |
| 其他 | 13 | 番茄钟、简历生成、隐私政策生成 |
| 计算器 | 11 | 科学计算、百分比、日期、方程求解 |
| 哈希工具 | 8 | MD5、SHA-1/256/512、bcrypt、HMAC、CRC32 |
| 图表 | 7 | 折线、柱状、饼图、散点、直方图、气泡 |
| 游戏 | 7 | 2048、扫雷、贪吃蛇、井字棋 |
| 图片工具 | 7 | 压缩、格式转换、裁剪、水印、缩放 |
| PDF 工具 | 7 | 合并拆分、旋转、重排、提取文字、压缩 |
| **合计** | **287** | |

截图：[工具页](screenshots/03-tool-emi-en.png) · [全部工具](screenshots/04-all-tools-en.png) · [英文首页](screenshots/01-home-en-light.png) · [移动端](screenshots/06-mobile-home.png)

## 技术实现

| 层 | 选型 | 理由 |
|---|---|---|
| 框架 | Next.js 14（App Router） | 文件路由与 `/{locale}/{category}/{tool}` 一一对应，加工具不用同步路由表 |
| 语言 | TypeScript | 工具元数据是强类型的，字段缺了构建就失败 |
| 输出 | 静态导出（`output: 'export'`） | 1,896 个预渲染页面，扔到任何 CDN 或对象存储都能跑 |
| 样式 | CSS 自定义属性 | 一个 `[data-theme="dark"]` 块翻掉整站主题 |
| 多语言 | 路径前缀 + 每工具独立 JSON | 默认语言不带前缀，其余走 `/zh` `/de` `/es` `/fr` `/hi` |
| 测试 | Playwright | 页面冒烟测试，以及"英文页里不许出现硬编码中文"的断言脚本 |

### 三个设计取舍

**选静态导出而不是 SSR。** 工具站的命脉是搜索流量。287 个工具 × 6 种语言，服务端渲染意味着 1700+ 条冷渲染路径要保温；预渲染导出则只是让 CDN 发文件。代价是没法做服务端个性化——这个产品不需要。

**每个工具一个文案文件，而不是每种语言一个大文件。** 把 287 个工具塞进一个 `en.json`，会变成 600KB 的文件，谁改都要碰它，merge 必定冲突。按分类和工具拆开，改动只落在局部；构建时缺 key 直接报错。

**主题在首屏之前就定好。** `data-theme` 在构建期写进 HTML，而不是 hydration 之后再切。常见写法是在 `useEffect` 里读 `localStorage`，那样每次导航都会先闪一下白屏——在深色站点上非常刺眼。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000

npm run build    # 静态导出到 out/（1,896 页）
npm start        # 本地预览构建结果
```

部署：`out/` 就是一个普通静态站点。`wrangler.toml` 已按 Cloudflare Pages 配好（`pages_build_output_dir = "out"`），Vercel、Netlify、GitHub Pages 同理。

## 目录结构

```
app/[lang]/[category]/[tool]/   # 路由树：一种语言的每个工具一页
components/calculators/         # 287 个工具组件，全部客户端运行
components/page/                # 外壳：页头、页脚、卡片、搜索
lib/toolCardData.ts             # 工具注册表（id、分类、i18n key、SEO）
lib/i18n.ts                     # 语言解析与文案加载
locales/{en,zh,de,es,fr,hi}/    # 按分类、按工具拆分的文案文件
scripts/                        # 构建期 SEO 与校验脚本
```

## 说明

- 少数工具要调公共接口（IP 查询、WHOIS、DNS、SSL 检测），这些需要联网；其余都能离线用。
- 布局里保留了广告位，但本仓库不含任何线上广告代码。

## 许可

MIT