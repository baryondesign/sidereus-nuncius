import { useMemo, useRef } from "react";
import { getBlocks, getSection } from "../content/section";
import { TextRenderer } from "../render/TextRenderer";
import {
  findFirstNoteBlockId,
  getAnnotationsForBlock,
} from "../annotations/annotations";
import { NoteAffordance } from "../annotations/NoteAffordance";
import { ProgressRail } from "./ProgressRail";

/**
 * Composes the reading surface: the annotation-blind text renderer, plus the
 * annotation layer wired in through the renderer's opaque per-block slot. This
 * is the only place the two meet — and they meet by block id, never by the
 * renderer reaching into annotations.
 */
export function Reader() {
  const section = getSection();
  const blocks = useMemo(() => getBlocks(), []);
  const firstNoteBlockId = useMemo(
    () => findFirstNoteBlockId(blocks.map((b) => b.id)),
    [blocks]
  );
  const articleRef = useRef<HTMLElement>(null);

  const renderBlockOverlay = (blockId: string) => {
    const notes = getAnnotationsForBlock(blockId).filter((a) => a.kind === "note");
    if (notes.length === 0) return null;
    return notes.map((note) => (
      <NoteAffordance
        key={note.id}
        annotation={note}
        isFirstNote={blockId === firstNoteBlockId}
      />
    ));
  };

  return (
    <>
      <ProgressRail target={articleRef} />
      <main className="reader">
        <article className="reading" ref={articleRef}>
          <header className="reading__header">
            <p className="reading__work editorial">Sidereus Nuncius · 1610</p>
            <h1 className="reading__heading editorial">{section.heading}</h1>
          </header>
          <TextRenderer blocks={blocks} renderBlockOverlay={renderBlockOverlay} />
          <footer className="reading__footer editorial">
            <p>Galileo Galilei · translated by Edward Stafford Carlos, 1880</p>
          </footer>
        </article>
      </main>
    </>
  );
}
