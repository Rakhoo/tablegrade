import { useReveal } from "./useReveal";

/** One screenshot with its story, shown side by side. */
type Story = {
  /** Short word above the title. */
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  alt: string;
};

/** The main features, each with a screenshot of the real app. */
const STORIES: Story[] = [
  {
    eyebrow: "Sitzplan",
    title: "Bewerten, wo die Klasse sitzt",
    text: "Ein Tipp auf den Platz: Note vergeben, ermahnen oder kommentieren. Mitten im Unterricht, ohne Listen und ohne Suchen.",
    image: "/landing/grading.jpg",
    alt: "Sitzplan mit Noten an den Plätzen",
  },
  {
    eyebrow: "Übersicht",
    title: "Alle Noten auf einen Blick",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren pro Halbjahr. Teil- und Halbjahresnoten rechnet die App mit, Export als PDF oder CSV inklusive.",
    image: "/landing/table.jpg",
    alt: "Notentabelle einer Klasse",
  },
  {
    eyebrow: "Stundenplan",
    title: "Deine Woche, sofort startklar",
    text: "Der Stundenplan kennt die Ferien deines Bundeslands. Ein Tipp auf die Stunde öffnet den passenden Sitzplan.",
    image: "/landing/timetable.jpg",
    alt: "Wochen-Stundenplan",
  },
  {
    eyebrow: "Klassen",
    title: "Neue Klasse in einer Minute",
    text: "Schülerliste aus dem WebUntis-PDF übernehmen, einfügen oder aus einer anderen Klasse kopieren. Merkmale wie Brille oder Förderbedarf gleich dazu.",
    image: "/landing/edit.jpg",
    alt: "Klasse bearbeiten mit Schülerliste",
  },
  {
    eyebrow: "Namen lernen",
    title: "Nach einer Woche alle Namen",
    text: "Gesicht sehen, Namen raten, aufdecken. So sitzen die Namen einer neuen Klasse schnell.",
    image: "/landing/names.jpg",
    alt: "Namen lernen mit Karteikarte",
  },
];

/** The main features as alternating rows of screenshot and text that fade in on scroll. */
export function FeatureStories() {
  return (
    <div className="flex flex-col gap-20">
      {STORIES.map((story, index) => (
        <StoryRow key={story.title} story={story} flipped={index % 2 == 1} />
      ))}
    </div>
  );
}

type StoryRowProps = {
  story: Story;
  /** Puts the screenshot on the right. */
  flipped: boolean;
};

/** One feature: the screenshot in a soft frame next to its text. */
function StoryRow({ story, flipped }: StoryRowProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      className={
        "landing-reveal flex flex-col items-center gap-8 md:gap-12 " +
        (flipped ? "md:flex-row-reverse" : "md:flex-row")
      }
    >
      <div className="w-full md:w-3/5">
        <img
          src={story.image}
          alt={story.alt}
          loading="lazy"
          className="w-full rounded-2xl shadow-[0_20px_60px_-15px_rgb(92_63_174/0.45)] ring-1 ring-black/5 transition-transform duration-500 hover:scale-[1.02]"
        />
      </div>
      <div className="flex w-full flex-col gap-3 md:w-2/5">
        <span className="text-sm font-semibold tracking-wide text-brand-600 uppercase">
          {story.eyebrow}
        </span>
        <h2 className="text-3xl font-bold tracking-tight">{story.title}</h2>
        <p className="text-lg text-muted">{story.text}</p>
      </div>
    </section>
  );
}
