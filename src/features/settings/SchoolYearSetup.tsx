import { Alert } from "@mui/material";
import type { SchoolClass } from "../../db";
import { LocationSettings } from "./LocationSettings";
import { SetupScreen } from "./SetupScreen";

/** No classes yet: the classes of a removed school year would be deleted with it. */
const NO_CLASSES: SchoolClass[] = [];

/**
 * Last step of the first setup on a device without data: the federal state and a first school
 * year. The app opens as soon as a school year exists.
 */
export function SchoolYearSetup() {
  return (
    <SetupScreen intro="Fast geschafft: Es fehlt noch das erste Schuljahr.">
      <Alert severity="info">
        Bundesland wählen und ein Schuljahr hinzufügen. Danach öffnet sich die
        App. Beides lässt sich später in den Einstellungen unter „Schule“ →
        „Bundesland und Schuljahre“ ändern.
      </Alert>
      <LocationSettings schoolClasses={NO_CLASSES} />
    </SetupScreen>
  );
}
