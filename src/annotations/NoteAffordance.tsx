import { useEffect, useId, useRef, useState } from "react";
import type { Annotation } from "../types/annotation";

const TEACHING_SEEN_KEY = "sn.moon.teaching.seen";
const TEACHING_OPEN_MS = 4200;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function teachingAlreadySeen(): boolean {
  try {
    return window.localStorage.getItem(TEACHING_SEEN_KEY) === "1";
  } catch {
    return true; // if storage is unavailable, never nag
  }
}

function markTeachingSeen(): void {
  try {
    window.localStorage.setItem(TEACHING_SEEN_KEY, "1");
  } catch {
    /* ignore */
  }
}

export interface NoteAffordanceProps {
  annotation: Annotation;
  /** True for the first note in the section — the one teaching moment. */
  isFirstNote: boolean;
}

/**
 * A single note. A faint mark that, when activated, expands the note in place
 * beneath the paragraph — never a modal, tooltip or sheet, so the reader's
 * place on the page survives.
 *
 * The first note performs the one teaching moment: the first time it scrolls
 * into view it opens itself gently, then closes, and sets a localStorage flag
 * so it never prompts again.
 */
export function NoteAffordance({ annotation, isFirstNote }: NoteAffordanceProps) {
  const [expanded, setExpanded] = useState(false);
  const [teaching, setTeaching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const regionId = useId();

  // The one teaching moment: reveal once on scroll-into-view, then close.
  useEffect(() => {
    if (!isFirstNote || teachingAlreadySeen()) return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        markTeachingSeen();
        setTeaching(true);
        setExpanded(true);
        if (prefersReducedMotion()) return; // stay open, no auto-motion
        window.setTimeout(() => {
          setExpanded(false);
          setTeaching(false);
        }, TEACHING_OPEN_MS);
      },
      { threshold: 0.9 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isFirstNote]);

  const toggle = () => {
    setTeaching(false);
    setExpanded((v) => !v);
  };

  return (
    <div
      className="note"
      data-teaching={teaching ? "" : undefined}
      ref={containerRef}
    >
      <button
        type="button"
        className="note__toggle"
        aria-expanded={expanded}
        aria-controls={regionId}
        onClick={toggle}
      >
        <span className="note__mark" aria-hidden="true" />
        <span className="note__label">
          {expanded ? "Close note" : "Editorial note"}
        </span>
      </button>
      <div
        id={regionId}
        role="note"
        className="note__body"
        hidden={!expanded}
      >
        {annotation.body}
      </div>
    </div>
  );
}
