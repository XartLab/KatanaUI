#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Replay all 28 KatanaUI trunk modernization, decoupling, DST architecture & Node.js 26 ('Lithium' LTS) patches cleanly onto baseline main (0a7c4963).
set -euo pipefail

REPO_DIR="${1:-.}"
PATCH_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BRANCH="${2:-refactor/trunk-modernize}"

cd "$REPO_DIR"
BASE_SHA="$(git rev-parse --short HEAD)"
echo "[KatanaUI] Repository: $(pwd) (HEAD=$BASE_SHA)"

if [ "$BASE_SHA" != "0a7c4963" ]; then
  echo "[KatanaUI] Note: HEAD is $BASE_SHA (expected baseline 0a7c4963). Using --3way merge for replay."
fi

if ! git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git checkout -b "$BRANCH"
else
  echo "[KatanaUI] Branch '$BRANCH' already exists; checking it out."
  git checkout "$BRANCH"
fi

PATCHES=("$PATCH_DIR"/[0-9][0-9][0-9][0-9]-*.patch)
echo "[KatanaUI] Applying ${#PATCHES[@]} patches via git am --3way..."
git am --3way "${PATCHES[@]}"

echo "[KatanaUI] Replay complete. New HEAD: $(git rev-parse --short HEAD), tree: $(git rev-parse 'HEAD^{tree}')"
