import { useRef, type MouseEvent, type PointerEvent } from "react";

/** Time in ms a press must be held to count as long press. */
const LONG_PRESS_DELAY = 600;

/** Pointer movement in px per device after which a press counts as drag, not as tap or hold. */
const DRAG_TOLERANCE: Record<string, number> = { mouse: 3, pen: 4, touch: 6 };

/** Movement in px after which a press with this pointer counts as drag. */
export const dragTolerance = (pointerType: string) =>
  DRAG_TOLERANCE[pointerType] ?? DRAG_TOLERANCE.touch;

/**
 * Calls `onLongPress` when the element is pressed and held for `delay` ms.
 * Spread the returned handlers onto the target element. The click following a long press is
 * swallowed, so links do not open when released.
 */
export function useLongPress(
  onLongPress: () => void,
  delay = LONG_PRESS_DELAY,
) {
  const timer = useRef<number | undefined>(undefined);
  const start = useRef<{ x: number; y: number; tolerance: number } | null>(
    null,
  );
  const fired = useRef(false);

  const cancel = () => {
    clearTimeout(timer.current);
    start.current = null;
  };

  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = {
        x: event.clientX,
        y: event.clientY,
        tolerance: dragTolerance(event.pointerType),
      };
      fired.current = false;
      timer.current = window.setTimeout(() => {
        start.current = null;
        fired.current = true;
        onLongPress();
      }, delay);
    },
    onPointerMove: (event: PointerEvent) => {
      if (
        start.current &&
        Math.hypot(
          event.clientX - start.current.x,
          event.clientY - start.current.y,
        ) > start.current.tolerance
      )
        cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    // Suppress the iOS context menu and text selection triggered by long presses
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    onClickCapture: (event: MouseEvent) => {
      if (fired.current) {
        event.preventDefault();
        event.stopPropagation();
        fired.current = false;
      }
    },
  };
}
