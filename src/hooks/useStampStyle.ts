import { useLayoutEffect } from "react";

/**
 * Applies the stamp settings to the whole page as attributes of the root element, which
 * `index.css` reads: so every stamp follows them without reading the settings itself.
 */
export function useStampStyle(tilt: boolean, edge: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-stamp-straight", !tilt);
    root.toggleAttribute("data-stamp-plain", !edge);
  }, [tilt, edge]);
}
