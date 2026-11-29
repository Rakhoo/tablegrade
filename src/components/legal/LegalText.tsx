import type { LegalPage } from "../../lib/legal";
import { Imprint } from "./Imprint";
import { PrivacyPolicy } from "./PrivacyPolicy";
import { Terms } from "./Terms";

type LegalTextProps = {
  page: LegalPage;
};

/** The text of one legal page; the app shows it in a dialog, the landing site as a page. */
export function LegalText({ page }: LegalTextProps) {
  if (page == "impressum") return <Imprint />;
  if (page == "datenschutz") return <PrivacyPolicy />;
  return <Terms />;
}
