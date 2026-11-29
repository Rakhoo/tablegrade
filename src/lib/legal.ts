/**
 * Data of the operator for the imprint and the privacy policy; the texts read them from here.
 */
export const OPERATOR = {
  /** Full name of the person responsible. */
  name: "Mario Feldmann",
  /** Street and house number of a postal address. */
  street: "Arndtstraße 9",
  /** Postal code and town. */
  town: "48147 Münster",
  /** Email address for contact and data protection requests. */
  email: "feldmann.mario@proton.me",
  /** Data protection authority of the operator's federal state. */
  authority:
    "Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen",
  /** Web address of that authority. */
  authorityUrl: "https://www.ldi.nrw.de",
} as const;

/** Date of the current version of the privacy policy, shown at its end. */
export const PRIVACY_POLICY_DATE = "29.11.2026";

/** Date of the current version of the terms of use, shown at their end. */
export const TERMS_DATE = "29.11.2026";

/** The legal pages; also their paths on the landing site (`/impressum`, `/datenschutz`, …). */
export type LegalPage = "impressum" | "datenschutz" | "nutzungsbedingungen";
