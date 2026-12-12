const APP_CHECK_PATHS = ["/api/proxy", "/api/auth/login"];

let appCheckInstance = null;
let initPromise = null;

export function appCheckConfig() {
  // Public Firebase web config. Env vars override these when the host sets them.
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBgNBo5lDZZwSRDffOYXx4LpNbFbvQ31wo";
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:762355201555:web:1c491cc718bb2bebd671e6";
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "yanci-f84ab";
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LcmNUYuAAAAAFQ1GiLe20H1jETg6B7E0O99Z4WD";
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "yanci-f84ab.firebaseapp.com";
  const messagingSenderId = process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "762355201555";
  if (!apiKey || !appId || !projectId || !siteKey) return null;
  return { apiKey, appId, projectId, siteKey, authDomain, messagingSenderId };
}

export function ensureAppCheck() {
  if (typeof window === "undefined") return Promise.resolve(null);
  const config = appCheckConfig();
  if (!config) return Promise.resolve(null);
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const { getApps, initializeApp } = await import("firebase/app");
    const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import("firebase/app-check");
    const app =
      getApps()[0] ||
      initializeApp({
        apiKey: config.apiKey,
        appId: config.appId,
        projectId: config.projectId,
        authDomain: config.authDomain || `${config.projectId}.firebaseapp.com`,
        messagingSenderId: config.messagingSenderId || undefined,
      });
    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(config.siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    return appCheckInstance;
  })().catch((error) => {
    initPromise = null;
    appCheckInstance = null;
    console.warn("Firebase App Check did not start", error);
    return null;
  });
  return initPromise;
}

export async function getAppCheckToken() {
  try {
    const instance = await ensureAppCheck();
    if (!instance) return null;
    const { getToken } = await import("firebase/app-check");
    const result = await Promise.race([
      getToken(instance, false),
      new Promise((resolve) => {
        setTimeout(() => resolve(null), 3000);
      }),
    ]);
    return result?.token || null;
  } catch (error) {
    console.warn("Firebase App Check token unavailable", error);
    return null;
  }
}

function requestPath(input) {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url || "";
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    try {
      return new URL(url).pathname;
    } catch {
      return "";
    }
  }
  return url.split("?")[0];
}

export function installAppCheckFetch() {
  if (typeof window === "undefined" || window.__yanciAppCheckFetch) return;
  window.__yanciAppCheckFetch = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const path = requestPath(input);
    if (!APP_CHECK_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
      return original(input, init);
    }
    const token = await getAppCheckToken();
    if (!token) return original(input, init);
    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    headers.set("X-Firebase-AppCheck", token);
    return original(input, { ...init, headers });
  };
}
