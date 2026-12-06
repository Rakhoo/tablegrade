import { StampEdge } from "../../src/components/StampEdge";
import { textSeed } from "../../src/lib/stampShape";
import type { ReactNode } from "react";
import {
  CommentIcon,
  EyeIcon,
  HelpIcon,
  LockIcon,
  OfflineIcon,
  RefreshIcon,
  SettingsIcon,
  TableIcon,
  TagIcon,
  UndoIcon,
  UploadIcon,
  ZoomInIcon,
} from "../../src/components/icons";
import { CARD } from "./styles";

/** One smaller feature of the app. */
type Feature = { title: string; text: string; icon: ReactNode };

/** The smaller features that make the daily work easier. */
const FEATURES: Feature[] = [
  {
    title: "Offline",
    text: "Läuft auch ohne Internet im Klassenraum.",
    icon: <OfflineIcon />,
  },
  {
    title: "Alle Geräte",
    text: "iPad, PC und Handy auf demselben Stand.",
    icon: <RefreshIcon />,
  },
  {
    title: "Verschlüsselt",
    text: "Nur du kannst deine Daten lesen.",
    icon: <LockIcon />,
  },
  {
    title: "Rückgängig",
    text: "Jeder Tipp lässt sich zurücknehmen.",
    icon: <UndoIcon />,
  },
  {
    title: "Merkmale und Dienste",
    text: "Brille, Förderbedarf, Klassenbuch: als kleine Stempel am Platz.",
    icon: <TagIcon />,
  },
  {
    title: "Zoom",
    text: "Große Klassen mit zwei Fingern vergrößern.",
    icon: <ZoomInIcon />,
  },
  {
    title: "Punkte",
    text: "In der Oberstufe 0 bis 15 Punkte statt Noten.",
    icon: <TableIcon />,
  },
  {
    title: "Kommentare",
    text: "Notizen zur Stunde und für das ganze Halbjahr.",
    icon: <CommentIcon />,
  },
  {
    title: "Farben für alle",
    text: "Notenfarben von Blau bis Orange bei Rot-Grün-Schwäche.",
    icon: <EyeIcon />,
  },
  {
    title: "WebUntis-Import",
    text: "Klassenlisten mit Fotos direkt aus dem PDF.",
    icon: <UploadIcon />,
  },
  {
    title: "Schnell eingerichtet",
    text: "Bundesland, Schuljahr und Einstellungen Schritt für Schritt.",
    icon: <SettingsIcon />,
  },
  {
    title: "Hilfe eingebaut",
    text: "Ein Tipp auf das Fragezeichen erklärt jede Seite.",
    icon: <HelpIcon />,
  },
];

/** The smaller features as a grid of cards that fades in on scroll. */
export function LandingFeatures() {
  return (
    <ul className="landing-reveal grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map(({ title, text, icon }) => (
        <li key={title} className={`${CARD} flex gap-3 p-4`}>
          <span className="relative isolate flex h-10 w-10 shrink-0 -rotate-3 items-center justify-center text-brand-700">
            <StampEdge
              color="var(--color-brand-50)"
              seed={textSeed(title)}
              radius={6}
              size={{ width: 40, height: 40 }}
            />
            {icon}
          </span>
          <span className="flex flex-col gap-0.5">
            <h3 className="font-semibold">{title}</h3>
            <span className="text-sm text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
