import {
  LEGAL_TEXT_CLASSES,
  LEGAL_TITLES,
} from "../../src/components/legal/legalText";
import { LegalText } from "../../src/components/legal/LegalText";
import type { LegalPage as Page } from "../../src/lib/legal";
import { CARD } from "./styles";

type LegalPageProps = {
  page: Page;
};

/** One legal text as a page; the app shows the same texts in a dialog. */
export function LegalPage({ page }: LegalPageProps) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12">
      <h1 className="text-4xl font-semibold tracking-tight">
        {LEGAL_TITLES[page]}
      </h1>
      <div className={`${CARD} p-6 md:p-8 ${LEGAL_TEXT_CLASSES}`}>
        <LegalText page={page} />
      </div>
    </main>
  );
}
