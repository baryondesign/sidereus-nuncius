/**
 * Annotation model — deliberately close to the W3C Web Annotation Data Model
 * so it can migrate to the real thing later (briefing §4).
 *
 * Annotations live in their OWN file and point at content ids. The text
 * renderer must never import this module. Only a dedicated annotation layer
 * reads it, queried by block id.
 */

/** W3C-style motivation. The prototype only uses "commenting". */
export type Motivation = "commenting" | "linking" | "describing" | "identifying";

/**
 * What sort of overlay this is. The prototype only renders `note`, but the
 * type must already admit the others so the data model is complete.
 */
export type AnnotationKind = "note" | "source" | "term" | "figure";

/** Where an annotation is anchored. A sentence id narrows a block-level anchor. */
export interface AnnotationTarget {
  blockId: string;
  sentenceId?: string;
}

export interface Annotation {
  /** Stable id, e.g. "ann.sn.moon.001". */
  id: string;
  motivation: Motivation;
  target: AnnotationTarget;
  kind: AnnotationKind;
  /** Editorial body text (our voice). */
  body: string;
}
