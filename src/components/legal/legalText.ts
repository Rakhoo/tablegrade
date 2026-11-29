import type { LegalPage } from "../../lib/legal";

/** Titles of the legal pages. */
export const LEGAL_TITLES: Record<LegalPage, string> = {
  impressum: "Impressum",
  datenschutz: "Datenschutzerklärung",
  nutzungsbedingungen: "Nutzungsbedingungen",
};

/** Typography of the legal texts: headings, lists and links inside plain sections. */
export const LEGAL_TEXT_CLASSES =
  "[&_a]:text-brand-700 [&_a]:underline [&_h3]:mb-1 [&_h3]:font-semibold [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5";
