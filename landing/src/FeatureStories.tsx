import { CARD, FLOATING } from "./styles";

/** One highlight with its screenshot, shown in one card. */
type Story = {
  title: string;
  text: string;
  image: string;
  alt: string;
};

/** The three things that save the most time, each with a screenshot of the real app. */
const STORIES: Story[] = [
  {
    title: "Bewerten, wo die Klasse sitzt",
    text: "Ein Tipp auf den Platz: Note vergeben, ermahnen oder kommentieren. Mitten in der Stunde, ohne Listen und ohne Suchen. Bei großen Klassen vergrößerst du den Plan mit zwei Fingern.",
    image: "/img/grading.jpg",
    alt: "Sitzplan mit Noten an den Plätzen",
  },
  {
    title: "Alle Noten auf einen Blick",
    text: "Mündlich, Klausuren, Projekte und Nachklausuren pro Halbjahr. Teil- und Halbjahresnoten rechnet die App, in der Oberstufe auch in Punkten. Der Export für die Konferenz ist ein Tipp.",
    image: "/img/table.jpg",
    alt: "Notentabelle einer Klasse",
  },
  {
    title: "Neue Klassen in einer Minute",
    text: "Schülerliste aus dem WebUntis-PDF übernehmen, Merkmale wie Brille und Dienste wie Klassenbuch dazu, Sitzplan anordnen. Fertig.",
    image: "/img/edit.jpg",
    alt: "Klasse bearbeiten mit Schülerliste",
  },
];

/** The highlights as cards: text and screenshot side by side, on phones text above. */
export function FeatureStories() {
  return (
    <div className="flex flex-col gap-6">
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
  return (
    <section
      className={
        `landing-reveal ${CARD} flex flex-col gap-6 p-5 md:items-center md:gap-10 md:p-8 ` +
        (flipped ? "md:flex-row-reverse" : "md:flex-row")
      }
    >
      <div className="flex flex-col gap-3 md:w-2/5">
        <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
          {story.title}
        </h3>
        <p className="text-lg text-muted">{story.text}</p>
      </div>
      <img
        src={story.image}
        alt={story.alt}
        loading="lazy"
        className={`w-full rounded-md md:w-3/5 ${FLOATING}`}
      />
    </section>
  );
}
