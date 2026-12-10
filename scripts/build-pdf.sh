#!/bin/sh
# Build the DSA book PDF from Markdown source using Pandoc + xelatex.
#
# Usage:  ./scripts/build-pdf.sh
# Output: build/pdf/dsa-book.pdf
#
# Written in POSIX sh so it runs identically on macOS, Linux, and the
# Alpine-based pandoc/latex Docker image.

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

OUT_DIR="build/pdf"
OUT_FILE="$OUT_DIR/dsa-book.pdf"
TOC_FILE="TOC.md"

mkdir -p "$OUT_DIR"

# Build the list of existing content files into positional parameters ($1, $2, ...).
set --
TOTAL=0
MISSING=0
while IFS= read -r line; do
  # Extract file path from lines like "- content/foo/bar.md"
  case "$line" in
    "- content/"*.md)
      f="${line#- }"
      TOTAL=$((TOTAL + 1))
      if [ -f "$f" ]; then
        set -- "$@" "$f"
      else
        echo "WARN: $f listed in TOC but does not exist — skipping." >&2
        MISSING=$((MISSING + 1))
      fi
      ;;
  esac
done < "$TOC_FILE"

if [ "$TOTAL" -eq 0 ]; then
  echo "ERROR: no content files found in $TOC_FILE" >&2
  exit 1
fi

echo "Building PDF from $# of $TOTAL content files ($MISSING missing)..."

# Front-matter YAML block for Pandoc. Ensure .md extension so pandoc parses it as Markdown.
FRONT_MATTER="$(mktemp)"
mv "$FRONT_MATTER" "${FRONT_MATTER}.md"
FRONT_MATTER="${FRONT_MATTER}.md"
cat > "$FRONT_MATTER" <<'EOF'
---
title: "Data Structures & Algorithms"
subtitle: "From Zero to Interview-Ready — in JavaScript / TypeScript"
author: "DSA A-to-Z content repo"
documentclass: book
geometry: margin=1in
fontsize: 11pt
linkcolor: NavyBlue
urlcolor: NavyBlue
toc: true
toc-depth: 2
numbersections: true
highlight-style: tango
---
EOF

# Two Pandoc passes so xelatex resolves TOC page numbers correctly on the second run.
# The first pass builds .aux/.toc; the second pass reads them for final page numbers.
for pass in 1 2; do
  pandoc \
    --from=gfm+yaml_metadata_block \
    --pdf-engine=xelatex \
    --pdf-engine-opt=-interaction=nonstopmode \
    --top-level-division=chapter \
    --output="$OUT_FILE" \
    "$FRONT_MATTER" \
    "$@"
done

rm -f "$FRONT_MATTER"

echo "Done. Output: $OUT_FILE"
ls -lh "$OUT_FILE"
