import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Step,
  StepLabel,
  Stepper,
} from "@mui/material";
import { useState } from "react";
import { InstallSteps } from "./InstallSteps";

/** Labels of the steps in the dialog. */
const STEP_LABELS = ["Beta", "So geht's", "Installieren"];

/** Steps from the install to the running app. */
const WAY_IN = [
  "Die App installieren",
  "In der App mit Google oder Microsoft anmelden",
  "Freischaltung anfragen und auf die E-Mail warten",
  "Den Wiederherstellungsschlüssel sichern",
];

type GetStartedDialogProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * Everything to know before trying the app, one step after another: the beta and privacy
 * notice, the way in, then the install steps.
 */
export function GetStartedDialog({ open, onClose }: GetStartedDialogProps) {
  const [step, setStep] = useState(0);
  const last = step == STEP_LABELS.length - 1;

  /** Closes and starts at the first step next time. */
  const close = () => {
    onClose();
    setStep(0);
  };

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle className="flex flex-col gap-3">
        Jetzt ausprobieren
        <Stepper activeStep={step} alternativeLabel>
          {STEP_LABELS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </DialogTitle>
      <DialogContent dividers className="flex flex-col gap-3">
        {step == 0 && <BetaNotice />}
        {step == 1 && (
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
        )}
        {step == 2 && (
          <>
            <InstallSteps />
            <p className="text-sm text-muted">
              Danach öffnest du die App vom Home-Bildschirm. Dort meldest du
              dich an und fragst die Freischaltung an.
            </p>
          </>
        )}
      </DialogContent>
      <DialogActions>
        {step > 0 ? (
          <Button onClick={() => setStep(step - 1)}>Zurück</Button>
        ) : (
          <Button onClick={close}>Abbrechen</Button>
        )}
        <Button
          variant="contained"
          onClick={() => (last ? close() : setStep(step + 1))}
        >
          {last ? "Fertig" : step == 0 ? "Verstanden" : "Weiter"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** Who stands behind the beta and how the data is protected. */
function BetaNotice() {
  return (
    <>
      <p>
        Notenfeder entwickelt ein einzelner Entwickler. Die App ist im Moment
        zum Testen freigegeben. Funktionen können sich noch ändern.
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        <li>Deine Schuldaten liegen auf deinem Gerät.</li>
        <li>
          Für mehrere Geräte gehen sie Ende-zu-Ende verschlüsselt über den
          Server des Entwicklers. Der Server speichert nur verschlüsselte Daten
          und kann sie nicht lesen.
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
        kann. Details stehen in der Datenschutzerklärung.
      </p>
    </>
  );
}
