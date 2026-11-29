import type { ReactNode } from "react";
import {
  CheckIcon,
  CommentIcon,
  DownloadIcon,
  HelpIcon,
  RefreshIcon,
  TagIcon,
  UndoIcon,
  UploadIcon,
} from "../../components/icons";
import { useReveal } from "./useReveal";

/** One smaller feature of the app. */
type Feature = { title: string; text: string; icon: ReactNode };

/** The smaller features that make the daily work easier. */
const FEATURES: Feature[] = [
  {
    title: "Offline",
    text: "Läuft auch ohne Internet im Klassenraum.",
    icon: <CheckIcon />,
  },
  {
    title: "Alle Geräte",
    text: "iPad, PC und Handy auf demselben Stand.",
    icon: <RefreshIcon />,
  },
  {
    title: "Verschlüsselt",
    text: "Nur du kannst deine Daten lesen.",
    icon: <TagIcon />,
  },
  {
    title: "Export",
    text: "Übersichten als PDF oder CSV.",
    icon: <DownloadIcon />,
  },
  {
    title: "Rückgängig",
    text: "Jeder Tipp lässt sich zurücknehmen.",
    icon: <UndoIcon />,
  },
  {
    title: "Kommentare",
    text: "Notizen zu jeder Schülerin, jedem Schüler.",
    icon: <CommentIcon />,
  },
  {
    title: "WebUntis-Import",
    text: "Klassenlisten direkt aus dem PDF.",
    icon: <UploadIcon />,
  },
  {
    title: "Hilfe eingebaut",
    text: "Ein Tipp auf ? erklärt jede Seite.",
    icon: <HelpIcon />,
  },
];

/** The smaller features as a grid of cards that fades in on scroll. */
export function LandingFeatures() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="landing-reveal flex flex-col gap-6">
      <h2 className="text-center text-3xl font-bold tracking-tight">
        Und noch viel mehr
      </h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FEATURES.map(({ title, text, icon }) => (
          <li
            key={title}
            className="flex flex-col gap-2 rounded-2xl bg-white p-4 shadow-card ring-1 ring-brand-100 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              {icon}
            </span>
            <h3 className="font-semibold text-ink">{title}</h3>
            <p className="text-sm text-ink/75">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
