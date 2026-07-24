# Sidereus Nuncius — reading prototype

A single-section reading interface for Galileo's *Sidereus Nuncius* (the moon
observations). The point of this build is to prove the reading feel on a phone
and to lock the data model. See [`briefing/sidereus-prototype-brief.md`](briefing/sidereus-prototype-brief.md).

## Run it (Windows / PowerShell)

```powershell
npm install
npm run dev              # http://localhost:5173
npm run dev -- --host    # expose on your network to open on a real phone
```

Other scripts:

```powershell
npm run build            # type-check + production build
npm run typecheck        # tsc --noEmit
npm run check:contract   # enforce the renderer/annotation separation
```

## How it's put together

Everything the project will ever add — translations, marginalia, sources,
linked visuals — is an **overlay anchored to a location in the text**. So the
text carries stable IDs and knows nothing about overlays.

```
src/
  types/
    content.ts          Section / Block / Sentence / SourceRef
    annotation.ts        W3C-ish annotation model (note | source | term | figure)
  content/
    sn-moon.json                  the text: blocks with stable ids + seq
    sn-moon.annotations.json      overlays: point AT ids, live in their own file
    section.ts                    content access (seq-ordered), annotation-blind
  render/
    TextRenderer.tsx    renders blocks. Knows nothing about annotations.
  annotations/
    annotations.ts      the annotation layer, queried by block id
    NoteAffordance.tsx  the one note: expands in place; carries the teaching moment
  reader/
    Reader.tsx          composes renderer + annotation layer (they meet by id only)
    ProgressRail.tsx    quiet position indicator
  styles/reading.css    typography, palette, night mode, layout
scripts/
  build-content.mjs     one-off: structured the supplied .docx into sn-moon.json
  check-contract.mjs    fails the build if the renderer references annotations
```

### The data model, three rules (non-negotiable)

1. **IDs are assigned once** and never change, never get reused, never renumbered.
   IDs are opaque tokens — note that block `sn.moon.b004` is the *figure*, sitting
   between the third and fourth paragraphs: an id says nothing about type or order.
2. **Ordering is `seq`** (spaced by 100), so a paragraph can be inserted between
   two existing ones without touching any id. `getBlocks()` sorts by `seq`.
3. **Annotations live in their own file** and point *at* ids. Nothing
   annotation-shaped is ever inlined into the text.

### The rendering contract

`TextRenderer` receives blocks and renders them. It does **not** import the
annotation file and does **not** know what a note is. Overlays reach the page
through an opaque per-block slot (`renderBlockOverlay(blockId)`) that the
renderer positions but never inspects; `Reader` fills that slot from the
annotation layer, queried by block id. `npm run check:contract` enforces this.

## Three voices, never confused

Carried by typeface, not labels or boxes:

| Voice | Typeface | Where |
|-------|----------|-------|
| Galileo's text | Literata (serif) — swap via `--font-body` | body paragraphs |
| Editorial | Atkinson Hyperlegible (sans) | heading, notes, captions, UI |
| Observation data | IBM Plex Mono, tabular numerals | wired for later tabular material |

To judge **EB Garamond** against Literata on a real phone, swap the single
`--font-body` custom property at the top of [`src/styles/reading.css`](src/styles/reading.css).

Fonts are self-hosted woff2 (via `@fontsource`, bundled by Vite — no CDN call).

## Content

The English text is Galileo's *Sidereus Nuncius*, moon section, in the
public-domain translation by Edward Stafford Carlos (1880), supplied by Koen and
used verbatim. Placeholders that are **not** final:

- the single editorial note body ends with `[draft note — to be replaced]`
- the figure asset is a drawn SVG placeholder (`public/figures/moon-wash-01.svg`)
  marked `PLACEHOLDER`, pending a public-domain scan
- `sourceRefs` pages are `[PENDING]`

## Out of scope (later phases)

No backend, database, auth, accounts, comments, search, translation-comparison
UI, multi-book support, CMS, or deployment. Static site, local content files.
