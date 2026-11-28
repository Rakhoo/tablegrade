/** Message when a step fails without a German reason, e.g. a network error. */
const FALLBACK_ERROR =
  "Das hat nicht geklappt. Bitte später noch einmal versuchen.";

/**
 * German text for a failed step. The sync facades raise German messages; browser errors
 * (network, a cancelled passkey dialog) get fixed texts.
 */
export function germanMessage(failure: unknown): string {
  if (failure instanceof DOMException && failure.name == "NotAllowedError")
    return "Der Vorgang wurde abgebrochen.";
  if (failure instanceof TypeError || failure instanceof DOMException)
    return FALLBACK_ERROR;
  return failure instanceof Error && failure.message
    ? failure.message
    : FALLBACK_ERROR;
}
