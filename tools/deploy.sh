#!/usr/bin/env bash
# Публикация на GitHub Pages веткой gh-pages. Запускает только главный координатор.
#   tools/deploy.sh <имя-репозитория>
set -euo pipefail
REPO="Dalinte/${1:?имя репозитория}"
[ -z "$(git status --porcelain)" ] || { echo "Есть незакоммиченные файлы"; git status --short; exit 1; }
gh repo view "$REPO" >/dev/null 2>&1 || gh repo create "$REPO" --public
git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$REPO.git"
git push -u origin main
rm -rf dist && npx vite build
touch dist/.nojekyll
TMP=$(mktemp -d); cp -r dist/. "$TMP"
( cd "$TMP" && git init -q -b gh-pages && git add -A && git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -q -m "Сборка $(date +%F\ %R)" && git push -q -f "https://github.com/$REPO.git" gh-pages )
rm -rf "$TMP"
gh api "repos/$REPO/pages" >/dev/null 2>&1 || gh api -X POST "repos/$REPO/pages" -f 'source[branch]=gh-pages' -f 'source[path]=/' >/dev/null
echo "https://dalinte.github.io/${1}/"
