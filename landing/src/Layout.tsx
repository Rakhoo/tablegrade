import { StampEdge } from "../../src/components/StampEdge";
import type { ReactNode } from "react";
import { AppMark } from "../../src/components/brand/AppMark";
import { StartDialog } from "./StartDialog";

type LayoutProps = {
  children: ReactNode;
};

/** "Beta" as a small tilted stamp next to the name. */
function BetaStamp() {
  return (
    <span className="relative isolate flex h-5 w-10 -rotate-3 items-center justify-center text-xs font-bold text-ink">
      <StampEdge
        color="var(--color-accent-100)"
        seed={1}
        size={{ width: 40, height: 20 }}
      />
      Beta
    </span>
  );
}

/** Links to the sections of the start page, shown in the header on wide screens. */
const SECTIONS = [
  { href: "/#video", label: "Video" },
  { href: "/#alltag", label: "Im Alltag" },
  { href: "/#bereiche", label: "Alle Bereiche" },
  { href: "/#mehr", label: "Mehr" },
];

/** Header with the one action, footer with the legal links and the start dialog, on every page. */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas text-ink">
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <a href="/" className="flex items-center gap-2.5">
            <AppMark className="h-9" />
            <span className="text-lg font-semibold tracking-tight">
              Notenfeder
            </span>
          </a>
          <BetaStamp />
          <nav className="ml-6 hidden flex-1 gap-1 md:flex">
            {SECTIONS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="flex h-10 items-center rounded-md px-3 text-sm font-semibold text-muted hover:bg-brand-50 hover:text-ink"
              >
                {label}
              </a>
            ))}
          </nav>
          <span className="flex-1 md:hidden" />
          <button
            type="button"
            data-open-start
            className="h-10 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Ausprobieren
          </button>
        </div>
      </header>
      {children}
      <footer className="flex flex-col items-center gap-2 border-t border-line bg-surface px-4 py-8 text-center text-sm text-muted">
        Notenfeder · Beta · ein Projekt eines einzelnen Entwicklers
        <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
          <a href="/impressum" className="hover:text-brand-700">
            Impressum
          </a>
          <a href="/datenschutz" className="hover:text-brand-700">
            Datenschutzerklärung
          </a>
          <a href="/nutzungsbedingungen" className="hover:text-brand-700">
            Nutzungsbedingungen
          </a>
        </nav>
      </footer>
      <StartDialog />
    </div>
  );
}
