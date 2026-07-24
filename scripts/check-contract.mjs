// Structural guardrail (briefing §4, §9).
//
// The text renderer must contain zero references to annotations in its CODE: it
// may not import the annotation layer, the annotation file, or the annotation
// types, and no live identifier may name an annotation or a note. If it does,
// the prototype has failed its main structural purpose — so this check fails
// the build loudly.
//
// Comments are stripped before matching (preserving line numbers): the renderer
// is allowed to *describe* the contract in prose, just not to reference
// annotations in executable code.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const RENDER_DIR = new URL("../src/render/", import.meta.url).pathname.replace(
  /^\/([A-Za-z]:)/,
  "$1"
);

const FORBIDDEN = [
  { rule: /from\s+["'][^"']*annotation/i, why: "imports the annotation module/types" },
  { rule: /from\s+["'][^"']*\.annotations\.json/i, why: "imports the annotation data file" },
  { rule: /\bannotations?\b/i, why: 'references "annotation" in code' },
  { rule: /\bnotes?\b/i, why: 'references "note" in code' },
];

/** Blank out // and block comments, keeping line breaks so line numbers hold. */
function stripComments(src) {
  let out = "";
  let i = 0;
  let state = "code"; // code | line | block | string
  let quote = "";
  while (i < src.length) {
    const c = src[i];
    const next = src[i + 1];
    if (state === "code") {
      if (c === "/" && next === "/") {
        state = "line";
        out += "  ";
        i += 2;
      } else if (c === "/" && next === "*") {
        state = "block";
        out += "  ";
        i += 2;
      } else if (c === '"' || c === "'" || c === "`") {
        state = "string";
        quote = c;
        out += c;
        i++;
      } else {
        out += c;
        i++;
      }
    } else if (state === "line") {
      if (c === "\n") {
        state = "code";
        out += c;
      } else {
        out += " ";
      }
      i++;
    } else if (state === "block") {
      if (c === "*" && next === "/") {
        state = "code";
        out += "  ";
        i += 2;
      } else {
        out += c === "\n" ? "\n" : " ";
        i++;
      }
    } else if (state === "string") {
      out += c;
      if (c === "\\") {
        out += next ?? "";
        i += 2;
        continue;
      }
      if (c === quote) state = "code";
      i++;
    }
  }
  return out;
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(name)) out.push(full);
  }
  return out;
}

let violations = 0;
for (const file of walk(RENDER_DIR)) {
  const lines = stripComments(readFileSync(file, "utf8")).split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const { rule, why } of FORBIDDEN) {
      if (rule.test(line)) {
        console.error(`CONTRACT VIOLATION  ${file}:${i + 1} — ${why}\n  ${line.trim()}`);
        violations++;
      }
    }
  });
}

if (violations > 0) {
  console.error(
    `\n${violations} contract violation(s): the text renderer references annotations.`
  );
  process.exit(1);
}
console.error("Rendering contract intact: renderer has no annotation references in code.");
