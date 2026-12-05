import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from "react";
import { dragTolerance } from "../../hooks/useLongPress";

/**
 * Position of the zoomed view: column and row 0 to 2, from the left or top edge over the
 * middle to the right or bottom edge. The view shows a quarter of the plan.
 */
export type ZoomSpot = { column: number; row: number };

/** Highest column and row of a zoom spot. */
export const LAST_SPOT = 2;

/** Scale of the zoomed plan: twice the size shows a quarter of it. */
const ZOOM_SCALE = 2;
/** Change of the finger distance that zooms in or out. */
const PINCH_IN = 1.3;
const PINCH_OUT = 1 / PINCH_IN;
/** Share of the larger drag direction the other one needs to move along too (diagonal). */
const DIAGONAL_SHARE = 0.4;

type Point = { x: number; y: number };
type Size = { width: number; height: number };

type Gesture = {
  point: Point;
  /** Finger distance at the start of a pinch, 0 with one pointer. */
  distance: number;
  tolerance: number;
  time: number;
  /** Pressed on a seat, which has a long press. */
  onSeat: boolean;
};

const clampSpot = (value: number) => Math.min(Math.max(value, 0), LAST_SPOT);
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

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

/**
 * Spots to move along one direction after a drag: at least one against the drag once it
 * passed the tolerance, more for each further half of the area. A small sideways part of a
 * drag does not count, so a horizontal drag does not also move the view up or down.
 */
function stepsOf(
  offset: number,
  other: number,
  size: number,
  tolerance: number,
) {
  const length = Math.abs(offset);
  if (length < tolerance || length < DIAGONAL_SHARE * Math.abs(other)) return 0;
  return -Math.sign(offset) * Math.max(1, Math.round(length / (size / 2)));
}

/**
 * Transform of the grid for a zoom spot, scaled around the area's top left corner, which
 * lies at `origin` in the grid. A pan moves it along, but never past the plan's edges.
 */
export function getZoomStyle(
  spot: ZoomSpot | null,
  pan: Point | null,
  area: Size,
  origin: Point,
): CSSProperties {
  if (!spot)
    return {
      transformOrigin: `${origin.x}px ${origin.y}px`,
      transform: "none",
    };
  const shift = (index: number, offset: number, size: number) =>
    clamp((-index * size) / 2 + offset, -size, 0);
  const x = shift(spot.column, pan?.x ?? 0, area.width);
  const y = shift(spot.row, pan?.y ?? 0, area.height);
  return {
    transformOrigin: `${origin.x}px ${origin.y}px`,
    transform: `translate(${x}px, ${y}px) scale(${ZOOM_SCALE})`,
  };
}

/** Duration in ms of the glide to a new zoom spot. */
const GLIDE_MS = 300;

/**
 * Glides an element from its last transform to a new one, starting where it is drawn. A CSS
 * transition switched back on after a pan would start from the old spot in Safari, so the
 * plan first jumped back.
 */
export function useGlide(
  ref: RefObject<HTMLElement | null>,
  transform: string,
  panning: boolean,
) {
  const last = useRef(transform);
  const glide = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    const previous = last.current;
    last.current = transform;
    if (panning || previous == transform || !element) return;
    // In the middle of an earlier glide, the drawn transform is the new start
    const from =
      glide.current?.playState == "running"
        ? getComputedStyle(element).transform
        : previous;
    glide.current?.cancel();
    glide.current = element.animate([{ transform: from }, { transform }], {
      duration: GLIDE_MS,
      easing: "ease",
    });
  }, [ref, transform, panning]);
}

/**
 * Zoom of the seating plan onto a quarter of it, locked to nine spots. The mouse wheel or a
 * pinch zooms in at the spot under the pointer and out again. Any drag past the device's
 * tolerance pans the zoomed view and moves on to the next spot in its direction on release,
 * unless a long press on a seat (held `holdMs`) came first. The click after a pan or pinch
 * does not tap a seat.
 */
export function useSeatZoom(enabled: boolean, holdMs: number) {
  const [spot, setSpot] = useState<ZoomSpot | null>(null);
  const [pan, setPan] = useState<Point | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const handled = useRef(false);

  const current = enabled ? spot : null;

  /** Ends a pan with a move to the next spot in the drag's direction. */
  const finishPan = (area: Element) => {
    if (!pan || !current || !gesture.current) return;
    const { width, height } = area.getBoundingClientRect();
    const { tolerance } = gesture.current;
    setSpot({
      column: clampSpot(
        current.column + stepsOf(pan.x, pan.y, width, tolerance),
      ),
      row: clampSpot(current.row + stepsOf(pan.y, pan.x, height, tolerance)),
    });
    setPan(null);
  };

  const release = (event: PointerEvent<HTMLElement>) => {
    if (!pointers.current.delete(event.pointerId)) return;
    finishPan(event.currentTarget);
    gesture.current = null;
  };

  /** Moves of one pointer: a pan once past the tolerance, unless a long press fired. */
  const movePan = (point: Point, start: Gesture) => {
    const offset = { x: point.x - start.point.x, y: point.y - start.point.y };
    if (!handled.current) {
      if (Math.hypot(offset.x, offset.y) < start.tolerance) return;
      if (start.onSeat && Date.now() - start.time >= holdMs) return;
    }
    handled.current = true;
    setPan(offset);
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
      gesture.current = {
        point,
        distance: points.length == 2 ? distance(points) : 0,
        tolerance: dragTolerance(event.pointerType),
        time: Date.now(),
        onSeat: !!(event.target as HTMLElement).closest("[data-student]"),
      };
      setPan(null);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const start = gesture.current;
      if (!pointers.current.has(event.pointerId) || !start) return;
      const point = { x: event.clientX, y: event.clientY };
      pointers.current.set(event.pointerId, point);
      const points = [...pointers.current.values()];
      if (points.length == 1) {
        if (current) movePan(point, start);
        return;
      }
      const ratio = distance(points) / start.distance;
      if (ratio > PINCH_IN && !current) {
        setSpot(spotAt(event.currentTarget, middle(points)));
        handled.current = true;
      } else if (ratio < PINCH_OUT && current) {
        setSpot(null);
        handled.current = true;
      }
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
