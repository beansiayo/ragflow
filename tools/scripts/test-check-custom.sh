#!/usr/bin/env bash
set -euo pipefail

repo=$(mktemp -d)
trap 'rm -rf "$repo"' EXIT
check="$PWD/tools/scripts/check-custom.sh"
git init -q -b feat/example "$repo"
cd "$repo"
unset GITHUB_HEAD_REF
git config user.name Test
git config user.email test@example.invalid
git config commit.gpgsign false
mkdir -p docs/custom tools/scripts .github/workflows
for file in CUSTOMIZATIONS.md docs/custom/{upstream-sync,sync-history}.md AGENTS.md tools/scripts/check-custom.sh tools/scripts/test-check-custom.sh .github/workflows/custom.yml; do
  echo baseline > "$file"
done
git add .
git commit -qm baseline
base=$(git rev-parse HEAD)

expect_check() {
  git add -A
  git commit -qm "$2"
  result=0
  bash "$check" "$base" HEAD || result=$?
  if [[ $result != "$1" ]]; then
    echo "Unexpected result for $2: $result" >&2
    exit 1
  fi
  echo "PASS $2"
}

echo docs > README.md
expect_check 0 docs
echo code > feature.go
expect_check 1 missing-manifest-update
echo feature >> CUSTOMIZATIONS.md
expect_check 0 recorded-feature
git switch -qc sync/example
base=$(git rev-parse HEAD)
echo update >> feature.go
expect_check 1 missing-history
echo '## new revision' >> docs/custom/sync-history.md
expect_check 0 recorded-sync
rm CUSTOMIZATIONS.md
expect_check 1 removed-manifest
