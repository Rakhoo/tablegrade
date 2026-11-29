import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Document } from "./Document";
import { HomePage } from "./HomePage";
import { Layout } from "./Layout";
import { LegalPage } from "./LegalPage";

/** One generated HTML file, its path relative to `landing/`. */
export type Page = { file: string; html: string };

/** Renders a page into a complete HTML document. */
const render = (element: ReactElement) =>
  "<!doctype html>" + renderToStaticMarkup(element);

/**
 * All pages of the landing site as static HTML; `scripts/build-landing.mjs` writes them and
 * Vite bundles them. React runs only here, the browser gets plain HTML.
 */
export function renderPages(): Page[] {
  return [
    {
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
    },
    {
      file: "impressum/index.html",
      html: render(
        <Document
          title="Impressum · Notenfeder"
          description="Impressum von Notenfeder."
          path="/impressum"
        >
          <Layout>
            <LegalPage page="impressum" />
          </Layout>
        </Document>,
      ),
    },
    {
      file: "datenschutz/index.html",
      html: render(
        <Document
          title="Datenschutzerklärung · Notenfeder"
          description="Wie Notenfeder deine Daten schützt: Schuldaten bleiben auf dem Gerät und gehen nur Ende-zu-Ende verschlüsselt über den Server."
          path="/datenschutz"
        >
          <Layout>
            <LegalPage page="datenschutz" />
          </Layout>
        </Document>,
      ),
    },
  ];
}
