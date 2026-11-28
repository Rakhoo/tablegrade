import {
  Button,
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { useState } from "react";
import { LegalLinks } from "../../components/legal/LegalLinks";
import { useAppTheme } from "../../hooks/useAppTheme";
import { DeviceShowcase } from "./DeviceShowcase";
import { FeatureStories } from "./FeatureStories";
import { GetStartedDialog } from "./GetStartedDialog";
import { LandingFeatures } from "./LandingFeatures";
import { useReveal } from "./useReveal";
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
        ...(inverted && {
          bgcolor: "#fff",
          color: "var(--color-brand-700)",
          "&:hover": { bgcolor: "var(--color-brand-50)" },
        }),
      }}
    >
      Jetzt ausprobieren
    </Button>
  );
}

/**
 * The page in a browser tab: makes teachers want the app with screenshots, a short video and
 * motion. Its one button opens a dialog with the beta notice, the way in and the install
 * steps; signing in happens in the installed app. It needs no database or router.
 */
export function LandingPage() {
  const theme = useAppTheme("lavender", "system");
  const [started, setStarted] = useState(false);
  const start = () => setStarted(true);
  const videoRef = useReveal<HTMLElement>();
  const finalRef = useReveal<HTMLElement>();

  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme={false} />
        <div className="relative min-h-dvh overflow-x-hidden">
          {/* Slowly moving color behind the hero */}
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[52rem] overflow-hidden">
            <div className="landing-blob absolute -top-20 -left-20 h-96 w-96 rounded-full bg-brand-300/60" />
            <div
              className="landing-blob absolute top-40 right-0 h-[28rem] w-[28rem] rounded-full bg-fuchsia-300/40"
              style={{ animationDelay: "-6s" }}
            />
            <div
              className="landing-blob absolute top-[30rem] left-1/3 h-80 w-80 rounded-full bg-sky-300/30"
              style={{ animationDelay: "-12s" }}
            />
          </div>

          <header className="sticky top-0 z-10 border-b border-line/60 bg-surface/70 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
              <img src="/favicon.svg" alt="" className="h-8 w-8" />
              <span className="text-lg font-bold tracking-tight">
                Notenfeder
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                Beta
              </span>
              <span className="flex-1" />
              <Button variant="contained" onClick={start}>
                Ausprobieren
              </Button>
            </div>
          </header>

          <main className="mx-auto flex max-w-6xl flex-col gap-24 px-4 pt-12 pb-24 md:pt-20">
            <section className="flex flex-col items-center gap-12 lg:flex-row">
              <div className="flex flex-col items-center gap-6 text-center lg:w-1/2 lg:items-start lg:text-left">
                <span className="rounded-full bg-surface/80 px-3 py-1 text-sm font-semibold text-brand-700 shadow-card">
                  Für Lehrkräfte gemacht
                </span>
                <h1 className="text-5xl leading-tight font-extrabold tracking-tight md:text-6xl">
                  Noten und Sitzplan.{" "}
                  <span className="landing-shine">Mit einem Tipp.</span>
                </h1>
                <p className="max-w-xl text-xl text-muted">
                  Notenfeder macht das iPad zum Notenbuch: bewerten am Platz,
                  alle Noten im Blick, sicher auf allen deinen Geräten.
                </p>
                <CallToAction onClick={start} />
                <ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
                  {PROMISES.map((promise) => (
                    <li
                      key={promise}
                      className="rounded-full bg-surface/80 px-3 py-1 text-sm text-muted shadow-card"
                    >
                      ✓ {promise}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex w-full justify-center lg:w-1/2">
                <DeviceShowcase />
              </div>
            </section>

            <section
              ref={videoRef}
              className="landing-reveal flex flex-col items-center gap-6"
            >
              <h2 className="text-center text-3xl font-bold tracking-tight">
                Eine Stunde in 15 Sekunden
              </h2>
              <p className="max-w-2xl text-center text-lg text-muted">
                Stunde öffnen, ermahnen, bewerten, Übersicht prüfen. Alles ohne
                Papier.
              </p>
              <video
                src="/landing/demo.mp4"
                poster="/landing/poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                className="w-full max-w-4xl rounded-2xl shadow-[0_30px_80px_-20px_rgb(92_63_174/0.5)] ring-1 ring-black/5"
              />
            </section>

            <FeatureStories />

            <LandingFeatures />

            <section
              ref={finalRef}
              className="landing-reveal flex flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-brand-600 to-fuchsia-600 px-6 py-16 text-center text-white shadow-[0_30px_80px_-20px_rgb(92_63_174/0.6)]"
            >
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                Bereit für die nächste Stunde?
              </h2>
              <p className="max-w-xl text-lg text-white/85">
                Installiert in einer Minute, auf iPad, PC und Handy. Deine Daten
                bleiben deine Daten.
              </p>
              <CallToAction onClick={start} inverted />
            </section>
          </main>

          <footer className="flex flex-col items-center gap-1 px-4 pb-10 text-center text-xs text-muted">
            Notenfeder · Beta · ein Projekt eines einzelnen Entwicklers
            <LegalLinks openFromHash />
          </footer>
        </div>
        <GetStartedDialog open={started} onClose={() => setStarted(false)} />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
