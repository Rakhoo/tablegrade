import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router";

/** Distance in px the new content slides in from. */
const SLIDE_DISTANCE = 24;
/** Duration of the slide in ms, about as long as the calendar's month change. */
const SLIDE_MS = 220;

/**
 * Slides an element's content in from the right (`side` 1, a later item) or the left (-1),
 * like the calendar's month change. Nothing when the device asks for reduced motion.
 */
function slideIn(element: HTMLElement | null, side: number) {
  if (!element || side == 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate(
    [
      { transform: `translateX(${side * SLIDE_DISTANCE}px)`, opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
    { duration: SLIDE_MS, easing: "ease-out" },
  );
}

/**
 * Slides the referenced element in when a numeric key changes, from the right for a higher
 * key (e.g. a later week) and from the left for a lower one.
 */
export function useSlideIn<T extends HTMLElement>(key: number) {
  const ref = useRef<T>(null);
  const last = useRef(key);
  useLayoutEffect(() => {
    const previous = last.current;
    last.current = key;
    slideIn(ref.current, Math.sign(key - previous));
  }, [key]);
  return ref;
}

/**
 * Slides the referenced element in after a move to the `previous` or `next` page, e.g. by the
 * arrows or a swipe over a lesson's title: from the right when the new page was the next one.
 */
export function useNeighbourSlide<T extends HTMLElement>(
  previous?: string | null,
  next?: string | null,
) {
  const { pathname, search } = useLocation();
  const url = pathname + search;
  const ref = useRef<T>(null);
  const last = useRef({ url, previous, next });
  useLayoutEffect(() => {
    const before = last.current;
    last.current = { url, previous, next };
    if (url == before.url) return;
    slideIn(
      ref.current,
      url == before.next ? 1 : url == before.previous ? -1 : 0,
    );
  }, [url, previous, next]);
  return ref;
}
