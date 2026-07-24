# Briefing — *Sidereus Nuncius* reading prototype

## 1. What this is

A single-section prototype of a reading interface for older scientific books. The mission: make these texts genuinely comfortable to read for a curious general adult, so that reading them feels achievable rather than scholarly. Help is one click away, never forced.

This prototype covers **one editorial section only — the moon observations**. Its job is to answer one question: does the reading experience feel the way we want on a phone?

**Definition of done:** a person can open the prototype on a phone, read the moon section start to finish without pinching, tapping the wrong thing, or losing their place, encounter exactly one note and one figure, and come away thinking "that was easy."

## 2. Explicitly out of scope

No backend, no database, no auth, no user accounts, no comments, no search, no translation-comparison UI, no multi-book support, no CMS, no deployment pipeline. Static site, local content files. Everything above is a later phase — the point of this build is to prove the reading feel and lock the data model.

## 3. Environment and stack

- **Windows + PowerShell only.** Never emit bash syntax in commands, scripts, or docs.
- **Vite + React + TypeScript.** npm.
- **Hand-written CSS with custom properties. No Tailwind, no CSS framework.** Typography *is* the product here; utility classes fight fine typographic control rather than help it.
- Fonts self-hosted as woff2 (no Google Fonts CDN call) — layout stability matters more than convenience.

## 4. Data model — the part that must be right

Everything this project will ever add (parallel translations, marginalia, sources, comments, linked visuals) is an **overlay anchored to a location in the text**. So the text carries stable IDs and knows nothing about the overlays.

**Three rules, non-negotiable:**

1. IDs are assigned once and never change, never get reused, never get renumbered.
2. Ordering is controlled by a separate `seq` integer, spaced by 100, so text can be inserted later without touching any ID.
3. Annotations live in their own file and point *at* IDs. Nothing annotation-shaped is ever inlined into the text content.

**Content shape** (`src/content/sn-moon.json`):

```json
{
  "workId": "sn",
  "section": {
    "id": "sn.moon",
    "heading": "What the moon looks like through the telescope",
    "headingIsEditorial": true,
    "blocks": [
      {
        "id": "sn.moon.b001",
        "seq": 100,
        "type": "paragraph",
        "sentences": [
          { "id": "sn.moon.b001.s01", "text": "..." },
          { "id": "sn.moon.b001.s02", "text": "..." }
        ]
      },
      {
        "id": "sn.moon.b002",
        "seq": 200,
        "type": "figure",
        "asset": "/figures/moon-wash-01.jpg",
        "caption": "...",
        "credit": "..."
      }
    ]
  },
  "sourceRefs": [
    { "blockId": "sn.moon.b001", "edition": "1610-venice", "page": "9r" }
  ]
}
```

Original page and signature references are **metadata, not structure** — they live in `sourceRefs`, they never shape the DOM.

**Annotation shape** (`src/content/sn-moon.annotations.json`), deliberately close to the W3C Web Annotation Data Model so it can migrate to the real thing later:

```json
[
  {
    "id": "ann.sn.moon.001",
    "motivation": "commenting",
    "target": { "blockId": "sn.moon.b003", "sentenceId": "sn.moon.b003.s02" },
    "kind": "note",
    "body": "..."
  }
]
```

`kind` is one of `note | source | term | figure`. The prototype only needs to render `note`, but the type must already allow the others.

**Rendering contract:** the text renderer receives blocks and renders them. It does not import the annotation file and does not know what a note is. A separate annotation layer is queried by block ID and returns what exists there. If that separation is violated, the prototype has failed its main structural purpose even if it looks perfect.

## 5. Content

The modern-language rendering of Galileo's text is **authored by Koen** and supplied as JSON. Do not write, generate, paraphrase or paste in a translation of Galileo, and do not fill gaps with invented text. If content is not yet available for a block, use obviously-marked placeholder (`[TEXT PENDING]`) so it can never be mistaken for the real thing.

Figure assets: one moon wash drawing, sourced by Koen from a public-domain scan. Build to accept a plain image file; IIIF comes later.

## 6. Design direction

**Design thesis: three voices, never confused.** The reader must always know instantly whether they are hearing Galileo or hearing us. That distinction is carried by typeface, not by labels or boxes — it's the signature of the whole project and the thing that earns the trust that lets everything else stay hidden.

- **Galileo's text** — serif. Build with **Literata** (designed for screen reading) and wire the body face as a single custom property so **EB Garamond** can be swapped in for a side-by-side judgement. Koen picks after seeing both on a real phone.
- **Editorial voice** — headings, notes, captions, UI: **Atkinson Hyperlegible**. A sans designed for legibility, which is thematically exactly right, and it reads as unmistakably not-1610.
- **Observation data** — the dated entries, tabular figures: **IBM Plex Mono**, tabular numerals on.

**Palette** — cool paper rather than the warm-cream default; this is a book about looking at the night sky, and the day mode should feel like moonlight on paper, not candlelight.

```
--paper        #F1F1EE   page ground
--ink          #1C1E22   Galileo's text (blue-black)
--editorial    #5A6068   editorial voice
--rule         #D4D6D1   hairlines, note affordances
--jupiter      #C6912F   only in the orbital view (later phase)
--moonlight    #E8ECEF   only in the orbital view (later phase)
```

Night mode: ground `#12151A`, text `#C9CCD1`. Not pure black, not pure white, either way.

Accent colour appears **nowhere in the reading surface**. Comfort means an almost colourless page.

**Type scale:** body `clamp(1.05rem, 0.98rem + 0.4vw, 1.25rem)`, line-height 1.65, measure 62–68 characters desktop and 34–40 mobile. Ragged right — no justification without proper hyphenation. Paragraph spacing over indents.

## 7. Interaction

- **Notes expand in place. Never a modal, never a tooltip, never a bottom sheet.** Desktop: reveal in the margin. Mobile: expand in flow beneath the paragraph, pushing content down. The reader's place on the page must survive the interaction.
- **Affordance:** a faint mark in the margin beside paragraphs that carry something; on mobile it collapses to a small glyph at the end of the paragraph. No word-level dotted underlines — they tax every sentence to serve a fraction of readers.
- **One teaching moment:** the first note in the section reveals itself once, gently, on scroll-into-view, then closes. Never prompt again. Persist the "seen" flag in localStorage.
- **Progress:** a quiet indicator of position in the section. No page-turn animation, no scroll hijacking, no reading-time estimate.
- Respect `prefers-reduced-motion`. Visible keyboard focus. Notes are real buttons with `aria-expanded`.

## 8. Build order

1. Types + content schema + two hand-written sample blocks, rendering as plain unstyled HTML.
2. Annotation layer wired as a separate query by block ID, one note rendering.
3. Typography and layout pass — this is where most of the time goes.
4. Figure block as a first-class citizen (not a float, not a drop-in illustration — the figures carry half the argument of this book).
5. Note interaction, then the one teaching moment.
6. Night mode.

Check on a real phone at every step, not in a desktop browser at 375px.

## 9. Acceptance criteria

- Text renderer contains zero references to annotations.
- Inserting a new paragraph between two existing ones requires no ID change anywhere.
- Body typeface swaps via one custom property.
- The whole section reads on a phone with no horizontal scroll and no zoom.
- Every editorially-added element (heading, note, caption) is visually distinguishable from Galileo's words within one second, without reading it.
