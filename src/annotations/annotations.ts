import type { Annotation } from "../types/annotation";
import raw from "../content/sn-moon.annotations.json";

/**
 * The annotation layer. Queried by block id; returns what exists there.
 *
 * This module — and only this module — reads the annotation file. The text
 * renderer must never import it. Composition happens one level up, in the
 * reader, which asks this layer what belongs against each block id.
 */
const annotations = raw as Annotation[];

/** Every annotation anchored to a block, in file order. */
export function getAnnotationsForBlock(blockId: string): Annotation[] {
  return annotations.filter((a) => a.target.blockId === blockId);
}

/**
 * The block id carrying the first note in reading order. Used for the single
 * teaching moment. Callers pass the block ids already in reading order.
 */
export function findFirstNoteBlockId(orderedBlockIds: string[]): string | null {
  for (const blockId of orderedBlockIds) {
    const hasNote = getAnnotationsForBlock(blockId).some((a) => a.kind === "note");
    if (hasNote) return blockId;
  }
  return null;
}
