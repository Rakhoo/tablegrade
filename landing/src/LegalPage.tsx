import { Imprint } from "../../src/components/legal/Imprint";
import {
  LEGAL_TEXT_CLASSES,
  LEGAL_TITLES,
} from "../../src/components/legal/legalText";
import { PrivacyPolicy } from "../../src/components/legal/PrivacyPolicy";
import type { LegalPage as Page } from "../../src/lib/legal";

type LegalPageProps = {
  page: Page;
};

/** The imprint or the privacy policy as a page; the app shows the same texts in a dialog. */
export function LegalPage({ page }: LegalPageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight">
        {LEGAL_TITLES[page]}
      </h1>
      <div className={LEGAL_TEXT_CLASSES}>
        {page == "impressum" ? <Imprint /> : <PrivacyPolicy />}
      </div>
    </main>
  );
}
