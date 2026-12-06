import type { ReactNode } from "react";
import { AppMark } from "../../src/components/brand/AppMark";
import { CompleteStamp } from "../../src/components/CompleteStamp";
import { DeviceShowcase } from "./DeviceShowcase";
import { ExplainerVideo } from "./ExplainerVideo";
import { FeatureStories } from "./FeatureStories";
import { LandingFeatures } from "./LandingFeatures";
import { CARD, PRIMARY_BUTTON } from "./styles";
import { TopicCarousel } from "./TopicCarousel";

/** Short promises under the hero, the reasons to look further. */
const PROMISES = [
  "Funktioniert offline",
  "Ende-zu-Ende verschlüsselt",
  "Ohne Werbung",
  "iPad, PC und Handy",
];

/** The one action of the page; opens the dialog with the notice, the way in and the app link. */
function CallToAction() {
  return (
    <button type="button" data-open-start className={PRIMARY_BUTTON}>
      Jetzt ausprobieren
    </button>
  );
}

type SectionProps = {
  /** Anchor for the links in the header. */
  id: string;
  title: string;
  /** Lead text below the title. */
  lead: string;
  children: ReactNode;
};

/** One section of the page: centered title and lead text above its content. */
function Section({ id, title, lead, children }: SectionProps) {
  return (
    <section
      id={id}
      className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-16 md:py-20"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h2>
        <p className="max-w-2xl text-lg text-muted">{lead}</p>
      </div>
      {children}
    </section>
  );
}

/**
 * The start page: makes teachers want the app with the real app in pictures, an explainer video
 * and a carousel of all topics, in the app's look of white cards on blue paper. Its one action
 * opens the dialog with the notice and the link to the app, where the install and the sign-in
 * happen.
 */
export function HomePage() {
  return (
    <main className="flex flex-col">
      <section className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-4 pt-12 pb-8 md:pt-20 lg:flex-row">
        <div className="flex flex-col items-center gap-6 text-center lg:w-[44%] lg:items-start lg:text-left">
          <h1 className="text-5xl leading-tight font-semibold tracking-tight md:text-6xl">
            Noten und Sitzplan.{" "}
            <span className="text-brand-600">Mit einem Tipp.</span>
          </h1>
          <p className="max-w-xl text-xl text-muted">
            Notenfeder macht dein iPad zum Notenbuch: bewerten am Platz, alle
            Noten im Blick, sicher auf allen deinen Geräten.
          </p>
          <CallToAction />
          <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-left">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-2.5">
                {/* Only the look of the app's check, not its meaning */}
                <span aria-hidden>
                  <CompleteStamp size={22} />
                </span>
                <span className="font-medium">{promise}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex w-full justify-center lg:w-[56%]">
          <DeviceShowcase />
        </div>
      </section>

      <Section
        id="video"
        title="So arbeitest du mit Notenfeder"
        lead="Gut eine Minute mit Ton: vom Stundenplan über den Sitzplan bis zur fertigen Halbjahresnote."
      >
        <div className="mx-auto w-full max-w-4xl">
          <ExplainerVideo />
        </div>
      </Section>

      <Section
        id="alltag"
        title="Spart Zeit, wo es zählt"
        lead="Im Unterricht, am Schreibtisch und zum Schuljahresstart."
      >
        <FeatureStories />
      </Section>

      <Section
        id="bereiche"
        title="Entdecke die ganze App"
        lead="Tippe dich durch alle Bereiche, in den Farbthemen der App."
      >
        <TopicCarousel />
      </Section>

      <Section
        id="mehr"
        title="Und noch viel mehr"
        lead="Kleine Dinge, die den Schulalltag leichter machen."
      >
        <LandingFeatures />
      </Section>

      <section className="px-4 pt-4 pb-16 md:pb-20">
        <div
          className={`${CARD} mx-auto flex max-w-4xl flex-col items-center gap-8 px-6 py-12 text-center md:flex-row md:px-12 md:text-left`}
        >
          <AppMark className="h-28 shrink-0" />
          <div className="flex flex-col items-center gap-4 md:items-start">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Bereit für die nächste Stunde?
            </h2>
            <p className="max-w-xl text-lg text-muted">
              Installiert in einer Minute, auf iPad, PC und Handy. Deine Daten
              bleiben deine Daten.
            </p>
            <CallToAction />
          </div>
        </div>
      </section>
    </main>
  );
}
