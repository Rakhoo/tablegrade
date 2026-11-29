import { OPERATOR, PRIVACY_POLICY_DATE } from "../../lib/legal";

/**
 * The privacy policy after Art. 13 GDPR. It describes what the code does: school data stays on
 * the device and reaches the server only end-to-end encrypted; the server keeps the account,
 * devices, sign-in ids and the contact data of the access request.
 */
export function PrivacyPolicy() {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3>1. Verantwortlicher</h3>
        <p>
          Verantwortlich für die Datenverarbeitung in Notenfeder ist:
          <br />
          {OPERATOR.name}, {OPERATOR.street}, {OPERATOR.town}, Deutschland
          <br />
          E-Mail: {OPERATOR.email}
        </p>
        <p>
          Ein Datenschutzbeauftragter ist nicht benannt, weil dafür keine
          Pflicht besteht.
        </p>
      </section>

      <section>
        <h3>2. Überblick</h3>
        <ul>
          <li>
            Deine Schuldaten (Klassen, Schülerinnen und Schüler, Fotos, Noten,
            Kommentare, Einstellungen) speichert die App auf deinem Gerät.
          </li>
          <li>
            Für die Nutzung auf mehreren Geräten verschlüsselt die App diese
            Daten auf deinem Gerät, bevor sie den Server erreichen
            (Ende-zu-Ende-Verschlüsselung). Den Schlüssel kennen nur deine
            Geräte und dein Wiederherstellungsschlüssel. Der Betreiber kann die
            Schuldaten nicht lesen.
          </li>
          <li>
            Es gibt keine Werbung, kein Tracking, keine Analyse-Dienste und
            keinen Verkauf von Daten.
          </li>
        </ul>
      </section>

      <section>
        <h3>3. Speicherung auf deinem Gerät</h3>
        <p>
          Die App speichert ihre Datenbank, deine Anmeldung auf diesem Gerät,
          den Schlüssel zu deinen Daten und Einstellungen im Speicher des
          Browsers bzw. der installierten App (z. B. OPFS, IndexedDB, Local
          Storage). Das ist für den Betrieb der App unbedingt erforderlich (§ 25
          Abs. 2 Nr. 2 TDDDG). Diese Daten bleiben auf dem Gerät, bis du sie in
          der App oder über die Einstellungen des Geräts löschst. Cookies setzt
          die App nicht.
        </p>
      </section>

      <section>
        <h3>4. Aufruf der Website und der Web-App (Hosting)</h3>
        <p>
          Die Website, die App und der Server laufen auf einem Server, den der
          Betreiber bei der Hetzner Online GmbH mietet (Industriestr. 25, 91710
          Gunzenhausen, Deutschland). Das Rechenzentrum steht in Nürnberg.
          Hetzner verarbeitet die Daten im Auftrag des Betreibers (Art. 28
          DSGVO). Der Webserver verarbeitet deine IP-Adresse, den Zeitpunkt und
          die angefragte Datei nur, um sie auszuliefern. Er schreibt kein
          Zugriffsprotokoll. Rechtsgrundlage ist unser berechtigtes Interesse an
          einer sicheren Bereitstellung (Art. 6 Abs. 1 lit. f DSGVO). Mehr:{" "}
          <a
            href="https://www.hetzner.com/de/legal/privacy-policy/"
            target="_blank"
            rel="noreferrer"
          >
            Datenschutzerklärung von Hetzner
          </a>
          .
        </p>
        <p>
          Die Website notenfeder.de setzt keine Cookies und speichert nichts auf
          deinem Gerät. Sie lädt keine Inhalte von anderen Anbietern: Bilder und
          Video kommen vom eigenen Server.
        </p>
      </section>

      <section>
        <h3>5. Konto und Synchronisierung</h3>
        <p>
          Für die Nutzung brauchst du ein Konto. Der Server des Betreibers
          speichert dazu:
        </p>
        <ul>
          <li>
            eine zufällige Konto-ID, den Zeitpunkt der Anlage und der
            Freischaltung,
          </li>
          <li>
            die Kennung deines Google- oder Microsoft-Kontos (eine vom Anbieter
            vergebene ID, nicht deine E-Mail-Adresse),
          </li>
          <li>
            deine Geräte mit dem Namen, den du vergibst, sowie Zeitpunkt der
            Anlage und der letzten Verbindung,
          </li>
          <li>
            Sitzungen nur als Prüfwert (Hash) des Sitzungsschlüssels; eine
            Sitzung gilt höchstens 90 Tage ohne Nutzung,
          </li>
          <li>
            bei Passkeys deren öffentlichen Schlüssel und Kennung (der geheime
            Teil bleibt in deinem Passwortmanager),
          </li>
          <li>
            den verschlüsselten Schlüssel zu deinen Daten (nur mit deinem
            Wiederherstellungsschlüssel oder Passkey zu öffnen),
          </li>
          <li>
            deine Schuldaten und Fotos nur verschlüsselt, mit Zeitstempeln und
            zufälligen Kennungen.
          </li>
        </ul>
        <p>
          Zweck ist die Bereitstellung der App und der Abgleich zwischen deinen
          Geräten. Rechtsgrundlage ist die Erfüllung des Nutzungsvertrags (Art.
          6 Abs. 1 lit. b DSGVO). Der Server steht bei Hetzner in Deutschland.
          Er protokolliert pro Anfrage nur den Pfad, den Status und die Dauer,
          aber keine IP-Adresse und keine Inhalte. Diese Protokolle überschreibt
          er fortlaufend, sie umfassen höchstens 30 MB. Zum Schutz vor
          Missbrauch zählt er Anfragen pro IP-Adresse kurz im Arbeitsspeicher,
          ohne sie zu speichern.
        </p>
      </section>

      <section>
        <h3>6. Anmeldung mit Google oder Microsoft</h3>
        <p>
          Zur Anmeldung leitet die App dich zu Google (Google Ireland Limited,
          Gordon House, Barrow Street, Dublin 4, Irland) oder Microsoft
          (Microsoft Ireland Operations Limited, One Microsoft Place, South
          County Business Park, Leopardstown, Dublin 18, Irland). Der Anbieter
          erfährt dabei, dass du dich bei Notenfeder anmeldest. Notenfeder
          erhält die Kennung deines Kontos und deine E-Mail-Adresse. Die
          E-Mail-Adresse zeigt nur dein Gerät an. Der Server speichert sie bei
          der Anmeldung nicht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
          Beide Anbieter können Daten in die USA übermitteln. Sie sind nach dem
          EU-US Data Privacy Framework zertifiziert. Mehr:{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noreferrer"
          >
            Google
          </a>
          ,{" "}
          <a
            href="https://privacy.microsoft.com/de-de/privacystatement"
            target="_blank"
            rel="noreferrer"
          >
            Microsoft
          </a>
          .
        </p>
      </section>

      <section>
        <h3>7. Zugangsanfrage und Kontakt</h3>
        <p>
          Bei der Zugangsanfrage gibst du eine E-Mail-Adresse und optional eine
          kurze Begründung an. Der Betreiber nutzt sie nur, um über die
          Freischaltung zu entscheiden und dich zu Freischaltung, Wartung und
          Bezahlung zu benachrichtigen. Keine Werbung, keine Weitergabe.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Die Angaben liegen
          unverschlüsselt auf dem Server, damit der Betreiber sie lesen kann. Du
          kannst sie in der App ändern.
        </p>
      </section>

      <section>
        <h3>8. Sicherungen des Servers</h3>
        <p>
          Der Server legt täglich eine Sicherung seiner Datenbank an und behält
          die letzten 7. Zusätzlich sichert Hetzner den ganzen Server täglich
          und behält diese Sicherungen 7 Tage, ebenfalls in Deutschland.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (Schutz vor
          Datenverlust).
        </p>
      </section>

      <section>
        <h3>9. Ferientermine</h3>
        <p>
          Für den Stundenplan lädt die App die Ferien deines Bundeslands von
          mehr-schulferien.de. Dabei erhält der Betreiber dieses Dienstes deine
          IP-Adresse, aber keine Schuldaten. Rechtsgrundlage ist Art. 6 Abs. 1
          lit. f DSGVO. Mehr:{" "}
          <a
            href="https://www.mehr-schulferien.de"
            target="_blank"
            rel="noreferrer"
          >
            mehr-schulferien.de
          </a>
          .
        </p>
      </section>

      <section>
        <h3>10. Empfänger</h3>
        <p>Deine Daten erhalten nur:</p>
        <ul>
          <li>
            Hetzner als Auftragsverarbeiter für Server und Sicherungen, in
            Deutschland (Abschnitt 4),
          </li>
          <li>
            Google oder Microsoft, nur wenn du dich mit ihnen anmeldest
            (Abschnitt 6),
          </li>
          <li>mehr-schulferien.de für die Ferientermine (Abschnitt 9).</li>
        </ul>
        <p>
          Eine Übermittlung in Drittländer gibt es nur bei der Anmeldung mit
          Google oder Microsoft. Deine Schuldaten erhält niemand lesbar.
        </p>
      </section>

      <section>
        <h3>11. Speicherdauer und Löschung</h3>
        <p>
          Die Daten auf dem Server bleiben, solange dein Konto besteht. Löschst
          du das Konto in der App, löscht der Server sofort alle Daten des
          Kontos. In den Sicherungen des Servers bleiben sie höchstens 7 Tage,
          in den Sicherungen bei Hetzner bis zu 7 weitere Tage. Gelöschte
          Einträge hält der Server bis zu 180 Tage als Löschvermerk, damit
          Geräte ohne Verbindung sie nachholen können.
        </p>
      </section>

      <section>
        <h3>12. Daten von Schülerinnen und Schülern</h3>
        <p>
          Für die Schuldaten, die du in die App einträgst, bist du bzw. deine
          Schule nach dem Schulrecht deines Bundeslands verantwortlich. Bitte
          prüfe, ob du Schülerdaten auf eigenen Geräten verarbeiten darfst (z.
          B. mit Genehmigung der Schulleitung). Der Betreiber speichert diese
          Daten nur verschlüsselt und kann sie nicht lesen.
        </p>
      </section>

      <section>
        <h3>13. Deine Rechte</h3>
        <p>Du hast das Recht auf</p>
        <ul>
          <li>Auskunft über deine Daten (Art. 15 DSGVO),</li>
          <li>Berichtigung (Art. 16 DSGVO),</li>
          <li>Löschung (Art. 17 DSGVO),</li>
          <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
          <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
          <li>
            Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1
            lit. f DSGVO (Art. 21 DSGVO).
          </li>
        </ul>
        <p>
          Schreib dazu an {OPERATOR.email}. Das Konto mit allen Daten löschst du
          auch selbst in der App. Eine Sicherung deiner Schuldaten exportierst
          du jederzeit in den Einstellungen.
        </p>
        <p>
          Du kannst dich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art.
          77 DSGVO), z. B. bei der Behörde deines Wohnorts oder bei der für den
          Betreiber zuständigen Behörde: {OPERATOR.authority} (
          {OPERATOR.authorityUrl}).
        </p>
      </section>

      <section>
        <h3>
          14. Pflicht zur Bereitstellung, keine automatisierte Entscheidung
        </h3>
        <p>
          Ohne Konto lässt sich die App nicht nutzen. Über die Freischaltung
          entscheidet der Betreiber selbst. Es gibt keine automatisierte
          Entscheidung und kein Profiling (Art. 22 DSGVO).
        </p>
      </section>

      <p className="text-sm text-muted">Stand: {PRIVACY_POLICY_DATE}</p>
    </div>
  );
}
