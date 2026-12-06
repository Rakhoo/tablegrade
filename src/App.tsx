import {
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { de } from "date-fns/locale/de";
import { StrictMode, useState } from "react";
import {
  Outlet,
  useLoaderData,
  useNavigation,
  useRevalidator,
} from "react-router";
import { LoadingFeather } from "./components/brand/LoadingFeather";
import { StorageErrorPage } from "./features/errors/StorageErrorPage";
import { UpdateBanner } from "./components/UpdateBanner";
import { StampDefs } from "./components/StampEdge";
import { useStampStyle } from "./hooks/useStampStyle";
import { useAppTheme } from "./hooks/useAppTheme";
import { useSyncEngine } from "./hooks/useSyncEngine";
import { useSyncStatus } from "./hooks/useSyncStatus";
import { SettingsSetup } from "./features/settings/SettingsSetup";
import { SyncLockScreen } from "./features/settings/SyncLockScreen";
import { getSyncView } from "./lib/syncView";
import { SYNC_AVAILABLE } from "./sync";
import type { RootLoaderData } from "./rootLoader";
import "./App.css";

/**
 * Root layout providing theme, German date localization, the required account and a first
 * school year to all pages.
 */
export function App() {
  const { settings, schoolYears, hasClasses, persistent } =
    useLoaderData<RootLoaderData>();
  const navigation = useNavigation();
  // Data from the first sync arrives with a reload of the route data, so the school years
  // are only known to be missing once that is done
  const reloading = useRevalidator().state == "loading";
  const theme = useAppTheme(settings.theme, settings.colorMode);
  useStampStyle(settings.stampTilt, settings.stampEdge);
  useSyncEngine();
  const syncStatus = useSyncStatus();
  // An account is required: until the device synced once, the setup replaces every page
  const firstSync = syncStatus.firstSyncPending;
  const syncLocked =
    SYNC_AVAILABLE && (getSyncView(syncStatus) != "active" || firstSync);
  // Without data from the account or a backup the setup ends with the settings, step by step;
  // they stay open after the first school year until the user goes on
  const missingYear = !syncLocked && schoolYears.length == 0;
  const [schoolSetup, setSchoolSetup] = useState(false);
  if (missingYear && !reloading && !schoolSetup) setSchoolSetup(true);
  // The settings steps are for a fresh start only: data that arrives later from the account or
  // a backup brings its own settings, so the setup ends and the timetable opens
  if (schoolSetup && schoolYears.length > 0 && hasClasses)
    setSchoolSetup(false);

  return (
    <StrictMode>
      <StyledEngineProvider enableCssLayer>
        {/* Emotion's style tags come first, so the layer order must be declared here */}
        <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
        <ThemeProvider theme={theme}>
          <CssBaseline enableColorScheme={false} />
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={de}>
            <div className="app">
              <StampDefs />
              {!persistent ? (
                <StorageErrorPage />
              ) : syncLocked ? (
                <SyncLockScreen firstSync={firstSync} />
              ) : schoolSetup ? (
                <SettingsSetup
                  ready={schoolYears.length > 0}
                  onDone={() => setSchoolSetup(false)}
                />
              ) : missingYear ? (
                <div className="flex h-full items-center justify-center text-brand-600">
                  <LoadingFeather size={40} />
                </div>
              ) : (
                <Outlet />
              )}
            </div>
            {/* Loading the next page only shows after a moment, see `appear-late` */}
            {navigation.state == "loading" && (
              <div className="appear-late pointer-events-none fixed top-4 left-1/2 z-[1300] -translate-x-1/2 rounded-sm bg-surface p-2 text-brand-600 shadow-card">
                <LoadingFeather size={28} />
              </div>
            )}
            <UpdateBanner />
          </LocalizationProvider>
        </ThemeProvider>
      </StyledEngineProvider>
    </StrictMode>
  );
}
