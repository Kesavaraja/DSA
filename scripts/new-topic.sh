#!/usr/bin/env bash
# Scaffold a new topic file from TEMPLATE.md.
#
# Usage: ./scripts/new-topic.sh <part>/<slug>
# Example: ./scripts/new-topic.sh 02-trees/09-splay-trees

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ $# -ne 1 ]; then
  echo "Usage: $0 <part>/<slug>   (e.g. 02-trees/09-splay-trees)" >&2
  exit 1
fi

REL_PATH="content/$1.md"

if [ -e "$REL_PATH" ]; then
  echo "ERROR: $REL_PATH already exists." >&2
  exit 1
fi

mkdir -p "$(dirname "$REL_PATH")"
cp TEMPLATE.md "$REL_PATH"
echo "Created $REL_PATH"
echo "Remember to add this line to TOC.md:"
echo "- $REL_PATH"
