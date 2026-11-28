import { useState } from "react";
import { germanMessage } from "../../lib/germanMessage";

/**
 * Runs account and sync steps one at a time and keeps what the UI needs: whether a step runs
 * and the German error message of the last failed step.
 */
export function useSyncAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Runs `step`; returns its result, or `undefined` if it failed. */
  const run = async <T>(step: () => Promise<T>) => {
    setBusy(true);
    setError(null);
    try {
      return await step();
    } catch (failure) {
      console.error(failure);
      setError(germanMessage(failure));
      return undefined;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}
