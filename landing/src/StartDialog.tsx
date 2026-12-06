import { StampEdge } from "../../src/components/StampEdge";
import { CloseIcon } from "../../src/components/icons";
import { APP_URL } from "../../src/lib/site";
import { FLOATING, ICON_BUTTON, PRIMARY_BUTTON } from "./styles";

/** Steps from the install to the running app. */
const WAY_IN = [
  "Die App auf app.notenfeder.de öffnen und installieren",
  "In der App mit Google oder Microsoft anmelden",
  "Freischaltung anfragen und auf die E-Mail warten",
  "Den Wiederherstellungsschlüssel sichern",
];

/**
 * Everything to know before trying the app, in a dialog over the page: the beta and privacy
 * notice, the way in and the link to the app, which shows the install steps for the browser.
 * Buttons with `data-open-start` open it (`main.ts`), on every page of the site.
 */
export function StartDialog() {
  return (
    <dialog
      id="start"
      aria-labelledby="start-title"
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-card bg-surface p-0 text-ink backdrop:bg-ink/50 open:flex open:flex-col ${FLOATING}`}
    >
      <header className="flex items-center gap-3 border-b border-line px-6 py-3">
        <h2
          id="start-title"
          className="flex-1 text-2xl font-semibold tracking-tight"
        >
          Jetzt ausprobieren
        </h2>
        <button
          type="button"
          data-close
          aria-label="Schließen"
          className={ICON_BUTTON}
        >
          <CloseIcon />
        </button>
      </header>
      <div className="flex flex-col gap-8 overflow-y-auto p-6 md:flex-row md:p-8">
        <div className="flex flex-col gap-3 rounded-md bg-brand-50 p-6 md:w-1/2">
          <h3 className="text-xl font-semibold tracking-tight">Beta</h3>
          <p>
            Notenfeder entwickelt ein einzelner Entwickler. Die App ist im
            Moment zum Testen freigegeben. Funktionen können sich noch ändern.
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>Deine Schuldaten liegen auf deinem Gerät.</li>
            <li>
              Für mehrere Geräte gehen sie Ende-zu-Ende verschlüsselt über den
              Server des Entwicklers. Der Server speichert nur verschlüsselte
              Daten und kann sie nicht lesen.
            </li>
            <li>
              Nur du hast Zugriff, mit deiner Anmeldung und deinem
              Wiederherstellungsschlüssel.
            </li>
            <li>Keine Werbung, kein Tracking, keine Weitergabe an Dritte.</li>
          </ul>
          <p className="text-sm text-brand-700">
            Der Entwickler versichert, dass die App die Daten nach dem
            Datenschutzrecht schützt und dass nur die Lehrkraft selbst sie lesen
            kann. Details stehen in der{" "}
            <a href="/datenschutz" className="underline">
              Datenschutzerklärung
            </a>
            , die Regeln der Beta in den{" "}
            <a href="/nutzungsbedingungen" className="underline">
              Nutzungsbedingungen
            </a>
            .
          </p>
        </div>
        <div className="flex flex-col gap-4 md:w-1/2">
          <h3 className="text-xl font-semibold tracking-tight">So geht's</h3>
          <ol className="flex flex-col gap-3">
            {WAY_IN.map((text, index) => (
              <li key={text} className="flex gap-3">
                <span className="relative isolate flex h-7 w-7 shrink-0 -rotate-3 items-center justify-center text-sm font-bold text-white">
                  <StampEdge
                    color="var(--color-brand-600)"
                    seed={index + 1}
                    radius={3}
                    size={{ width: 28, height: 28 }}
                  />
                  {index + 1}
                </span>
                <span className="pt-0.5">{text}</span>
              </li>
            ))}
          </ol>
          <a href={APP_URL} className={`${PRIMARY_BUTTON} self-start`}>
            Zur App
          </a>
          <p className="text-sm text-muted">
            Dort zeigt dir dein Browser, wie du die App installierst. Danach
            öffnest du sie vom Home-Bildschirm.
          </p>
        </div>
      </div>
    </dialog>
  );
}
