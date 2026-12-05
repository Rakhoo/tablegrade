import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { useLongPress } from "../../hooks/useLongPress";
import { FitText } from "../../components/FitText";
import { GradeIcon } from "../../components/GradeIcon";
import { MarkBadge, STAMP_FRAME } from "../../components/MarkBadge";
import { SuggestedGradeIcon } from "../../components/SuggestedGradeIcon";
import { CommentIcon } from "../../components/icons";
import type { Duty, GradeEntry, SeatedStudent, Trait } from "../../db";
import { DutyBadge } from "../../components/dutySymbols";
import { getCommentPreview, getStudentLabel } from "../../lib/formatters";
import { useGradeColor } from "../../hooks/useGradeFormat";
import {
  getZoomedArea,
  GRID_COLUMNS,
  GRID_ROWS,
  SEAT_SIZE,
} from "../../lib/seating";
import { WARNING_LEVELS } from "../../lib/warnings";

type SeatGridProps = {
  students: SeatedStudent[];
  /** All traits in display order; their position decides the slot in the trait row. */
  traits: Trait[];
  /** Duties shown on the seats; empty while they are hidden. */
  duties: Duty[];
  /** Whether the seats show the students' photos. */
  showPhotos: boolean;
  /** Grade entries of the current lesson, by student id. */
  grades: Map<string, GradeEntry>;
  /** Suggested symbols for students without one, by student id. */
  suggestions: Map<string, number>;
  /** Arrange mode: students are dragged instead of tapped. */
  arranging: boolean;
  /** Comment mode: comments show their first words in a speech bubble. */
  showComments: boolean;
  /** Students shown grayed out, e.g. already marked in a retake's exam. */
  dimmed?: Set<string>;
  /** Enlarges the smallest part of the room holding all seated students (not while arranging). */
  zoomed?: boolean;
  /** Called when a student is tapped outside of arrange mode. */
  onTap: (student: SeatedStudent) => void;
  /** Called when a student is held outside of arrange mode, with the seat's position. */
  onHold?: (student: SeatedStudent, seat: DOMRect) => void;
  onMove: (student: SeatedStudent, x: number, y: number) => void;
};

type Position = { x: number; y: number };
type Drag = { student: SeatedStudent; pointer: Position; target: Position };

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

/** Smallest side of a seat in pixels that still shows a photo above the name. */
const MIN_PHOTO_SEAT = 44;

/** How long a seat is held before its choices open, in milliseconds. */
const HOLD_MS = 450;

/** Smallest side of a seat in pixels below which its badges shrink, so the name stays readable. */
const SMALL_SEAT = 64;

/** Margin around each seat in pixels (`m-px`): neighbouring seats nearly touch. */
const SEAT_MARGIN = 1;

/** Size of an element in pixels, updated when it changes. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/** Grid placement of a seat whose top left cell is at `(x, y)`. */
const seatArea = ({ x, y }: Position) => ({
  gridColumn: `${x + 1} / span ${SEAT_SIZE}`,
  gridRow: `${y + 1} / span ${SEAT_SIZE}`,
});

/**
 * Classroom seating plan on a grid of half seats, each student covers 2 × 2 cells.
 * Outside of arrange mode a tap is passed to `onTap`; in arrange mode students are dragged
 * to any whole or half position (swapping with an overlapped student).
 */
export function SeatGrid({
  students,
  traits,
  duties,
  showPhotos,
  grades,
  suggestions,
  arranging,
  showComments,
  zoomed = false,
  dimmed,
  onTap,
  onHold,
  onMove,
}: SeatGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [areaRef, area] = useSize();
  const [drag, setDrag] = useState<Drag | null>(null);

  /** Top left cell of a seat centered below the pointer, kept inside the grid. */
  const targetAt = (clientX: number, clientY: number): Position => {
    const rect = gridRef.current!.getBoundingClientRect();
    const offset = SEAT_SIZE / 2;
    return {
      x: clamp(
        Math.round(
          ((clientX - rect.left) / rect.width) * GRID_COLUMNS - offset,
        ),
        GRID_COLUMNS - SEAT_SIZE,
      ),
      y: clamp(
        Math.round(((clientY - rect.top) / rect.height) * GRID_ROWS - offset),
        GRID_ROWS - SEAT_SIZE,
      ),
    };
  };

  const dragHandlers = arranging && {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      const seat = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-student]",
      );
      const student = students.find((s) => s.id == seat?.dataset.student);
      if (!student) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const pointer = { x: event.clientX, y: event.clientY };
      setDrag({ student, pointer, target: targetAt(pointer.x, pointer.y) });
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (!drag) return;
      const pointer = { x: event.clientX, y: event.clientY };
      setDrag({ ...drag, pointer, target: targetAt(pointer.x, pointer.y) });
    },
    onPointerUp: () => {
      const { student, target } = drag ?? {};
      if (student && target && (target.x != student.x || target.y != student.y))
        onMove(student, target.x, target.y);
      setDrag(null);
    },
    onPointerCancel: () => setDrag(null),
  };

  const seated = students.filter(
    (student) => student.x != null && student.y != null,
  );
  const zoomedArea =
    zoomed && !arranging ? getZoomedArea(seated as Position[]) : null;
  const percent = (share: number) => `${share * 100}%`;
  // Small seats, e.g. on phones, show the name alone, as a photo would leave it no room
  const seatSide =
    Math.min(
      ((area.width * (zoomedArea?.width ?? 1)) / GRID_COLUMNS) * SEAT_SIZE,
      ((area.height * (zoomedArea?.height ?? 1)) / GRID_ROWS) * SEAT_SIZE,
    ) -
    2 * SEAT_MARGIN;
  const photosFit = area.width == 0 || seatSide >= MIN_PHOTO_SEAT;
  const small = area.width > 0 && seatSide < SMALL_SEAT;

  return (
    <>
      <div ref={areaRef} className="relative h-full touch-none overflow-hidden">
        <div
          ref={gridRef}
          className={
            "seat-grid absolute grid transition-[left,top,width,height] duration-300 " +
            (arranging ? "arranging touch-none" : "")
          }
          style={{
            gridTemplateColumns: `repeat(${GRID_COLUMNS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            left: percent(zoomedArea?.left ?? 0),
            top: percent(zoomedArea?.top ?? 0),
            width: percent(zoomedArea?.width ?? 1),
            height: percent(zoomedArea?.height ?? 1),
          }}
          {...dragHandlers}
        >
          {seated.map((student) => (
            <Seat
              key={student.id}
              student={student}
              entry={grades.get(student.id)}
              suggestion={suggestions.get(student.id)}
              arranging={arranging}
              showComment={showComments}
              traits={traits}
              duty={duties.find((duty) => duty.id == student.dutyId)}
              showPhoto={showPhotos && photosFit}
              small={small}
              isDragged={drag?.student.id == student.id}
              isDimmed={!!dimmed?.has(student.id)}
              onTap={onTap}
              onHold={arranging ? undefined : onHold}
            />
          ))}
          {drag && (
            <div
              className="pointer-events-none m-px rounded-md border-2 border-dashed border-brand-600 bg-brand-600/10"
              style={seatArea(drag.target)}
            />
          )}
        </div>
      </div>
      {drag && (
        <div
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rotate-2 rounded-2xl bg-surface px-4 py-2.5 font-semibold shadow-card ring-2 ring-brand-300"
          style={{ left: drag.pointer.x, top: drag.pointer.y }}
        >
          {getStudentLabel(drag.student)}
        </div>
      )}
    </>
  );
}

type SeatProps = {
  student: SeatedStudent;
  entry?: GradeEntry;
  suggestion?: number;
  arranging: boolean;
  showComment: boolean;
  traits: Trait[];
  duty?: Duty;
  showPhoto: boolean;
  /** Smaller badges on small seats. */
  small: boolean;
  isDragged: boolean;
  isDimmed: boolean;
  onTap: SeatGridProps["onTap"];
  onHold?: SeatGridProps["onHold"];
};

/** A placed student with photo, name, warning color and badges for duty, grade and comment. */
function Seat({
  student,
  entry,
  suggestion,
  arranging,
  showComment,
  traits,
  duty,
  showPhoto,
  small,
  isDragged,
  isDimmed,
  onTap,
  onHold,
}: SeatProps) {
  const badge = small ? 18 : 24;
  const getGradeColor = useGradeColor();
  const seatRef = useRef<HTMLDivElement>(null);
  const holdHandlers = useLongPress(() => {
    if (seatRef.current)
      onHold?.(student, seatRef.current.getBoundingClientRect());
  }, HOLD_MS);
  const grade = entry?.grade ?? null;
  // The comment on the student in the class (yellow) first, then the lesson's
  const comments = [
    { text: student.classComment, color: "var(--color-note-100)" },
    { text: entry?.comment, color: "var(--color-surface)" },
  ].filter((comment) => !!comment.text);
  const commentText = comments.map((comment) => comment.text).join("; ");
  // With both comments the badge is split diagonally into both colors
  const commentBackground =
    comments.length > 1
      ? `linear-gradient(135deg, ${comments[0].color} 50%, ${comments[1].color} 50%)`
      : comments[0]?.color;
  const hasSymbol = grade != null || !!entry?.absent;
  const warning = WARNING_LEVELS[entry?.warnings ?? 0];
  // Badges are framed 1.5px in the tile color like the grade symbol, so all have the same size
  const tileColor = warning?.background ?? "var(--color-surface)";
  // All rings lie inside, as neighbouring seats touch: the warning at the edge, the grade
  // ring in the symbol's color inside it, the 1px line beneath both
  const rings = [
    warning && `inset 0 0 0 3px ${warning.accent}`,
    grade != null &&
      `inset 0 0 0 ${warning ? 5 : 2}px ${getGradeColor(grade)}66`,
    "var(--shadow-tile)",
  ];

  return (
    <div
      ref={seatRef}
      className={
        "seat relative m-px flex flex-col items-center justify-center gap-0.5 rounded-md bg-surface p-2.5 text-center transition-[transform,opacity,background-color] active:scale-95 " +
        // Without a photo the top padding keeps the name clear of the corner badges
        (showPhoto ? "" : small ? "pt-5 " : "pt-6 ") +
        (arranging ? "cursor-grab " : "") +
        (isDragged ? "opacity-30" : isDimmed ? "opacity-40 grayscale" : "")
      }
      style={{
        ...seatArea(student as Position),
        backgroundColor: warning?.background,
        boxShadow: rings.filter(Boolean).join(", "),
      }}
      data-student={student.id}
      {...(onHold ? holdHandlers : {})}
      onClick={arranging ? undefined : () => onTap(student)}
    >
      {/* Photo area: keeps its space without a photo, so all names stay on one level. With
          photos hidden the name moves to the center */}
      {showPhoto && (
        <div className="relative min-h-0 w-full flex-1 [container-type:size]">
          {/* The largest square fitting the area, so the photo never leaves the seat */}
          {student.image && (
            <img
              src={student.image}
              alt=""
              draggable={false}
              className="pointer-events-none absolute inset-0 m-auto size-[min(100cqw,100cqh)] rounded-full object-cover"
            />
          )}
        </div>
      )}
      <TraitRow traits={traits} traitIds={student.traitIds} />
      <FitText
        text={getStudentLabel(student)}
        className="w-full shrink-0 font-semibold"
      />
      {(duty || warning) && (
        // Duty and warning side by side, slightly overlapping with the duty in front. Badges are
        // tilted stamps that reach 2px over the seat edge
        <span className="absolute -top-0.5 -left-0.5 z-10 flex -rotate-3">
          {duty && (
            <DutyBadge
              duty={duty}
              size={badge}
              className="relative z-1 border-[1.5px]"
              style={{ borderColor: tileColor, boxShadow: STAMP_FRAME }}
            />
          )}
          {warning && (
            <span
              className={
                "flex items-center justify-center rounded-sm border-[1.5px] px-1 text-xs font-bold text-white " +
                (duty ? "-ml-1.5" : "")
              }
              style={{
                background: warning.accent,
                borderColor: tileColor,
                boxShadow: STAMP_FRAME,
                height: badge,
                minWidth: badge,
              }}
              title={warning.label}
            >
              {warning.mark}
            </span>
          )}
        </span>
      )}
      {hasSymbol && (
        <span
          className="absolute -top-0.5 -right-0.5 z-10 flex -rotate-4 rounded-sm"
          style={{ background: tileColor }}
        >
          <GradeIcon grade={grade ?? undefined} size={badge} framed />
        </span>
      )}
      {!hasSymbol && suggestion != null && (
        <span
          className="absolute -top-0.5 -right-0.5 z-10 flex -rotate-4 rounded-sm"
          style={{ background: tileColor }}
        >
          <SuggestedGradeIcon grade={suggestion} size={badge + 4} />
        </span>
      )}
      {(entry?.mark != null || entry?.projectMark != null) && (
        // Exam or retake mark and project mark side by side
        <span className="absolute -bottom-0.5 -left-0.5 z-10 flex gap-0.5">
          {entry.mark != null && (
            <MarkBadge
              mark={entry.mark}
              size={badge}
              className="border-[1.5px]"
            />
          )}
          {entry.projectMark != null && (
            <MarkBadge
              mark={entry.projectMark}
              size={badge}
              className="border-[1.5px]"
            />
          )}
        </span>
      )}
      {comments.length > 0 && showComment && (
        <span
          className="absolute inset-x-1 top-1 z-20 rounded-sm px-1.5 py-1 text-left text-xs leading-tight font-medium text-ink ring-1 ring-brand-300"
          style={{ background: commentBackground }}
        >
          <span className="line-clamp-3">{getCommentPreview(commentText)}</span>
          <span
            className="absolute -bottom-1 left-4 h-2 w-2 rotate-45"
            style={{ background: comments[0].color }}
          />
        </span>
      )}
      {comments.length > 0 && !showComment && (
        <span
          className="absolute -right-0.5 -bottom-0.5 z-10 flex -rotate-3 rounded-sm border-2 p-0.5"
          style={{
            borderColor: tileColor,
            background: commentBackground,
            color: entry?.comment
              ? "var(--color-brand-600)"
              : "var(--color-note-600)",
          }}
          title={commentText}
        >
          <CommentIcon size={14} />
        </span>
      )}
    </div>
  );
}

type TraitRowProps = {
  traits: Trait[];
  /** The traits of this student. */
  traitIds: string[];
};

/**
 * Small tilted labels in the seat's bottom padding with the first two letters of each trait,
 * one fixed slot per trait, so a trait is also recognizable by its position. Every seat has
 * this padding, so photo and name do not move.
 */
function TraitRow({ traits, traitIds }: TraitRowProps) {
  if (!traits.some((trait) => traitIds.includes(trait.id))) return null;
  return (
    // 9px squares in the 10px bottom padding; they shrink when many traits share a narrow seat
    <span className="pointer-events-none absolute inset-x-2 bottom-px flex justify-center gap-px">
      {traits.map((trait) => (
        <span
          key={trait.id}
          title={trait.name}
          className={
            "flex aspect-square max-w-[9px] min-w-0 flex-1 -rotate-5 overflow-hidden rounded-[1px] " +
            (traitIds.includes(trait.id) ? "" : "invisible")
          }
          style={{ background: trait.color }}
        >
          <TraitLetters text={firstLetters(trait.name)} />
        </span>
      ))}
    </span>
  );
}

/** Width of the label text in SVG units (the square is 18); wider text is squeezed to it. */
const LETTERS_WIDTH = 14;

const graphemes = new Intl.Segmenter("de", { granularity: "grapheme" });

/** First two characters of a trait name, keeping umlauts with accents and emoji whole. */
const firstLetters = (name: string) =>
  Array.from(graphemes.segment(name.trim()), ({ segment }) => segment)
    .slice(0, 2)
    .join("");

/** Squeezes the text only when it is wider than the square allows, e.g. "WM" or emoji. */
const fitLetters = (node: SVGTextElement | null) => {
  if (node && node.getComputedTextLength() > LETTERS_WIDTH) {
    node.setAttribute("textLength", String(LETTERS_WIDTH));
  }
};

type TraitLettersProps = {
  /** The first two characters of the trait. */
  text: string;
};

/**
 * The letters of a trait label as SVG text, scaled with the square, so they fit it the same
 * way on every device, whatever font size or minimum the browser applies. A dark
 * halo keeps the white letters readable on light trait colors without changing them.
 */
function TraitLetters({ text }: TraitLettersProps) {
  return (
    <svg viewBox="0 0 18 18" className="size-full" aria-hidden>
      {/* The key measures a renamed trait anew */}
      <text
        key={text}
        x="9"
        y="9.5"
        textAnchor="middle"
        dominantBaseline="central"
        ref={fitLetters}
        lengthAdjust="spacingAndGlyphs"
        fontSize="11"
        fontWeight="700"
        fill="white"
        stroke="rgb(0 0 0 / 0.5)"
        strokeWidth="1.5"
        paintOrder="stroke"
      >
        {text}
      </text>
    </svg>
  );
}
