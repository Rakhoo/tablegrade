import type { ReactNode } from "react";
import { DeviceShowcase } from "./DeviceShowcase";
import { ExplainerVideo } from "./ExplainerVideo";
import { FeatureStories } from "./FeatureStories";
import { LandingFeatures } from "./LandingFeatures";
import { StartSection } from "./StartSection";
import { TopicCarousel } from "./TopicCarousel";

/** Short promises under the hero, the reasons to look further. */
const PROMISES = [
  "Funktioniert offline",
  "Ende-zu-Ende verschlüsselt",
  "Ohne Werbung",
  "iPad, PC und Handy",
];

type CallToActionProps = {
  /** Light button on a colored background. */
  inverted?: boolean;
};

/** The one action of the page; leads to the notice, the way in and the link to the app. */
function CallToAction({ inverted }: CallToActionProps) {
  return (
    <a
      href="#start"
      className={
        "rounded-full px-8 py-3 text-lg font-semibold " +
        (inverted
          ? "bg-white text-brand-700 hover:bg-brand-50"
          : "bg-brand-600 text-white shadow-[0_12px_30px_-10px_rgb(115_82_208/0.7)] hover:bg-brand-700")
      }
    >
      Jetzt ausprobieren
    </a>
  );
}

type SectionHeadProps = {
  title: string;
  children: ReactNode;
};

/** Centered title and lead text above a section. */
function SectionHead({ title, children }: SectionHeadProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-ink md:text-4xl">
        {title}
      </h2>
      <p className="max-w-2xl text-lg text-ink/75">{children}</p>
    </div>
  );
}

/**
 * The start page: makes teachers want the app with the real app in pictures, an explainer video
 * and a carousel of all topics, in the app's light colors. Its one action leads to the notice
 * and the link to the app, where the install and the sign-in happen.
 */
export function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-b from-brand-100 via-brand-50 to-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 pt-12 pb-16 md:pt-20 lg:flex-row">
          <div className="flex flex-col items-center gap-6 text-center lg:w-[45%] lg:items-start lg:text-left">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-brand-700 shadow-card">
              Für Lehrkräfte gemacht
            </span>
            <h1 className="text-5xl leading-tight font-extrabold tracking-tight md:text-6xl">
              Noten und Sitzplan.{" "}
              <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 bg-clip-text text-transparent">
                Mit einem Tipp.
              </span>
            </h1>
            <p className="max-w-xl text-xl text-ink/80">
              Notenfeder macht dein iPad zum Notenbuch: bewerten am Platz, alle
              Noten im Blick, sicher auf allen deinen Geräten.
            </p>
            <CallToAction />
            <ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
              {PROMISES.map((promise) => (
                <li
                  key={promise}
                  className="rounded-full bg-white px-3 py-1 text-sm font-medium text-brand-700 ring-1 ring-brand-200"
                >
                  ✓ {promise}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex w-full justify-center lg:w-[55%]">
            <DeviceShowcase />
          </div>
        </div>
      </section>

      <main className="flex flex-col">
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-20">
          <SectionHead title="Notenfeder im Schulalltag">
            Eine Minute mit Ton: wie eine Lehrerin mit Notenfeder durch ihren
            Tag kommt.
          </SectionHead>
          <ExplainerVideo />
        </section>

        <section className="bg-brand-50">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20">
            <SectionHead title="Spart Zeit, wo es zählt">
              Im Unterricht, am Schreibtisch und zum Schuljahresstart.
            </SectionHead>
            <FeatureStories />
          </div>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-20">
          <SectionHead title="Entdecke die ganze App">
            Tippe dich durch alle Bereiche, in den verschiedenen Farbthemen der
            App.
          </SectionHead>
          <TopicCarousel />
        </section>

        <section className="bg-brand-50">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <LandingFeatures />
          </div>
        </section>

        <StartSection />

        <section className="px-4 pb-20">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-brand-600 to-fuchsia-600 px-6 py-16 text-center text-white shadow-[0_30px_70px_-25px_rgb(115_82_208/0.7)]">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Bereit für die nächste Stunde?
            </h2>
            <p className="max-w-xl text-lg text-white/90">
              Installiert in einer Minute, auf iPad, PC und Handy. Deine Daten
              bleiben deine Daten.
            </p>
            <CallToAction inverted />
          </div>
        </section>
      </main>
    </>
  );
}
