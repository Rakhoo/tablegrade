import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Document } from "./Document";
import { HomePage } from "./HomePage";
import { Layout } from "./Layout";
import { LEGAL_TITLES } from "../../src/components/legal/legalText";
import type { LegalPage as LegalPageName } from "../../src/lib/legal";
import { LegalPage } from "./LegalPage";

/** One generated HTML file, its path relative to `landing/`. */
export type Page = { file: string; html: string };

/** Search engine descriptions of the legal pages. */
const LEGAL_DESCRIPTIONS: Record<LegalPageName, string> = {
  impressum: "Impressum von Notenfeder.",
  datenschutz:
    "Wie Notenfeder deine Daten schützt: Schuldaten bleiben auf dem Gerät und gehen nur Ende-zu-Ende verschlüsselt über den Server.",
  nutzungsbedingungen: "Nutzungsbedingungen der Beta von Notenfeder.",
};

/** Renders a page into a complete HTML document. */
const render = (element: ReactElement) =>
  "<!doctype html>" + renderToStaticMarkup(element);

/**
 * All pages of the landing site as static HTML; `scripts/build-landing.mjs` writes them and
 * Vite bundles them. React runs only here, the browser gets plain HTML.
 */
export function renderPages(): Page[] {
  const home = {
    file: "index.html",
    html: render(
      <Document
        title="Notenfeder: Noten und Sitzplan für Lehrkräfte"
        description="Notenfeder macht dein iPad zum Notenbuch: bewerten am Sitzplan, alle Noten im Blick, offline und Ende-zu-Ende verschlüsselt auf iPad, PC und Handy."
        path="/"
      >
        <Layout>
          <HomePage />
        </Layout>
      </Document>,
    ),
  };
  const legal = (Object.keys(LEGAL_TITLES) as LegalPageName[]).map((page) => ({
    file: `${page}/index.html`,
    html: render(
      <Document
        title={`${LEGAL_TITLES[page]} · Notenfeder`}
        description={LEGAL_DESCRIPTIONS[page]}
        path={`/${page}`}
      >
        <Layout>
          <LegalPage page={page} />
        </Layout>
      </Document>,
    ),
  }));
  return [home, ...legal];
}
