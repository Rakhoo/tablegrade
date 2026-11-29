import { APP_URL } from "../../src/lib/site";

/** Steps from the install to the running app. */
const WAY_IN = [
  "Die App auf app.notenfeder.de öffnen und installieren",
  "In der App mit Google oder Microsoft anmelden",
  "Freischaltung anfragen und auf die E-Mail warten",
  "Den Wiederherstellungsschlüssel sichern",
];

/**
 * Everything to know before trying the app: the beta and privacy notice, the way in and the
 * link to the app, which shows the install steps for the browser.
 */
export function StartSection() {
  return (
    <section
      id="start"
      className="mx-auto flex w-full max-w-5xl scroll-mt-20 flex-col gap-8 px-4 py-20 md:flex-row"
    >
      <div className="flex flex-col gap-3 rounded-3xl bg-white p-6 shadow-card ring-1 ring-brand-100 md:w-1/2">
        <h2 className="text-2xl font-bold tracking-tight">Beta</h2>
        <p>
          Notenfeder entwickelt ein einzelner Entwickler. Die App ist im Moment
          zum Testen freigegeben. Funktionen können sich noch ändern.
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
        <p className="text-sm text-muted">
          Der Entwickler versichert, dass die App die Daten nach dem
          Datenschutzrecht schützt und dass nur die Lehrkraft selbst sie lesen
          kann. Details stehen in der{" "}
          <a href="/datenschutz" className="text-brand-700 underline">
            Datenschutzerklärung
          </a>
          , die Regeln der Beta in den{" "}
          <a href="/nutzungsbedingungen" className="text-brand-700 underline">
            Nutzungsbedingungen
          </a>
          .
        </p>
      </div>
      <div className="flex flex-col gap-4 md:w-1/2">
        <h2 className="text-2xl font-bold tracking-tight">So geht's</h2>
        <ol className="flex flex-col gap-3">
          {WAY_IN.map((text, index) => (
            <li key={text} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                {index + 1}
              </span>
              <span className="pt-0.5">{text}</span>
            </li>
          ))}
        </ol>
        <a
          href={APP_URL}
          className="self-start rounded-full bg-brand-600 px-8 py-3 text-lg font-semibold text-white shadow-[0_12px_30px_-10px_rgb(115_82_208/0.7)] hover:bg-brand-700"
        >
          Zur App
        </a>
        <p className="text-sm text-muted">
          Dort zeigt dir dein Browser, wie du die App installierst. Danach
          öffnest du sie vom Home-Bildschirm.
        </p>
      </div>
    </section>
  );
}
