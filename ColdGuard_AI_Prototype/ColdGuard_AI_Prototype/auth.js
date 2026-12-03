/* ColdGuard AI - sign-in / register pages (static prototype build: plain JavaScript, no server needed).
 * Edit Firebase settings in firebase-config.js, not here. */
(function () {
"use strict";
/* ===== firebase-init.js ===== */
/* Initialise Firebase only when a real configuration is present. */
const firebaseConfig = window.COLDGUARD_FIREBASE_CONFIG || {};
const ALLOW_DEMO_MODE = window.COLDGUARD_ALLOW_DEMO_MODE !== false;

const SDK = "https://www.gstatic.com/firebasejs/10.12.2";

function isFirebaseConfigured() {
  const c = firebaseConfig || {};
  const bad = (v) => !v || /YOUR_|<|xxx/i.test(String(v));
  return !bad(c.apiKey) && !bad(c.projectId) && !bad(c.authDomain) && !bad(c.appId);
}

const demoAllowed = ALLOW_DEMO_MODE !== false;

let cached = null;

/**
 * Returns { app, auth, db, A (auth fns), F (firestore fns) } or throws.
 * Errors here mean the SDK could not be loaded (offline / blocked) or the config is invalid.
 */
async function initFirebase() {
  if (cached) return cached;
  if (!isFirebaseConfigured()) throw new Error("FIREBASE_NOT_CONFIGURED");
  const [appMod, A, F] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const app = appMod.initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  await A.setPersistence(auth, A.browserLocalPersistence).catch(() => {});
  const db = F.getFirestore(app);
  cached = { app, auth, db, A, F };
  return cached;
}

/** Turn Firebase error codes into understandable messages. */
function friendlyFirebaseError(err) {
  const code = (err && (err.code || err.message)) || "";
  const map = {
    "auth/invalid-email": "That email address is not valid.",
    "auth/missing-password": "Please enter your password.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/user-not-found": "No account exists with that email.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
    "auth/weak-password": "Password is too weak — use at least 8 characters.",
    "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
    "auth/network-request-failed": "Network error — check your internet connection.",
    "auth/operation-not-allowed": "Email/password sign-in is not enabled in your Firebase project (Authentication → Sign-in method).",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "The Firebase API key in firebase-config.js is not valid.",
    "auth/invalid-api-key": "The Firebase API key in firebase-config.js is not valid.",
    "permission-denied": "Permission denied by Firestore security rules. Check your role or publish firestore.rules.",
    "unavailable": "Firestore is unreachable. Check your connection and try again.",
    "failed-precondition": "Firestore is not set up for this project yet (create the database in the Firebase console).",
    "not-found": "The requested record or Firestore database was not found.",
  };
  for (const [k, v] of Object.entries(map)) if (code.includes(k)) return v;
  if (/Failed to fetch dynamically imported module|Importing a module script failed/i.test(code))
    return "Could not load the Firebase SDK — check your internet connection or content blockers.";
  return "Something went wrong talking to Firebase. Please try again.";
}

/* ===== icons.js ===== */
/* Minimal inline SVG icon set (stroke icons, 24×24 grid). */
const P = {
  logo: '<path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M3.5 9.5l3.5.5-1 3.3M20.5 14.5 17 14l1-3.3M3.5 14.5 7 14l-1-3.3M20.5 9.5 17 10l1 3.3"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-6"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  thermo: '<path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0Z"/>',
  droplet: '<path d="M12 2.7s-6 6.3-6 11.3a6 6 0 0 0 12 0c0-5-6-11.3-6-11.3Z"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  checkSm: '<path d="m5 12 5 5L20 7"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 3.1a4 4 0 0 1 0 7.8M22 21a7 7 0 0 0-4-6.3"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.2-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pdf: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/><path d="M8 15h1.5a1.5 1.5 0 0 0 0-3H8v5M13 12v5h1a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2Z"/>',
  csv: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
};

function icon(name, cls = "") {
  return `<svg class="svg-icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || P.info}</svg>`;
}

/** Replace <i data-icon="name"></i> placeholders inside a root element. */
function hydrateIcons(root = document) {
  root.querySelectorAll("i[data-icon]").forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, el.className || "");
  });
}

/* ===== auth.js ===== */
/* Login, registration and password reset (Firebase Authentication). */

const $ = (s) => document.querySelector(s);
const page = document.body.dataset.page;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function show(id) { $(id)?.classList.remove("hidden"); }
function hide(id) { $(id)?.classList.add("hidden"); }
function message(target, text, kind = "err") {
  const el = document.createElement("div");
  el.className = `auth-msg ${kind}`;
  el.textContent = text;
  $(target).replaceChildren(el);
}
function busy(btn, on, label) {
  if (on) { btn.dataset.t = btn.textContent; btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> ${label}`; }
  else { btn.disabled = false; btn.textContent = btn.dataset.t || btn.textContent; }
}

async function main() {
  hydrateIcons();
  if (!isFirebaseConfigured()) {
    show("#setupCard");
    if (demoAllowed) show("#demoBtn");
    return;
  }
  let fb;
  try { fb = await initFirebase(); }
  catch (e) {
    show(page === "login" ? "#loginCard" : "#registerCard");
    message("#msg", friendlyFirebaseError(e));
    return;
  }
  const { auth, A } = fb;

  if (page === "login") {
    show("#loginCard");
    // Already signed in → go straight to the dashboard.
    const unsub = A.onAuthStateChanged(auth, (u) => { unsub(); if (u) location.replace("index.html"); });

    $("#loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("#email").value.trim();
      const password = $("#password").value;
      if (!EMAIL_RE.test(email)) return message("#msg", "Enter a valid email address.");
      if (!password) return message("#msg", "Enter your password.");
      const btn = $("#loginBtn");
      busy(btn, true, "Signing in…");
      try {
        await A.signInWithEmailAndPassword(auth, email, password);
        location.replace("index.html");
      } catch (err) {
        message("#msg", friendlyFirebaseError(err));
        busy(btn, false);
      }
    });
    $("#forgotLink").addEventListener("click", (e) => {
      e.preventDefault();
      $("#resetEmail").value = $("#email").value.trim();
      hide("#loginCard"); show("#resetCard");
    });
    $("#backToLogin").addEventListener("click", (e) => { e.preventDefault(); hide("#resetCard"); show("#loginCard"); });
    $("#resetForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = $("#resetEmail").value.trim();
      if (!EMAIL_RE.test(email)) return message("#resetMsg", "Enter a valid email address.");
      const btn = $("#resetBtn");
      busy(btn, true, "Sending…");
      try {
        await A.sendPasswordResetEmail(auth, email);
        message("#resetMsg", "If an account exists for that email, a reset link has been sent. Check your inbox and spam folder.", "ok");
      } catch (err) {
        // Avoid revealing whether an account exists.
        if (String(err.code).includes("user-not-found")) message("#resetMsg", "If an account exists for that email, a reset link has been sent.", "ok");
        else message("#resetMsg", friendlyFirebaseError(err));
      }
      busy(btn, false);
    });
  }

  if (page === "register") {
    show("#registerCard");
    $("#registerForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#name").value.trim();
      const email = $("#email").value.trim();
      const password = $("#password").value;
      const confirm = $("#confirm").value;
      if (name.length < 2) return message("#msg", "Enter your full name.");
      if (!EMAIL_RE.test(email)) return message("#msg", "Enter a valid email address.");
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
        return message("#msg", "Password must be at least 8 characters and include a letter and a number.");
      if (password !== confirm) return message("#msg", "Passwords do not match.");
      const btn = $("#registerBtn");
      busy(btn, true, "Creating account…");
      try {
        const cred = await A.createUserWithEmailAndPassword(auth, email, password);
        await A.updateProfile(cred.user, { displayName: name });
        await A.sendEmailVerification(cred.user).catch(() => {});
        location.replace("index.html");
      } catch (err) {
        message("#msg", friendlyFirebaseError(err));
        busy(btn, false);
      }
    });
  }
}

main();

})();
