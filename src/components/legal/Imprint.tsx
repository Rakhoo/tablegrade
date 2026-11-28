import { OPERATOR } from "../../lib/legal";

/** The imprint (Impressum) after § 5 DDG. */
export function Imprint() {
  return (
    <div className="flex flex-col gap-4">
      <section>
        <h3>Angaben gemäß § 5 DDG</h3>
        <p>
          {OPERATOR.name}
          <br />
          {OPERATOR.street}
          <br />
          {OPERATOR.town}
          <br />
          Deutschland
        </p>
      </section>
      <section>
        <h3>Kontakt</h3>
        <p>E-Mail: {OPERATOR.email}</p>
      </section>
      <section>
        <h3>Hinweis zum Angebot</h3>
        <p>
          Notenfeder ist ein Projekt eines einzelnen Entwicklers. Die App ist im
          Moment als Beta zum Testen freigegeben. Funktionen können sich ändern.
        </p>
      </section>
      <section>
        <h3>Verbraucherstreitbeilegung</h3>
        <p>
          Der Anbieter ist nicht bereit und nicht verpflichtet, an einem
          Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
          teilzunehmen.
        </p>
      </section>
      <section>
        <h3>Haftung für Links</h3>
        <p>
          Die App verweist auf Seiten anderer Anbieter, z. B. für die Anmeldung
          bei Google oder Microsoft. Für deren Inhalte sind allein diese
          Anbieter verantwortlich.
        </p>
      </section>
    </div>
  );
}
