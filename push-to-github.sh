#!/usr/bin/env bash
# ============================================================
#  WITRON 站点 → GitHub Pages 一键推送
#  用法：
#    1. 改下面 GITHUB_USER（必填）
#    2. 可选：填 TOKEN 免交互（GitHub → Settings → Developer settings
#       → Personal access tokens → 勾选 repo）
#    3. 在 PowerShell / Git Bash 里运行：bash push-to-github.sh
# ============================================================

GITHUB_USER="YOUR-GITHUB-USERNAME"
REPO="witron-web"
TOKEN=""

set -e
cd "$(dirname "$0")"

if [ "$GITHUB_USER" = "YOUR-GITHUB-USERNAME" ]; then
  echo "请先编辑本文件，把 GITHUB_USER 改成你的 GitHub 账号。"
  exit 1
fi

echo "==> 初始化本地仓库"
if [ ! -d .git ]; then
  git init -b main
fi

echo "==> 提交文件"
git add -A
git commit -m "WITRON website: 6 product lines / 23 categories / 99 models, KO-EN-ZH" || echo "(没有新改动，跳过提交)"

echo "==> 配置远端"
if [ -n "$TOKEN" ]; then
  REMOTE="https://${GITHUB_USER}:${TOKEN}@github.com/${GITHUB_USER}/${REPO}.git"
else
  REMOTE="https://github.com/${GITHUB_USER}/${REPO}.git"
fi
git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE"

echo "==> 推送到 ${GITHUB_USER}/${REPO}"
git branch -M main
git push -u origin main

if [ -n "$TOKEN" ]; then
  # 不要把 token 留在 .git/config 里
  git remote set-url origin "https://github.com/${GITHUB_USER}/${REPO}.git"
  echo "已清除本地保存的 token。"
fi

echo ""
echo "完成。接下来在网页上做两步："
echo "  1. 仓库 Settings → Pages → Source: Deploy from a branch → main / (root) → Save"
echo "  2. Custom domain 填 www.witroninc.com → Save → 等通过后勾选 Enforce HTTPS"
echo ""
echo "DNS 记录见 DEPLOY.md 第 4 步。"
