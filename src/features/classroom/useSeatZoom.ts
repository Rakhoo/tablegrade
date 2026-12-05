import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";

/**
 * Position of the zoomed view: column and row 0 to 2, from the left or top edge over the
 * middle to the right or bottom edge. The view shows a quarter of the plan.
 */
export type ZoomSpot = { column: number; row: number };

/** Highest column and row of a zoom spot. */
export const LAST_SPOT = 2;

/** Pointer movement in px after which a press pans the view instead of tapping a seat. */
const PAN_TOLERANCE = 10;
/** Change of the finger distance that zooms in or out. */
const PINCH_IN = 1.3;
const PINCH_OUT = 1 / PINCH_IN;

type Point = { x: number; y: number };

const clampSpot = (value: number) =>
  Math.min(Math.max(Math.round(value), 0), LAST_SPOT);

/**
 * The spot of a point of the plan area: the area splits into a 3 × 3 grid, and the cell whose
 * center is nearest to the point, i.e. the cell holding it, gives the spot.
 */
function spotAt(area: Element, { x, y }: Point): ZoomSpot {
  const rect = area.getBoundingClientRect();
  return {
    column: clampSpot(Math.floor((3 * (x - rect.left)) / rect.width)),
    row: clampSpot(Math.floor((3 * (y - rect.top)) / rect.height)),
  };
}

const distance = ([a, b]: Point[]) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = ([a, b]: Point[]) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

/** Placement of the grid as shares of the plan area: the whole grid fills it. */
export const FULL_VIEW = { left: 0, top: 0, width: 1, height: 1 };

/**
 * Placement of the grid zoomed onto a quarter of the given view at a spot: twice the size,
 * moved by half the area per spot.
 */
export function getView(base: typeof FULL_VIEW, spot: ZoomSpot | null) {
  if (!spot) return base;
  return {
    left: 2 * base.left - spot.column / 2,
    top: 2 * base.top - spot.row / 2,
    width: 2 * base.width,
    height: 2 * base.height,
  };
}

/**
 * Zoom of the seating plan onto a quarter of it, locked to nine spots. The mouse wheel or a
 * pinch zooms in at the nearest spot and out again; dragging pans the zoomed view and snaps to
 * the nearest spot on release. The click after a pan or pinch does not tap a seat.
 */
export function useSeatZoom(enabled: boolean) {
  const [spot, setSpot] = useState<ZoomSpot | null>(null);
  const [pan, setPan] = useState<Point | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const start = useRef<{ point: Point; distance: number } | null>(null);
  const handled = useRef(false);

  const current = enabled ? spot : null;

  /** Ends a pan by snapping to the spot nearest to where the view was dragged. */
  const finishPan = (area: Element) => {
    if (!pan || !current) return;
    const { width, height } = area.getBoundingClientRect();
    // One spot further moves the plan by half the area
    setSpot({
      column: clampSpot(current.column - pan.x / (width / 2)),
      row: clampSpot(current.row - pan.y / (height / 2)),
    });
    setPan(null);
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId);
    finishPan(event.currentTarget);
    start.current = null;
  };

  const handlers = enabled && {
    onWheel: (event: WheelEvent<HTMLElement>) => {
      if (event.deltaY < 0 && !current)
        setSpot(
          spotAt(event.currentTarget, { x: event.clientX, y: event.clientY }),
        );
      if (event.deltaY > 0) setSpot(null);
    },
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      // A new gesture: the tap after it counts again
      if (pointers.current.size == 0) handled.current = false;
      const point = { x: event.clientX, y: event.clientY };
      pointers.current.set(event.pointerId, point);
      const points = [...pointers.current.values()];
      start.current = {
        point,
        distance: points.length == 2 ? distance(points) : 0,
      };
      setPan(null);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!pointers.current.has(event.pointerId) || !start.current) return;
      const point = { x: event.clientX, y: event.clientY };
      pointers.current.set(event.pointerId, point);
      const points = [...pointers.current.values()];
      if (points.length == 2) {
        const ratio = distance(points) / start.current.distance;
        if (ratio > PINCH_IN && !current) {
          setSpot(spotAt(event.currentTarget, middle(points)));
          handled.current = true;
        } else if (ratio < PINCH_OUT && current) {
          setSpot(null);
          handled.current = true;
        }
        return;
      }
      if (!current) return;
      const offset = {
        x: point.x - start.current.point.x,
        y: point.y - start.current.point.y,
      };
      if (!handled.current && Math.hypot(offset.x, offset.y) < PAN_TOLERANCE)
        return;
      handled.current = true;
      setPan(offset);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onClickCapture: (event: MouseEvent) => {
      if (!handled.current) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };

  return { spot: current, pan: current && pan, handlers, setSpot };
}
