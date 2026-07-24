/**
 * Content model for a reading section.
 *
 * Design invariants (see briefing §4):
 *  - `id` is assigned once and never changes, is never reused, never renumbered.
 *  - `seq` controls order (spaced by 100) so text can be inserted later
 *    without touching any id.
 *  - Nothing annotation-shaped ever appears here. The text knows nothing about
 *    overlays; annotations live in a separate file and point *at* these ids.
 */

export type BlockType = "paragraph" | "figure";

/** A single sentence — the finest anchor granularity an overlay can target. */
export interface Sentence {
  /** Stable id, e.g. "sn.moon.b001.s01". Never changes. */
  id: string;
  text: string;
}

interface BlockBase {
  /** Stable id, e.g. "sn.moon.b001". Never changes. */
  id: string;
  /** Ordering key, spaced by 100. Order is derived from this, not array index. */
  seq: number;
  type: BlockType;
}

export interface ParagraphBlock extends BlockBase {
  type: "paragraph";
  sentences: Sentence[];
}

export interface FigureBlock extends BlockBase {
  type: "figure";
  /** Path to a plain image asset. IIIF comes later. */
  asset: string;
  /** Editorial caption (our voice, not Galileo's). */
  caption: string;
  credit: string;
  /** Optional alt text; falls back to caption when absent. */
  alt?: string;
}

export type Block = ParagraphBlock | FigureBlock;

export interface Section {
  id: string;
  heading: string;
  /** True when the heading is supplied by us, not by the source text. */
  headingIsEditorial: boolean;
  blocks: Block[];
}

/**
 * Original-edition provenance. Metadata, not structure — these never shape the
 * DOM. Keyed to a block id.
 */
export interface SourceRef {
  blockId: string;
  edition: string;
  page: string;
}

export interface SectionDocument {
  workId: string;
  section: Section;
  sourceRefs: SourceRef[];
}
