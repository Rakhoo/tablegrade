import type { ReactNode } from "react";
import { StartDialog } from "./StartDialog";

type LayoutProps = {
  children: ReactNode;
};

/** Header with the one action, footer with the legal links and the start dialog, on every page. */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-white text-ink">
      <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <a href="/" className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-8 w-8" />
            <span className="text-lg font-bold tracking-tight">Notenfeder</span>
          </a>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
            Beta
          </span>
          <span className="flex-1" />
          <button
            type="button"
            data-open-start
            className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Ausprobieren
          </button>
        </div>
      </header>
      {children}
      <footer className="flex flex-col items-center gap-2 border-t border-brand-100 px-4 py-8 text-center text-sm text-ink/70">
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
