import {
  Button,
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import { LegalLinks } from "../../components/legal/LegalLinks";
import { useAppTheme } from "../../hooks/useAppTheme";
import { DeviceShowcase } from "./DeviceShowcase";
import { ExplainerVideo } from "./ExplainerVideo";
import { FeatureStories } from "./FeatureStories";
import { GetStartedDialog } from "./GetStartedDialog";
import { LandingFeatures } from "./LandingFeatures";
import { TopicCarousel } from "./TopicCarousel";
import "./landing.css";

/** Short promises under the hero, the reasons to look further. */
const PROMISES = [
  "Funktioniert offline",
  "Ende-zu-Ende verschlüsselt",
  "Ohne Werbung",
  "iPad, PC und Handy",
];

type CallToActionProps = {
  onClick: () => void;
  /** Light button on a colored background. */
  inverted?: boolean;
};

/** The one action of the page; opens the dialog with notice, steps and install. */
function CallToAction({ onClick, inverted }: CallToActionProps) {
  return (
    <Button
      variant="contained"
      size="large"
      onClick={onClick}
      sx={{
        borderRadius: 999,
        px: 4,
        py: 1.5,
        fontSize: "1.05rem",
        boxShadow: "0 12px 30px -10px rgb(115 82 208 / 0.7)",
        ...(inverted && {
          bgcolor: "#fff",
          color: "var(--color-brand-700)",
          boxShadow: "none",
          "&:hover": { bgcolor: "var(--color-brand-50)" },
        }),
      }}
    >
      Jetzt ausprobieren
    </Button>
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
 * The page in a browser tab: makes teachers want the app with the real app in pictures, an
 * explainer video and a carousel of all topics, in the app's light colors. Its one action
 * opens a dialog with the beta notice, the way in and the install steps; signing in happens
 * in the installed app. It needs no database or router.
 */
export function LandingPage() {
  // The light palette of the app, whatever the device prefers, so the page always pops
  const theme = useAppTheme("lavender", "light");
  const [started, setStarted] = useState(false);
  const start = () => setStarted(true);

  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme={false} />
        <div className="min-h-dvh overflow-x-hidden bg-white text-ink">
          <header className="sticky top-0 z-10 border-b border-brand-100 bg-white/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
              <img src="/favicon.svg" alt="" className="h-8 w-8" />
              <span className="text-lg font-bold tracking-tight">
                Notenfeder
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                Beta
              </span>
              <span className="flex-1" />
              <Button variant="contained" onClick={start}>
                Ausprobieren
              </Button>
            </div>
          </header>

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
                  Notenfeder macht dein iPad zum Notenbuch: bewerten am Platz,
                  alle Noten im Blick, sicher auf allen deinen Geräten.
                </p>
                <CallToAction onClick={start} />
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
                Eine Minute mit Ton: wie eine Lehrerin mit Notenfeder durch
                ihren Tag kommt.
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
                Tippe dich durch alle Bereiche, in den verschiedenen Farbthemen
                der App.
              </SectionHead>
              <TopicCarousel />
            </section>

            <section className="bg-brand-50">
              <div className="mx-auto max-w-6xl px-4 py-20">
                <LandingFeatures />
              </div>
            </section>

            <section className="px-4 py-20">
              <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-brand-600 to-fuchsia-600 px-6 py-16 text-center text-white shadow-[0_30px_70px_-25px_rgb(115_82_208/0.7)]">
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  Bereit für die nächste Stunde?
                </h2>
                <p className="max-w-xl text-lg text-white/90">
                  Installiert in einer Minute, auf iPad, PC und Handy. Deine
                  Daten bleiben deine Daten.
                </p>
                <CallToAction onClick={start} inverted />
              </div>
            </section>
          </main>

          <footer className="flex flex-col items-center gap-1 border-t border-brand-100 px-4 py-8 text-center text-sm text-ink/70">
            Notenfeder · Beta · ein Projekt eines einzelnen Entwicklers
            <LegalLinks openFromHash />
          </footer>
        </div>
        <GetStartedDialog open={started} onClose={() => setStarted(false)} />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
