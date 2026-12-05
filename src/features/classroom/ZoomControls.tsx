import { IconButton } from "@mui/material";
import type { ReactNode } from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ZoomOutIcon,
} from "../../components/icons";
import { LAST_SPOT, type ZoomSpot } from "./useSeatZoom";

type ZoomControlsProps = {
  spot: ZoomSpot;
  onChange: (spot: ZoomSpot | null) => void;
};

/** Arrows at the edges of the zoomed plan, each shown only where the view can move. */
const ARROWS = [
  {
    label: "Nach links",
    icon: <ChevronLeftIcon />,
    place: "top-1/2 left-1 -translate-y-1/2",
    step: { column: -1, row: 0 },
  },
  {
    label: "Nach rechts",
    icon: <ChevronRightIcon />,
    place: "top-1/2 right-1 -translate-y-1/2",
    step: { column: 1, row: 0 },
  },
  {
    label: "Nach oben",
    icon: <ChevronDownIcon className="rotate-180" />,
    place: "top-1 left-1/2 -translate-x-1/2",
    step: { column: 0, row: -1 },
  },
  {
    label: "Nach unten",
    icon: <ChevronDownIcon />,
    place: "bottom-1 left-1/2 -translate-x-1/2",
    step: { column: 0, row: 1 },
  },
];

type ControlButtonProps = {
  label: string;
  /** Tailwind classes placing the button at an edge of the plan. */
  place: string;
  help: string;
  children: ReactNode;
  onClick: () => void;
};

/** A round button over the plan. */
function ControlButton({
  label,
  place,
  help,
  children,
  onClick,
}: ControlButtonProps) {
  return (
    <IconButton
      aria-label={label}
      size="small"
      onClick={onClick}
      className={`absolute z-20 bg-surface/90 shadow-tile ${place}`}
      data-help-repeat
      data-help={help}
    >
      {children}
    </IconButton>
  );
}

/** Arrows that move the zoomed view to a neighbouring spot, and a button to zoom out. */
export function ZoomControls({ spot, onChange }: ZoomControlsProps) {
  return (
    <>
      {ARROWS.map(({ label, icon, place, step }) => {
        const next = {
          column: spot.column + step.column,
          row: spot.row + step.row,
        };
        const inside = [next.column, next.row].every(
          (value) => value >= 0 && value <= LAST_SPOT,
        );
        return (
          inside && (
            <ControlButton
              key={label}
              label={label}
              place={place}
              help="Verschiebt die vergrößerte Ansicht um ein Viertel. Ziehen verschiebt sie ebenso."
              onClick={() => onChange(next)}
            >
              {icon}
            </ControlButton>
          )
        );
      })}
      <ControlButton
        label="Ganzen Plan zeigen"
        place="right-1 bottom-1"
        help="Zeigt wieder den ganzen Sitzplan. Mausrad nach unten oder Zusammenziehen mit zwei Fingern tut das ebenso."
        onClick={() => onChange(null)}
      >
        <ZoomOutIcon />
      </ControlButton>
    </>
  );
}
