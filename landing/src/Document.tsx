import type { ReactNode } from "react";
import { SITE_URL } from "../../src/lib/site";

type DocumentProps = {
  title: string;
  description: string;
  /** Path of the page, e.g. `/impressum`, for the canonical URL. */
  path: string;
  children: ReactNode;
};

/**
 * The HTML document of one page with title, description and preview data for search engines
 * and shared links. Vite bundles the stylesheet and the script it names.
 */
export function Document({
  title,
  description,
  path,
  children,
}: DocumentProps) {
  const url = SITE_URL + path;
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta name="theme-color" content="#f5f2fb" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="de_DE" />
        <meta property="og:site_name" content="Notenfeder" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${SITE_URL}/img/grading.jpg`} />
        {/* Before the first paint, so sections that fade in do not flash first */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'document.documentElement.classList.add("js")',
          }}
        />
        <link rel="stylesheet" href="/src/landing.css" />
        <script type="module" src="/src/main.ts" />
      </head>
      <body>{children}</body>
    </html>
  );
}
