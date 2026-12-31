#!/usr/bin/env bash
set -euo pipefail

base=$(git merge-base "${1:-origin/custom}" "${2:-HEAD}")
head=${2:-HEAD}
branch=${GITHUB_HEAD_REF:-$(git branch --show-current)}
manifest=CUSTOMIZATIONS.md
history=docs/custom/sync-history.md

for file in "$manifest" "$history" docs/custom/upstream-sync.md AGENTS.md tools/scripts/check-custom.sh tools/scripts/test-check-custom.sh .github/workflows/custom.yml; do
  if ! git cat-file -e "$head:$file" 2>/dev/null || [[ $(git cat-file -s "$head:$file") == 0 ]]; then
    echo "定制维护文件缺失或为空：$file" >&2
    exit 1
  fi
done

if [[ $branch == sync/* ]]; then
  if ! git diff -U0 "$base" "$head" -- "$history" | grep '^+## .' >/dev/null; then
    echo "请在 $history 新增以 ## 开头的同步记录，并逐项填写验证结果。" >&2
    exit 1
  fi
elif git diff --quiet "$base" "$head" -- "$manifest"; then
  changes=$(git diff --name-only --no-renames "$base" "$head" -- . ':!*.md' ':!*.mdx')
  if [[ -n $changes ]] || ! git diff --quiet "$base" "$head" -- AGENTS.md; then
    echo "请在 $manifest 更新相应定制或验证记录。" >&2
    exit 1
  fi
fi
echo "定制维护文件检查通过。"
