import { useLayoutEffect, useRef, useState } from "react";
import { stampPath } from "../lib/stampShape";

/** The photos' outline in units of 1/100 of their size: a square with a finely worn edge. */
const PHOTO_BOX = { x: 1, y: 1, width: 98, height: 98, radius: 3 };

/**
 * Definitions shared by the whole app, rendered once: the clip path `#stamp-photo`, which gives
 * the photos (`stamp-photo`, see `theme.css`) the worn edge of the stamps.
 */
export function StampDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <clipPath id="stamp-photo" clipPathUnits="objectBoundingBox">
        <path transform="scale(0.01)" d={stampPath(5, PHOTO_BOX, 1.3)} />
      </clipPath>
    </svg>
  );
}

type StampEdgeProps = {
  /** Fill of the stamp. */
  color: string;
  /** Picks the worn edge; the same seed gives the same edge. */
  seed: number;
  /** Frame inside the edge, e.g. the green of the completion check. */
  frame?: { color: string; width: number };
  /** Corner radius in pixels. */
  radius?: number;
  /**
   * Size in pixels when it is known before the layout, e.g. for squares and the static landing
   * page; without it the edge measures its element.
   */
  size?: { width: number; height: number };
};

/**
 * The area of a tilted stamp with a slightly worn edge, drawn behind the content of its element.
 * The element needs `relative isolate`, so the edge sits above its parent and below its content.
 */
export function StampEdge({
  color,
  seed,
  frame,
  radius = 2,
  size,
}: StampEdgeProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [measured, setMeasured] = useState<StampEdgeProps["size"]>();
  useLayoutEffect(() => {
    const node = ref.current;
    if (size || !node) return;
    const observer = new ResizeObserver(() =>
      setMeasured({ width: node.clientWidth, height: node.clientHeight }),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [size]);
  const box = size ?? measured;
  // The frame's stroke is centered on the path, so the path moves inside by half its width
  const inset = frame ? frame.width / 2 : 0;
  const inner =
    box && box.width > 0
      ? {
          x: inset,
          y: inset,
          width: box.width - 2 * inset,
          height: box.height - 2 * inset,
          radius: Math.min(radius, box.width / 2, box.height / 2),
        }
      : undefined;
  // As style, so theme variables like var(--color-brand-50) work as colors
  const paint = {
    fill: color,
    stroke: frame?.color,
    strokeWidth: frame?.width,
  };
  return (
    <svg
      ref={ref}
      aria-hidden
      className="absolute inset-0 -z-1 size-full overflow-visible"
      viewBox={box ? `0 0 ${box.width} ${box.height}` : undefined}
      preserveAspectRatio="none"
    >
      {inner && (
        <>
          <path
            className="stamp-worn"
            d={stampPath(seed, inner)}
            style={paint}
          />
          {/* Shown instead when the settings turn the worn edge off */}
          <rect
            className="stamp-plain"
            x={inner.x}
            y={inner.y}
            width={inner.width}
            height={inner.height}
            rx={inner.radius}
            style={paint}
          />
        </>
      )}
    </svg>
  );
}
