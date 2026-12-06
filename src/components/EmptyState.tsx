import type { ReactNode } from "react";
import { AppMark } from "./brand/AppMark";

type EmptyStateProps = {
  title: string;
  /** What to do next, below the title. */
  children: ReactNode;
};

/** Placeholder of an empty page area: the icon motif with a title and a hint. */
export function EmptyState({ title, children }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center text-muted">
      <AppMark className="mb-3 h-28" />
      <span className="text-lg font-semibold text-ink">{title}</span>
      {children}
    </div>
  );
}
