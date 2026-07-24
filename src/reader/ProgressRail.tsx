import { useEffect, useState, type RefObject } from "react";

/**
 * A quiet indicator of position within the section — a thin rail that fills as
 * the reading surface passes under the top of the viewport. No reading-time
 * estimate, no page-turn animation, no scroll hijacking.
 */
export function ProgressRail({ target }: { target: RefObject<HTMLElement> }) {
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    const el = target.current;
    if (!el) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) {
        setRatio(1);
        return;
      }
      const passed = -rect.top;
      setRatio(Math.min(1, Math.max(0, passed / total)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [target]);

  return (
    <div className="progress" aria-hidden="true">
      <div className="progress__fill" style={{ transform: `scaleX(${ratio})` }} />
    </div>
  );
}
