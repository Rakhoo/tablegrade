import { ChevronLeftIcon, ChevronRightIcon } from "../../src/components/icons";

/** One topic of the carousel with a screenshot of the real app. */
type Topic = {
  /** Short name on the chip. */
  label: string;
  title: string;
  text: string;
  image: string;
};

/** All topics, in the order of a school day; several use other color themes of the app. */
const TOPICS: Topic[] = [
  {
    label: "Stundenplan",
    title: "Die Woche auf einen Blick",
    text: "Mit den Ferien deines Bundeslands. Ein Tipp öffnet die Stunde.",
    image: "/img/timetable.jpg",
  },
  {
    label: "Ermahnen",
    title: "Ermahnen mit einem Tipp",
    text: "Ein Tipp ermahnt, ein zweiter vermerkt eine Maßnahme. Alles am Sitzplan.",
    image: "/img/seats.jpg",
  },
  {
    label: "Bewerten",
    title: "Noten direkt am Platz",
    text: "Note wählen, Schüler antippen, fertig. Klausuren und Projekte genauso.",
    image: "/img/grading.jpg",
  },
  {
    label: "Anordnen",
    title: "Sitzplan in Sekunden",
    text: "Plätze ziehen, Tische verschieben, für jede Klasse eigen.",
    image: "/img/arrange.jpg",
  },
  {
    label: "Übersicht",
    title: "Alle Noten einer Klasse",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren. Teil- und Halbjahresnoten rechnet die App.",
    image: "/img/table.jpg",
  },
  {
    label: "Einzelne Schüler",
    title: "Ein Schüler, alle Einträge",
    text: "Ein Tipp auf den Namen zeigt jede Note mit Datum. Ideal fürs Elterngespräch.",
    image: "/img/student.jpg",
  },
  {
    label: "Export",
    title: "PDF und CSV für die Konferenz",
    text: "Die Übersicht als PDF oder CSV, auf Wunsch anonymisiert.",
    image: "/img/export.jpg",
  },
  {
    label: "Klassen",
    title: "Neue Klasse in einer Minute",
    text: "Schülerliste aus dem WebUntis-PDF, eingefügt oder aus einer anderen Klasse.",
    image: "/img/edit.jpg",
  },
  {
    label: "Namen lernen",
    title: "Nach einer Woche alle Namen",
    text: "Gesicht sehen, Namen raten, aufdecken. Mit den Fotos deiner Klasse.",
    image: "/img/names.jpg",
  },
  {
    label: "Hilfe",
    title: "Jede Seite erklärt sich selbst",
    text: "Ein Tipp auf das Fragezeichen beschriftet alle Knöpfe der Seite.",
    image: "/img/help.jpg",
  },
  {
    label: "Farben",
    title: "Fünf Farbthemen",
    text: "Lavendel, Ozean, Salbei, Koralle oder Schiefer. Die App passt sich deinem Geschmack an.",
    image: "/img/themes.jpg",
  },
  {
    label: "Dunkelmodus",
    title: "Augenschonend am Abend",
    text: "Hell, dunkel oder wie das Gerät. Für die Korrektur am Abend.",
    image: "/img/dark.jpg",
  },
  {
    label: "Handy",
    title: "Auch auf dem Handy",
    text: "Dieselben Daten auf iPad, PC und Handy, Ende-zu-Ende verschlüsselt.",
    image: "/img/phone.jpg",
  },
];

/** Round button for the previous or next topic. */
const ARROW_CLASSES =
  "flex h-10 w-10 items-center justify-center rounded-full text-ink/70 hover:bg-brand-50";

/**
 * All topics as a carousel. Every slide is in the page, so search engines see all of them.
 * The slides lie on top of each other in one grid cell, so the carousel keeps the height of
 * the tallest one and the page never jumps; each screenshot sits in a box of the tablet's
 * aspect ratio, so a loading picture takes its place at once. `main.ts` shows one slide at a
 * time and moves on by itself until someone picks a topic (`data-carousel`, `data-topic`,
 * `data-step`).
 */
export function TopicCarousel() {
  return (
    <div data-carousel className="flex flex-col gap-5">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:justify-center">
        {TOPICS.map((topic, index) => (
          <button
            key={topic.label}
            type="button"
            data-topic={index}
            aria-pressed={index == 0}
            className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition-colors hover:bg-brand-50 aria-pressed:bg-brand-600 aria-pressed:text-white aria-pressed:shadow-card aria-pressed:ring-0"
          >
            {topic.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-card ring-1 ring-brand-100 md:p-6">
        <div className="grid">
          {TOPICS.map((topic, index) => (
            <figure
              key={topic.title}
              data-slide={index}
              data-active={index == 0 || undefined}
              aria-hidden={index != 0}
              className="landing-slide invisible col-start-1 row-start-1 flex flex-col gap-4 data-active:visible"
            >
              <figcaption className="flex items-start gap-3">
                <span className="flex flex-1 flex-col gap-1">
                  <span className="text-2xl font-bold tracking-tight text-ink">
                    {topic.title}
                  </span>
                  <span className="text-base text-ink/75">{topic.text}</span>
                </span>
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    data-step={-1}
                    aria-label="Vorheriges Thema"
                    className={ARROW_CLASSES}
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    data-step={1}
                    aria-label="Nächstes Thema"
                    className={ARROW_CLASSES}
                  >
                    <ChevronRightIcon />
                  </button>
                </span>
              </figcaption>
              <button
                type="button"
                data-step={1}
                aria-label="Nächstes Thema"
                className="mt-auto flex aspect-[1180/820] min-h-0 w-full items-center justify-center overflow-hidden rounded-2xl bg-brand-50 p-2 md:p-4"
              >
                <img
                  src={topic.image}
                  alt={topic.title}
                  loading="lazy"
                  className="max-h-full max-w-full rounded-xl object-contain shadow-[0_15px_40px_-15px_rgb(43_37_64/0.45)]"
                />
              </button>
            </figure>
          ))}
        </div>
        <div className="flex justify-center gap-1.5">
          {TOPICS.map((topic, index) => (
            <span
              key={topic.label}
              data-dot={index}
              data-active={index == 0 || undefined}
              className="h-1.5 w-1.5 rounded-full bg-brand-200 transition-all data-active:w-6 data-active:bg-brand-600"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
