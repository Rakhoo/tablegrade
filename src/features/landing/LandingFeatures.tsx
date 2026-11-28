import type { ReactNode } from "react";
import {
  CardsIcon,
  CheckIcon,
  DownloadIcon,
  RefreshIcon,
  SeatsIcon,
  SmileIcon,
  TableIcon,
  UploadIcon,
} from "../../components/icons";

/** One feature of the app as shown on the landing page. */
type Feature = { title: string; text: string; icon: ReactNode };

/** What the app does, in the order a teacher meets it during a school day. */
const FEATURES: Feature[] = [
  {
    title: "Stundenplan",
    text: "Deine Woche auf einen Blick, mit den Ferien deines Bundeslands. Ein Tipp öffnet die Stunde.",
    icon: <TableIcon />,
  },
  {
    title: "Sitzplan pro Stunde",
    text: "Ermahnen, bewerten und kommentieren direkt am Platz. Plätze ziehst du einfach um.",
    icon: <SeatsIcon />,
  },
  {
    title: "Noten und Übersicht",
    text: "Noten, Klausuren, Projekte und Nachklausuren pro Klasse und Halbjahr, mit Teil- und Halbjahresnoten.",
    icon: <CardsIcon />,
  },
  {
    title: "Export",
    text: "Die Übersicht als PDF oder CSV, für Konferenz und Zeugnis.",
    icon: <DownloadIcon />,
  },
  {
    title: "Klassenlisten",
    text: "Schülerlisten von Hand anlegen oder aus dem WebUntis-PDF übernehmen.",
    icon: <UploadIcon />,
  },
  {
    title: "Namen lernen",
    text: "Mit Fotos lernst du die Namen einer neuen Klasse in wenigen Minuten.",
    icon: <SmileIcon />,
  },
  {
    title: "Offline",
    text: "Die App läuft auch ohne Internet im Klassenraum. Der Abgleich holt alles nach.",
    icon: <CheckIcon />,
  },
  {
    title: "Mehrere Geräte",
    text: "iPad, PC und Handy bleiben auf demselben Stand, Ende-zu-Ende verschlüsselt.",
    icon: <RefreshIcon />,
  },
];

/** The features of the app as a grid of small cards. */
export function LandingFeatures() {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold tracking-tight">
        Alles für den Unterricht in einer App
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ title, text, icon }) => (
          <li key={title} className="card flex flex-col gap-2 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              {icon}
            </span>
            <h3 className="font-semibold">{title}</h3>
            <p className="text-sm text-muted">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
