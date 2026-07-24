// One-off helper: turn the supplied .docx paragraph text into the content model.
// Run against document.xml already extracted to a path passed as argv[2].
// The Galileo text is used verbatim — this script only structures it, it never
// rewrites it.

import { readFileSync, writeFileSync } from "node:fs";

const xmlPath = process.argv[2];
const outPath = process.argv[3];
if (!xmlPath || !outPath) {
  console.error("usage: node build-content.mjs <document.xml> <out.json>");
  process.exit(1);
}

const xml = readFileSync(xmlPath, "utf8");

function decode(s) {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

// Each <w:p>…</w:p> is a paragraph; concatenate its <w:t> runs.
const paragraphs = [];
for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
  const runs = [...m[0].matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)].map((r) => decode(r[1]));
  const text = runs.join("").replace(/\s+/g, " ").trim();
  if (text) paragraphs.push(text);
}

// Split a paragraph into sentences. Break only after . ? ! followed by
// whitespace and an opening quote or capital. ":—" and mid-sentence dashes are
// left intact, matching the archaic punctuation of this translation.
function splitSentences(p) {
  return p
    .split(/(?<=[.?!])\s+(?=[A-Z"'“‘])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const pad2 = (n) => String(n).padStart(2, "0");
const pad3 = (n) => String(n).padStart(3, "0");

// Reading order. IDs are opaque, contiguous tokens assigned once; the figure is
// block b004 and sits between the third and fourth paragraphs — proof that an
// id says nothing about type or order. Order is carried by seq alone.
const figureAfterParagraphIndex = 2; // 0-based: after the 3rd paragraph

const blocks = [];
let blockNo = 0;
let seq = 0;
const nextId = () => `sn.moon.b${pad3(++blockNo)}`;
const nextSeq = () => (seq += 100);

paragraphs.forEach((p, i) => {
  const id = nextId();
  blocks.push({
    id,
    seq: nextSeq(),
    type: "paragraph",
    sentences: splitSentences(p).map((text, si) => ({
      id: `${id}.s${pad2(si + 1)}`,
      text,
    })),
  });

  if (i === figureAfterParagraphIndex) {
    const fid = nextId();
    blocks.push({
      id: fid,
      seq: nextSeq(),
      type: "figure",
      asset: "/figures/moon-wash-01.svg",
      caption:
        "The waxing Moon a few days after new moon: the ragged terminator, and points of light detached in the dark — the observation Galileo reads as sunrise on mountains.",
      credit: "Placeholder — pending public-domain scan.",
      alt: "A wash drawing of the crescent Moon with an uneven line dividing light from shadow and scattered bright points inside the dark region.",
    });
  }
});

const doc = {
  workId: "sn",
  section: {
    id: "sn.moon",
    heading: "What the Moon looks like through the telescope",
    headingIsEditorial: true,
    blocks,
  },
  sourceRefs: blocks.map((b) => ({
    blockId: b.id,
    edition: "1610-venice",
    page: "unknown",
  })),
};

writeFileSync(outPath, JSON.stringify(doc, null, 2) + "\n", "utf8");
console.error(
  `wrote ${blocks.length} blocks (${paragraphs.length} paragraphs + 1 figure)`
);
