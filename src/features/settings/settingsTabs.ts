/** The tabs of the settings, each with the cards of related topics. */
export const TABS = [
  { key: "sync", label: "Konto und Sync" },
  { key: "school", label: "Schule" },
  { key: "lessons", label: "Unterricht" },
  { key: "grading", label: "Benotung" },
  { key: "students", label: "Schüler" },
  { key: "display", label: "Darstellung" },
  { key: "data", label: "Daten und Export" },
] as const;

export type TabKey = (typeof TABS)[number]["key"];
