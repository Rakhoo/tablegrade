import {
  getSchoolYears,
  getSettings,
  getSubjects,
  hasSchoolClasses,
  isDatabasePersistent,
  waitForDatabase,
} from "./db";
import { isLocalRun } from "./services/pwa";

/** Remembers the automatic retry, so a lasting failure does not reload forever. */
const RETRY_KEY = "storageRetry";

/**
 * Makes sure the data is stored on the device. A failed start can be temporary, for example a
 * slow start of the storage worker, so it is retried once by reloading. Local runs may go on
 * with the temporary database.
 * @returns `false` if the storage stays unavailable.
 */
async function ensurePersistentStorage() {
  if (await isDatabasePersistent()) {
    sessionStorage.removeItem(RETRY_KEY);
    // Asks the browser not to delete the data when disk space runs low
    await navigator.storage.persist?.().catch(() => false);
    return true;
  }
  if (isLocalRun()) return true;
  if (sessionStorage.getItem(RETRY_KEY)) return false;
  sessionStorage.setItem(RETRY_KEY, "1");
  window.location.reload();
  // The reload takes over, nothing else may run on the temporary database
  return new Promise<boolean>(() => undefined);
}

/**
 * Loads what every page needs: the settings, the school years in use and the subjects (for the
 * class colors), and whether classes exist, which tells a device with data from one starting
 * fresh.
 */
export async function rootLoader() {
  await waitForDatabase();
  const persistent = await ensurePersistentStorage();
  const [settings, schoolYears, subjects, hasClasses] = await Promise.all([
    getSettings(),
    getSchoolYears(),
    getSubjects(),
    hasSchoolClasses(),
  ]);
  return { settings, schoolYears, subjects, hasClasses, persistent };
}

export type RootLoaderData = Awaited<ReturnType<typeof rootLoader>>;
