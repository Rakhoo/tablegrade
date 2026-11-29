import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useState } from "react";
import type { LegalPage } from "../../lib/legal";
import { Imprint } from "./Imprint";
import { LEGAL_TEXT_CLASSES, LEGAL_TITLES } from "./legalText";
import { PrivacyPolicy } from "./PrivacyPolicy";

type LegalLinksProps = {
  /** Extra classes of the row of links. */
  className?: string;
};

/**
 * Links to the imprint and the privacy policy; each opens in a dialog, so they work in the
 * installed app and offline. The landing site shows the same texts as pages.
 */
export function LegalLinks({ className = "" }: LegalLinksProps) {
  const [page, setPage] = useState<LegalPage | null>(null);
  return (
    <>
      <nav
        className={`flex justify-center gap-1 text-xs ${className}`}
        data-help="Impressum und Datenschutzerklärung von Notenfeder."
      >
        {(Object.keys(LEGAL_TITLES) as LegalPage[]).map((key) => (
          <Button key={key} size="small" onClick={() => setPage(key)}>
            {LEGAL_TITLES[key]}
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
            <DialogTitle>{LEGAL_TITLES[page]}</DialogTitle>
            <DialogContent dividers className={LEGAL_TEXT_CLASSES}>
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
