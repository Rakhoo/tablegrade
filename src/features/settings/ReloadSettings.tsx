import { Button } from "@mui/material";
import { RefreshIcon } from "../../components/icons";
import { reloadApp } from "../../services/pwa";
import { SettingsSection } from "./SettingsSection";

/** A manual restart of the app, which also takes over a waiting update. */
export function ReloadSettings() {
  return (
    <SettingsSection
      title="App"
      hint="Startet die App neu und übernimmt dabei ein wartendes Update."
      help="Neustart der App, z. B. wenn ein Update bereitsteht."
    >
      <Button
        variant="outlined"
        startIcon={<RefreshIcon size={18} />}
        onClick={reloadApp}
        className="self-start"
      >
        Neu laden
      </Button>
    </SettingsSection>
  );
}
