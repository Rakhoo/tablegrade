import { useReveal } from "./useReveal";

/** One highlight with its screenshot, shown in one card. */
type Story = {
  /** Short word above the title. */
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  alt: string;
};

/** The three things that save the most time, each with a screenshot of the real app. */
const STORIES: Story[] = [
  {
    eyebrow: "Im Unterricht",
    title: "Bewerten, wo die Klasse sitzt",
    text: "Ein Tipp auf den Platz: Note vergeben, ermahnen oder kommentieren. Mitten in der Stunde, ohne Listen und ohne Suchen.",
    image: "/landing/grading.jpg",
    alt: "Sitzplan mit Noten an den Plätzen",
  },
  {
    eyebrow: "Am Schreibtisch",
    title: "Alle Noten auf einen Blick",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren pro Halbjahr. Teil- und Halbjahresnoten rechnet die App, der Export für die Konferenz ist ein Tipp.",
    image: "/landing/table.jpg",
    alt: "Notentabelle einer Klasse",
  },
  {
    eyebrow: "Zum Schuljahresstart",
    title: "Neue Klassen in einer Minute",
    text: "Schülerliste aus dem WebUntis-PDF übernehmen, Merkmale wie Brille oder Förderbedarf dazu, Sitzplan anordnen. Fertig.",
    image: "/landing/edit.jpg",
    alt: "Klasse bearbeiten mit Schülerliste",
  },
];

/** The highlights as cards: text and screenshot side by side, on phones text above. */
export function FeatureStories() {
  return (
    <div className="flex flex-col gap-8">
      {STORIES.map((story, index) => (
        <StoryCard key={story.title} story={story} flipped={index % 2 == 1} />
      ))}
    </div>
  );
}

type StoryCardProps = {
  story: Story;
  /** Puts the screenshot on the left on wide screens. */
  flipped: boolean;
};

/** One highlight in a card, so title, text and screenshot clearly belong together. */
function StoryCard({ story, flipped }: StoryCardProps) {
  const ref = useReveal<HTMLElement>();
  return (
    <section
      ref={ref}
      className={
        "landing-reveal flex flex-col gap-6 rounded-3xl bg-white p-5 shadow-card ring-1 ring-brand-100 md:items-center md:gap-10 md:p-8 " +
        (flipped ? "md:flex-row-reverse" : "md:flex-row")
      }
    >
      <div className="flex flex-col gap-3 md:w-2/5">
        <span className="text-sm font-bold tracking-wide text-brand-600 uppercase">
          {story.eyebrow}
        </span>
        <h3 className="text-3xl font-bold tracking-tight text-ink">
          {story.title}
        </h3>
        <p className="text-lg text-ink/75">{story.text}</p>
      </div>
      <img
        src={story.image}
        alt={story.alt}
        loading="lazy"
        className="w-full rounded-2xl shadow-[0_15px_40px_-15px_rgb(43_37_64/0.45)] ring-1 ring-black/5 md:w-3/5"
      />
    </section>
  );
}
