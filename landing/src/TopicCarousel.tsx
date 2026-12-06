import { ChevronLeftIcon, ChevronRightIcon } from "../../src/components/icons";
import { CARD, FLOATING, ICON_BUTTON } from "./styles";

/** One topic of the carousel with a screenshot of the real app. */
type Topic = {
  /** Short name on the toggle. */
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
    text: "Mit den Ferien deines Bundeslands. Ein Tipp öffnet die Stunde, ein Wisch blättert die Woche.",
    image: "/img/timetable.jpg",
  },
  {
    label: "Ermahnen",
    title: "Ermahnen mit einem Tipp",
    text: "Ein Tipp ermahnt, ein zweiter vermerkt eine Maßnahme. Alles am Sitzplan.",
    image: "/img/warn.jpg",
  },
  {
    label: "Bewerten",
    title: "Noten direkt am Platz",
    text: "Symbol wählen, Platz antippen, fertig. Klausuren, Projekte und Fehlzeiten genauso.",
    image: "/img/grading.jpg",
  },
  {
    label: "Zoom",
    title: "Große Klassen, große Plätze",
    text: "Mit zwei Fingern oder dem Mausrad vergrößerst du einen Teil des Raums. Fotos, Namen und Stempel wachsen mit.",
    image: "/img/zoom.jpg",
  },
  {
    label: "Anordnen",
    title: "Sitzplan in Sekunden",
    text: "Schüler auf Plätze ziehen, tauschen, halbe Plätze nutzen. Für jede Klasse eigen.",
    image: "/img/arrange.jpg",
  },
  {
    label: "Übersicht",
    title: "Alle Noten einer Klasse",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren. Teil- und Halbjahresnoten rechnet die App.",
    image: "/img/table.jpg",
  },
  {
    label: "Oberstufe",
    title: "Punkte statt Noten",
    text: "In der Oberstufe zeigt die App Noten und Ergebnisse in Punkten von 0 bis 15. Die Stufen wählst du selbst.",
    image: "/img/points.jpg",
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
    text: "Schülerliste aus dem WebUntis-PDF, eingefügt oder aus einer anderen Klasse. Merkmale und Dienste stehen als kleine Stempel am Platz.",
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
    title: "Sechs Farbthemen",
    text: "Königsblau, Petrol, Tannengrün, Violett, Sepia oder Graphit. Notenfarben von Blau bis Orange helfen bei Rot-Grün-Schwäche.",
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
    text: "Dieselben Daten auf iPad, PC und Handy, auf dem Handy mit einer Ansicht für eine Hand.",
    image: "/img/phone.jpg",
  },
];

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
    <div data-carousel className="flex flex-col gap-4">
      <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:flex-wrap md:justify-center">
        {TOPICS.map((topic, index) => (
          <button
            key={topic.label}
            type="button"
            data-topic={index}
            aria-pressed={index == 0}
            className="h-10 shrink-0 rounded-md bg-surface px-3 text-sm font-semibold text-muted shadow-tile hover:text-ink aria-pressed:bg-brand-600 aria-pressed:text-white aria-pressed:shadow-none"
          >
            {topic.label}
          </button>
        ))}
      </div>
      <div className={`${CARD} flex flex-col gap-4 p-4 md:p-6`}>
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
                  <span className="text-2xl font-semibold tracking-tight">
                    {topic.title}
                  </span>
                  <span className="text-base text-muted">{topic.text}</span>
                </span>
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    data-step={-1}
                    aria-label="Vorheriges Thema"
                    className={ICON_BUTTON}
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    data-step={1}
                    aria-label="Nächstes Thema"
                    className={ICON_BUTTON}
                  >
                    <ChevronRightIcon />
                  </button>
                </span>
              </figcaption>
              <button
                type="button"
                data-step={1}
                aria-label="Nächstes Thema"
                className="mt-auto flex aspect-[1180/820] min-h-0 w-full items-center justify-center overflow-hidden rounded-md bg-canvas p-2 md:p-4"
              >
                <img
                  src={topic.image}
                  alt={topic.title}
                  loading="lazy"
                  className={`max-h-full max-w-full rounded-md object-contain ${FLOATING}`}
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
              className="h-2 w-2 rounded-xs bg-brand-200 transition-all data-active:w-6 data-active:bg-brand-600"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
