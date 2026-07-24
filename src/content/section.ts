import type { Block, SectionDocument } from "../types/content";
import raw from "./sn-moon.json";

/**
 * The section, with blocks returned in reading order derived from `seq`
 * (never from array position). This is the only module the text renderer needs.
 * It has no knowledge of annotations.
 */
const doc = raw as SectionDocument;

/** Blocks in reading order. */
export function getBlocks(): Block[] {
  return [...doc.section.blocks].sort((a, b) => a.seq - b.seq);
}

export function getSection() {
  return doc.section;
}

export function getWorkId(): string {
  return doc.workId;
}
