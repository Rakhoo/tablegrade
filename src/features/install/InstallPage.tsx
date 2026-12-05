import {
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { LegalLinks } from "../../components/legal/LegalLinks";
import { useAppTheme } from "../../hooks/useAppTheme";
import { DEFAULT_THEME } from "../../lib/themes";
import { SITE_URL } from "../../lib/site";
import { InstallSteps } from "./InstallSteps";

/**
 * The app in a browser tab: it only runs installed, so the tab shows how to install it. The
 * landing site explains the app; this page needs no database or router.
 */
export function InstallPage() {
  // The light palette of the app, whatever the device prefers, like the landing site
  const theme = useAppTheme(DEFAULT_THEME, "light");
  return (
    <StyledEngineProvider enableCssLayer>
      <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme={false} />
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-4 py-10">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-10 w-10" />
            <h1 className="text-2xl font-bold tracking-tight">
              Notenfeder installieren
            </h1>
          </div>
          <section className="card flex flex-col gap-4 p-6">
            <p>
              Notenfeder läuft als installierte App, auch offline. So
              installierst du sie in diesem Browser:
            </p>
            <InstallSteps />
            <p className="text-sm text-muted">
              Danach öffnest du die App vom Home-Bildschirm. Dort meldest du
              dich an und fragst die Freischaltung an.
            </p>
          </section>
          <a href={SITE_URL} className="text-center text-brand-700 underline">
            Mehr über Notenfeder
          </a>
          <LegalLinks />
        </main>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
