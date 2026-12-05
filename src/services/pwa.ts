import { isOidcReturn } from "../lib/oidcReturn";

/** The browser's deferred install prompt (Chromium only), captured as early as possible. */
type InstallPromptEvent = Event & { prompt: () => Promise<void> };

let installPrompt: InstallPromptEvent | null = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event as InstallPromptEvent;
});
window.addEventListener("appinstalled", () => (installPrompt = null));

/** Display modes of an installed PWA. */
const APP_MODES = ["standalone", "window-controls-overlay"].map((mode) =>
  window.matchMedia(`(display-mode: ${mode})`),
);

/** Whether the app runs as an installed PWA instead of a browser tab. */
export const isStandalone = () =>
  APP_MODES.some((query) => query.matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone == true;

/**
 * Calls `onApp` once when the browser tab becomes the app window, e.g. via Chrome's "open in
 * app" after installing: the page stays loaded, only its display mode changes.
 */
export function onBecomingApp(onApp: () => void) {
  const handleChange = () => {
    if (!isStandalone()) return;
    APP_MODES.forEach((query) =>
      query.removeEventListener("change", handleChange),
    );
    onApp();
  };
  APP_MODES.forEach((query) => query.addEventListener("change", handleChange));
}

/**
 * Whether this is a local run (`npm run dev` or `npm run preview`). These run in a normal tab,
 * and the preview server does not send the headers the on-device storage needs.
 */
export const isLocalRun = () =>
  import.meta.env.DEV ||
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

/**
 * Lets a freshly launched app always start on the clean timetable. iPadOS may keep
 * the URL from the moment the app was added to the home screen instead of the manifest's
 * `start_url`. Reloads (update banner, "Neu laden") keep the current page, and so does the
 * return from a Microsoft or Google sign-in, whose query the sync still has to read.
 */
export function resetLaunchUrl() {
  const [navigation] = performance.getEntriesByType(
    "navigation",
  ) as PerformanceNavigationTiming[];
  if (navigation?.type != "reload" && !isOidcReturn(location.href)) {
    history.replaceState(null, "", "/timetable");
  }
}

/** Platform the install instructions are written for. */
export type InstallPlatform =
  | "prompt"
  | "ios"
  | "ios-other-browser"
  | "mac-safari"
  | "android"
  | "desktop"
  | "unsupported";

/** iPadOS reports itself as a Mac, but with touch support. */
const isIosDevice = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Whether this is a phone or tablet, as opposed to a desktop system. */
export const isMobileDevice = () =>
  isIosDevice() || /Android/.test(navigator.userAgent);

/** Detects how this device can install the app. */
export function getInstallPlatform(): InstallPlatform {
  if (installPrompt) return "prompt";
  const agent = navigator.userAgent;
  if (isIosDevice())
    return /CriOS|FxiOS|EdgiOS/.test(agent) ? "ios-other-browser" : "ios";
  if (
    /Macintosh/.test(agent) &&
    /Safari/.test(agent) &&
    !/Chrome|Chromium|Edg/.test(agent)
  )
    return "mac-safari";
  if (/Android/.test(agent)) return "android";
  if (/Chrome|Chromium|Edg/.test(agent)) return "desktop";
  return "unsupported";
}

/** Shows the browser's own install dialog (only for the platform "prompt"). */
export async function promptInstall() {
  await installPrompt?.prompt();
  installPrompt = null;
}

/**
 * Reloads the app. A newer version that is already downloaded but still waiting gets
 * activated first, like the update banner does.
 */
export async function reloadApp() {
  const registration = await navigator.serviceWorker?.getRegistration();
  await registration?.update().catch(() => undefined);
  if (registration?.waiting) {
    navigator.serviceWorker.addEventListener("controllerchange", () =>
      window.location.reload(),
    );
    registration.waiting.postMessage({ type: "SKIP_WAITING" });
  } else {
    window.location.reload();
  }
}
