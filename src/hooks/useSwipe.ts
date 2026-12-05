import { useRef, type PointerEvent } from "react";

/** Horizontal distance in px from which a touch movement counts as a swipe. */
const MIN_DISTANCE = 60;
/** How many times wider than high a movement has to be, to tell it from vertical movement. */
const MIN_RATIO = 1.5;

type Point = { x: number; y: number };

/** Start of the touch on a swipe area in progress, for the document's touchmove listener. */
let swipeStart: Point | null = null;
let listening = false;

/**
 * Keeps the browser out of horizontal moves on a swipe area. Otherwise Chrome takes such a
 * move for a scroll with momentum (fling), although nothing scrolls, and spends the next tap
 * on stopping that fling: the first tap after a swipe did nothing. Only a non-passive
 * document listener can do this, React's touch handlers are passive.
 */
function claimHorizontalMoves() {
  if (listening) return;
  listening = true;
  document.addEventListener(
    "touchmove",
    (event) => {
      const touch = event.touches[0];
      if (!swipeStart || !touch) return;
      const distanceX = Math.abs(touch.clientX - swipeStart.x);
      const distanceY = Math.abs(touch.clientY - swipeStart.y);
      if (distanceX > distanceY) event.preventDefault();
    },
    { passive: false },
  );
}

/**
 * Detects horizontal swipes by touch. Spread the handlers onto the target element, which needs
 * `touch-action: pan-y` (`touch-pan-y`), as the browser would cancel the gesture otherwise.
 * @param onSwipe Called with `1` for a swipe to the left (next), `-1` to the right (previous).
 */
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const start = useRef<Point | null>(null);

  const end = () => {
    start.current = null;
    swipeStart = null;
  };

  return {
    onPointerDownCapture: (event: PointerEvent) => {
      start.current =
        event.pointerType == "mouse"
          ? null
          : { x: event.clientX, y: event.clientY };
      swipeStart = start.current;
      if (swipeStart) claimHorizontalMoves();
    },
    onPointerUpCapture: (event: PointerEvent) => {
      if (!start.current) return;
      const distanceX = event.clientX - start.current.x;
      const distanceY = event.clientY - start.current.y;
      end();
      if (
        Math.abs(distanceX) >= MIN_DISTANCE &&
        Math.abs(distanceX) >= Math.abs(distanceY) * MIN_RATIO
      ) {
        onSwipe(distanceX < 0 ? 1 : -1);
      }
    },
    onPointerCancelCapture: end,
  };
}
