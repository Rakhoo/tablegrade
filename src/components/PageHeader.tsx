import { IconButton } from "@mui/material";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useNeighbourSlide } from "../hooks/useSlideIn";
import { useSwipe } from "../hooks/useSwipe";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type PageHeaderProps = {
  /** The way back at the left. */
  back: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /**
   * Links of the arrows around the title, e.g. to the previous and next lesson; `null`
   * disables an arrow. Without both there are no arrows.
   */
  previous?: string | null;
  next?: string | null;
  /** Help text of the title with its arrows. */
  help?: string;
};

/** Link of an arrow next to the title, replacing the page so the way back stays the same. */
function Arrow({
  to,
  label,
  icon,
}: {
  to: string | null;
  label: string;
  icon: ReactNode;
}) {
  return (
    <IconButton
      component={Link}
      to={to ?? ""}
      replace
      disabled={!to}
      aria-label={label}
      className="shrink-0 bg-surface shadow-tile disabled:opacity-40 compact:h-10 compact:w-10"
    >
      {icon}
    </IconButton>
  );
}

/**
 * Header of a page: the way back at the left and the centered title, optionally between
 * arrows; swiping the title goes there too, and the new title slides in from that side. The
 * right end stays free for the speed dial. Small screens give the arrows the whole room
 * between the way back and the speed dial, so they keep their place whatever the title's
 * width.
 */
export function PageHeader({
  back,
  title,
  subtitle,
  previous,
  next,
  help,
}: PageHeaderProps) {
  const navigate = useNavigate();
  const arrows = previous !== undefined || next !== undefined;
  const slide = useNeighbourSlide<HTMLDivElement>(previous, next);
  const swipe = useSwipe((direction) => {
    const to = direction == 1 ? next : previous;
    if (to) navigate(to, { replace: true });
  });
  return (
    // Equal outer columns keep the title centered
    <header className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 compact:flex compact:items-start compact:gap-1">
      <div className="justify-self-start">{back}</div>
      <div
        className="flex items-center gap-3 compact:mx-1 compact:min-w-0 compact:flex-1 compact:items-start compact:gap-1"
        data-help={
          help && arrows
            ? `${help} Wischen über den Titel wechselt ebenso.`
            : help
        }
      >
        {arrows && (
          <Arrow
            to={previous ?? null}
            label="Vorherige Stunde"
            icon={<ChevronLeftIcon />}
          />
        )}
        <div
          ref={slide}
          {...(arrows ? swipe : {})}
          className="min-w-56 touch-pan-y text-center portrait:min-w-44 compact:flex compact:min-h-10 compact:min-w-0 compact:flex-1 compact:flex-col compact:justify-center"
        >
          <div className="flex items-center justify-center gap-2 font-display text-xl font-bold tracking-tight compact:flex-wrap compact:gap-x-1.5 compact:gap-y-0 compact:text-[0.9375rem] compact:leading-tight">
            {title}
          </div>
          {subtitle && (
            <div className="text-sm text-muted compact:truncate compact:text-xs">
              {subtitle}
            </div>
          )}
        </div>
        {arrows && (
          <Arrow
            to={next ?? null}
            label="Nächste Stunde"
            icon={<ChevronRightIcon />}
          />
        )}
      </div>
      {/* Room for the speed dial: the switch to the other page of the class, help and menu */}
      <div className="compact:w-[8.25rem] compact:shrink-0" />
    </header>
  );
}
