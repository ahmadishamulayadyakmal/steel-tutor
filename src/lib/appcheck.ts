// App Check for SteelTutor (#BuildHybridAI 2026).
//
// Firebase enforces App Check for Firebase AI Logic (since 2 Nov 2026),
// so cloud AI calls need a valid attestation. This module handles the two
// cases honestly, and never breaks demo mode (bundled summaries + quiz):
//
//  1. Production / hosted: set VITE_RECAPTCHA_ENTERPRISE_SITE_KEY in .env
//     (create the key in Google Cloud Console > Security > reCAPTCHA
//     Enterprise, then register it in Firebase Console > App Check > Apps).
//     Then App Check uses ReCaptchaEnterpriseProvider.
//  2. Localhost dev: no site key yet. In dev builds only, we set
//     self.FIREBASE_APPCHECK_DEBUG_TOKEN = true BEFORE initializeAppCheck.
//     Run `npm run dev`, open DevTools console, copy the printed debug
//     token, and safelist it in Firebase Console > App Check > Apps >
//     SteelTutor > Manage debug tokens. Do NOT commit the token.
//
// If neither is available, App Check is simply not initialised and cloud
// calls will fail with a clear error from Firebase — the app still shows
// bundled summaries. Never add localhost to reCAPTCHA allowed domains.
import type { FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";

let initialised = false;

export function initAppCheck(app: FirebaseApp): void {
  if (initialised) return;
  initialised = true;
  const siteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY as string | undefined;
  try {
    if (siteKey) {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(siteKey),
        isTokenAutoRefreshEnabled: true,
      });
      return;
    }
    if (import.meta.env.DEV) {
      // Debug token flow for localhost. The token is printed to the
      // DevTools console by the Firebase SDK — copy it to the console.
      (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      // A provider is still required to call initializeAppCheck; the debug
      // flag above makes the SDK use a debug token instead of attestation.
      // Use the site key if it appears later; until then this is a
      // placeholder that only matters for the debug flow.
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider("debug"),
        isTokenAutoRefreshEnabled: true,
      });
    }
  } catch (e) {
    console.warn("[SteelTutor] App Check not initialised:", e);
  }
}
