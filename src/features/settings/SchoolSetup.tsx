import { Alert, Button } from "@mui/material";
import type { SchoolClass } from "../../db";
import { LessonTimeSettings } from "./LessonTimeSettings";
import { LocationSettings } from "./LocationSettings";
import { SchoolSettings } from "./SchoolSettings";
import { SetupScreen } from "./SetupScreen";

/** No classes yet: the classes of a removed school year would be deleted with it. */
const NO_CLASSES: SchoolClass[] = [];

type SchoolSetupProps = {
  /** Whether a school year exists, so the app can open. */
  ready: boolean;
  /** Opens the app. */
  onDone: () => void;
};

/**
 * Last step of the first setup on a device without data: the school settings of the settings
 * tab "Schule", with the federal state and a first school year required. The button to open
 * the app stays visible at the bottom.
 */
export function SchoolSetup({ ready, onDone }: SchoolSetupProps) {
  return (
    <SetupScreen
      intro="Fast geschafft: Jetzt die Schule einrichten."
      footer={
        <Button
          variant="contained"
          size="large"
          disabled={!ready}
          onClick={onDone}
          data-help="Öffnet die App. Dafür braucht es mindestens ein Schuljahr."
        >
          {ready ? "Los geht’s" : "Erst ein Schuljahr hinzufügen"}
        </Button>
      }
    >
      <Alert severity="info">
        Bundesland wählen und ein Schuljahr hinzufügen. Stufen, Stunden und
        Zeiten lassen sich hier gleich anpassen. Alles lässt sich später in den
        Einstellungen unter „Schule“ ändern.
      </Alert>
      <LocationSettings schoolClasses={NO_CLASSES} />
      <SchoolSettings schoolClasses={NO_CLASSES} />
      <LessonTimeSettings />
    </SetupScreen>
  );
}
