import { CheckIcon } from "./icons";

/** Green of the completion stamp, the same in every theme. */
const STAMP_GREEN = "#1f6e43";

type CompleteStampProps = {
  /** Side length in pixels. */
  size: number;
  className?: string;
};

/** Check mark of a completely graded lesson, drawn as a slightly tilted stamp. */
export function CompleteStamp({ size, className = "" }: CompleteStampProps) {
  return (
    <span
      className={`flex shrink-0 -rotate-6 items-center justify-center rounded-sm bg-white ${className}`}
      style={{
        width: size,
        height: size,
        color: STAMP_GREEN,
        boxShadow: `inset 0 0 0 2px ${STAMP_GREEN}`,
      }}
      aria-label="Vollständig bewertet"
    >
      <CheckIcon size={Math.round(size * 0.62)} strokeWidth={3} />
    </span>
  );
}
