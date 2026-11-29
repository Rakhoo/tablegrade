import { IconButton } from "@mui/material";
import { useEffect, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../../components/icons";

/** One topic of the carousel with a screenshot of the real app. */
type Topic = {
  /** Short name on the chip. */
  label: string;
  title: string;
  text: string;
  image: string;
  /** A phone screenshot is narrow and gets a smaller frame. */
  phone?: boolean;
};

/** All topics, in the order of a school day; several use other color themes of the app. */
const TOPICS: Topic[] = [
  {
    label: "Stundenplan",
    title: "Die Woche auf einen Blick",
    text: "Mit den Ferien deines Bundeslands. Ein Tipp öffnet die Stunde.",
    image: "/landing/timetable.jpg",
  },
  {
    label: "Ermahnen",
    title: "Ermahnen mit einem Tipp",
    text: "Ein Tipp ermahnt, ein zweiter vermerkt eine Maßnahme. Alles am Sitzplan.",
    image: "/landing/seats.jpg",
  },
  {
    label: "Bewerten",
    title: "Noten direkt am Platz",
    text: "Note wählen, Schüler antippen, fertig. Klausuren und Projekte genauso.",
    image: "/landing/grading.jpg",
  },
  {
    label: "Anordnen",
    title: "Sitzplan in Sekunden",
    text: "Plätze ziehen, Tische verschieben, für jede Klasse eigen.",
    image: "/landing/arrange.jpg",
  },
  {
    label: "Übersicht",
    title: "Alle Noten einer Klasse",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren. Teil- und Halbjahresnoten rechnet die App.",
    image: "/landing/table.jpg",
  },
  {
    label: "Einzelne Schüler",
    title: "Ein Schüler, alle Einträge",
    text: "Ein Tipp auf den Namen zeigt jede Note mit Datum. Ideal fürs Elterngespräch.",
    image: "/landing/student.jpg",
  },
  {
    label: "Export",
    title: "PDF und CSV für die Konferenz",
    text: "Die Übersicht als PDF oder CSV, auf Wunsch anonymisiert.",
    image: "/landing/export.jpg",
  },
  {
    label: "Klassen",
    title: "Neue Klasse in einer Minute",
    text: "Schülerliste aus dem WebUntis-PDF, eingefügt oder aus einer anderen Klasse.",
    image: "/landing/edit.jpg",
  },
  {
    label: "Namen lernen",
    title: "Nach einer Woche alle Namen",
    text: "Gesicht sehen, Namen raten, aufdecken. Mit den Fotos deiner Klasse.",
    image: "/landing/names.jpg",
  },
  {
    label: "Hilfe",
    title: "Jede Seite erklärt sich selbst",
    text: "Ein Tipp auf das Fragezeichen beschriftet alle Knöpfe der Seite.",
    image: "/landing/help.jpg",
  },
  {
    label: "Farben",
    title: "Fünf Farbthemen",
    text: "Lavendel, Ozean, Salbei, Koralle oder Schiefer. Die App passt sich deinem Geschmack an.",
    image: "/landing/themes.jpg",
  },
  {
    label: "Dunkelmodus",
    title: "Augenschonend am Abend",
    text: "Hell, dunkel oder wie das Gerät. Für die Korrektur am Abend.",
    image: "/landing/dark.jpg",
  },
  {
    label: "Handy",
    title: "Auch auf dem Handy",
    text: "Dieselben Daten auf iPad, PC und Handy, Ende-zu-Ende verschlüsselt.",
    image: "/landing/phone.jpg",
    phone: true,
  },
];

/** Time a topic stays before the next one, while nobody has clicked. */
const TOPIC_MS = 6000;

/**
 * All topics as a carousel: it moves on by itself until someone picks a topic, then it stays
 * there. Chips, arrows and the screenshot all lead through the topics.
 */
export function TopicCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const topic = TOPICS[index];

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % TOPICS.length),
      TOPIC_MS,
    );
    return () => clearTimeout(timer);
  }, [index, paused]);

  /** Shows a topic and stops the automatic change. */
  const pick = (next: number) => {
    setPaused(true);
    setIndex((next + TOPICS.length) % TOPICS.length);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:justify-center">
        {TOPICS.map((item, itemIndex) => (
          <button
            key={item.label}
            type="button"
            onClick={() => pick(itemIndex)}
            className={
              "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors " +
              (itemIndex == index
                ? "bg-brand-600 text-white shadow-card"
                : "bg-white text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50")
            }
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-card ring-1 ring-brand-100 md:p-6">
        <div className="flex items-start gap-3">
          <div
            key={topic.title}
            className="landing-slide flex flex-1 flex-col gap-1"
          >
            <h3 className="text-2xl font-bold tracking-tight text-ink">
              {topic.title}
            </h3>
            <p className="text-base text-ink/75">{topic.text}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <IconButton
              aria-label="Vorheriges Thema"
              onClick={() => pick(index - 1)}
            >
              <ChevronLeftIcon />
            </IconButton>
            <IconButton
              aria-label="Nächstes Thema"
              onClick={() => pick(index + 1)}
            >
              <ChevronRightIcon />
            </IconButton>
          </div>
        </div>
        <button
          key={topic.image}
          type="button"
          onClick={() => pick(index + 1)}
          className="landing-slide flex justify-center rounded-2xl bg-brand-50 p-2 md:p-4"
          aria-label="Nächstes Thema"
        >
          <img
            src={topic.image}
            alt={topic.title}
            className={
              "rounded-xl shadow-[0_15px_40px_-15px_rgb(43_37_64/0.45)] " +
              (topic.phone ? "max-h-[32rem] w-auto" : "w-full")
            }
          />
        </button>
        <div className="flex justify-center gap-1.5">
          {TOPICS.map((item, itemIndex) => (
            <span
              key={item.label}
              className={
                "h-1.5 rounded-full transition-all " +
                (itemIndex == index ? "w-6 bg-brand-600" : "w-1.5 bg-brand-200")
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
