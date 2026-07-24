import type { ReactNode } from "react";
import type { Block, FigureBlock, ParagraphBlock } from "../types/content";

/**
 * Renders content blocks to semantic HTML. It knows about paragraphs, figures
 * and sentences — and nothing else. It does not import the annotation layer,
 * does not import the annotation file, and does not know what a note is.
 *
 * Overlays are handled through an opaque slot: for each block the renderer calls
 * `renderBlockOverlay(blockId)` and drops whatever ReactNode comes back into a
 * fixed position beside the block. The renderer never inspects that node. If
 * this file ever learns what lives in that slot, the structural contract
 * (briefing §4) has been broken.
 */
export interface TextRendererProps {
  blocks: Block[];
  /** Opaque per-block slot. Returns a node the renderer positions but never reads. */
  renderBlockOverlay?: (blockId: string) => ReactNode;
}

export function TextRenderer({ blocks, renderBlockOverlay }: TextRendererProps) {
  return (
    <>
      {blocks.map((block) => (
        <BlockView
          key={block.id}
          block={block}
          overlay={renderBlockOverlay?.(block.id)}
        />
      ))}
    </>
  );
}

function BlockView({ block, overlay }: { block: Block; overlay: ReactNode }) {
  switch (block.type) {
    case "paragraph":
      return <ParagraphView block={block} overlay={overlay} />;
    case "figure":
      return <FigureView block={block} overlay={overlay} />;
  }
}

function ParagraphView({
  block,
  overlay,
}: {
  block: ParagraphBlock;
  overlay: ReactNode;
}) {
  return (
    <div className="block block--paragraph" id={block.id}>
      <p className="galileo">
        {block.sentences.map((sentence, i) => (
          <span key={sentence.id} data-sentence-id={sentence.id}>
            {i > 0 ? " " : null}
            {sentence.text}
          </span>
        ))}
      </p>
      {overlay ? <div className="block__overlay">{overlay}</div> : null}
    </div>
  );
}

function FigureView({
  block,
  overlay,
}: {
  block: FigureBlock;
  overlay: ReactNode;
}) {
  return (
    <figure className="block block--figure" id={block.id}>
      <div className="figure__frame">
        <img
          className="figure__image"
          src={block.asset}
          alt={block.alt ?? block.caption}
          loading="lazy"
        />
      </div>
      <figcaption className="figure__caption editorial">
        {block.caption}
        <span className="figure__credit">{block.credit}</span>
      </figcaption>
      {overlay ? <div className="block__overlay">{overlay}</div> : null}
    </figure>
  );
}
