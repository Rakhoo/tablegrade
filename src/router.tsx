import { createBrowserRouter, redirect } from "react-router";
import { App } from "./App";
import { StartupScreen } from "./components/brand/StartupScreen";
import { paths } from "./lib/paths";
import { rootLoader } from "./rootLoader";
import { ErrorPage } from "./features/errors/ErrorPage";
import { classEditLoader } from "./features/classEdit/classEditLoader";
import { classroomLoader } from "./features/classroom/classroomLoader";
import { nameTrainerLoader } from "./features/nameTrainer/nameTrainerLoader";
import { overviewLoader } from "./features/overview/overviewLoader";
import { classListLoader } from "./features/classList/classListLoader";
import { settingsLoader } from "./features/settings/settingsLoader";
import { timetableLoader } from "./features/timetable/timetableLoader";

/** Page modules: each route loads its own lazily, `preloadPages` loads all of them early. */
const pages = {
  timetable: () => import("./features/timetable/TimetablePage"),
  classList: () => import("./features/classList/ClassListPage"),
  classEdit: () => import("./features/classEdit/ClassEditPage"),
  classroom: () => import("./features/classroom/ClassroomPage"),
  overview: () => import("./features/overview/OverviewPage"),
  nameTrainer: () => import("./features/nameTrainer/NameTrainerPage"),
  settings: () => import("./features/settings/SettingsPage"),
};

/** Time after which the preload starts even if the browser never becomes idle. */
const PRELOAD_TIMEOUT_MS = 3000;

/**
 * Loads all pages in the background once the browser is idle after the start. Later page
 * changes then need no network and no parse time, also offline before the service worker has
 * cached everything. A failed preload does no harm: the route loads its page again.
 */
export function preloadPages() {
  const run = () => {
    for (const load of Object.values(pages)) load().catch(() => {});
  };
  // Safari has no requestIdleCallback
  if ("requestIdleCallback" in window)
    requestIdleCallback(run, { timeout: PRELOAD_TIMEOUT_MS });
  else setTimeout(run, PRELOAD_TIMEOUT_MS);
}

/**
 * Creates the router on real paths; the server and the service worker answer every page with
 * `index.html`. Pages load lazily next to their loader, so the start loads less code. A function
 * instead of a module constant, so the launch URL can be reset before it is read.
 */
export const createAppRouter = () =>
  createBrowserRouter([
    {
      id: "root",
      path: "/",
      loader: rootLoader,
      Component: App,
      // The first loaders wait for the database, which may take a moment on start
      HydrateFallback: StartupScreen,
      children: [
        {
          // Errors render inside App, so they keep the theme and layout
          ErrorBoundary: ErrorPage,
          children: [
            { index: true, loader: () => redirect(paths.timetable()) },
            {
              path: "timetable",
              loader: timetableLoader,
              // The loaded data does not depend on the selected week (`?date=`)
              shouldRevalidate: ({
                currentUrl,
                nextUrl,
                defaultShouldRevalidate,
              }) =>
                currentUrl.pathname == nextUrl.pathname &&
                currentUrl.search != nextUrl.search
                  ? false
                  : defaultShouldRevalidate,
              lazy: {
                Component: async () => (await pages.timetable()).TimetablePage,
              },
            },
            {
              path: "classes",
              loader: classListLoader,
              lazy: {
                Component: async () => (await pages.classList()).ClassListPage,
              },
            },
            {
              path: "classes/new",
              loader: classEditLoader,
              lazy: {
                Component: async () => (await pages.classEdit()).ClassEditPage,
              },
            },
            {
              path: "classes/:id",
              loader: classroomLoader,
              lazy: {
                Component: async () => (await pages.classroom()).ClassroomPage,
              },
            },
            {
              path: "classes/:id/table",
              loader: overviewLoader,
              lazy: {
                Component: async () => (await pages.overview()).OverviewPage,
              },
            },
            {
              path: "classes/:id/edit",
              loader: classEditLoader,
              lazy: {
                Component: async () => (await pages.classEdit()).ClassEditPage,
              },
            },
            {
              path: "classes/:id/names",
              loader: nameTrainerLoader,
              lazy: {
                Component: async () =>
                  (await pages.nameTrainer()).NameTrainerPage,
              },
            },
            {
              path: "settings",
              loader: settingsLoader,
              lazy: {
                Component: async () => (await pages.settings()).SettingsPage,
              },
            },
            { path: "404", Component: ErrorPage },
            { path: "*", loader: () => redirect(paths.notFound()) },
          ],
        },
      ],
    },
  ]);
