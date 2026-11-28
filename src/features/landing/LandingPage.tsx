import {
  Button,
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { LegalLinks } from "../../components/legal/LegalLinks";
import { useAppTheme } from "../../hooks/useAppTheme";
import { InstallSteps } from "./InstallSteps";
import { LandingFeatures } from "./LandingFeatures";

/** Steps from the first visit to the running app. */
const STEPS = [
  "Die App installieren",
  "In der App mit Google oder Microsoft anmelden",
  "Freischaltung anfragen und auf die E-Mail warten",
  "Den Wiederherstellungsschlüssel sichern",
];

/**
 * The page in a browser tab: what the app does, the beta and privacy notice, the way in and
 * the install steps. Signing in and the access request happen in the installed app, the same
 * for every device. It needs no database or router; the app itself only runs installed.
 */
export function LandingPage() {
  const theme = useAppTheme("lavender", "system");
  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme={false} />
        <div className="min-h-dvh overflow-auto">
          <header className="bg-gradient-to-b from-brand-100 to-transparent px-4 pt-12 pb-8">
            <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center">
              <img
                src="/favicon.svg"
                alt=""
                className="h-28 w-28 drop-shadow-xl"
              />
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wide text-amber-800 uppercase">
                Beta
              </span>
              <h1 className="text-4xl font-bold tracking-tight">Notenfeder</h1>
              <p className="max-w-2xl text-lg text-muted">
                Sitzplan, Noten und Übersicht für deinen Unterricht. Schnell
                eingetragen am iPad, sicher verschlüsselt auf allen deinen
                Geräten.
              </p>
              <Button variant="contained" size="large" href="#installieren">
                App installieren
              </Button>
            </div>
          </header>
          <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 pb-16">
            <BetaNotice />
            <LandingFeatures />
            <section className="flex flex-col gap-4">
              <h2 className="text-xl font-bold tracking-tight">
                So kommst du hinein
              </h2>
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((step, index) => (
                  <li key={step} className="card flex gap-3 p-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 text-sm">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section id="installieren" className="card flex flex-col gap-4 p-6">
              <h2 className="text-xl font-bold tracking-tight">Installieren</h2>
              <InstallSteps />
              <p className="text-sm text-muted">
                Danach öffnest du die App vom Home-Bildschirm. Dort meldest du
                dich an und fragst die Freischaltung an.
              </p>
            </section>
          </main>
          <footer className="flex flex-col items-center gap-1 px-4 pb-8 text-center text-xs text-muted">
            Notenfeder · Beta · ein Projekt eines einzelnen Entwicklers
            <LegalLinks openFromHash />
          </footer>
        </div>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}

/** Who stands behind the beta and how the data is protected. */
function BetaNotice() {
  return (
    <section className="card flex flex-col gap-3 border-l-4 border-amber-400 p-6">
      <h2 className="text-xl font-bold tracking-tight">
        Beta-Test und Datenschutz
      </h2>
      <p>
        Notenfeder entwickelt ein einzelner Entwickler. Die App ist im Moment
        zum Testen freigegeben. Funktionen können sich noch ändern.
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>Deine Schuldaten liegen auf deinem Gerät.</li>
        <li>
          Für mehrere Geräte gehen sie Ende-zu-Ende verschlüsselt über den
          Server des Entwicklers. Der Server speichert nur verschlüsselte Daten
          und kann sie nicht lesen.
        </li>
        <li>
          Nur du hast Zugriff, mit deiner Anmeldung und deinem
          Wiederherstellungsschlüssel.
        </li>
        <li>Keine Werbung, kein Tracking, keine Weitergabe an Dritte.</li>
      </ul>
      <p className="text-sm text-muted">
        Der Entwickler versichert, dass die App die Daten nach dem
        Datenschutzrecht schützt und dass nur die Lehrkraft selbst sie lesen
        kann.
      </p>
    </section>
  );
}
