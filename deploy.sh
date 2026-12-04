#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

# Git Bash 下 LANG 默认为空，awk 会退回 C locale，
# 导致中文标签（账户/令牌）和全角冒号「：」匹配失败，取出来是空字符串。
export LC_ALL=C.UTF-8
export LANG=C.UTF-8

# 从 cloudflare.txt 读取凭据（不输出到屏幕）
ACCOUNT=$(awk -F'[:：]' '/账户/{gsub(/ /,"",$2); print $2}' cloudflare.txt)
TOKEN=$(awk -F'[:：]' '/令牌/{gsub(/ /,"",$2); print $2}' cloudflare.txt)

# awk 匹配失败时仍然返回 0，set -e 抓不到，这里必须显式校验。
# 否则会以空凭据继续往下跑，最后在 wrangler 那边报一个看不懂的错。
if [ -z "$ACCOUNT" ] || [ -z "$TOKEN" ]; then
  echo "错误：无法从 cloudflare.txt 解析凭据（account/token 为空）" >&2
  echo "请确认该文件为 UTF-8 编码，格式为「账户：xxx」「令牌：xxx」" >&2
  exit 1
fi

echo "=== 凭据读取完成，正在验证... ==="

# 测试 token 有效性
export CLOUDFLARE_API_TOKEN="$TOKEN"
export CLOUDFLARE_ACCOUNT_ID="$ACCOUNT"

# 验证
echo "=== wrangler whoami ==="
if ! npx wrangler whoami 2>&1 | tail -5; then
  echo "错误：Cloudflare 凭据无效，部署已中止" >&2
  exit 1
fi

# 部署
echo ""
echo "=== 开始部署到 Cloudflare Pages ==="
npx wrangler pages deploy out --project-name wrightkit 2>&1 | tail -15

# 部署成功后通知 Bing / Copilot 等新页面。IndexNow 失败不影响已完成的部署，
# 但必须让操作者看见，否则线上更新了而索引侧完全不知道。
echo ""
echo "=== 提交 IndexNow ==="
if npm run indexnow 2>&1 | tail -3; then
  echo "IndexNow 提交完成"
else
  echo "警告：IndexNow 提交失败，可稍后手动执行 npm run indexnow" >&2
fi