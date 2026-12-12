const APP_CHECK_HEADER = "X-Firebase-AppCheck";

/** Copy a browser App Check token onto an upstream fetch Headers object. */
export function applyAppCheckHeader(targetHeaders, incoming) {
  const raw = incoming?.["x-firebase-appcheck"] ?? incoming?.[APP_CHECK_HEADER];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value === "string" && value.trim()) {
    targetHeaders.set(APP_CHECK_HEADER, value.trim());
  }
}

export { APP_CHECK_HEADER };
