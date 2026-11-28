import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useState } from "react";
import { legalPageOf, type LegalPage } from "../../lib/legal";
import { Imprint } from "./Imprint";
import { PrivacyPolicy } from "./PrivacyPolicy";

/** Titles of the legal pages. */
const TITLES: Record<LegalPage, string> = {
  impressum: "Impressum",
  datenschutz: "Datenschutzerklärung",
};

/** Typography of the legal texts: headings, lists and links inside plain sections. */
const TEXT_CLASSES =
  "[&_a]:text-brand-700 [&_a]:underline [&_h3]:mb-1 [&_h3]:font-semibold [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5";

type LegalLinksProps = {
  /** Opens a page at once, e.g. from the URL hash of the landing page. */
  openFromHash?: boolean;
  /** Extra classes of the row of links. */
  className?: string;
};

/**
 * Links to the imprint and the privacy policy; each opens in a dialog, so they work in the
 * installed app, on the landing page and offline.
 */
export function LegalLinks({ openFromHash, className = "" }: LegalLinksProps) {
  const [page, setPage] = useState<LegalPage | null>(() =>
    openFromHash ? legalPageOf(location.hash) : null,
  );
  return (
    <>
      <nav
        className={`flex justify-center gap-1 text-xs ${className}`}
        data-help="Impressum und Datenschutzerklärung von Notenfeder."
      >
        {(Object.keys(TITLES) as LegalPage[]).map((key) => (
          <Button key={key} size="small" onClick={() => setPage(key)}>
            {TITLES[key]}
          </Button>
        ))}
      </nav>
      <Dialog
        open={page != null}
        onClose={() => setPage(null)}
        scroll="paper"
        maxWidth="md"
        fullWidth
      >
        {page && (
          <>
            <DialogTitle>{TITLES[page]}</DialogTitle>
            <DialogContent dividers className={TEXT_CLASSES}>
              {page == "impressum" ? <Imprint /> : <PrivacyPolicy />}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPage(null)}>Schließen</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}
