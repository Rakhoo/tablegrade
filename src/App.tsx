import {
  CssBaseline,
  GlobalStyles,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { de } from "date-fns/locale/de";
import { StrictMode } from "react";
import { Outlet, useLoaderData, useNavigation } from "react-router";
import { LoadingFeather } from "./components/brand/LoadingFeather";
import { StorageErrorPage } from "./features/errors/StorageErrorPage";
import { UpdateBanner } from "./components/UpdateBanner";
import { useAppTheme } from "./hooks/useAppTheme";
import { useSyncEngine } from "./hooks/useSyncEngine";
import { useSyncStatus } from "./hooks/useSyncStatus";
import { SyncLockScreen } from "./features/settings/SyncLockScreen";
import { getSyncView } from "./lib/syncView";
import { SYNC_AVAILABLE } from "./sync";
import type { RootLoaderData } from "./rootLoader";
import "./App.css";

/**
 * Root layout providing theme, German date localization and the required account to all pages.
 */
export function App() {
  const { settings, persistent } = useLoaderData<RootLoaderData>();
  const navigation = useNavigation();
  const theme = useAppTheme(settings.theme, settings.colorMode);
  useSyncEngine();
  const syncView = getSyncView(useSyncStatus());
  // An account is required: until the device syncs, the setup replaces every page
  const syncLocked = SYNC_AVAILABLE && syncView != "active";

  return (
    <StrictMode>
      <StyledEngineProvider enableCssLayer>
        {/* Emotion's style tags come first, so the layer order must be declared here */}
        <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
        <ThemeProvider theme={theme}>
          <CssBaseline enableColorScheme={false} />
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={de}>
            <div className="app">
              {!persistent ? (
                <StorageErrorPage />
              ) : syncLocked ? (
                <SyncLockScreen />
              ) : (
                <Outlet />
              )}
            </div>
            {/* Loading the next page only shows after a moment, see `appear-late` */}
            {navigation.state == "loading" && (
              <div className="appear-late pointer-events-none fixed top-4 left-1/2 z-[1300] -translate-x-1/2 rounded-full bg-surface p-2 text-brand-600 shadow-card">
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
