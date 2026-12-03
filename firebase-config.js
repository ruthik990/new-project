/*
 * ColdGuard AI — Firebase web configuration
 * ------------------------------------------------------------------
 * Paste the config object from YOUR OWN Firebase project here:
 *   Firebase console → Project settings → General → "Your apps" → Web app → SDK setup and configuration → Config
 *
 * These values identify your Firebase project; they are not secret keys.
 * Data is protected by firestore.rules (publish them — see README).
 *
 * While apiKey / projectId are empty the dashboard opens in DEMO MODE: data is kept
 * in the browser tab's memory only and is never claimed to be saved to the cloud.
 */
window.COLDGUARD_FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

/* Set to false to hide the "Continue in demo mode" option entirely. */
window.COLDGUARD_ALLOW_DEMO_MODE = true;
