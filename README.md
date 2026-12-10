# DSA — A to Z

A complete Data Structures & Algorithms book for a **complete beginner**, taking you from zero to interview-ready. Written in Markdown, compiled to PDF, and (in Phase 2) served as a web app.

- **Code language:** JavaScript / TypeScript
- **Depth:** every topic includes intuition, tradeoffs, real-world usage, a full JS/TS implementation, and 5–10 curated interview problems with solutions
- **Output:** `build/pdf/dsa-book.pdf`

## Repo layout

```
content/       Markdown source of truth, one file per topic
assets/        SVG diagrams embedded in both PDF and web app
code/          Runnable JS/TS reference implementations + Vitest tests
build/pdf/     PDF output + LaTeX template
build/web/     (Phase 2) Next.js app rendering the same Markdown
scripts/       build-pdf.sh and helpers
TEMPLATE.md    Canonical per-topic structure
TOC.md         Ordered list of every topic — the book's spine
```

## How to build the PDF

Requires either **Pandoc + a LaTeX distribution** locally, OR **Docker**.

**Local:**
```bash
./scripts/build-pdf.sh
```

**Docker (no local install needed):**
```bash
docker run --rm -v "$PWD:/data" pandoc/latex:latest sh -c "cd /data && ./scripts/build-pdf.sh"
```

Output: `build/pdf/dsa-book.pdf`.

## How to run the code

```bash
cd code
npm install
npm test        # runs Vitest against every reference implementation
npm run demo <topic>   # runs the demo for a single topic
```

## Writing a new topic

```bash
./scripts/new-topic.sh <part>/<slug>    # e.g. 02-trees/09-splay-trees
```

The script copies `TEMPLATE.md` to the right folder and reminds you to add the entry to `TOC.md`.

## Contributing / editing

1. Edit files under `content/`.
2. Add or update code under `code/<topic>/`.
3. Rebuild the PDF to verify formatting.
4. Keep `TOC.md` in sync — the PDF only includes what's listed there.

## Status

- [x] Repo skeleton + build pipeline
- [x] `TEMPLATE.md`, `TOC.md`
- [x] Foundations (3 topics)
- [x] Linear structures (6 topics)
- [x] Trees (8 topics)
- [x] Graphs (7 topics)
- [x] Sorting & searching (2 topics)
- [x] Techniques (5 topics)
- [x] Paradigms (3 topics)
- [x] String algorithms
- [x] Advanced structures (5 topics)
- [x] Math (2 topics)
- [x] Interview prep bundle (7 files)
- [ ] Phase 2: web app
