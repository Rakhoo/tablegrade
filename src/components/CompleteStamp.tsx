import { CheckIcon } from "./icons";
import { StampEdge } from "./StampEdge";

/** Green of the completion stamp, the same in every theme. */
const STAMP_GREEN = "#1f6e43";

type CompleteStampProps = {
  /** Side length in pixels. */
  size: number;
  className?: string;
};

/** Check mark of a completely graded lesson, drawn as a slightly tilted stamp with a worn edge. */
export function CompleteStamp({ size, className = "" }: CompleteStampProps) {
  return (
    <span
      className={`stamp-tilt relative isolate flex shrink-0 -rotate-6 items-center justify-center ${className}`}
      style={{ width: size, height: size, color: STAMP_GREEN }}
      aria-label="Vollständig bewertet"
    >
      <StampEdge
        color="#ffffff"
        seed={size}
        frame={{ color: STAMP_GREEN, width: 2 }}
        radius={3}
        size={{ width: size, height: size }}
      />
      <CheckIcon size={Math.round(size * 0.62)} strokeWidth={3} />
    </span>
  );
}
