import { OPERATOR, TERMS_DATE } from "../../lib/legal";

/**
 * The terms of use of the free beta: what the service offers, the duties of the teacher, the
 * limited liability of a free service and how an account ends.
 */
export function Terms() {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3>1. Geltung</h3>
        <p>
          Diese Bedingungen gelten für die Nutzung von Notenfeder (App, Konto
          und Synchronisierung). Anbieter ist {OPERATOR.name}, {OPERATOR.street}
          , {OPERATOR.town} („Betreiber“). Mit der Zugangsanfrage stimmst du
          ihnen zu.
        </p>
      </section>

      <section>
        <h3>2. Leistung</h3>
        <ul>
          <li>
            Notenfeder ist eine Beta-Version und im Moment kostenlos. Funktionen
            können sich ändern, hinzukommen oder wegfallen.
          </li>
          <li>
            Die App speichert deine Schuldaten auf deinem Gerät. Für mehrere
            Geräte gleicht sie die Daten Ende-zu-Ende-verschlüsselt über den
            Server des Betreibers ab.
          </li>
          <li>
            Es gibt keinen Anspruch auf eine bestimmte Verfügbarkeit des
            Servers. Die App funktioniert auch ohne Verbindung, der Abgleich
            folgt später.
          </li>
          <li>
            Der Betreiber kann den Dienst einstellen. Er kündigt das mindestens
            4 Wochen vorher per E-Mail an, damit du deine Daten exportieren
            kannst.
          </li>
        </ul>
      </section>

      <section>
        <h3>3. Konto und Freischaltung</h3>
        <ul>
          <li>
            Ein Konto gehört einer Person. Es gibt keinen Anspruch auf
            Freischaltung.
          </li>
          <li>Gib eine E-Mail-Adresse an, unter der du erreichbar bist.</li>
          <li>
            Bewahre deinen Wiederherstellungsschlüssel sicher auf und gib ihn
            nicht weiter. Der Betreiber kann deine Daten nicht lesen und deshalb
            auch nicht wiederherstellen. Ohne Gerät und ohne
            Wiederherstellungsschlüssel sind die Daten auf dem Server verloren.
          </li>
        </ul>
      </section>

      <section>
        <h3>4. Deine Pflichten</h3>
        <ul>
          <li>
            Du verantwortest die Daten, die du einträgst. Für Daten von
            Schülerinnen und Schülern gelten das Schulrecht deines Bundeslands
            und das Datenschutzrecht. Kläre bei Bedarf mit deiner Schulleitung,
            ob du sie auf eigenen Geräten verarbeiten darfst.
          </li>
          <li>
            Nutze den Dienst nur rechtmäßig. Greife den Server nicht an,
            überlaste ihn nicht und umgehe keine Schutzmaßnahmen.
          </li>
          <li>
            Sichere deine Daten regelmäßig selbst. Die App bietet dafür den
            Export in den Einstellungen.
          </li>
        </ul>
      </section>

      <section>
        <h3>5. Haftung</h3>
        <p>
          Der Dienst ist unentgeltlich. Der Betreiber haftet deshalb nur für
          Vorsatz und grobe Fahrlässigkeit. Unbeschränkt haftet er für Schäden
          aus der Verletzung von Leben, Körper oder Gesundheit und nach dem
          Produkthaftungsgesetz. Für Datenverlust haftet er nur in dem Umfang,
          in dem eine regelmäßige Sicherung nach Abschnitt 4 ihn verhindert
          hätte.
        </p>
      </section>

      <section>
        <h3>6. Ende des Kontos</h3>
        <ul>
          <li>
            Du kannst dein Konto jederzeit in der App löschen. Der Server löscht
            dann alle Daten des Kontos (siehe Datenschutzerklärung).
          </li>
          <li>
            Der Betreiber kann die Freischaltung mit einer Frist von 4 Wochen
            per E-Mail beenden. Bei einem schweren Verstoß gegen diese
            Bedingungen kann er das Konto sofort sperren oder löschen.
          </li>
          <li>Die Daten auf deinen Geräten bleiben in jedem Fall erhalten.</li>
        </ul>
      </section>

      <section>
        <h3>7. Änderungen</h3>
        <p>
          Der Betreiber kann diese Bedingungen ändern. Er teilt Änderungen
          mindestens 4 Wochen vorher per E-Mail mit. Widersprichst du nicht bis
          zum Inkrafttreten, gelten die neuen Bedingungen. Auf diese Folge weist
          die Mitteilung hin. Widersprichst du, kann der Betreiber dein Konto
          zum Inkrafttreten beenden. Für eine spätere kostenpflichtige Version
          gelten eigene Bedingungen, denen du gesondert zustimmst.
        </p>
      </section>

      <section>
        <h3>8. Schlussbestimmungen</h3>
        <p>
          Es gilt deutsches Recht. Zwingende Verbraucherschutzvorschriften des
          Staates, in dem du lebst, bleiben unberührt. Ist eine Bestimmung
          unwirksam, bleiben die übrigen wirksam. Wie Notenfeder deine Daten
          verarbeitet, steht in der Datenschutzerklärung.
        </p>
      </section>

      <p className="text-sm text-muted">Stand: {TERMS_DATE}</p>
    </div>
  );
}
