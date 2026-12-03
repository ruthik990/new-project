/* ColdGuard AI - dashboard application (static prototype build: plain JavaScript, no server needed).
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

/* ===== datastore.js ===== */
/*
 * Data layer. Two implementations share one interface:
 *   CloudStore - Firebase Authentication + Cloud Firestore (the real database)
 *   DemoStore  - in-memory only, for trying the UI without Firebase.
 *                Nothing is persisted; a page reload clears it. The UI says so.
 *
 * Firestore collections (all records carry orgId; see firestore.rules):
 *   organizations/{orgId}        name, createdBy, locations[], settings{}
 *   users/{uid}                  uid, email, displayName, orgId, role, active
 *   invites/{emailLower}         email, orgId, orgName, role, invitedBy
 *   products/{id}                orgId, key, name, category, minTemp, maxTemp, ...
 *   batches/{orgId}__{batchKey}  orgId, batchId, batchKey, productName, location, readingCount, lastStatus...
 *   readings/{id}                orgId, createdBy, batchId, product..., temperature, humidity, status, recordedAt...
 *   alerts/{id}                  orgId, readingId, batchId, severity, message, acknowledged...
 *   model_predictions/{id}       orgId, createdBy, fruit, inputs{}, prediction, confidence, ...
 */

const ROLES = ["admin", "operator", "viewer"];

function batchKey(batchId) {
  return String(batchId).trim().toUpperCase().replace(/[^A-Z0-9_-]+/g, "-").slice(0, 64);
}

function toDate(v) {
  if (!v) return null;
  if (v instanceof Date) return v;
  if (typeof v.toDate === "function") return v.toDate();
  if (typeof v === "number" || typeof v === "string") {
    const d = new Date(v);
    return isNaN(d) ? null : d;
  }
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000);
  return null;
}

const DATE_FIELDS = ["recordedAt", "createdAt", "acknowledgedAt", "lastReadingAt", "updatedAt", "firstReadingAt"];
function normalise(obj) {
  for (const f of DATE_FIELDS) if (f in obj) obj[f] = toDate(obj[f]);
  return obj;
}

function stripUndefined(o) {
  const out = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined) out[k] = v;
  return out;
}

function sortDesc(arr, field) {
  return arr.sort((a, b) => (b[field]?.getTime?.() || 0) - (a[field]?.getTime?.() || 0));
}

/* ======================================================================
   Cloud (Firestore)
   ====================================================================== */
class CloudStore {
  constructor(fb) {
    this.fb = fb;
    this.mode = "cloud";
    this.user = null;
    this.profile = null;
    this.org = null;
  }

  get F() { return this.fb.F; }
  get db() { return this.fb.db; }
  ref(path, ...segs) { return this.F.doc(this.db, path, ...segs); }

  async loadProfile(user) {
    this.user = user;
    const snap = await this.F.getDoc(this.ref("users", user.uid));
    this.profile = snap.exists() ? snap.data() : null;
    return this.profile;
  }

  async findInvite(email) {
    if (!email) return null;
    const snap = await this.F.getDoc(this.ref("invites", email.toLowerCase()));
    return snap.exists() ? snap.data() : null;
  }

  async createOrganization(orgName, displayName, defaultProducts) {
    const { F } = this;
    const u = this.user;
    const orgRef = F.doc(F.collection(this.db, "organizations"));
    const batch = F.writeBatch(this.db);
    batch.set(orgRef, {
      name: orgName.trim(),
      createdBy: u.uid,
      createdAt: F.serverTimestamp(),
      locations: ["Cold Room A", "Freezer 1", "Pharmacy Fridge", "Dispatch Bay"],
      settings: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", contactEmail: u.email || "" },
    });
    batch.set(this.ref("users", u.uid), {
      uid: u.uid,
      email: u.email,
      displayName: (displayName || u.displayName || u.email || "").slice(0, 80),
      orgId: orgRef.id,
      role: "admin",
      active: true,
      createdAt: F.serverTimestamp(),
    });
    await batch.commit();
    await this.loadProfile(u);
    // Seed demonstration product ranges (clearly flagged isDemoDefault) in a second write.
    const seed = F.writeBatch(this.db);
    for (const p of defaultProducts) {
      seed.set(F.doc(F.collection(this.db, "products")), { ...cleanProduct(p), orgId: orgRef.id, updatedAt: F.serverTimestamp() });
    }
    await seed.commit();
    return this.profile;
  }

  async joinViaInvite(invite, displayName) {
    const { F } = this;
    const u = this.user;
    await F.setDoc(this.ref("users", u.uid), {
      uid: u.uid,
      email: u.email,
      displayName: (displayName || u.displayName || u.email || "").slice(0, 80),
      orgId: invite.orgId,
      role: invite.role,
      active: true,
      createdAt: F.serverTimestamp(),
    });
    await F.deleteDoc(this.ref("invites", u.email.toLowerCase())).catch(() => {});
    return this.loadProfile(u);
  }

  async loadOrg() {
    const snap = await this.F.getDoc(this.ref("organizations", this.profile.orgId));
    this.org = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    return this.org;
  }

  async list(coll) {
    const { F } = this;
    const q = F.query(F.collection(this.db, coll), F.where("orgId", "==", this.profile.orgId));
    const snap = await F.getDocs(q);
    return snap.docs.map((d) => normalise({ id: d.id, ...d.data() }));
  }

  async loadAll() {
    const [products, readings, alerts, batches, predictions] = await Promise.all([
      this.list("products"),
      this.list("readings"),
      this.list("alerts"),
      this.list("batches"),
      this.list("model_predictions"),
    ]);
    products.sort((a, b) => (a.category + a.name).localeCompare(b.category + b.name));
    return {
      products,
      readings: sortDesc(readings, "recordedAt"),
      alerts: sortDesc(alerts, "createdAt"),
      batches: sortDesc(batches, "lastReadingAt"),
      predictions: sortDesc(predictions, "createdAt"),
    };
  }

  /** Writes reading + optional alert + optional prediction + batch summary atomically. */
  async saveReading(reading, assessment, prediction) {
    const { F } = this;
    const org = this.profile.orgId;
    const b = F.writeBatch(this.db);
    const readingRef = F.doc(F.collection(this.db, "readings"));
    const recordedAt = F.Timestamp.fromDate(reading.recordedAt);
    let predictionRef = null;
    if (prediction) {
      predictionRef = F.doc(F.collection(this.db, "model_predictions"));
      b.set(predictionRef, stripUndefined({
        ...predictionDoc(prediction), orgId: org, createdBy: this.user.uid, createdByEmail: this.user.email,
        readingId: readingRef.id, batchId: reading.batchId, createdAt: F.serverTimestamp(),
      }));
    }
    b.set(readingRef, stripUndefined({
      ...reading, orgId: org, createdBy: this.user.uid, createdByEmail: this.user.email,
      recordedAt, createdAt: F.serverTimestamp(),
      status: assessment.status, deviation: assessment.deviation, reasons: assessment.reasons,
      rangeMin: assessment.range.min, rangeMax: assessment.range.max, usesDemoDefaults: assessment.usesDemoDefaults,
      predictionId: predictionRef ? predictionRef.id : null,
      mlPrediction: prediction ? prediction.prediction : null,
    }));
    if (assessment.status !== "normal") {
      b.set(F.doc(F.collection(this.db, "alerts")), alertDoc(reading, assessment, readingRef.id, org, recordedAt, F.serverTimestamp()));
    }
    const key = batchKey(reading.batchId);
    b.set(this.ref("batches", `${org}__${key}`), {
      orgId: org, batchId: reading.batchId, batchKey: key,
      productKey: reading.productKey, productName: reading.productName, category: reading.category,
      location: reading.location, lastReadingAt: recordedAt, lastStatus: assessment.status,
      lastTemperature: reading.temperature, readingCount: F.increment(1), updatedAt: F.serverTimestamp(),
    }, { merge: true });
    await b.commit();
    return readingRef.id;
  }

  async savePrediction(prediction) {
    const { F } = this;
    const ref = await F.addDoc(F.collection(this.db, "model_predictions"), stripUndefined({
      ...predictionDoc(prediction), orgId: this.profile.orgId, createdBy: this.user.uid,
      createdByEmail: this.user.email, readingId: null, batchId: null, createdAt: F.serverTimestamp(),
    }));
    return ref.id;
  }

  async acknowledgeAlert(id, note) {
    const { F } = this;
    await F.updateDoc(this.ref("alerts", id), {
      acknowledged: true, acknowledgedBy: this.user.uid, acknowledgedByEmail: this.user.email,
      acknowledgedAt: F.serverTimestamp(), ackNote: (note || "").slice(0, 500),
    });
  }

  async deleteReading(id) { await this.F.deleteDoc(this.ref("readings", id)); }

  async saveProduct(p) {
    const { F } = this;
    const data = { ...cleanProduct(p), orgId: this.profile.orgId, updatedAt: F.serverTimestamp() };
    if (p.id) { await F.setDoc(this.ref("products", p.id), data); return p.id; }
    const ref = await F.addDoc(F.collection(this.db, "products"), data);
    return ref.id;
  }

  async deleteProduct(id) { await this.F.deleteDoc(this.ref("products", id)); }

  async updateOrg(patch) {
    await this.F.updateDoc(this.ref("organizations", this.profile.orgId), patch);
    return this.loadOrg();
  }

  async listUsers() {
    const users = await this.list("users");
    return users.sort((a, b) => (a.email || "").localeCompare(b.email || ""));
  }

  async updateUser(uid, patch) {
    await this.F.updateDoc(this.ref("users", uid), { ...patch, updatedAt: this.F.serverTimestamp() });
  }

  async listInvites() { return this.list("invites"); }

  async createInvite(email, role) {
    const e = email.trim().toLowerCase();
    await this.F.setDoc(this.ref("invites", e), {
      email: e, role, orgId: this.profile.orgId, orgName: this.org?.name || "",
      invitedBy: this.user.uid, createdAt: this.F.serverTimestamp(),
    });
  }

  async deleteInvite(email) { await this.F.deleteDoc(this.ref("invites", email)); }
}

/* ======================================================================
   Demo (in-memory, nothing saved)
   ====================================================================== */
let demoSeq = 1;
const nid = () => `demo-${Date.now().toString(36)}-${(demoSeq++).toString(36)}`;

class DemoStore {
  constructor() {
    this.mode = "demo";
    this.user = { uid: "demo-user", email: "demo@coldguard.local", displayName: "Demo Admin" };
    this.profile = { uid: "demo-user", email: this.user.email, displayName: "Demo Admin", orgId: "demo-org", role: "admin", active: true };
    this.org = { id: "demo-org", name: "Demo Organization", locations: ["Cold Room A", "Freezer 1", "Pharmacy Fridge", "Dispatch Bay"], settings: { timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" } };
    this.data = { products: [], readings: [], alerts: [], batches: [], predictions: [], users: [{ ...this.profile }], invites: [] };
  }
  async loadProfile() { return this.profile; }
  async loadOrg() { return this.org; }
  seedProducts(defaults) {
    if (!this.data.products.length) this.data.products = defaults.map((p) => ({ ...cleanProduct(p), id: nid(), orgId: "demo-org" }));
  }
  async loadAll() {
    const d = this.data;
    return {
      products: [...d.products],
      readings: sortDesc([...d.readings], "recordedAt"),
      alerts: sortDesc([...d.alerts], "createdAt"),
      batches: sortDesc([...d.batches], "lastReadingAt"),
      predictions: sortDesc([...d.predictions], "createdAt"),
    };
  }
  async saveReading(reading, assessment, prediction) {
    const now = new Date();
    const id = nid();
    let predictionId = null;
    if (prediction) {
      predictionId = nid();
      this.data.predictions.push({ ...predictionDoc(prediction), id: predictionId, orgId: "demo-org", readingId: id, batchId: reading.batchId, createdBy: "demo-user", createdByEmail: this.user.email, createdAt: now });
    }
    this.data.readings.push({
      ...reading, id, orgId: "demo-org", createdBy: "demo-user", createdByEmail: this.user.email, createdAt: now,
      status: assessment.status, deviation: assessment.deviation, reasons: assessment.reasons,
      rangeMin: assessment.range.min, rangeMax: assessment.range.max, usesDemoDefaults: assessment.usesDemoDefaults,
      predictionId, mlPrediction: prediction ? prediction.prediction : null,
    });
    if (assessment.status !== "normal") this.data.alerts.push({ ...alertDoc(reading, assessment, id, "demo-org", reading.recordedAt, now), id: nid() });
    const key = batchKey(reading.batchId);
    let b = this.data.batches.find((x) => x.batchKey === key);
    if (!b) { b = { id: `demo-org__${key}`, orgId: "demo-org", batchId: reading.batchId, batchKey: key, readingCount: 0 }; this.data.batches.push(b); }
    Object.assign(b, { productKey: reading.productKey, productName: reading.productName, category: reading.category, location: reading.location, lastStatus: assessment.status, lastTemperature: reading.temperature, readingCount: b.readingCount + 1 });
    if (!b.lastReadingAt || reading.recordedAt >= b.lastReadingAt) b.lastReadingAt = reading.recordedAt;
    return id;
  }
  async savePrediction(prediction) {
    const id = nid();
    this.data.predictions.push({ ...predictionDoc(prediction), id, orgId: "demo-org", readingId: null, batchId: null, createdBy: "demo-user", createdByEmail: this.user.email, createdAt: new Date() });
    return id;
  }
  async acknowledgeAlert(id, note) {
    const a = this.data.alerts.find((x) => x.id === id);
    if (a) Object.assign(a, { acknowledged: true, acknowledgedBy: "demo-user", acknowledgedByEmail: this.user.email, acknowledgedAt: new Date(), ackNote: note || "" });
  }
  async deleteReading(id) { this.data.readings = this.data.readings.filter((r) => r.id !== id); }
  async saveProduct(p) {
    const data = { ...cleanProduct(p), orgId: "demo-org" };
    if (p.id) { const i = this.data.products.findIndex((x) => x.id === p.id); this.data.products[i] = { ...data, id: p.id }; return p.id; }
    const id = nid(); this.data.products.push({ ...data, id }); return id;
  }
  async deleteProduct(id) { this.data.products = this.data.products.filter((p) => p.id !== id); }
  async updateOrg(patch) { Object.assign(this.org, patch); return this.org; }
  async listUsers() { return [...this.data.users]; }
  async updateUser() { throw new Error("User management is not available in demo mode."); }
  async listInvites() { return [...this.data.invites]; }
  async createInvite() { throw new Error("Invitations need Firebase. Configure firebase-config.js."); }
  async deleteInvite() {}
}

/* ---------------------------------------------------------------- shapes */
function cleanProduct(p) {
  const n = (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
  return {
    key: String(p.key || p.name || "product").toLowerCase().replace(/[^a-z0-9_]+/g, "_").slice(0, 64),
    name: String(p.name || "").slice(0, 120),
    category: String(p.category || "produce"),
    minTemp: n(p.minTemp),
    maxTemp: n(p.maxTemp),
    criticalDeviation: n(p.criticalDeviation) ?? 2,
    criticalExposureMinutes: n(p.criticalExposureMinutes) ?? 60,
    minHumidity: n(p.minHumidity),
    maxHumidity: n(p.maxHumidity),
    mlFruit: p.mlFruit || null,
    isDemoDefault: !!p.isDemoDefault,
    source: String(p.source || "").slice(0, 300),
  };
}

function predictionDoc(p) {
  return {
    fruit: p.fruit,
    inputs: p.inputs,
    prediction: p.prediction,
    confidence: p.confidence ?? null,
    classProbabilities: p.class_probabilities || null,
    warnings: p.warnings || [],
    modelVersion: p.model?.version || null,
    modelTrainedAt: p.model?.trained_at || null,
  };
}

function alertDoc(reading, assessment, readingId, orgId, recordedAt, createdAt) {
  return {
    orgId, readingId, batchId: reading.batchId, productKey: reading.productKey, productName: reading.productName,
    category: reading.category, location: reading.location, temperature: reading.temperature,
    severity: assessment.status, message: assessment.reasons.join(" "),
    rangeMin: assessment.range.min, rangeMax: assessment.range.max, recordedAt, createdAt,
    acknowledged: false, acknowledgedBy: null, acknowledgedByEmail: null, acknowledgedAt: null, ackNote: "",
  };
}

/* ===== local storage for the prototype: readings survive a reload ===== */
const LOCAL_KEY = "coldguard-local-data-v1";
(function addLocalStorage() {
  const P = DemoStore.prototype;
  P.persist = function () {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify({ data: this.data, org: this.org })); }
    catch (_) { /* storage full or blocked: keep working in memory */ }
  };
  P.restore = function () {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LOCAL_KEY) || "null"); } catch (_) { saved = null; }
    if (!saved || !saved.data) return false;
    for (const k of Object.keys(this.data)) if (Array.isArray(saved.data[k])) this.data[k] = saved.data[k].map(normalise);
    if (saved.org) Object.assign(this.org, saved.org);
    return true;
  };
  P.clearLocal = function () { try { localStorage.removeItem(LOCAL_KEY); } catch (_) {} };
  for (const m of ["saveReading", "savePrediction", "acknowledgeAlert", "deleteReading", "saveProduct", "deleteProduct", "updateOrg"]) {
    const orig = P[m];
    P[m] = async function (...args) { const out = await orig.apply(this, args); this.persist(); return out; };
  }
})();

/* ===== api.js (in-browser) ===== */
/*
 * ColdGuard AI - in-browser "API" (prototype: no server needed).
 * Everything the Python Flask API used to do now runs here:
 *   - demonstration product ranges and the rule-based temperature assessment
 *   - the trained fruit-spoilage Random Forest (exported to model.js)
 *   - CSV report generation with spreadsheet-formula protection
 */
class ApiError extends Error {
  constructor(message, status, fields, code) {
    super(message);
    this.status = status;
    this.fields = fields || null;
    this.code = code || null;
  }
}

function setTokenProvider() { /* no server, nothing to authenticate */ }

/* Python-style "%g" number formatting (4.0 -> "4", 2.5 -> "2.5"). */
const g = (v) => String(parseFloat(Number(v).toPrecision(6)));
const invalid = (fields) => new ApiError(Object.values(fields).join(" "), 400, fields, "validation_error");

/* ------------------------------------------------------------ products */
const COMPLIANCE_NOTE =
  "Temperature status reflects only the configured range. A temperature excursion " +
  "does not by itself prove that a product is spoiled or unsafe, and staying in range " +
  "does not guarantee quality. Follow manufacturer instructions and applicable regulations " +
  "for disposition decisions.";

const CATEGORIES = {
  dairy: "Milk & Dairy",
  vaccine: "Vaccines",
  medicine: "Medicines",
  frozen: "Frozen Food",
  produce: "Fresh Fruits & Vegetables",
};

// key, name, category, min, max, critical deviation (°C), critical exposure (min), humidity range, ML fruit
const DEFAULTS = [
  ["milk", "Milk (fresh, pasteurised)", "dairy", 0, 4, 3, 120, null, null],
  ["dairy_products", "Dairy products (cheese, yoghurt)", "dairy", 0, 5, 3, 120, null, null],
  ["vaccines_2_8", "Vaccines (refrigerated 2–8 °C)", "vaccine", 2, 8, 2, 30, null, null],
  ["medicines_cold", "Medicines (cold chain 2–8 °C)", "medicine", 2, 8, 2, 60, null, null],
  ["medicines_crt", "Medicines (controlled room temp.)", "medicine", 15, 25, 5, 240, null, null],
  ["frozen_food", "Frozen food", "frozen", -25, -18, 6, 60, null, null],
  ["produce_general", "Fresh produce (general)", "produce", 2, 12, 4, 240, [80, 95], null],
  ["banana", "Banana", "produce", 13, 15, 3, 240, [85, 95], "Banana"],
  ["orange", "Orange", "produce", 3, 9, 4, 240, [85, 95], "Orange"],
  ["pineapple", "Pineapple", "produce", 7, 13, 4, 240, [85, 95], "Pineapple"],
  ["tomato", "Tomato", "produce", 10, 13, 4, 240, [85, 95], "Tomato"],
];

function defaultProducts() {
  return DEFAULTS.map(([key, name, cat, tmin, tmax, dev, mins, hum, fruit]) => ({
    key, name, category: cat, categoryName: CATEGORIES[cat],
    minTemp: tmin, maxTemp: tmax, criticalDeviation: dev, criticalExposureMinutes: mins,
    minHumidity: hum ? hum[0] : null, maxHumidity: hum ? hum[1] : null,
    mlFruit: fruit, isDemoDefault: true,
    source: "Demonstration default - replace with manufacturer / regulatory values.",
  }));
}

/* ------------------------------------------------------------ assessment */
function readNum(data, key, errors, { required = true, lo = null, hi = null, label = key } = {}) {
  const raw = data[key];
  if (raw === null || raw === undefined || (typeof raw === "string" && raw.trim() === "")) {
    if (required) errors[key] = `${label} is required.`;
    return null;
  }
  if (typeof raw === "boolean") { errors[key] = `${label} must be a number.`; return null; }
  const v = Number(raw);
  if (Number.isNaN(v)) { errors[key] = `${label} must be a number.`; return null; }
  if (!Number.isFinite(v)) { errors[key] = `${label} must be a finite number.`; return null; }
  if (lo !== null && v < lo) errors[key] = `${label} must be ≥ ${lo}.`;
  else if (hi !== null && v > hi) errors[key] = `${label} must be ≤ ${hi}.`;
  return v;
}

function validateProduct(p) {
  if (!p || typeof p !== "object") throw invalid({ product: "Product configuration must be an object." });
  const e = {};
  const tmin = readNum(p, "minTemp", e, { lo: -90, hi: 60, label: "Minimum temperature" });
  const tmax = readNum(p, "maxTemp", e, { lo: -90, hi: 60, label: "Maximum temperature" });
  const dev = readNum(p, "criticalDeviation", e, { required: false, lo: 0.1, hi: 50, label: "Critical deviation" });
  const mins = readNum(p, "criticalExposureMinutes", e, { required: false, lo: 1, hi: 100000, label: "Critical exposure" });
  const hmin = readNum(p, "minHumidity", e, { required: false, lo: 0, hi: 100, label: "Minimum humidity" });
  const hmax = readNum(p, "maxHumidity", e, { required: false, lo: 0, hi: 100, label: "Maximum humidity" });
  if (tmin !== null && tmax !== null && tmin >= tmax) e.maxTemp = "Maximum temperature must be greater than minimum.";
  if (hmin !== null && hmax !== null && hmin >= hmax) e.maxHumidity = "Maximum humidity must be greater than minimum.";
  if (Object.keys(e).length) throw invalid(e);
  return {
    minTemp: tmin, maxTemp: tmax,
    criticalDeviation: dev ?? 2, criticalExposureMinutes: mins ?? 60,
    minHumidity: hmin, maxHumidity: hmax, isDemoDefault: Boolean(p.isDemoDefault),
  };
}

function assessReading(productIn, reading) {
  const product = validateProduct(productIn);
  const e = {};
  const t = readNum(reading, "temperature", e, { lo: -90, hi: 80, label: "Temperature" });
  const h = readNum(reading, "humidity", e, { required: false, lo: 0, hi: 100, label: "Humidity" });
  const minutes = readNum(reading, "exposureMinutes", e, { required: false, lo: 0, hi: 100000, label: "Exposure duration" }) || 0;
  if (Object.keys(e).length) throw invalid(e);

  const { minTemp: tmin, maxTemp: tmax } = product;
  const reasons = [];
  const notes = [];
  let status = "normal";
  let deviation = 0;
  let direction = null;
  const round2 = (v) => Math.round(v * 100) / 100;

  if (t < tmin) { deviation = round2(tmin - t); direction = "below"; }
  else if (t > tmax) { deviation = round2(t - tmax); direction = "above"; }

  if (deviation > 0) {
    const critDev = product.criticalDeviation;
    const critMin = product.criticalExposureMinutes;
    const limit = direction === "below" ? tmin : tmax;
    const msg = `Temperature ${g(t)} °C is ${g(deviation)} °C ${direction} the configured ${direction === "below" ? "minimum" : "maximum"} of ${g(limit)} °C.`;
    if (deviation >= critDev) {
      status = "critical";
      reasons.push(`${msg} Deviation ≥ critical threshold (${g(critDev)} °C).`);
    } else if (minutes >= critMin) {
      status = "critical";
      reasons.push(`${msg} Reported exposure ${g(minutes)} min ≥ critical exposure (${g(critMin)} min).`);
    } else {
      status = "warning";
      reasons.push(msg);
    }
  } else {
    const margin = (tmax - tmin) * 0.1;
    if (t - tmin <= margin || tmax - t <= margin)
      notes.push(`Temperature ${g(t)} °C is within range but close to a limit (${g(tmin)}–${g(tmax)} °C).`);
  }

  if (h !== null && product.minHumidity !== null && product.maxHumidity !== null) {
    if (!(product.minHumidity <= h && h <= product.maxHumidity)) {
      reasons.push(`Humidity ${g(h)}% is outside the configured range ${g(product.minHumidity)}–${g(product.maxHumidity)}%.`);
      if (status === "normal") status = "warning";
    }
  }
  if (status === "normal") reasons.push(`Temperature ${g(t)} °C is within the configured range ${g(tmin)}–${g(tmax)} °C.`);

  const recommended = {
    normal: "No action required. Continue routine monitoring.",
    warning: "Check the storage unit, correct the condition and re-measure soon. Record corrective action.",
    critical: "Quarantine the batch pending review, notify the responsible person and consult the manufacturer's stability guidance before any use.",
  }[status];

  return {
    status, deviation, direction, reasons, notes,
    recommendedAction: recommended,
    range: { min: tmin, max: tmax },
    rules: { criticalDeviation: product.criticalDeviation, criticalExposureMinutes: product.criticalExposureMinutes },
    usesDemoDefaults: product.isDemoDefault,
    complianceNote: COMPLIANCE_NOTE,
  };
}

/* ------------------------------------------------------------ fruit ML model */
const DISCLAIMER =
  "This is a machine-learning prediction from a model trained on a limited fruit " +
  "dataset. It is not a guarantee of food safety or quality. Inspect produce " +
  "and follow your food-safety procedures.";

function model() {
  const m = window.COLDGUARD_MODEL;
  if (!m) throw new ApiError("Model not available: model.js did not load.", 503, null, "model_unavailable");
  return m;
}

/* Average of per-tree leaf class proportions, exactly like scikit-learn's predict_proba. */
function probabilityGood(m, x) {
  const xs = x.map((v) => Math.fround(v)); // scikit-learn trees compare float32 inputs
  let sum = 0;
  for (const [f, th, l, r, v] of m.trees) {
    let n = 0;
    while (f[n] !== -1) n = xs[f[n]] <= th[n] ? l[n] : r[n];
    sum += v[n];
  }
  return sum / m.trees.length;
}

function predictFruit(data) {
  const m = model();
  const metrics = m.metrics;
  const errors = {};
  let fruit = String(data.fruit ?? "").trim();
  if (!fruit) errors.fruit = "Fruit type is required.";
  const fields = { temperature: ["Temperature", -50, 80], humidity: ["Humidity", 0, 100], light: ["Light", 0, 200000], co2: ["CO2", 0, 100000] };
  const values = {};
  for (const [key, [label, lo, hi]] of Object.entries(fields)) {
    const raw = data[key];
    if (raw === null || raw === undefined || raw === "" || typeof raw === "boolean") { errors[key] = `${label} is required for the fruit model.`; continue; }
    const v = Number(raw);
    if (Number.isNaN(v)) { errors[key] = `${label} must be a number.`; continue; }
    if (!(v >= lo && v <= hi)) { errors[key] = `${label} must be between ${lo} and ${hi}.`; continue; }
    values[key] = v;
  }
  if (fruit) {
    fruit = fruit.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
    if (!metrics.known_fruits.includes(fruit))
      errors.fruit = `Unsupported fruit '${fruit}'. The model was trained on: ${metrics.known_fruits.join(", ")}.`;
  }
  if (Object.keys(errors).length) throw invalid(errors);

  const x = m.features.map((name) => (name.startsWith("fruit_") ? (name === `fruit_${fruit}` ? 1 : 0) : values[name]));
  const pGood = probabilityGood(m, x);
  const probs = { Bad: Math.round((1 - pGood) * 1e4) / 1e4, Good: Math.round(pGood * 1e4) / 1e4 };
  const prediction = pGood > 1 - pGood ? "Good" : "Bad";

  const ranges = (metrics.dataset?.feature_ranges_by_fruit || {})[fruit] || {};
  const labels = { temperature: ["Temperature", "°C"], humidity: ["Humidity", "%"], light: ["Light", ""], co2: ["CO2", " ppm"] };
  const warnings = [];
  for (const [key, [name, unit]] of Object.entries(labels)) {
    const r = ranges[key];
    if (!r) continue;
    const v = values[key];
    if (v < r.min || v > r.max)
      warnings.push(`${name} ${g(v)}${unit} is outside the training data range for ${fruit} (${g(r.min)}–${g(r.max)}${unit}). The prediction is an extrapolation and is less reliable.`);
  }

  return {
    fruit,
    inputs: values,
    prediction,
    confidence: probs[prediction],
    class_probabilities: probs,
    confidence_note: metrics.probability_note,
    warnings,
    model: {
      name: metrics.model_name,
      version: metrics.model_version,
      trained_at: metrics.trained_at,
      test_accuracy: metrics.test_metrics?.accuracy,
    },
    disclaimer: DISCLAIMER,
  };
}

/* ------------------------------------------------------------ CSV reports */
const REPORT_TYPES = {
  readings: "Reading history report",
  batch: "Batch report",
  alerts: "Alert report",
  predictions: "Fruit ML prediction report",
};

function safeCell(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : g(value);
  let s = String(value).replace(/\0/g, "");
  // Neutralise spreadsheet formulas (CSV injection) - but keep negative numbers.
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return s.slice(0, 2000);
}

const csvField = (s) => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const csvRow = (cells) => cells.map(csvField).join(",");

function buildCsv({ type, columns, rows, meta = {} }) {
  if (!REPORT_TYPES[type]) throw new ApiError(`Unknown report type. Use one of: ${Object.keys(REPORT_TYPES).join(", ")}.`, 400);
  if (!Array.isArray(columns) || !columns.length) throw new ApiError("columns must be a non-empty list.", 400);
  const keys = columns.map((c) => String(c.key));
  const lines = [csvRow([safeCell(`ColdGuard AI - ${REPORT_TYPES[type]}`)])];
  if (meta.organization) lines.push(csvRow([safeCell(`Organization: ${meta.organization}`)]));
  if (meta.filter) lines.push(csvRow([safeCell(`Filter: ${meta.filter}`)]));
  lines.push(csvRow([`Generated (UTC): ${new Date().toISOString().slice(0, 19).replace("T", " ")}`]));
  lines.push(csvRow([`Rows: ${rows.length}`]));
  lines.push("");
  lines.push(csvRow(columns.map((c) => safeCell(c.label || c.key))));
  for (const r of rows) lines.push(csvRow(keys.map((k) => safeCell(r[k]))));
  if (["readings", "batch", "alerts"].includes(type)) {
    lines.push("");
    lines.push(csvRow(["Note: statuses reflect configured temperature ranges only and do not by themselves prove spoilage. Follow manufacturer instructions and applicable regulations."]));
  }
  if (type === "predictions") {
    lines.push("");
    lines.push(csvRow(["Note: fruit predictions are machine-learning estimates from a limited dataset, not food-safety guarantees."]));
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}

/* ------------------------------------------------------------ public interface */
const run = (fn) => new Promise((resolve, reject) => { try { resolve(fn()); } catch (e) { reject(e); } });

const api = {
  health: () => run(() => ({ ok: true, service: "ColdGuard AI", model: { loaded: Boolean(window.COLDGUARD_MODEL) } })),
  products: () => run(() => ({ ok: true, categories: CATEGORIES, products: defaultProducts(), complianceNote: COMPLIANCE_NOTE })),
  assess: (product, reading) => run(() => ({ ok: true, assessment: assessReading(product, reading || {}) })),
  predictFruit: (payload) => run(() => ({ ok: true, result: predictFruit(payload || {}) })),
  modelMetrics: () => run(() => ({ ok: true, metrics: model().metrics })),
  csv: (payload) => run(() => new Blob([buildCsv(payload)], { type: "text/csv;charset=utf-8" })),
};

/* ===== reports.js ===== */
/* CSV and PDF (jsPDF) report exports, both generated in the browser. */

const fmt = (d) => (d instanceof Date && !isNaN(d) ? d.toLocaleString() : "");
const num = (v, dp = 1) => (typeof v === "number" && isFinite(v) ? Number(v.toFixed(dp)) : "");

const COLUMNS = {
  readings: [
    { key: "recordedAt", label: "Recorded at" },
    { key: "batchId", label: "Batch ID" },
    { key: "productName", label: "Product" },
    { key: "category", label: "Category" },
    { key: "fruit", label: "Fruit type" },
    { key: "location", label: "Location" },
    { key: "temperature", label: "Temp (°C)" },
    { key: "humidity", label: "Humidity (%)" },
    { key: "co2", label: "CO2 (ppm)" },
    { key: "light", label: "Light" },
    { key: "exposureMinutes", label: "Exposure (min)" },
    { key: "range", label: "Configured range (°C)" },
    { key: "status", label: "Status" },
    { key: "mlPrediction", label: "Fruit ML prediction" },
    { key: "createdByEmail", label: "Recorded by" },
    { key: "notes", label: "Notes" },
  ],
  alerts: [
    { key: "createdAt", label: "Raised at" },
    { key: "recordedAt", label: "Reading time" },
    { key: "severity", label: "Severity" },
    { key: "batchId", label: "Batch ID" },
    { key: "productName", label: "Product" },
    { key: "location", label: "Location" },
    { key: "temperature", label: "Temp (°C)" },
    { key: "range", label: "Configured range (°C)" },
    { key: "message", label: "Details" },
    { key: "acknowledged", label: "Acknowledged" },
    { key: "acknowledgedByEmail", label: "Acknowledged by" },
    { key: "acknowledgedAt", label: "Acknowledged at" },
    { key: "ackNote", label: "Acknowledgement note" },
  ],
  predictions: [
    { key: "createdAt", label: "Predicted at" },
    { key: "fruit", label: "Fruit" },
    { key: "temperature", label: "Temp (°C)" },
    { key: "humidity", label: "Humidity (%)" },
    { key: "light", label: "Light" },
    { key: "co2", label: "CO2 (ppm)" },
    { key: "prediction", label: "Prediction" },
    { key: "confidence", label: "Model confidence" },
    { key: "batchId", label: "Batch ID" },
    { key: "createdByEmail", label: "By" },
  ],
};
COLUMNS.batch = COLUMNS.readings;

function toRows(type, records) {
  if (type === "readings" || type === "batch") {
    return records.map((r) => ({
      ...r,
      recordedAt: fmt(r.recordedAt),
      temperature: num(r.temperature),
      humidity: num(r.humidity),
      co2: num(r.co2, 0),
      light: num(r.light, 2),
      exposureMinutes: num(r.exposureMinutes, 0),
      range: r.rangeMin != null ? `${r.rangeMin} to ${r.rangeMax}` : "",
      mlPrediction: r.mlPrediction || "",
      fruit: r.fruit || "",
    }));
  }
  if (type === "alerts") {
    return records.map((a) => ({
      ...a,
      createdAt: fmt(a.createdAt),
      recordedAt: fmt(a.recordedAt),
      acknowledgedAt: fmt(a.acknowledgedAt),
      temperature: num(a.temperature),
      range: a.rangeMin != null ? `${a.rangeMin} to ${a.rangeMax}` : "",
      acknowledged: !!a.acknowledged,
    }));
  }
  return records.map((p) => ({
    ...p,
    createdAt: fmt(p.createdAt),
    temperature: num(p.inputs?.temperature),
    humidity: num(p.inputs?.humidity),
    light: num(p.inputs?.light, 2),
    co2: num(p.inputs?.co2, 0),
    confidence: typeof p.confidence === "number" ? `${(p.confidence * 100).toFixed(1)}%` : "",
    batchId: p.batchId || "",
  }));
}

function save(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");

async function exportCsv(type, records, meta = {}, name) {
  const filename = `${name || `coldguard_${type}`}_${stamp()}`;
  const blob = await api.csv({ type, columns: COLUMNS[type], rows: toRows(type, records), meta, filename });
  save(blob, `${filename}.csv`);
}

function exportPdf(type, records, meta = {}, name) {
  const jspdf = window.jspdf;
  if (!jspdf || !jspdf.jsPDF) throw new Error("PDF library failed to load (check your internet connection).");
  const doc = new jspdf.jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  if (typeof doc.autoTable !== "function") throw new Error("PDF table plugin failed to load.");
  const W = doc.internal.pageSize.getWidth();
  const titles = { readings: "Reading history report", batch: "Batch report", alerts: "Alert report", predictions: "Fruit ML prediction report" };

  // Header band
  doc.setFillColor(11, 27, 54);
  doc.rect(0, 0, W, 64, "F");
  doc.setFillColor(20, 184, 166);
  doc.rect(0, 64, W, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("ColdGuard AI", 36, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(titles[type] || "Report", 36, 48);
  doc.setFontSize(9);
  doc.text(`Generated ${new Date().toLocaleString()}`, W - 36, 30, { align: "right" });
  if (meta.organization) doc.text(`Organization: ${meta.organization}`, W - 36, 44, { align: "right" });

  let y = 88;
  doc.setTextColor(15, 31, 58);
  doc.setFontSize(10);
  const lines = [];
  if (meta.filter) lines.push(`Filter: ${meta.filter}`);
  if (meta.summary) lines.push(...meta.summary);
  lines.push(`Records: ${records.length}`);
  for (const l of lines) { doc.text(String(l), 36, y); y += 14; }

  const cols = (meta.pdfColumns || COLUMNS[type]).filter((c) => c.key !== "notes" || type === "batch");
  const rows = toRows(type, records).map((r) => cols.map((c) => {
    const v = r[c.key];
    return v === true ? "Yes" : v === false ? "No" : v == null ? "" : String(v);
  }));
  doc.autoTable({
    startY: y + 4,
    head: [cols.map((c) => c.label)],
    body: rows,
    styles: { fontSize: 7.5, cellPadding: 4, overflow: "linebreak" },
    headStyles: { fillColor: [16, 42, 82], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [246, 249, 253] },
    margin: { left: 36, right: 36 },
    didParseCell(data) {
      if (data.section !== "body") return;
      const key = cols[data.column.index].key;
      const v = String(data.cell.raw || "").toLowerCase();
      if (key === "status" || key === "severity" || key === "prediction") {
        if (v === "critical" || v === "bad") data.cell.styles.textColor = [185, 28, 28];
        else if (v === "warning") data.cell.styles.textColor = [180, 83, 9];
        else if (v === "normal" || v === "good") data.cell.styles.textColor = [4, 120, 87];
        data.cell.styles.fontStyle = "bold";
      }
    },
    didDrawPage() {
      const H = doc.internal.pageSize.getHeight();
      doc.setFontSize(7.5);
      doc.setTextColor(110, 120, 140);
      const note = type === "predictions"
        ? "Fruit predictions are machine-learning estimates from a limited dataset, not food-safety guarantees."
        : "Statuses reflect configured temperature ranges only; an excursion does not by itself prove spoilage. Follow manufacturer instructions and applicable regulations.";
      doc.text(note, 36, H - 18);
      doc.text(`Page ${doc.internal.getNumberOfPages()}`, W - 36, H - 18, { align: "right" });
    },
  });
  doc.save(`${name || `coldguard_${type}`}_${stamp()}.pdf`);
}

/* ===== fixes.js ===== */
/*
 * "How to get back to normal" - concrete corrective steps for a warning / critical reading.
 * Uses the reading's own range (rangeMin / rangeMax) and the product's humidity range.
 * General cold-chain good practice only: always follow the manufacturer's instructions and your SOPs.
 */
const fix1 = (v) => String(Math.round(v * 10) / 10);

function productFor(r) {
  return (S.products || []).find((p) => (r.productId && p.id === r.productId) || p.key === r.productKey) || null;
}

/* How to physically correct the temperature, by product type and direction. */
function tempHowTo(cat, key, dir) {
  const fridge = {
    above: [
      "Check the fridge door is fully closed and the door seal is not damaged.",
      "Turn the thermostat a little colder and keep the door closed while it cools.",
      "Do not overload shelves - leave space so cold air can circulate.",
    ],
    below: [
      "Turn the thermostat a little warmer.",
      "Move stock away from the cooling plate / back wall and air vents, where it is coldest.",
    ],
  };
  const tips = {
    dairy: fridge,
    vaccine: {
      above: [...fridge.above, "If it does not cool down within 30 minutes, move the vaccines to a working backup vaccine fridge."],
      below: [...fridge.below, "Never let vaccines freeze: check the freeze indicator and do not use vaccines that have frozen until they are reviewed."],
    },
    medicine: key === "medicines_crt"
      ? {
          above: ["Move the stock to a cooler, air-conditioned area away from sunlight, windows and heat sources.", "Switch on the air conditioning or ventilation for that room."],
          below: ["Move the stock away from cold walls, doors or AC outlets to a room-temperature area."],
        }
      : {
          above: [...fridge.above, "If it does not cool down within 30 minutes, move the medicines to a backup pharmacy fridge."],
          below: [...fridge.below, "Do not let medicines freeze - check them for ice or changes in appearance."],
        },
    frozen: {
      above: [
        "Keep the freezer door closed and check the door seal.",
        "Check the compressor is running; defrost the freezer if there is heavy ice build-up.",
        "If it stays too warm, move the food to a working backup freezer.",
      ],
      below: ["Turn the freezer setpoint slightly warmer - it is colder than needed."],
    },
    produce: {
      above: [
        "Move the produce into the cold room or lower the cold-room setpoint.",
        "Shorten time on the dispatch bay / loading area and keep it out of direct sun.",
      ],
      below: [
        "Move the produce out of the coldest zone or raise the setpoint - too cold causes chilling injury.",
        "Keep it away from cooling fans and the evaporator.",
      ],
    },
  };
  return ((tips[cat] || fridge)[dir]) || [];
}

/* Returns { title, steps[] } or null when the reading is already normal. */
function fixPlan(r) {
  if (!r || r.status === "normal" || typeof r.temperature !== "number") return null;
  const product = productFor(r);
  const min = Number(r.rangeMin), max = Number(r.rangeMax);
  const target = (min + max) / 2;
  const t = r.temperature;
  const steps = [];

  if (t > max) {
    steps.push(`Cool it down by at least ${fix1(t - max)} °C: bring it from ${fix1(t)} °C to ${fix1(max)} °C or lower (aim for about ${fix1(target)} °C).`);
    steps.push(...tempHowTo(r.category, r.productKey, "above"));
  } else if (t < min) {
    steps.push(`Warm it up by at least ${fix1(min - t)} °C: bring it from ${fix1(t)} °C to ${fix1(min)} °C or higher (aim for about ${fix1(target)} °C).`);
    steps.push(...tempHowTo(r.category, r.productKey, "below"));
  }

  const hMin = product?.minHumidity, hMax = product?.maxHumidity;
  if (typeof r.humidity === "number" && typeof hMin === "number" && typeof hMax === "number") {
    if (r.humidity < hMin)
      steps.push(`Raise humidity from ${fix1(r.humidity)}% to ${hMin}–${hMax}%: use the humidifier or misting, or cover the produce to stop it drying out.`);
    else if (r.humidity > hMax)
      steps.push(`Lower humidity from ${fix1(r.humidity)}% to ${hMin}–${hMax}%: improve ventilation, remove standing water or use a dehumidifier.`);
  }

  if (r.status === "critical")
    steps.push("Quarantine the batch: label it \"Do not use\" and tell the responsible person. Check the manufacturer's stability guidance before any use.");
  steps.push(`Re-measure in about 30 minutes and add a new reading for batch ${r.batchId}. When it is between ${fix1(min)} and ${fix1(max)} °C the batch shows Normal again.`);
  steps.push("Acknowledge the alert and write what you did as the corrective action.");

  const title = t > max ? `Too warm by ${fix1(t - max)} °C` : t < min ? `Too cold by ${fix1(min - t)} °C` : "Humidity out of range";
  return { title, steps };
}

function fixStepsHtml(plan) {
  if (!plan) return "";
  return `<ol class="fix-steps">${plan.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
}

/* Dashboard card: every batch whose LATEST reading is not normal, with its steps. */
function actionPlanCard() {
  const sev = { critical: 0, warning: 1 };
  const todo = batchSummaries().filter((b) => b.last.status !== "normal")
    .sort((a, b) => sev[a.last.status] - sev[b.last.status] || b.last.recordedAt - a.last.recordedAt);
  const openAlerts = S.alerts.filter((a) => !a.acknowledged).length;
  if (!todo.length) {
    return `<div class="card mt"><div class="card-head"><div><h3>How to make everything normal</h3><div class="sub">Action plan</div></div></div>
      <div class="card-body">${emptyState(openAlerts
        ? `Every batch's latest reading is normal. ${openAlerts} older alert${openAlerts === 1 ? "" : "s"} still need acknowledging.`
        : "Everything is normal. Keep taking routine readings.", "check")}
      ${openAlerts ? '<div style="text-align:center"><a class="btn btn-primary btn-sm" href="#/alerts">Acknowledge alerts</a></div>' : ""}</div></div>`;
  }
  return `<div class="card mt"><div class="card-head"><div><h3>How to make everything normal</h3>
      <div class="sub">${todo.length} batch${todo.length === 1 ? " needs" : "es need"} action · then acknowledge ${openAlerts} open alert${openAlerts === 1 ? "" : "s"}</div></div>
      <a class="btn btn-ghost btn-sm" href="#/alerts">Alerts</a></div>
    <div class="card-body flush"><ul class="list">${todo.map((b) => {
      const r = b.last;
      const plan = fixPlan(r);
      return `<li><div class="dot-ico ${esc(r.status)}">${icon("alert")}</div>
        <div class="grow"><div class="title"><a class="mono" href="#/batches?id=${encodeURIComponent(b.batchId)}">${esc(b.batchId)}</a> · ${esc(r.productName)} — ${esc(plan.title)}</div>
          <div class="meta">Latest ${fmtNum(r.temperature, 1, " °C")} (range ${esc(r.rangeMin)}–${esc(r.rangeMax)} °C) · ${esc(r.location || "")} · ${fmtDT(r.recordedAt)}</div>
          ${fixStepsHtml(plan)}</div>
        <div>${badge(r.status)}</div></li>`;
    }).join("")}</ul></div></div>`;
}

/* ===== sample-data.js ===== */
/*
 * SAMPLE DATA - built into the code. Loaded automatically the first time the app opens
 * (and again after "Reset local data"). Edit, add or remove rows here to change it.
 *
 * Each row: [product key, batch ID, location, temperature °C, humidity %, exposure minutes, hours ago, note]
 *   product keys: milk, dairy_products, vaccines_2_8, medicines_cold, medicines_crt, frozen_food,
 *                 produce_general, banana, orange, pineapple, tomato
 * Fruit rows (banana, orange, pineapple, tomato) also get a CO2 (ppm) and light value for the ML model.
 */
const SAMPLE_READINGS = [
  // Milk - Cold Room A (range 0-4 °C): one warm spell, then back to normal
  ["milk", "MILK-2026-0412", "Cold Room A", 3.1, 62, 15, 140, "Morning check"],
  ["milk", "MILK-2026-0412", "Cold Room A", 3.6, 64, 15, 116, "Routine"],
  ["milk", "MILK-2026-0412", "Cold Room A", 4.8, 66, 25, 92, "Door left open during delivery"],
  ["milk", "MILK-2026-0412", "Cold Room A", 3.9, 63, 15, 68, "Door closed, re-measured"],
  ["milk", "MILK-2026-0412", "Cold Room A", 3.2, 61, 10, 20, "Routine"],
  ["milk", "MILK-2026-0412", "Cold Room A", 2.9, 60, 10, 3, "Routine"],

  // Cheese & yoghurt - Cold Room A (0-5 °C): all normal
  ["dairy_products", "CHS-2026-0108", "Cold Room A", 2.8, 70, 10, 130, "Routine"],
  ["dairy_products", "CHS-2026-0108", "Cold Room A", 3.4, 71, 10, 82, "Routine"],
  ["dairy_products", "CHS-2026-0108", "Cold Room A", 4.1, 69, 15, 30, "Routine"],
  ["dairy_products", "CHS-2026-0108", "Cold Room A", 3.6, 70, 10, 6, "Routine"],

  // Vaccines - Pharmacy Fridge (2-8 °C): power cut caused a critical excursion, now fixed
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 4.6, 45, 5, 150, "Routine"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 5.2, 46, 5, 120, "Routine"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 8.9, 48, 20, 96, "Fridge alarm after short power cut"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 10.6, 50, 45, 94, "Power still off - vaccines moved to backup fridge"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 5.8, 46, 5, 70, "Power restored, re-measured"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 4.9, 45, 5, 22, "Routine"],
  ["vaccines_2_8", "VAC-2026-0731", "Pharmacy Fridge", 5.0, 45, 5, 2, "Routine"],

  // Cold-chain medicines - Pharmacy Fridge (2-8 °C): slowly warming, latest reading is a warning
  ["medicines_cold", "MED-2026-0215", "Pharmacy Fridge", 4.2, 44, 5, 110, "Routine"],
  ["medicines_cold", "MED-2026-0215", "Pharmacy Fridge", 5.6, 45, 5, 74, "Routine"],
  ["medicines_cold", "MED-2026-0215", "Pharmacy Fridge", 7.4, 46, 10, 26, "Fridge overloaded after stock delivery"],
  ["medicines_cold", "MED-2026-0215", "Pharmacy Fridge", 8.7, 47, 20, 1, "Still warm - needs action"],

  // Room-temperature medicines - Dispatch Bay (15-25 °C)
  ["medicines_crt", "MED-2026-0322", "Dispatch Bay", 21.5, 50, 30, 100, "Routine"],
  ["medicines_crt", "MED-2026-0322", "Dispatch Bay", 24.1, 52, 30, 50, "Afternoon sun on the bay"],
  ["medicines_crt", "MED-2026-0322", "Dispatch Bay", 22.4, 50, 30, 8, "Blinds closed"],

  // Frozen food - Freezer 1 (-25 to -18 °C): freezer warming, latest reading is critical
  ["frozen_food", "FRZ-2026-0922", "Freezer 1", -20.4, 40, 10, 144, "Routine"],
  ["frozen_food", "FRZ-2026-0922", "Freezer 1", -19.6, 41, 10, 96, "Routine"],
  ["frozen_food", "FRZ-2026-0922", "Freezer 1", -18.4, 42, 15, 48, "Ice build-up on the coil"],
  ["frozen_food", "FRZ-2026-0922", "Freezer 1", -15.2, 44, 70, 4, "Freezer struggling - needs defrost"],

  // Fresh produce (general) - Cold Room A (2-12 °C, 80-95 % humidity)
  ["produce_general", "VEG-2026-1103", "Cold Room A", 6.5, 88, 10, 72, "Leafy greens"],
  ["produce_general", "VEG-2026-1103", "Cold Room A", 7.2, 76, 10, 12, "Air dry - humidity low"],

  // Banana - Dispatch Bay (13-15 °C): left in the heat, critical
  ["banana", "BAN-2026-0503", "Dispatch Bay", 14.2, 90, 15, 120, "Arrived from supplier"],
  ["banana", "BAN-2026-0503", "Dispatch Bay", 16.8, 89, 40, 60, "Bay getting warm"],
  ["banana", "BAN-2026-0503", "Dispatch Bay", 24.5, 88, 120, 5, "Left on the bay overnight"],

  // Orange - Cold Room A (3-9 °C): all normal
  ["orange", "ORG-2026-0808", "Cold Room A", 5.5, 90, 10, 100, "Routine"],
  ["orange", "ORG-2026-0808", "Cold Room A", 6.2, 91, 10, 52, "Routine"],
  ["orange", "ORG-2026-0808", "Cold Room A", 7.0, 90, 10, 9, "Routine"],

  // Pineapple - Cold Room A (7-13 °C): slightly warm, warning
  ["pineapple", "PIN-2026-0602", "Cold Room A", 9.0, 88, 10, 90, "Routine"],
  ["pineapple", "PIN-2026-0602", "Cold Room A", 11.8, 87, 10, 40, "Routine"],
  ["pineapple", "PIN-2026-0602", "Cold Room A", 14.2, 86, 30, 7, "Near the door"],

  // Tomato - Cold Room A (10-13 °C)
  ["tomato", "TOM-2026-1111", "Cold Room A", 11.0, 90, 10, 80, "Routine"],
  ["tomato", "TOM-2026-1111", "Cold Room A", 12.2, 91, 10, 36, "Routine"],
  ["tomato", "TOM-2026-1111", "Cold Room A", 11.6, 90, 10, 10, "Routine"],
];

/* CO2 (ppm) and light values used for the fruit rows above (needed by the ML model). */
const SAMPLE_FRUIT_AIR = { banana: [380, 12.5], orange: [345, 6.2], pineapple: [360, 9.8], tomato: [350, 10.4] };

async function seedDemo(ev) {
  if (S.store.mode !== "demo") return;
  const btn = ev && ev.currentTarget;
  if (btn) busy(btn, true, "Adding…");
  let made = 0;
  try {
    for (const [key, batchId, location, temperature, humidity, exposureMinutes, hoursAgo, notes] of SAMPLE_READINGS) {
      const product = S.products.find((p) => p.key === key);
      if (!product) continue;
      const air = product.mlFruit ? SAMPLE_FRUIT_AIR[key] : null;
      const reading = {
        category: product.category, productKey: product.key, productName: product.name, productId: product.id,
        fruit: product.mlFruit || null, batchId, temperature, humidity,
        co2: air ? air[0] : null, light: air ? air[1] : null,
        exposureMinutes, location, recordedAt: new Date(Date.now() - hoursAgo * 3600e3), notes,
      };
      const { assessment } = await api.assess(product, { temperature, humidity, exposureMinutes });
      let prediction = null;
      if (product.mlFruit) {
        try { prediction = (await api.predictFruit({ fruit: product.mlFruit, temperature, humidity, light: reading.light, co2: reading.co2 })).result; } catch (_) {}
      }
      await S.store.saveReading(reading, assessment, prediction);
      made++;
    }
    await refreshData();
    toast(`Loaded ${made} sample readings (saved in this browser)`, "ok");
    route();
  } catch (e) { toast(errMsg(e), "err"); }
  if (btn) busy(btn, false);
}

/* ===== app.js ===== */
/* =====================================================================
   ColdGuard AI — dashboard single-page application
   ===================================================================== */

/* ------------------------------------------------------------ state */
const S = {
  store: null,
  fb: null,
  categories: {},
  defaultProducts: [],
  products: [],
  readings: [],
  alerts: [],
  batches: [],
  predictions: [],
  metrics: null,
  metricsError: null,
  charts: [],
  ui: {
    history: { q: "", status: "", category: "", location: "", from: "", to: "", sort: "recordedAt", dir: "desc", page: 1, size: 15 },
    alerts: { tab: "open", severity: "" },
    analytics: { days: 30, product: "" },
    settingsTab: "org",
    batchQuery: "",
  },
};

const PAGES = {
  dashboard: { title: "Dashboard", crumb: "Overview of all monitoring activity", render: renderDashboard },
  add: { title: "Add Reading", crumb: "Manual entry with instant analysis", render: renderAddReading },
  history: { title: "Reading History", crumb: "Search, filter and sort every reading", render: renderHistory },
  batches: { title: "Batch Monitoring", crumb: "Chronological readings per batch", render: renderBatches },
  alerts: { title: "Alerts", crumb: "Warning and critical temperature events", render: renderAlerts },
  ml: { title: "ML Prediction", crumb: "Fruit spoilage model (fruit only)", render: renderML },
  analytics: { title: "Analytics", crumb: "Temperature and humidity trends", render: renderAnalytics },
  reports: { title: "Reports", crumb: "Export CSV and PDF reports", render: renderReports },
  settings: { title: "Settings", crumb: "Organization, products, locations and users", render: renderSettings },
};

/* ------------------------------------------------------------ helpers */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDT = (d) => (d instanceof Date && !isNaN(d) ? d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "—");
const fmtShort = (d) => (d instanceof Date && !isNaN(d) ? d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
const fmtNum = (v, dp = 1, unit = "") => (typeof v === "number" && isFinite(v) ? `${v.toFixed(dp)}${unit}` : "—");
const pct = (v) => (typeof v === "number" ? `${(v * 100).toFixed(2)}%` : "—");
const badge = (s) => `<span class="badge ${esc(s || "neutral")}">${esc(s || "—")}</span>`;
const role = () => S.store?.profile?.role || "viewer";
const isAdmin = () => role() === "admin";
const canWrite = () => role() === "admin" || role() === "operator";
const catName = (k) => S.categories[k] || k || "—";
const emptyState = (text, ic = "info") => `<div class="empty">${icon(ic)}${esc(text)}</div>`;

function toast(msg, kind = "ok", ms = 4200) {
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.innerHTML = `${icon(kind === "ok" ? "check" : "alert")}<div>${esc(msg)}</div>`;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), ms);
}

function busy(btn, on, label) {
  if (!btn) return;
  if (on) {
    if (!btn.disabled) btn.dataset.html = btn.innerHTML; // keep the original label across repeated calls
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>${esc(label || "Working…")}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.html) btn.innerHTML = btn.dataset.html;
  }
}

function errMsg(e) {
  if (!e) return "Unknown error";
  if (e.code && typeof e.code === "string" && (e.code.includes("/") || ["permission-denied", "unavailable", "failed-precondition", "not-found"].includes(e.code)))
    return friendlyFirebaseError(e);
  return e.message || String(e);
}

function modal({ title, body, confirmText = "Save", cancelText = "Cancel", danger = false, onConfirm, wide = false }) {
  const wrap = document.createElement("div");
  wrap.className = "modal-backdrop";
  wrap.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" ${wide ? 'style="max-width:720px"' : ""}>
      <div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-x aria-label="Close">${icon("x")}</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">
        <button class="btn btn-ghost" data-x>${esc(cancelText)}</button>
        ${onConfirm ? `<button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-ok>${esc(confirmText)}</button>` : ""}
      </div>
    </div>`;
  const close = () => wrap.remove();
  wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest("[data-x]")) close(); });
  document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
  const ok = wrap.querySelector("[data-ok]");
  if (ok) ok.addEventListener("click", async () => {
    busy(ok, true);
    try { const r = await onConfirm(wrap); if (r !== false) close(); }
    catch (e) { toast(errMsg(e), "err"); }
    finally { if (document.body.contains(ok)) busy(ok, false); }
  });
  document.body.appendChild(wrap);
  return wrap;
}

function destroyCharts() {
  S.charts.forEach((c) => { try { c.destroy(); } catch (_) {} });
  S.charts = [];
}

function chart(canvas, config) {
  if (!window.Chart || !canvas) return null;
  const c = new window.Chart(canvas, config);
  S.charts.push(c);
  return c;
}

const PALETTE = ["#14b8a6", "#1f4a87", "#f59e0b", "#8b5cf6", "#ef4444", "#0ea5e9", "#10b981", "#64748b", "#ec4899", "#84cc16", "#f97316"];
const STATUS_COLORS = { normal: "#10b981", warning: "#f59e0b", critical: "#ef4444" };

function setupChartDefaults() {
  if (!window.Chart) return;
  const C = window.Chart;
  C.defaults.font.family = "Inter, system-ui, sans-serif";
  C.defaults.font.size = 11.5;
  C.defaults.color = "#5b6b86";
  C.defaults.plugins.legend.labels.boxWidth = 10;
  C.defaults.plugins.legend.labels.boxHeight = 10;
  C.defaults.plugins.tooltip.backgroundColor = "#0b1b36";
  C.defaults.plugins.tooltip.padding = 10;
  C.defaults.plugins.tooltip.cornerRadius = 8;
  C.defaults.maintainAspectRatio = false;
  C.defaults.scale.grid.color = "#eef2f8";
}

/* ------------------------------------------------------------ boot */
async function boot() {
  hydrateIcons();
  setupChartDefaults();
  const params = new URLSearchParams(location.search);
  const wantDemo = params.get("demo") === "1";

  // Load product categories / demonstration defaults from the API.
  try {
    const p = await api.products();
    S.categories = p.categories;
    S.defaultProducts = p.products;
  } catch (e) {
    return fatal("Could not start ColdGuard AI", esc(errMsg(e)));
  }

  if (!isFirebaseConfigured()) {
    if (demoAllowed) return startDemo(); // prototype: no Firebase -> straight into demo mode
    location.replace("login.html");
    return;
  }

  try {
    S.fb = await initFirebase();
  } catch (e) {
    if (wantDemo && demoAllowed) return startDemo();
    return fatal("Firebase could not be initialised", esc(friendlyFirebaseError(e)));
  }

  const { auth, A } = S.fb;
  A.onAuthStateChanged(auth, async (user) => {
    if (!user) { location.replace("login.html"); return; }
    S.store = new CloudStore(S.fb);
    setTokenProvider(() => user.getIdToken());
    try {
      const profile = await S.store.loadProfile(user);
      if (!profile) return showOnboarding(user);
      if (!profile.active) return fatal("Account disabled", "Your access to this organization has been disabled by an administrator.", true);
      await S.store.loadOrg();
      await startApp();
    } catch (e) {
      fatal("Could not load your workspace", esc(errMsg(e)), true);
    }
  });
}

function fatal(title, html, withSignOut = false) {
  $("#loading").classList.add("hidden");
  $("#app").classList.add("hidden");
  const el = $("#fatal");
  el.classList.remove("hidden");
  el.innerHTML = `
    <div class="auth-card card" style="padding:28px;max-width:520px">
      <div class="brand-mark" style="margin-bottom:14px">${icon("logo")}</div>
      <h2 style="font-size:20px">${esc(title)}</h2>
      <p class="muted">${html}</p>
      <div class="actions">
        <button class="btn btn-primary" id="fatalReload">${icon("refresh")}Retry</button>
        ${withSignOut ? `<button class="btn btn-ghost" id="fatalOut">${icon("logout")}Sign out</button>` : ""}
      </div>
    </div>`;
  $("#fatalReload").onclick = () => location.reload();
  const out = $("#fatalOut");
  if (out) out.onclick = () => signOut();
}

async function signOut() {
  if (S.fb) await S.fb.A.signOut(S.fb.auth).catch(() => {});
  location.replace("login.html");
}

async function startDemo() {
  S.store = new DemoStore();
  const restored = S.store.restore();
  S.store.seedProducts(S.defaultProducts);
  setTokenProvider(null);
  await startApp();
  if (!restored || !S.store.data.readings.length) await seedDemo(); // first visit: preload sample readings
  else S.store.persist();
}

async function resetLocal() {
  if (!confirm("Delete everything saved in this browser and go back to the built-in sample data?")) return;
  S.store.clearLocal();
  location.reload();
}

/* ------------------------------------------------------------ onboarding */
async function showOnboarding(user) {
  $("#loading").classList.add("hidden");
  const el = $("#onboarding");
  el.classList.remove("hidden");
  let invite = null;
  let inviteErr = "";
  try { invite = await S.store.findInvite(user.email); } catch (e) { inviteErr = errMsg(e); }
  const verified = user.emailVerified;
  el.innerHTML = `
    <div class="auth-card card" style="padding:30px;max-width:560px">
      <div class="brand-mark" style="margin-bottom:14px">${icon("logo")}</div>
      <h2>Set up your workspace</h2>
      <p class="lead">Signed in as <strong>${esc(user.email)}</strong>. Your monitoring data belongs to an organization.</p>
      <div id="obMsg"></div>
      ${invite ? `
        <div class="banner info">${icon("mail")}<div>You have been invited to <strong>${esc(invite.orgName || "an organization")}</strong> as <strong>${esc(invite.role)}</strong>.</div></div>
        ${verified ? `<button class="btn btn-primary btn-block" id="obJoin">${icon("users")}Join organization</button>` : `
          <div class="banner warn">${icon("alert")}<div>Verify your email before joining (security requirement). We sent a link to your inbox.
          <div class="actions" style="margin-top:8px"><button class="btn btn-ghost btn-sm" id="obResend">Resend email</button><button class="btn btn-ghost btn-sm" id="obReload">I've verified — refresh</button></div></div></div>`}
        <div class="divider">or</div>` : inviteErr ? `<div class="banner warn">${icon("alert")}<div>Could not check invitations: ${esc(inviteErr)}</div></div>` : ""}
      <div class="field"><label>Your name</label><input class="input" id="obName" maxlength="80" value="${esc(user.displayName || "")}"></div>
      <div class="field"><label>New organization name</label><input class="input" id="obOrg" maxlength="120" placeholder="e.g. Sunrise Dairy Cooperative"></div>
      <button class="btn btn-navy btn-block" id="obCreate">${icon("building")}Create organization (you become admin)</button>
      <p class="small muted" style="margin-top:14px">Joining an existing organization requires an invitation from its administrator.</p>
      <button class="btn btn-ghost btn-sm" id="obOut" style="margin-top:6px">${icon("logout")}Sign out</button>
    </div>`;
  const msg = (t, k = "err") => ($("#obMsg").innerHTML = `<div class="auth-msg ${k}">${esc(t)}</div>`);
  $("#obOut").onclick = signOut;
  const join = $("#obJoin");
  if (join) join.onclick = async () => {
    busy(join, true, "Joining…");
    try {
      await S.fb.auth.currentUser.getIdToken(true);
      await S.store.joinViaInvite(invite, $("#obName").value.trim());
      location.reload();
    } catch (e) { msg(errMsg(e)); busy(join, false); }
  };
  const resend = $("#obResend");
  if (resend) resend.onclick = async () => {
    try { await S.fb.A.sendEmailVerification(user); msg("Verification email sent.", "ok"); } catch (e) { msg(friendlyFirebaseError(e)); }
  };
  const rl = $("#obReload");
  if (rl) rl.onclick = async () => { await user.reload(); await user.getIdToken(true); location.reload(); };
  $("#obCreate").onclick = async (ev) => {
    const name = $("#obOrg").value.trim();
    if (name.length < 2) return msg("Enter an organization name (at least 2 characters).");
    busy(ev.currentTarget, true, "Creating…");
    try {
      await S.store.createOrganization(name, $("#obName").value.trim(), S.defaultProducts);
      location.reload();
    } catch (e) { msg(errMsg(e)); busy(ev.currentTarget, false); }
  };
}

/* ------------------------------------------------------------ app shell */
async function startApp() {
  $("#onboarding").classList.add("hidden");
  const st = S.store;
  const name = st.profile.displayName || st.profile.email || "User";
  $("#userName").textContent = name;
  $("#userRole").textContent = `${role()} · ${st.org?.name || ""}`;
  $("#avatar").textContent = name.split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  const pill = $("#connPill");
  if (st.mode === "demo") {
    pill.className = "conn-pill demo";
    pill.innerHTML = `<span class="dot"></span><span class="txt">Local mode — saved in this browser</span>`;
    $("#demoBanner").classList.remove("hidden");
  } else {
    pill.className = "conn-pill";
    pill.innerHTML = `<span class="dot"></span><span class="txt">Firestore connected</span>`;
  }
  $("#logoutBtn").onclick = () => (st.mode === "demo" ? location.replace("login.html") : signOut());
  $("#menuToggle").onclick = () => toggleSidebar(true);
  $("#scrim").onclick = () => toggleSidebar(false);
  $("#refreshBtn").onclick = async (e) => { busy(e.currentTarget, true, ""); await refreshData(); busy(e.currentTarget, false); route(); };
  $("#demoReset").onclick = resetLocal;
  if (!isAdmin()) $$('[data-admin]').forEach((el) => el.classList.add("hidden"));

  await refreshData();
  loadMetrics();
  window.addEventListener("hashchange", route);
  $("#loading").classList.add("hidden");
  $("#app").classList.remove("hidden");
  route();
}

function toggleSidebar(open) {
  $("#sidebar").classList.toggle("open", open);
  $("#scrim").classList.toggle("show", open);
}

async function refreshData() {
  try {
    const d = await S.store.loadAll();
    Object.assign(S, d);
    updateAlertCount();
  } catch (e) {
    toast(`Could not load data: ${errMsg(e)}`, "err", 7000);
  }
}

async function loadMetrics() {
  try { S.metrics = (await api.modelMetrics()).metrics; S.metricsError = null; }
  catch (e) { S.metrics = null; S.metricsError = errMsg(e); }
}

function updateAlertCount() {
  const n = S.alerts.filter((a) => !a.acknowledged).length;
  const el = $("#alertCount");
  el.textContent = n;
  el.classList.toggle("hidden", n === 0);
}

function route() {
  const [name, query] = (location.hash.replace(/^#\/?/, "") || "dashboard").split("?");
  const page = PAGES[name] ? name : "dashboard";
  if (page === "settings" && !isAdmin() && S.store.mode !== "demo") { /* read-only view allowed */ }
  $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.page === page));
  $("#pageTitle").textContent = PAGES[page].title;
  $("#pageCrumb").textContent = PAGES[page].crumb;
  destroyCharts();
  toggleSidebar(false);
  const root = $("#page");
  root.innerHTML = "";
  const params = new URLSearchParams(query || "");
  try { PAGES[page].render(root, params); }
  catch (e) { console.error(e); root.innerHTML = `<div class="banner crit">${icon("alert")}<div>This page failed to render: ${esc(e.message)}</div></div>`; }
  hydrateIcons(root);
  window.scrollTo({ top: 0 });
}

function go(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

/* =====================================================================
   DASHBOARD
   ===================================================================== */
function renderDashboard(root) {
  const R = S.readings;
  const alerts = S.alerts;
  const open = alerts.filter((a) => !a.acknowledged);
  const normal = R.filter((r) => r.status === "normal").length;
  const tempAlerts = R.filter((r) => r.status === "warning" || r.status === "critical").length;
  const batches = new Set(R.map((r) => r.batchId)).size;

  root.innerHTML = `
    <div class="page">
      <div class="page-head">
        <div><h2>Welcome back${S.store.profile.displayName ? `, ${esc(S.store.profile.displayName.split(" ")[0])}` : ""}</h2>
        <p>${esc(S.store.org?.name || "")} · cold chain status at a glance</p></div>
        <div class="actions">
          <a class="btn btn-ghost" href="#/reports">${icon("download")}Export</a>
          ${canWrite() ? `<a class="btn btn-primary" href="#/add">${icon("plus")}Add reading</a>` : ""}
        </div>
      </div>
      <div class="grid kpis">
        ${kpi("Total readings", R.length, "thermo", "navy", `${R.filter((r) => Date.now() - r.recordedAt < 864e5).length} in the last 24 h`)}
        ${kpi("Monitored batches", batches, "box", "teal", `${S.batches.length} batch records`)}
        ${kpi("Temperature alerts", tempAlerts, "alert", "red", `${open.length} unacknowledged`)}
        ${kpi("Normal readings", normal, "check", "green", R.length ? `${((normal / R.length) * 100).toFixed(1)}% of all readings` : "No readings yet")}
      </div>
      ${actionPlanCard()}
      <div class="grid main-side mt">
        <div class="card"><div class="card-head"><div><h3>Temperature trend</h3><div class="sub">Last 40 readings · coloured by status</div></div></div>
          <div class="card-body">${R.length ? '<div class="chart-box"><canvas id="cTemp"></canvas></div>' : emptyState("No readings yet — add your first reading.", "thermo")}</div></div>
        <div class="card"><div class="card-head"><div><h3>Recent alerts</h3><div class="sub">${open.length} open</div></div><a class="btn btn-ghost btn-sm" href="#/alerts">View all</a></div>
          <div class="card-body flush">${alertList(alerts.slice(0, 5))}</div></div>
      </div>
      <div class="grid main-side mt">
        <div class="card"><div class="card-head"><div><h3>Humidity trend</h3><div class="sub">Last 40 readings with humidity</div></div></div>
          <div class="card-body">${R.some((r) => typeof r.humidity === "number") ? '<div class="chart-box short"><canvas id="cHum"></canvas></div>' : emptyState("No humidity data recorded yet.", "droplet")}</div></div>
        <div class="card"><div class="card-head"><div><h3>Fruit ML predictions</h3><div class="sub">Latest model outputs</div></div><a class="btn btn-ghost btn-sm" href="#/ml">Open</a></div>
          <div class="card-body flush">${predictionList(S.predictions.slice(0, 5))}</div></div>
      </div>
      <div class="grid two mt">
        <div class="card"><div class="card-head"><div><h3>Product-wise monitoring</h3><div class="sub">Share of normal / warning / critical readings</div></div></div>
          <div class="card-body flush">${productRows()}</div></div>
        <div class="card"><div class="card-head"><div><h3>Recent readings</h3><div class="sub">Latest manual entries</div></div><a class="btn btn-ghost btn-sm" href="#/history">History</a></div>
          <div class="card-body flush">${readingsTable(R.slice(0, 8), { compact: true })}</div></div>
      </div>
    </div>`;

  const last = R.slice(0, 40).reverse();
  if (last.length) {
    chart($("#cTemp"), {
      type: "line",
      data: {
        labels: last.map((r) => fmtShort(r.recordedAt)),
        datasets: [{
          label: "Temperature (°C)", data: last.map((r) => r.temperature), borderColor: "#1f4a87", tension: 0.35, borderWidth: 2,
          backgroundColor: "rgba(20,184,166,.08)", fill: true,
          pointBackgroundColor: last.map((r) => STATUS_COLORS[r.status] || "#64748b"), pointBorderColor: "#fff", pointRadius: 4.5, pointHoverRadius: 6,
        }],
      },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { afterLabel: (c) => `${last[c.dataIndex].productName} · ${last[c.dataIndex].batchId} · ${last[c.dataIndex].status}` } } },
        scales: { x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } }, y: { title: { display: true, text: "°C" } } },
      },
    });
  }
  const hum = R.filter((r) => typeof r.humidity === "number").slice(0, 40).reverse();
  if (hum.length) {
    chart($("#cHum"), {
      type: "line",
      data: { labels: hum.map((r) => fmtShort(r.recordedAt)), datasets: [{ label: "Humidity (%)", data: hum.map((r) => r.humidity), borderColor: "#14b8a6", backgroundColor: "rgba(20,184,166,.12)", fill: true, tension: 0.35, pointRadius: 3 }] },
      options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } }, y: { suggestedMin: 0, suggestedMax: 100, title: { display: true, text: "%" } } } },
    });
  }
}

function kpi(label, value, ic, color, trend) {
  return `<div class="card kpi"><div class="kpi-icon ${color}">${icon(ic)}</div><div><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div><div class="trend">${esc(trend)}</div></div></div>`;
}

function alertList(list) {
  if (!list.length) return emptyState("No alerts. All readings are within configured ranges.", "check");
  return `<ul class="list">${list.map((a) => `
    <li><div class="dot-ico ${esc(a.severity)}">${icon("alert")}</div>
      <div class="grow"><div class="title">${esc(a.productName)} · ${esc(a.batchId)}</div>
      <div class="meta">${fmtNum(a.temperature, 1, " °C")} (range ${esc(a.rangeMin)}–${esc(a.rangeMax)} °C) · ${esc(a.location || "")}</div>
      <div class="meta">${fmtDT(a.recordedAt)}</div></div>
      <div>${badge(a.severity)}${a.acknowledged ? '<div class="small muted" style="margin-top:4px;text-align:right">ack’d</div>' : ""}</div></li>`).join("")}</ul>`;
}

function predictionList(list) {
  if (!list.length) return emptyState("No fruit predictions yet.", "cpu");
  return `<ul class="list">${list.map((p) => `
    <li><div class="dot-ico ${p.prediction === "Bad" ? "critical" : ""}" style="${p.prediction === "Good" ? "background:var(--ok-bg);color:var(--ok)" : ""}">${icon("leaf")}</div>
      <div class="grow"><div class="title">${esc(p.fruit)} — ${esc(p.prediction)}</div>
      <div class="meta">${fmtNum(p.inputs?.temperature, 1, " °C")} · ${fmtNum(p.inputs?.humidity, 0, "%")} · CO₂ ${fmtNum(p.inputs?.co2, 0)}${typeof p.confidence === "number" ? ` · ${(p.confidence * 100).toFixed(0)}% conf.` : ""}</div>
      <div class="meta">${fmtDT(p.createdAt)}</div></div>${badge(String(p.prediction).toLowerCase())}</li>`).join("")}</ul>`;
}

function productRows() {
  const groups = {};
  for (const r of S.readings) {
    const g = (groups[r.productName] ||= { n: 0, normal: 0, warning: 0, critical: 0, last: r });
    g.n++; g[r.status] = (g[r.status] || 0) + 1;
  }
  const entries = Object.entries(groups).sort((a, b) => b[1].n - a[1].n);
  if (!entries.length) return emptyState("Products appear here once readings are recorded.", "box");
  return entries.map(([name, g]) => `
    <div class="prod-row">
      <div><div style="font-weight:600">${esc(name)}</div><div class="small muted">${esc(catName(g.last.category))}</div></div>
      <div class="num" style="text-align:right"><strong>${g.n}</strong><div class="small muted">readings</div></div>
      <div class="hide-sm"><div class="stack-bar"><span class="n" style="width:${(g.normal / g.n) * 100}%"></span><span class="w" style="width:${(g.warning / g.n) * 100}%"></span><span class="c" style="width:${(g.critical / g.n) * 100}%"></span></div>
        <div class="small muted" style="margin-top:4px">${g.normal} normal · ${g.warning} warning · ${g.critical} critical</div></div>
      <div class="hide-sm" style="text-align:right">${badge(g.last.status)}</div>
    </div>`).join("");
}

function readingsTable(rows, { compact = false, sortable = false, actions = false } = {}) {
  if (!rows.length) return emptyState("No readings to show.", "list");
  const h = S.ui.history;
  const th = (key, label, cls = "") => sortable
    ? `<th class="sortable ${cls}" data-sort="${key}">${label}<span class="arrow">${h.sort === key ? (h.dir === "asc" ? "▲" : "▼") : "↕"}</span></th>`
    : `<th class="${cls}">${label}</th>`;
  return `<div class="table-wrap"><table class="table"><thead><tr>
      ${th("recordedAt", "Date / time")}${th("batchId", "Batch")}${th("productName", "Product")}
      ${compact ? "" : th("location", "Location")}${th("temperature", "Temp", "num")}
      ${compact ? "" : th("humidity", "Humidity", "num")}${compact ? "" : "<th>Range</th>"}${th("status", "Status")}
      ${compact ? "" : "<th>Fruit ML</th>"}${actions ? "<th></th>" : ""}
    </tr></thead><tbody>
    ${rows.map((r) => `<tr>
      <td style="white-space:nowrap">${fmtDT(r.recordedAt)}</td>
      <td><a href="#/batches?id=${encodeURIComponent(r.batchId)}" class="mono">${esc(r.batchId)}</a></td>
      <td class="clip" title="${esc(r.productName)}">${esc(r.productName)}${r.fruit ? ` <span class="small muted">(${esc(r.fruit)})</span>` : ""}</td>
      ${compact ? "" : `<td class="clip">${esc(r.location)}</td>`}
      <td class="num"><strong>${fmtNum(r.temperature, 1, " °C")}</strong></td>
      ${compact ? "" : `<td class="num">${fmtNum(r.humidity, 0, "%")}</td>`}
      ${compact ? "" : `<td class="small muted" style="white-space:nowrap">${esc(r.rangeMin)} – ${esc(r.rangeMax)} °C</td>`}
      <td>${badge(r.status)}</td>
      ${compact ? "" : `<td>${r.mlPrediction ? badge(String(r.mlPrediction).toLowerCase()) : '<span class="muted">—</span>'}</td>`}
      ${actions ? `<td style="white-space:nowrap;text-align:right">
          <button class="btn btn-ghost btn-sm" data-view="${esc(r.id)}">${icon("info")}</button>
          ${isAdmin() ? `<button class="btn btn-danger btn-sm" data-del="${esc(r.id)}" title="Delete">${icon("trash")}</button>` : ""}</td>` : ""}
    </tr>`).join("")}</tbody></table></div>`;
}

/* =====================================================================
   ADD READING
   ===================================================================== */
function renderAddReading(root) {
  if (!canWrite()) {
    root.innerHTML = `<div class="banner warn">${icon("shield")}<div>Your role (<strong>${esc(role())}</strong>) can view data but cannot add readings. Ask an administrator for operator access.</div></div>`;
    return;
  }
  const cats = Object.entries(S.categories);
  const locs = S.store.org?.locations || [];
  const fruits = S.metrics?.known_fruits || ["Banana", "Orange", "Pineapple", "Tomato"];
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Add a manual reading</h2><p>Enter the measurement taken by hand. ColdGuard checks it against the configured range and, for supported fruit, runs the ML model.</p></div></div>
      <div class="grid main-side">
        <form class="card" id="readingForm" novalidate>
          <div class="card-head"><h3>Reading details</h3></div>
          <div class="card-body">
            <div class="form-grid">
              <div class="field"><label for="fCat">Product category</label>
                <select class="input" id="fCat" required><option value="">Select category…</option>${cats.map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join("")}</select><div class="err" data-err="category"></div></div>
              <div class="field"><label for="fProd">Product</label>
                <select class="input" id="fProd" required disabled><option value="">Select category first</option></select><div class="err" data-err="product"></div></div>
              <div class="field hidden" id="fruitField"><label for="fFruit">Fruit type</label>
                <select class="input" id="fFruit"><option value="">Select fruit…</option>${fruits.map((f) => `<option>${esc(f)}</option>`).join("")}<option value="__other">Other (not in ML model)</option></select>
                <div class="hint">The ML model supports: ${esc(fruits.join(", "))}.</div><div class="err" data-err="fruit"></div></div>
              <div class="field"><label for="fBatch">Batch ID</label>
                <input class="input mono" id="fBatch" maxlength="64" list="batchList" placeholder="e.g. MILK-2026-0412" required autocomplete="off">
                <datalist id="batchList">${S.batches.map((b) => `<option value="${esc(b.batchId)}">`).join("")}</datalist>
                <div class="hint">Reuse an existing ID to add readings to the same batch over time.</div><div class="err" data-err="batchId"></div></div>
              <div class="field"><label for="fTemp">Temperature</label>
                <div class="input-group"><input class="input" id="fTemp" type="number" step="0.1" min="-90" max="80" required placeholder="e.g. 4.5"><span class="suffix">°C</span></div><div class="err" data-err="temperature"></div></div>
              <div class="field"><label for="fHum">Humidity</label>
                <div class="input-group"><input class="input" id="fHum" type="number" step="0.1" min="0" max="100" required placeholder="e.g. 85"><span class="suffix">%</span></div><div class="err" data-err="humidity"></div></div>
              <div class="field"><label for="fCo2">CO₂ <span class="opt">(optional)</span></label>
                <div class="input-group"><input class="input" id="fCo2" type="number" step="1" min="0" max="100000" placeholder="e.g. 400"><span class="suffix">ppm</span></div><div class="err" data-err="co2"></div></div>
              <div class="field"><label for="fLight">Light <span class="opt">(optional)</span></label>
                <div class="input-group"><input class="input" id="fLight" type="number" step="0.01" min="0" max="200000" placeholder="e.g. 12"><span class="suffix">lux</span></div><div class="err" data-err="light"></div></div>
              <div class="field"><label for="fExp">Exposure duration</label>
                <div class="input-group"><input class="input" id="fExp" type="number" step="1" min="0" max="100000" value="0" required><span class="suffix">min</span></div>
                <div class="hint">How long the product has been at this temperature.</div><div class="err" data-err="exposureMinutes"></div></div>
              <div class="field"><label for="fLoc">Storage location</label>
                <input class="input" id="fLoc" list="locList" maxlength="80" required placeholder="Select or type a location">
                <datalist id="locList">${locs.map((l) => `<option value="${esc(l)}">`).join("")}</datalist><div class="err" data-err="location"></div></div>
              <div class="field"><label for="fWhen">Date and time</label>
                <input class="input" id="fWhen" type="datetime-local" value="${now}" required><div class="err" data-err="recordedAt"></div></div>
              <div class="field full"><label for="fNotes">Additional notes <span class="opt">(optional)</span></label>
                <textarea class="input" id="fNotes" maxlength="500" placeholder="Observations, corrective actions, door left open…"></textarea><div class="err" data-err="notes"></div></div>
            </div>
          </div>
          <div class="modal-foot" style="border-radius:0 0 var(--radius) var(--radius)">
            <button type="reset" class="btn btn-ghost">Clear</button>
            <button type="submit" class="btn btn-primary" id="submitReading">${icon("sparkles")}Analyze &amp; save reading</button>
          </div>
        </form>
        <div>
          <div class="card" id="rangeCard"><div class="card-head"><h3>Configured range</h3></div><div class="card-body" id="rangeBody">${emptyState("Select a product to see its monitoring rule.", "thermo")}</div></div>
          <div id="resultArea" class="mt"></div>
        </div>
      </div>
    </div>`;

  const fCat = $("#fCat"), fProd = $("#fProd"), fFruit = $("#fFruit");
  fCat.onchange = () => {
    const list = S.products.filter((p) => p.category === fCat.value);
    fProd.disabled = !list.length;
    fProd.innerHTML = list.length
      ? `<option value="">Select product…</option>${list.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}`
      : `<option value="">No products configured for this category</option>`;
    $("#fruitField").classList.toggle("hidden", fCat.value !== "produce");
    if (fCat.value !== "produce") fFruit.value = "";
    showRange();
  };
  fProd.onchange = () => {
    const p = S.products.find((x) => x.id === fProd.value);
    if (p?.mlFruit) fFruit.value = p.mlFruit;
    showRange();
  };
  $("#readingForm").addEventListener("reset", () => setTimeout(() => { fCat.onchange(); $("#resultArea").innerHTML = ""; }, 0));
  $("#readingForm").addEventListener("submit", submitReading);

  function showRange() {
    const p = S.products.find((x) => x.id === fProd.value);
    $("#rangeBody").innerHTML = p ? rangeExplainer(p) : emptyState("Select a product to see its monitoring rule.", "thermo");
  }
}

function rangeExplainer(p) {
  return `
    <div style="display:flex;align-items:baseline;gap:8px"><div style="font-size:28px;font-weight:800;color:var(--navy-800)">${esc(p.minTemp)} to ${esc(p.maxTemp)} °C</div></div>
    <div class="small muted" style="margin-bottom:10px">${esc(p.name)} · ${esc(catName(p.category))} ${p.isDemoDefault ? '<span class="tag demo">Demo default</span>' : '<span class="tag">Org-configured</span>'}</div>
    <ul class="small" style="padding-left:18px;margin:0">
      <li><span class="badge normal">normal</span> inside ${esc(p.minTemp)}–${esc(p.maxTemp)} °C</li>
      <li style="margin-top:6px"><span class="badge warning">warning</span> outside by &lt; ${esc(p.criticalDeviation)} °C and exposure &lt; ${esc(p.criticalExposureMinutes)} min${p.minHumidity != null ? `, or humidity outside ${esc(p.minHumidity)}–${esc(p.maxHumidity)}%` : ""}</li>
      <li style="margin-top:6px"><span class="badge critical">critical</span> outside by ≥ ${esc(p.criticalDeviation)} °C, or for ≥ ${esc(p.criticalExposureMinutes)} min</li>
    </ul>
    <div class="fineprint">${p.isDemoDefault ? "<strong>Demonstration default.</strong> " : ""}Actual handling limits must follow manufacturer instructions and applicable regulations. A breach does not by itself prove spoilage.</div>`;
}

function readForm() {
  const v = (id) => $(id).value.trim();
  const numOrNull = (id) => (v(id) === "" ? null : Number(v(id)));
  const product = S.products.find((p) => p.id === $("#fProd").value);
  const errors = {};
  const cat = v("#fCat");
  if (!cat) errors.category = "Choose a product category.";
  if (!product) errors.product = "Choose a product.";
  let fruit = v("#fFruit");
  if (cat === "produce" && !fruit) errors.fruit = "Choose the fruit type (or Other).";
  if (fruit === "__other") fruit = "";
  const batchId = v("#fBatch");
  if (!batchId) errors.batchId = "Batch ID is required.";
  else if (!/^[A-Za-z0-9][A-Za-z0-9 _./-]{0,63}$/.test(batchId)) errors.batchId = "Use letters, numbers, spaces, - _ . / (max 64).";
  const checkNum = (key, id, lo, hi, required, label) => {
    const raw = v(id);
    if (raw === "") { if (required) errors[key] = `${label} is required.`; return null; }
    const n = Number(raw);
    if (!isFinite(n)) { errors[key] = `${label} must be a number.`; return null; }
    if (n < lo || n > hi) { errors[key] = `${label} must be between ${lo} and ${hi}.`; return null; }
    return n;
  };
  const temperature = checkNum("temperature", "#fTemp", -90, 80, true, "Temperature");
  const humidity = checkNum("humidity", "#fHum", 0, 100, true, "Humidity");
  const co2 = checkNum("co2", "#fCo2", 0, 100000, false, "CO₂");
  const light = checkNum("light", "#fLight", 0, 200000, false, "Light");
  const exposureMinutes = checkNum("exposureMinutes", "#fExp", 0, 100000, true, "Exposure duration");
  const location = v("#fLoc");
  if (!location) errors.location = "Storage location is required.";
  const when = v("#fWhen");
  const recordedAt = when ? new Date(when) : null;
  if (!recordedAt || isNaN(recordedAt)) errors.recordedAt = "Enter a valid date and time.";
  else if (recordedAt.getTime() > Date.now() + 5 * 60000) errors.recordedAt = "Date and time cannot be in the future.";
  else if (recordedAt.getFullYear() < 2000) errors.recordedAt = "Date looks too old.";
  const notes = v("#fNotes").slice(0, 500);
  return {
    errors, product,
    reading: {
      category: cat, productKey: product?.key || "", productName: product?.name || "", productId: product?.id || "",
      fruit: fruit || null, batchId, temperature, humidity, co2, light, exposureMinutes, location, recordedAt, notes,
    },
  };
}

function showErrors(errors) {
  $$("[data-err]").forEach((el) => (el.textContent = errors[el.dataset.err] || ""));
  const map = { category: "#fCat", product: "#fProd", fruit: "#fFruit", batchId: "#fBatch", temperature: "#fTemp", humidity: "#fHum", co2: "#fCo2", light: "#fLight", exposureMinutes: "#fExp", location: "#fLoc", recordedAt: "#fWhen" };
  Object.entries(map).forEach(([k, sel]) => $(sel)?.classList.toggle("invalid", !!errors[k]));
  const first = Object.keys(errors)[0];
  if (first && map[first]) $(map[first]).focus();
}

async function submitReading(ev) {
  ev.preventDefault();
  const btn = $("#submitReading");
  const { errors, product, reading } = readForm();
  showErrors(errors);
  if (Object.keys(errors).length) return;
  busy(btn, true, "Analyzing…");
  const area = $("#resultArea");
  try {
    const { assessment } = await api.assess(product, {
      temperature: reading.temperature, humidity: reading.humidity, exposureMinutes: reading.exposureMinutes,
    });

    let prediction = null, mlNote = "";
    const fruits = S.metrics?.known_fruits || [];
    if (reading.category === "produce" && reading.fruit) {
      if (!fruits.includes(reading.fruit)) mlNote = "ML model unavailable for this fruit.";
      else if (reading.co2 == null || reading.light == null) mlNote = "Fruit ML prediction skipped: the model needs humidity, light and CO₂ values.";
      else {
        try {
          prediction = (await api.predictFruit({ fruit: reading.fruit, temperature: reading.temperature, humidity: reading.humidity, light: reading.light, co2: reading.co2 })).result;
        } catch (e) { mlNote = `Fruit ML prediction failed: ${e.message}`; }
      }
    }

    busy(btn, true, "Saving…");
    let saved = false, saveErr = "";
    try {
      await S.store.saveReading(reading, assessment, prediction);
      saved = true;
    } catch (e) { saveErr = errMsg(e); }

    area.innerHTML = assessmentCard(assessment, reading) + (prediction ? mlResultCard(prediction) : mlNote ? `<div class="banner info mt">${icon("info")}<div>${esc(mlNote)}</div></div>` : "")
      + (saved
        ? `<div class="banner ${S.store.mode === "demo" ? "warn" : "ok"} mt">${icon(S.store.mode === "demo" ? "alert" : "check")}<div>${S.store.mode === "demo"
          ? "<strong>Saved in this browser.</strong> The reading is kept on this computer (local storage), not in the cloud."
          : `<strong>Saved to Firestore.</strong> Reading added to batch <span class="mono">${esc(reading.batchId)}</span>${assessment.status !== "normal" ? " and an alert was recorded." : "."}`}</div></div>`
        : `<div class="banner crit mt">${icon("alert")}<div><strong>Not saved.</strong> ${esc(saveErr)}</div></div>`);
    hydrateIcons(area);
    if (saved) {
      toast(S.store.mode === "demo" ? "Reading saved in this browser" : "Reading saved to Firestore", S.store.mode === "demo" ? "warn" : "ok");
      await refreshData();
      ["#fTemp", "#fHum", "#fCo2", "#fLight", "#fNotes"].forEach((s) => ($(s).value = ""));
      $("#fExp").value = 0;
      $("#batchList").innerHTML = S.batches.map((b) => `<option value="${esc(b.batchId)}">`).join("");
    }
    area.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    if (e.fields) showErrors(Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k === "reading" ? "temperature" : k, v])));
    area.innerHTML = `<div class="banner crit">${icon("alert")}<div>${esc(e.message)}</div></div>`;
    hydrateIcons(area);
  } finally {
    busy(btn, false);
  }
}

function assessmentCard(a, reading) {
  const ic = a.status === "normal" ? "check" : "alert";
  return `
    <div class="result ${esc(a.status)}">
      <div class="result-head"><div class="big-icon">${icon(ic)}</div>
        <div><div class="small muted">Temperature monitoring · rule-based</div><div class="result-title">${esc(a.status)}</div></div>
        <div style="margin-left:auto;text-align:right"><div style="font-size:22px;font-weight:800">${fmtNum(reading.temperature, 1, " °C")}</div><div class="small muted">range ${esc(a.range.min)}–${esc(a.range.max)} °C</div></div></div>
      <div class="result-body">
        <ul>${a.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}${a.notes.map((r) => `<li class="muted">${esc(r)}</li>`).join("")}</ul>
        <div><strong>Recommended action:</strong> ${esc(a.recommendedAction)}</div>
        ${a.status !== "normal" ? `<div class="fix-box"><strong>How to get back to normal</strong>${fixStepsHtml(fixPlan({ ...reading, status: a.status, rangeMin: a.range.min, rangeMax: a.range.max }))}</div>` : ""}
        <div class="fineprint">${a.usesDemoDefaults ? "<strong>Range is a demonstration default.</strong> " : ""}${esc(a.complianceNote)}</div>
      </div>
    </div>`;
}

function mlResultCard(p) {
  const probs = p.class_probabilities || {};
  return `
    <div class="result ml mt">
      <div class="result-head"><div class="big-icon">${icon("cpu")}</div>
        <div><div class="small muted">Fruit spoilage model · separate ML system</div><div class="result-title">${esc(p.fruit)}: ${esc(p.prediction)}</div></div>
        <div style="margin-left:auto">${badge(String(p.prediction).toLowerCase())}</div></div>
      <div class="result-body">
        ${Object.entries(probs).map(([k, v]) => `<div class="prob-row"><span class="lbl">${esc(k)}</span><div class="prob-bar ${k === "Bad" ? "bad" : ""}"><span style="width:${(v * 100).toFixed(1)}%"></span></div><span class="pct">${(v * 100).toFixed(1)}%</span></div>`).join("")}
        ${(p.warnings || []).map((w) => `<div class="banner warn" style="margin:10px 0 0">${icon("alert")}<div>${esc(w)}</div></div>`).join("")}
        <div class="fineprint"><strong>Model prediction, not a guarantee.</strong> ${esc(p.disclaimer)} ${esc(p.confidence_note || "")}</div>
      </div>
    </div>`;
}

/* =====================================================================
   HISTORY
   ===================================================================== */
function filteredReadings() {
  const h = S.ui.history;
  const q = h.q.toLowerCase();
  const from = h.from ? new Date(`${h.from}T00:00:00`) : null;
  const to = h.to ? new Date(`${h.to}T23:59:59`) : null;
  const rows = S.readings.filter((r) =>
    (!q || [r.batchId, r.productName, r.location, r.notes, r.fruit, r.createdByEmail].some((x) => String(x || "").toLowerCase().includes(q))) &&
    (!h.status || r.status === h.status) &&
    (!h.category || r.category === h.category) &&
    (!h.location || r.location === h.location) &&
    (!from || r.recordedAt >= from) && (!to || r.recordedAt <= to));
  const dir = h.dir === "asc" ? 1 : -1;
  const sev = { normal: 0, warning: 1, critical: 2 };
  rows.sort((a, b) => {
    let x = a[h.sort], y = b[h.sort];
    if (h.sort === "status") { x = sev[x]; y = sev[y]; }
    if (x instanceof Date) { x = x.getTime(); y = y?.getTime?.() ?? 0; }
    if (x == null) return 1; if (y == null) return -1;
    return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * dir;
  });
  return rows;
}

function historyFilterText() {
  const h = S.ui.history;
  const parts = [];
  if (h.q) parts.push(`search "${h.q}"`);
  if (h.status) parts.push(`status ${h.status}`);
  if (h.category) parts.push(catName(h.category));
  if (h.location) parts.push(h.location);
  if (h.from || h.to) parts.push(`${h.from || "…"} to ${h.to || "…"}`);
  return parts.join(", ") || "All readings";
}

function renderHistory(root) {
  const h = S.ui.history;
  const locs = [...new Set(S.readings.map((r) => r.location).filter(Boolean))].sort();
  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Reading history</h2><p>${S.readings.length} readings recorded for ${esc(S.store.org?.name || "your organization")}.</p></div>
        <div class="actions"><button class="btn btn-ghost" id="hCsv">${icon("csv")}Export CSV</button><button class="btn btn-ghost" id="hPdf">${icon("pdf")}Export PDF</button></div></div>
      <div class="card">
        <div class="toolbar">
          <div class="search">${icon("search")}<input class="input" id="hQ" placeholder="Search batch, product, location, notes…" value="${esc(h.q)}"></div>
          <select class="input" id="hStatus"><option value="">All statuses</option>${["normal", "warning", "critical"].map((s) => `<option ${h.status === s ? "selected" : ""} value="${s}">${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select>
          <select class="input" id="hCat"><option value="">All categories</option>${Object.entries(S.categories).map(([k, v]) => `<option value="${esc(k)}" ${h.category === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>
          <select class="input" id="hLoc"><option value="">All locations</option>${locs.map((l) => `<option ${h.location === l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
          <input class="input" type="date" id="hFrom" value="${esc(h.from)}" title="From date">
          <input class="input" type="date" id="hTo" value="${esc(h.to)}" title="To date">
          <button class="btn btn-ghost btn-sm" id="hClear">Reset</button>
        </div>
        <div id="hTable"></div>
      </div>
    </div>`;

  const draw = () => {
    const rows = filteredReadings();
    const pages = Math.max(1, Math.ceil(rows.length / h.size));
    h.page = Math.min(h.page, pages);
    const slice = rows.slice((h.page - 1) * h.size, h.page * h.size);
    $("#hTable").innerHTML = readingsTable(slice, { sortable: true, actions: true }) + `
      <div class="pager"><div>Showing ${rows.length ? (h.page - 1) * h.size + 1 : 0}–${Math.min(h.page * h.size, rows.length)} of ${rows.length}</div>
        <div class="btns"><select class="input" id="hSize" style="width:auto;padding:5px 8px">${[10, 15, 25, 50, 100].map((n) => `<option ${n === h.size ? "selected" : ""}>${n}</option>`).join("")}</select>
        <button class="btn btn-ghost btn-sm" id="hPrev" ${h.page <= 1 ? "disabled" : ""}>Previous</button>
        <span style="align-self:center">Page ${h.page} / ${pages}</span>
        <button class="btn btn-ghost btn-sm" id="hNext" ${h.page >= pages ? "disabled" : ""}>Next</button></div></div>`;
    $$("#hTable th[data-sort]").forEach((th) => (th.onclick = () => {
      const k = th.dataset.sort;
      if (h.sort === k) h.dir = h.dir === "asc" ? "desc" : "asc"; else { h.sort = k; h.dir = k === "recordedAt" ? "desc" : "asc"; }
      draw();
    }));
    $("#hPrev").onclick = () => { h.page--; draw(); };
    $("#hNext").onclick = () => { h.page++; draw(); };
    $("#hSize").onchange = (e) => { h.size = Number(e.target.value); h.page = 1; draw(); };
    $$("#hTable [data-view]").forEach((b) => (b.onclick = () => viewReading(b.dataset.view)));
    $$("#hTable [data-del]").forEach((b) => (b.onclick = () => deleteReading(b.dataset.del)));
  };
  const bind = (id, key, ev = "change") => ($(id)[`on${ev}`] = (e) => { h[key] = e.target.value; h.page = 1; draw(); });
  bind("#hQ", "q", "input"); bind("#hStatus", "status"); bind("#hCat", "category"); bind("#hLoc", "location"); bind("#hFrom", "from"); bind("#hTo", "to");
  $("#hClear").onclick = () => { Object.assign(h, { q: "", status: "", category: "", location: "", from: "", to: "", page: 1 }); renderHistory(root); hydrateIcons(root); };
  $("#hCsv").onclick = (e) => doExport(e.currentTarget, "csv", "readings", filteredReadings(), { filter: historyFilterText() });
  $("#hPdf").onclick = (e) => doExport(e.currentTarget, "pdf", "readings", filteredReadings(), { filter: historyFilterText() });
  draw();
}

function viewReading(id) {
  const r = S.readings.find((x) => x.id === id);
  if (!r) return;
  const pred = r.predictionId ? S.predictions.find((p) => p.id === r.predictionId) : null;
  const row = (k, v) => `<tr><td class="muted" style="width:40%">${esc(k)}</td><td>${v}</td></tr>`;
  modal({
    title: `Reading · ${r.batchId}`,
    cancelText: "Close",
    body: `<div class="table-wrap"><table class="table"><tbody>
      ${row("Status", badge(r.status))}
      ${row("Recorded at", esc(fmtDT(r.recordedAt)))}
      ${row("Product", `${esc(r.productName)} (${esc(catName(r.category))})`)}
      ${r.fruit ? row("Fruit type", esc(r.fruit)) : ""}
      ${row("Location", esc(r.location))}
      ${row("Temperature", esc(fmtNum(r.temperature, 1, " °C")))}
      ${row("Configured range", `${esc(r.rangeMin)} – ${esc(r.rangeMax)} °C ${r.usesDemoDefaults ? '<span class="tag demo">demo default</span>' : ""}`)}
      ${row("Humidity", esc(fmtNum(r.humidity, 1, "%")))}
      ${row("CO₂", esc(fmtNum(r.co2, 0, " ppm")))}
      ${row("Light", esc(fmtNum(r.light, 2)))}
      ${row("Exposure", esc(fmtNum(r.exposureMinutes, 0, " min")))}
      ${row("Assessment", (r.reasons || []).map(esc).join("<br>"))}
      ${r.status !== "normal" ? row("How to get back to normal", fixStepsHtml(fixPlan(r))) : ""}
      ${pred ? row("Fruit ML prediction", `${badge(String(pred.prediction).toLowerCase())} ${typeof pred.confidence === "number" ? `${(pred.confidence * 100).toFixed(1)}% model confidence` : ""}`) : ""}
      ${row("Recorded by", esc(r.createdByEmail || ""))}
      ${row("Notes", esc(r.notes || "—"))}
    </tbody></table></div>`,
  });
}

function deleteReading(id) {
  const r = S.readings.find((x) => x.id === id);
  if (!r) return;
  modal({
    title: "Delete reading?", confirmText: "Delete", danger: true,
    body: `<p>Delete the reading for batch <strong class="mono">${esc(r.batchId)}</strong> taken ${esc(fmtDT(r.recordedAt))}? This cannot be undone. Related alerts are kept for audit purposes.</p>`,
    onConfirm: async () => { await S.store.deleteReading(id); await refreshData(); toast("Reading deleted"); route(); },
  });
}

/* =====================================================================
   BATCHES
   ===================================================================== */
function batchSummaries() {
  const map = new Map();
  for (const r of S.readings) {
    const b = map.get(r.batchId) || { batchId: r.batchId, readings: [], productName: r.productName, category: r.category, location: r.location };
    b.readings.push(r);
    map.set(r.batchId, b);
  }
  const sev = { normal: 0, warning: 1, critical: 2 };
  return [...map.values()].map((b) => {
    b.readings.sort((x, y) => x.recordedAt - y.recordedAt);
    b.first = b.readings[0].recordedAt;
    b.last = b.readings[b.readings.length - 1];
    b.worst = b.readings.reduce((w, r) => (sev[r.status] > sev[w] ? r.status : w), "normal");
    b.locations = [...new Set(b.readings.map((r) => r.location))];
    return b;
  }).sort((a, b) => b.last.recordedAt - a.last.recordedAt);
}

function renderBatches(root, params) {
  const all = batchSummaries();
  const selected = params.get("id") || all[0]?.batchId;
  const q = S.ui.batchQuery.toLowerCase();
  const list = all.filter((b) => !q || b.batchId.toLowerCase().includes(q) || b.productName.toLowerCase().includes(q));
  const b = all.find((x) => x.batchId === selected);

  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Batch monitoring</h2><p>${all.length} batches · every reading for a batch in chronological order.</p></div>
        ${b ? `<div class="actions"><button class="btn btn-ghost" id="bCsv">${icon("csv")}Batch CSV</button><button class="btn btn-ghost" id="bPdf">${icon("pdf")}Batch PDF</button></div>` : ""}</div>
      <div class="grid batch-layout" id="batchGrid">
        <div class="card" style="align-self:start">
          <div class="toolbar"><div class="search">${icon("search")}<input class="input" id="bQ" placeholder="Find batch…" value="${esc(S.ui.batchQuery)}"></div></div>
          ${list.length ? `<ul class="list" style="max-height:640px;overflow:auto">${list.map((x) => `
            <li style="cursor:pointer;${x.batchId === selected ? "background:#f1fbfa" : ""}" data-batch="${esc(x.batchId)}">
              <div class="grow"><div class="title mono">${esc(x.batchId)}</div><div class="meta">${esc(x.productName)} · ${x.readings.length} readings</div><div class="meta">${fmtDT(x.last.recordedAt)}</div></div>${badge(x.worst)}</li>`).join("")}</ul>`
            : emptyState("No batches yet.", "box")}
        </div>
        <div>${b ? batchDetail(b) : `<div class="card">${emptyState("Select a batch to see its readings.", "box")}</div>`}</div>
      </div>
    </div>`;
  $("#bQ").oninput = (e) => {
    S.ui.batchQuery = e.target.value;
    const pos = e.target.selectionStart;
    renderBatches(root, params); hydrateIcons(root);
    const el = $("#bQ"); el.focus(); el.setSelectionRange(pos, pos);
  };
  $$("[data-batch]").forEach((li) => (li.onclick = () => go(`#/batches?id=${encodeURIComponent(li.dataset.batch)}`)));
  if (!b) return;
  const meta = { filter: `Batch ${b.batchId}`, summary: [`Product: ${b.productName}`, `Locations: ${b.locations.join(", ")}`, `Worst status: ${b.worst}`, `Period: ${fmtDT(b.first)} – ${fmtDT(b.last.recordedAt)}`] };
  $("#bCsv").onclick = (e) => doExport(e.currentTarget, "csv", "batch", b.readings, meta, `coldguard_batch_${b.batchId}`);
  $("#bPdf").onclick = (e) => doExport(e.currentTarget, "pdf", "batch", b.readings, meta, `coldguard_batch_${b.batchId}`);

  const rs = b.readings;
  chart($("#cBatch"), {
    type: "line",
    data: {
      labels: rs.map((r) => fmtShort(r.recordedAt)),
      datasets: [
        { label: "Temperature (°C)", data: rs.map((r) => r.temperature), borderColor: "#1f4a87", tension: 0.3, borderWidth: 2.2, pointRadius: 5, pointBackgroundColor: rs.map((r) => STATUS_COLORS[r.status]), pointBorderColor: "#fff" },
        { label: "Range max", data: rs.map((r) => r.rangeMax), borderColor: "rgba(239,68,68,.6)", borderDash: [6, 5], pointRadius: 0, borderWidth: 1.5, fill: false, stepped: true },
        { label: "Range min", data: rs.map((r) => r.rangeMin), borderColor: "rgba(59,130,246,.6)", borderDash: [6, 5], pointRadius: 0, borderWidth: 1.5, fill: false, stepped: true },
        ...(rs.some((r) => typeof r.humidity === "number") ? [{ label: "Humidity (%)", data: rs.map((r) => r.humidity), borderColor: "#14b8a6", yAxisID: "y1", tension: 0.3, pointRadius: 2, borderWidth: 1.5 }] : []),
      ],
    },
    options: {
      interaction: { mode: "index", intersect: false },
      scales: { x: { ticks: { maxTicksLimit: 8, maxRotation: 0 } }, y: { title: { display: true, text: "°C" } }, y1: { position: "right", grid: { drawOnChartArea: false }, min: 0, max: 100, title: { display: true, text: "%" }, display: rs.some((r) => typeof r.humidity === "number") } },
    },
  });
}

function batchDetail(b) {
  const temps = b.readings.map((r) => r.temperature);
  return `
    <div class="card">
      <div class="card-head"><div><h3 class="mono">${esc(b.batchId)}</h3><div class="sub">${esc(b.productName)} · ${esc(catName(b.category))}</div></div>${badge(b.worst)}</div>
      <div class="summary-grid mt" style="border-top:1px solid var(--border);border-bottom:1px solid var(--border)">
        <div><div class="k">Readings</div><div class="v">${b.readings.length}</div></div>
        <div><div class="k">Temperature span</div><div class="v">${fmtNum(Math.min(...temps), 1)} → ${fmtNum(Math.max(...temps), 1)} °C</div></div>
        <div><div class="k">First reading</div><div class="v" style="font-size:13px">${fmtDT(b.first)}</div></div>
        <div><div class="k">Latest reading</div><div class="v" style="font-size:13px">${fmtDT(b.last.recordedAt)}</div></div>
      </div>
      <div class="card-body"><div class="chart-box"><canvas id="cBatch"></canvas></div></div>
    </div>
    <div class="card mt"><div class="card-head"><h3>Chronological readings</h3><span class="small muted">${esc(b.locations.join(" · "))}</span></div>
      <div class="card-body flush">${readingsTable([...b.readings], {})}</div></div>`;
}

/* =====================================================================
   ALERTS
   ===================================================================== */
function renderAlerts(root) {
  const u = S.ui.alerts;
  const counts = { open: S.alerts.filter((a) => !a.acknowledged).length, ack: S.alerts.filter((a) => a.acknowledged).length, all: S.alerts.length };
  const list = S.alerts.filter((a) => (u.tab === "all" || (u.tab === "open" ? !a.acknowledged : a.acknowledged)) && (!u.severity || a.severity === u.severity));
  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Alerts</h2><p>Raised automatically when a reading is outside its configured range. Acknowledge to record that someone reviewed it.</p></div>
        <div class="actions"><button class="btn btn-ghost" id="aCsv">${icon("csv")}Alert CSV</button><button class="btn btn-ghost" id="aPdf">${icon("pdf")}Alert PDF</button></div></div>
      <div class="card">
        <div class="tabs">
          ${[["open", "Unacknowledged"], ["ack", "Acknowledged"], ["all", "All"]].map(([k, l]) => `<button class="${u.tab === k ? "active" : ""}" data-tab="${k}">${l} (${counts[k]})</button>`).join("")}
          <span style="flex:1"></span>
          <select class="input" id="aSev" style="width:auto;margin:8px 0;padding:6px 10px"><option value="">All severities</option><option value="warning" ${u.severity === "warning" ? "selected" : ""}>Warning</option><option value="critical" ${u.severity === "critical" ? "selected" : ""}>Critical</option></select>
        </div>
        ${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Raised</th><th>Severity</th><th>Batch</th><th>Product</th><th class="num">Temp</th><th>Details</th><th>Status</th><th></th></tr></thead><tbody>
          ${list.map((a) => `<tr>
            <td style="white-space:nowrap">${fmtDT(a.recordedAt || a.createdAt)}</td>
            <td>${badge(a.severity)}</td>
            <td><a class="mono" href="#/batches?id=${encodeURIComponent(a.batchId)}">${esc(a.batchId)}</a></td>
            <td class="clip">${esc(a.productName)}<div class="small muted">${esc(a.location || "")}</div></td>
            <td class="num"><strong>${fmtNum(a.temperature, 1, " °C")}</strong><div class="small muted">${esc(a.rangeMin)}–${esc(a.rangeMax)}</div></td>
            <td style="max-width:340px" class="small">${esc(a.message)}${!a.acknowledged && fixPlan({ ...a, status: a.severity }) ? `<div class="fix-hint"><strong>To fix:</strong> ${esc(fixPlan({ ...a, status: a.severity }).steps[0])}</div>` : ""}</td>
            <td>${a.acknowledged ? `<span class="badge normal">acknowledged</span><div class="small muted">${esc(a.acknowledgedByEmail || "")}<br>${fmtDT(a.acknowledgedAt)}</div>${a.ackNote ? `<div class="small">“${esc(a.ackNote)}”</div>` : ""}` : '<span class="badge warning">open</span>'}</td>
            <td>${!a.acknowledged && canWrite() ? `<button class="btn btn-primary btn-sm" data-ack="${esc(a.id)}">${icon("checkSm")}Acknowledge</button>` : ""}</td>
          </tr>`).join("")}</tbody></table></div>` : emptyState(u.tab === "open" ? "No open alerts. Nice work." : "No alerts in this view.", "check")}
      </div>
    </div>`;
  $$("[data-tab]").forEach((b) => (b.onclick = () => { u.tab = b.dataset.tab; route(); }));
  $("#aSev").onchange = (e) => { u.severity = e.target.value; route(); };
  $$("[data-ack]").forEach((b) => (b.onclick = () => ackAlert(b.dataset.ack)));
  const meta = { filter: `${u.tab === "open" ? "Unacknowledged" : u.tab === "ack" ? "Acknowledged" : "All"} alerts${u.severity ? `, ${u.severity}` : ""}` };
  $("#aCsv").onclick = (e) => doExport(e.currentTarget, "csv", "alerts", list, meta);
  $("#aPdf").onclick = (e) => doExport(e.currentTarget, "pdf", "alerts", list, meta);
}

function ackAlert(id) {
  const a = S.alerts.find((x) => x.id === id);
  modal({
    title: "Acknowledge alert", confirmText: "Acknowledge",
    body: `<p class="muted" style="margin-top:0">${badge(a.severity)} <strong>${esc(a.productName)}</strong> · batch <span class="mono">${esc(a.batchId)}</span> · ${fmtNum(a.temperature, 1, " °C")}</p>
      <div class="field"><label>Corrective action / note</label><textarea class="input" id="ackNote" maxlength="500" placeholder="e.g. Door was open; closed and re-measured at 5.2 °C."></textarea></div>`,
    onConfirm: async (w) => {
      await S.store.acknowledgeAlert(id, $("#ackNote", w).value.trim());
      await refreshData();
      toast(S.store.mode === "demo" ? "Alert acknowledged" : "Alert acknowledged");
      route();
    },
  });
}

/* =====================================================================
   ML PREDICTION
   ===================================================================== */
function renderML(root) {
  const m = S.metrics;
  const fruits = m?.known_fruits || [];
  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Fruit spoilage prediction</h2><p>Random Forest model trained on the uploaded fruit dataset. It is a separate system and is <strong>never</strong> used for dairy, medicines, vaccines or frozen food.</p></div></div>
      ${!m ? `<div class="banner crit">${icon("alert")}<div><strong>Model not available.</strong> ${esc(S.metricsError || "")} Make sure <code>model.js</code> is in the same folder as <code>index.html</code>.</div></div>` : ""}
      <div class="grid two">
        <form class="card" id="mlForm" novalidate>
          <div class="card-head"><div><h3>Run a prediction</h3><div class="sub">All five inputs are required by the model.</div></div></div>
          <div class="card-body"><div class="form-grid">
            <div class="field"><label>Fruit</label><select class="input" id="mFruit" ${m ? "" : "disabled"}>${fruits.map((f) => `<option>${esc(f)}</option>`).join("")}</select></div>
            <div class="field"><label>Temperature</label><div class="input-group"><input class="input" id="mTemp" type="number" step="0.1" required placeholder="e.g. 24"><span class="suffix">°C</span></div></div>
            <div class="field"><label>Humidity</label><div class="input-group"><input class="input" id="mHum" type="number" step="0.1" min="0" max="100" required placeholder="e.g. 92"><span class="suffix">%</span></div></div>
            <div class="field"><label>Light</label><div class="input-group"><input class="input" id="mLight" type="number" step="0.01" min="0" required placeholder="e.g. 12.5"><span class="suffix">lux</span></div></div>
            <div class="field"><label>CO₂</label><div class="input-group"><input class="input" id="mCo2" type="number" step="1" min="0" required placeholder="e.g. 350"><span class="suffix">ppm</span></div></div>
            <div class="field" style="align-self:end"><button class="btn btn-primary btn-block" id="mGo" ${m ? "" : "disabled"}>${icon("cpu")}Predict</button></div>
          </div>
          <div class="err small" id="mErr" style="color:var(--crit);margin-top:8px"></div>
          ${m ? `<div class="fineprint">Training data ranges — ${Object.entries(m.dataset.feature_ranges_by_fruit).map(([f, r]) => `<strong>${esc(f)}</strong>: ${r.temperature.min}–${r.temperature.max} °C, ${r.humidity.min}–${r.humidity.max}% RH`).join(" · ")}. Inputs outside these ranges are extrapolations.</div>` : ""}
          </div>
          <div id="mResult" style="padding:0 20px 20px"></div>
        </form>
        <div class="card">
          <div class="card-head"><div><h3>Model evaluation</h3><div class="sub">${m ? `Held-out test set · ${m.test_metrics.test_rows} rows · trained ${esc(new Date(m.trained_at).toLocaleString())}` : "Unavailable"}</div></div>${m ? `<span class="tag">${esc(m.model_name)} v${esc(m.model_version)}</span>` : ""}</div>
          <div class="card-body">${m ? metricsBlock(m) : emptyState("Train the model to see metrics.", "cpu")}</div>
        </div>
      </div>
      ${m ? `
      <div class="grid two mt">
        <div class="card"><div class="card-head"><div><h3>Feature importance</h3><div class="sub">Mean decrease in impurity (Random Forest)</div></div></div><div class="card-body"><div class="chart-box"><canvas id="cImp"></canvas></div></div></div>
        <div class="card"><div class="card-head"><div><h3>Dataset &amp; preprocessing</h3><div class="sub">${esc(m.dataset.source_file)}</div></div></div><div class="card-body">${datasetBlock(m)}</div></div>
      </div>` : ""}
      <div class="card mt"><div class="card-head"><div><h3>Prediction history</h3><div class="sub">${S.predictions.length} predictions stored for your organization</div></div>
        <div class="actions"><button class="btn btn-ghost btn-sm" id="pCsv">${icon("csv")}CSV</button><button class="btn btn-ghost btn-sm" id="pPdf">${icon("pdf")}PDF</button></div></div>
        <div class="card-body flush">${predictionTable(S.predictions.slice(0, 50))}</div></div>
    </div>`;

  $("#pCsv").onclick = (e) => doExport(e.currentTarget, "csv", "predictions", S.predictions, { filter: "All fruit predictions" });
  $("#pPdf").onclick = (e) => doExport(e.currentTarget, "pdf", "predictions", S.predictions, { filter: "All fruit predictions" });
  if (!m) return;

  const imp = m.feature_importances;
  chart($("#cImp"), {
    type: "bar",
    data: { labels: imp.map((x) => x.feature), datasets: [{ data: imp.map((x) => x.importance), backgroundColor: imp.map((_, i) => (i < 3 ? "#14b8a6" : "#9fb3d1")), borderRadius: 6 }] },
    options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } },
  });

  $("#mlForm").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const btn = $("#mGo");
    const payload = { fruit: $("#mFruit").value, temperature: $("#mTemp").value, humidity: $("#mHum").value, light: $("#mLight").value, co2: $("#mCo2").value };
    const missing = Object.entries(payload).filter(([, v]) => v === "" || v == null).map(([k]) => k);
    if (missing.length) { $("#mErr").textContent = `Please fill in: ${missing.join(", ")}.`; return; }
    $("#mErr").textContent = "";
    busy(btn, true, "Predicting…");
    try {
      const { result } = await api.predictFruit(Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, k === "fruit" ? v : Number(v)])));
      let saveNote = "";
      if (canWrite()) {
        try {
          await S.store.savePrediction(result);
          saveNote = S.store.mode === "demo" ? "Stored in demo memory only (not in cloud)." : "Saved to prediction history in Firestore.";
          await refreshData();
        } catch (e) { saveNote = `Not saved: ${errMsg(e)}`; }
      } else saveNote = "Viewer role: prediction not saved to history.";
      $("#mResult").innerHTML = mlResultCard(result) + `<div class="small muted" style="margin-top:8px">${esc(saveNote)}</div>`;
      hydrateIcons($("#mResult"));
    } catch (e) {
      $("#mErr").textContent = e.fields ? Object.values(e.fields).join(" ") : e.message;
    } finally { busy(btn, false); }
  });
}

function metricsBlock(m) {
  const t = m.test_metrics;
  const cm = t.confusion_matrix;
  const [l0, l1] = cm.labels;
  return `
    <div class="metric-tiles">
      <div class="metric-tile"><div class="k">Accuracy</div><div class="v">${pct(t.accuracy)}</div></div>
      <div class="metric-tile"><div class="k">Precision</div><div class="v">${pct(t.precision_macro)}</div></div>
      <div class="metric-tile"><div class="k">Recall</div><div class="v">${pct(t.recall_macro)}</div></div>
      <div class="metric-tile"><div class="k">F1-score</div><div class="v">${pct(t.f1_macro)}</div></div>
    </div>
    <div class="small muted" style="margin:8px 0 14px">Precision / recall / F1 are macro-averaged. 5-fold CV on the training split: ${pct(m.cross_validation.accuracy_mean)} ± ${pct(m.cross_validation.accuracy_std)}.</div>
    <div class="grid two" style="gap:16px">
      <div><div style="font-weight:700;margin-bottom:8px">Confusion matrix</div>
        <div class="cm">
          <div class="h"></div><div class="h">Pred. ${esc(l0)}</div><div class="h">Pred. ${esc(l1)}</div>
          <div class="h" style="text-align:right">Actual ${esc(l0)}</div><div class="c-ok">${cm.matrix[0][0]}</div><div class="c-bad">${cm.matrix[0][1]}</div>
          <div class="h" style="text-align:right">Actual ${esc(l1)}</div><div class="c-bad">${cm.matrix[1][0]}</div><div class="c-ok">${cm.matrix[1][1]}</div>
        </div></div>
      <div><div style="font-weight:700;margin-bottom:8px">Per class</div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Class</th><th class="num">Prec.</th><th class="num">Recall</th><th class="num">F1</th><th class="num">n</th></tr></thead><tbody>
        ${Object.entries(t.per_class).map(([k, v]) => `<tr><td>${badge(k.toLowerCase())}</td><td class="num">${(v.precision * 100).toFixed(1)}</td><td class="num">${(v.recall * 100).toFixed(1)}</td><td class="num">${(v.f1 * 100).toFixed(1)}</td><td class="num">${v.support}</td></tr>`).join("")}
        </tbody></table></div></div>
    </div>
    <div class="fineprint">Metrics are computed on rows the model never saw during training (stratified ${Math.round(m.test_size * 100)}% hold-out, seed ${m.random_seed}). High scores reflect this specific dataset and may not transfer to other storage conditions. ${esc(m.scope_note)}</div>`;
}

function datasetBlock(m) {
  const d = m.dataset;
  const row = (k, v) => `<tr><td class="muted">${esc(k)}</td><td class="num"><strong>${esc(v)}</strong></td></tr>`;
  return `<div class="table-wrap"><table class="table"><tbody>
    ${row("Raw rows in CSV", d.rows_raw)}
    ${row("Rows with missing values removed", d.rows_missing_dropped)}
    ${row("Rows with invalid numbers removed", d.rows_invalid_numeric_dropped + d.rows_out_of_bounds_dropped)}
    ${row("Exact duplicate rows removed", d.rows_duplicates_dropped)}
    ${row("Rows used for modelling", d.rows_final)}
    ${row("Train / test rows", `${m.train_rows} / ${m.test_metrics.test_rows}`)}
    ${row("Class distribution", Object.entries(d.class_distribution).map(([k, v]) => `${k} ${v}`).join(" · "))}
    ${row("Label normalisation", Object.entries(d.label_normalisation).filter(([a, b]) => a !== b).map(([a, b]) => `${a}→${b}`).join(", ") || "none")}
    ${row("Fruits", Object.entries(d.fruit_distribution).map(([k, v]) => `${k} ${v}`).join(" · "))}
    ${row("Fruit encoding", "One-hot")}
  </tbody></table></div>
  <div class="small muted" style="margin-top:10px">Original columns: ${d.original_columns.map((c) => `<code>${esc(c)}</code>`).join(" ")}</div>`;
}

function predictionTable(list) {
  if (!list.length) return emptyState("No predictions yet.", "cpu");
  return `<div class="table-wrap"><table class="table"><thead><tr><th>Time</th><th>Fruit</th><th class="num">Temp</th><th class="num">Humidity</th><th class="num">Light</th><th class="num">CO₂</th><th>Prediction</th><th class="num">Confidence</th><th>Source</th></tr></thead><tbody>
    ${list.map((p) => `<tr><td>${fmtDT(p.createdAt)}</td><td>${esc(p.fruit)}</td><td class="num">${fmtNum(p.inputs?.temperature, 1)}</td><td class="num">${fmtNum(p.inputs?.humidity, 0)}</td><td class="num">${fmtNum(p.inputs?.light, 2)}</td><td class="num">${fmtNum(p.inputs?.co2, 0)}</td>
      <td>${badge(String(p.prediction).toLowerCase())}${p.warnings?.length ? ` <span title="${esc(p.warnings.join(" "))}" class="tag demo">extrapolated</span>` : ""}</td>
      <td class="num">${typeof p.confidence === "number" ? `${(p.confidence * 100).toFixed(1)}%` : "—"}</td>
      <td class="small">${p.batchId ? `<a class="mono" href="#/batches?id=${encodeURIComponent(p.batchId)}">${esc(p.batchId)}</a>` : "ML page"}</td></tr>`).join("")}
    </tbody></table></div>`;
}

/* =====================================================================
   ANALYTICS
   ===================================================================== */
function renderAnalytics(root) {
  const u = S.ui.analytics;
  const cutoff = u.days ? Date.now() - u.days * 864e5 : 0;
  const R = S.readings.filter((r) => r.recordedAt?.getTime() >= cutoff && (!u.product || r.productName === u.product));
  const products = [...new Set(S.readings.map((r) => r.productName))].sort();
  const temps = R.map((r) => r.temperature).filter((x) => typeof x === "number");
  const hums = R.map((r) => r.humidity).filter((x) => typeof x === "number");
  const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Analytics</h2><p>Interactive trends from your manual readings. Hover charts for details; click legend items to toggle series.</p></div>
        <div class="actions">
          <select class="input" id="anDays" style="width:auto">${[[7, "Last 7 days"], [30, "Last 30 days"], [90, "Last 90 days"], [0, "All time"]].map(([d, l]) => `<option value="${d}" ${u.days === d ? "selected" : ""}>${l}</option>`).join("")}</select>
          <select class="input" id="anProd" style="width:auto"><option value="">All products</option>${products.map((p) => `<option ${u.product === p ? "selected" : ""}>${esc(p)}</option>`).join("")}</select>
        </div></div>
      <div class="grid kpis">
        ${kpi("Readings in period", R.length, "list", "navy", u.days ? `last ${u.days} days` : "all time")}
        ${kpi("Average temperature", avg(temps) == null ? "—" : `${avg(temps).toFixed(1)} °C`, "thermo", "teal", temps.length ? `min ${Math.min(...temps).toFixed(1)} · max ${Math.max(...temps).toFixed(1)}` : "")}
        ${kpi("Average humidity", avg(hums) == null ? "—" : `${avg(hums).toFixed(1)}%`, "droplet", "teal", `${hums.length} readings with humidity`)}
        ${kpi("Out-of-range rate", R.length ? `${((R.filter((r) => r.status !== "normal").length / R.length) * 100).toFixed(1)}%` : "—", "alert", "red", `${R.filter((r) => r.status === "critical").length} critical`)}
      </div>
      ${R.length ? `
      <div class="card mt"><div class="card-head"><div><h3>Temperature over time</h3><div class="sub">Each line is a product · dashed lines show configured limits when one product is selected</div></div></div><div class="card-body"><div class="chart-box tall"><canvas id="anTemp"></canvas></div></div></div>
      <div class="grid two mt">
        <div class="card"><div class="card-head"><div><h3>Humidity over time</h3><div class="sub">Per product</div></div></div><div class="card-body"><div class="chart-box"><canvas id="anHum"></canvas></div></div></div>
        <div class="card"><div class="card-head"><div><h3>Daily averages</h3><div class="sub">Average temperature and humidity per day</div></div></div><div class="card-body"><div class="chart-box"><canvas id="anDaily"></canvas></div></div></div>
      </div>
      <div class="grid three mt">
        <div class="card"><div class="card-head"><h3>Status distribution</h3></div><div class="card-body"><div class="chart-box short"><canvas id="anStatus"></canvas></div></div></div>
        <div class="card"><div class="card-head"><h3>Status by product</h3></div><div class="card-body"><div class="chart-box short"><canvas id="anProdBar"></canvas></div></div></div>
        <div class="card"><div class="card-head"><h3>Readings by location</h3></div><div class="card-body"><div class="chart-box short"><canvas id="anLoc"></canvas></div></div></div>
      </div>` : `<div class="card mt">${emptyState("No readings in this period.", "chart")}</div>`}
    </div>`;
  $("#anDays").onchange = (e) => { u.days = Number(e.target.value); route(); };
  $("#anProd").onchange = (e) => { u.product = e.target.value; route(); };
  if (!R.length) return;

  const byProd = {};
  for (const r of [...R].sort((a, b) => a.recordedAt - b.recordedAt)) (byProd[r.productName] ||= []).push(r);
  const timeAxis = {
    type: "linear",
    ticks: { maxTicksLimit: 8, callback: (v) => new Date(v).toLocaleDateString([], { month: "short", day: "numeric" }) },
  };
  const tip = { callbacks: { title: (items) => fmtDT(new Date(items[0].parsed.x)) } };
  const series = (key) => Object.entries(byProd).map(([name, rs], i) => ({
    label: name, data: rs.filter((r) => typeof r[key] === "number").map((r) => ({ x: r.recordedAt.getTime(), y: r[key] })),
    borderColor: PALETTE[i % PALETTE.length], backgroundColor: PALETTE[i % PALETTE.length], tension: 0.3, pointRadius: 3, borderWidth: 2,
  })).filter((d) => d.data.length);

  const tempSets = series("temperature");
  if (u.product && byProd[u.product]) {
    const rs = byProd[u.product];
    const xs = [rs[0].recordedAt.getTime(), rs[rs.length - 1].recordedAt.getTime()];
    tempSets.push({ label: "Max limit", data: xs.map((x) => ({ x, y: rs[rs.length - 1].rangeMax })), borderColor: "rgba(239,68,68,.7)", borderDash: [6, 5], pointRadius: 0, borderWidth: 1.5 });
    tempSets.push({ label: "Min limit", data: xs.map((x) => ({ x, y: rs[rs.length - 1].rangeMin })), borderColor: "rgba(59,130,246,.7)", borderDash: [6, 5], pointRadius: 0, borderWidth: 1.5 });
  }
  chart($("#anTemp"), { type: "line", data: { datasets: tempSets }, options: { scales: { x: timeAxis, y: { title: { display: true, text: "°C" } } }, plugins: { tooltip: tip } } });
  chart($("#anHum"), { type: "line", data: { datasets: series("humidity") }, options: { scales: { x: timeAxis, y: { suggestedMin: 0, suggestedMax: 100, title: { display: true, text: "%" } } }, plugins: { tooltip: tip } } });

  const days = {};
  for (const r of R) {
    const k = r.recordedAt.toISOString().slice(0, 10);
    const d = (days[k] ||= { t: [], h: [] });
    if (typeof r.temperature === "number") d.t.push(r.temperature);
    if (typeof r.humidity === "number") d.h.push(r.humidity);
  }
  const dk = Object.keys(days).sort();
  chart($("#anDaily"), {
    data: {
      labels: dk.map((d) => new Date(`${d}T12:00:00`).toLocaleDateString([], { month: "short", day: "numeric" })),
      datasets: [
        { type: "bar", label: "Avg humidity (%)", data: dk.map((d) => avg(days[d].h)), backgroundColor: "rgba(20,184,166,.35)", borderRadius: 5, yAxisID: "y1" },
        { type: "line", label: "Avg temperature (°C)", data: dk.map((d) => avg(days[d].t)), borderColor: "#1f4a87", backgroundColor: "#1f4a87", tension: 0.3, pointRadius: 3 },
      ],
    },
    options: { scales: { y: { title: { display: true, text: "°C" } }, y1: { position: "right", min: 0, max: 100, grid: { drawOnChartArea: false }, title: { display: true, text: "%" } } } },
  });
  const sc = { normal: 0, warning: 0, critical: 0 };
  R.forEach((r) => sc[r.status]++);
  chart($("#anStatus"), { type: "doughnut", data: { labels: ["Normal", "Warning", "Critical"], datasets: [{ data: [sc.normal, sc.warning, sc.critical], backgroundColor: [STATUS_COLORS.normal, STATUS_COLORS.warning, STATUS_COLORS.critical], borderWidth: 0 }] }, options: { cutout: "68%", plugins: { legend: { position: "bottom" } } } });
  const pn = Object.keys(byProd);
  chart($("#anProdBar"), {
    type: "bar",
    data: { labels: pn, datasets: ["normal", "warning", "critical"].map((s) => ({ label: s, data: pn.map((p) => byProd[p].filter((r) => r.status === s).length), backgroundColor: STATUS_COLORS[s], borderRadius: 4 })) },
    options: { plugins: { legend: { position: "bottom" } }, scales: { x: { stacked: true, ticks: { callback(v) { const l = this.getLabelForValue(v); return l.length > 12 ? `${l.slice(0, 11)}…` : l; } } }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } },
  });
  const loc = {};
  R.forEach((r) => (loc[r.location] = (loc[r.location] || 0) + 1));
  chart($("#anLoc"), { type: "bar", data: { labels: Object.keys(loc), datasets: [{ data: Object.values(loc), backgroundColor: "#1f4a87", borderRadius: 6 }] }, options: { indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, ticks: { precision: 0 } } } } });
}

/* =====================================================================
   REPORTS
   ===================================================================== */
function renderReports(root) {
  const batches = batchSummaries();
  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Reports</h2><p>CSV and PDF files are generated in your browser (CSV includes spreadsheet-injection protection).</p></div></div>
      <div class="grid two">
        <div class="card report-card">
          <div class="ri">${icon("list")}</div><h3>Reading report</h3><p>All readings in a date range, optionally filtered by status.</p>
          <div class="form-grid">
            <div class="field"><label>From</label><input class="input" type="date" id="rFrom"></div>
            <div class="field"><label>To</label><input class="input" type="date" id="rTo"></div>
            <div class="field full"><label>Status</label><select class="input" id="rStatus"><option value="">All statuses</option><option value="normal">Normal</option><option value="warning">Warning</option><option value="critical">Critical</option><option value="out">Warning + critical</option></select></div>
          </div>
          <div class="actions"><button class="btn btn-primary" data-r="readings:csv">${icon("csv")}CSV</button><button class="btn btn-navy" data-r="readings:pdf">${icon("pdf")}PDF</button></div>
        </div>
        <div class="card report-card">
          <div class="ri">${icon("box")}</div><h3>Batch report</h3><p>Every reading for one batch in chronological order, with summary.</p>
          <div class="field"><label>Batch</label><select class="input" id="rBatch">${batches.length ? batches.map((b) => `<option value="${esc(b.batchId)}">${esc(b.batchId)} — ${esc(b.productName)} (${b.readings.length})</option>`).join("") : "<option value=''>No batches yet</option>"}</select></div>
          <div class="actions"><button class="btn btn-primary" data-r="batch:csv" ${batches.length ? "" : "disabled"}>${icon("csv")}CSV</button><button class="btn btn-navy" data-r="batch:pdf" ${batches.length ? "" : "disabled"}>${icon("pdf")}PDF</button></div>
        </div>
        <div class="card report-card">
          <div class="ri">${icon("bell")}</div><h3>Alert report</h3><p>Warning and critical alerts with acknowledgement status.</p>
          <div class="field"><label>Include</label><select class="input" id="rAlerts"><option value="all">All alerts</option><option value="open">Unacknowledged only</option><option value="ack">Acknowledged only</option><option value="critical">Critical only</option></select></div>
          <div class="actions"><button class="btn btn-primary" data-r="alerts:csv">${icon("csv")}CSV</button><button class="btn btn-navy" data-r="alerts:pdf">${icon("pdf")}PDF</button></div>
        </div>
        <div class="card report-card">
          <div class="ri">${icon("cpu")}</div><h3>Fruit ML prediction report</h3><p>All fruit-spoilage model predictions with inputs and model confidence.</p>
          <div class="actions" style="margin-top:auto"><button class="btn btn-primary" data-r="predictions:csv">${icon("csv")}CSV</button><button class="btn btn-navy" data-r="predictions:pdf">${icon("pdf")}PDF</button></div>
        </div>
      </div>
    </div>`;
  $$("[data-r]").forEach((b) => (b.onclick = () => {
    const [type, fmt] = b.dataset.r.split(":");
    let rows = [], meta = {}, name;
    if (type === "readings") {
      const from = $("#rFrom").value, to = $("#rTo").value, st = $("#rStatus").value;
      rows = S.readings.filter((r) => (!from || r.recordedAt >= new Date(`${from}T00:00:00`)) && (!to || r.recordedAt <= new Date(`${to}T23:59:59`)) &&
        (!st || (st === "out" ? r.status !== "normal" : r.status === st))).sort((a, b) => a.recordedAt - b.recordedAt);
      meta.filter = `${from || "start"} to ${to || "now"}${st ? `, status: ${st === "out" ? "warning + critical" : st}` : ""}`;
      const c = { normal: 0, warning: 0, critical: 0 }; rows.forEach((r) => c[r.status]++);
      meta.summary = [`Normal ${c.normal} · Warning ${c.warning} · Critical ${c.critical}`];
    } else if (type === "batch") {
      const bt = batches.find((x) => x.batchId === $("#rBatch").value);
      if (!bt) return;
      rows = bt.readings;
      meta = { filter: `Batch ${bt.batchId}`, summary: [`Product: ${bt.productName}`, `Locations: ${bt.locations.join(", ")}`, `Worst status: ${bt.worst}`] };
      name = `coldguard_batch_${bt.batchId}`;
    } else if (type === "alerts") {
      const f = $("#rAlerts").value;
      rows = S.alerts.filter((a) => f === "all" || (f === "open" ? !a.acknowledged : f === "ack" ? a.acknowledged : a.severity === "critical"));
      meta.filter = { all: "All alerts", open: "Unacknowledged", ack: "Acknowledged", critical: "Critical only" }[f];
    } else {
      rows = S.predictions;
      meta.filter = "All fruit predictions";
    }
    doExport(b, fmt, type, rows, meta, name);
  }));
}

async function doExport(btn, fmt, type, rows, meta = {}, name) {
  if (!rows.length) return toast("Nothing to export for this selection.", "warn");
  meta.organization = S.store.org?.name || "";
  busy(btn, true, "");
  try {
    if (fmt === "csv") await exportCsv(type, rows, meta, name);
    else exportPdf(type, rows, meta, name);
    toast(`${fmt.toUpperCase()} report downloaded (${rows.length} rows)`);
  } catch (e) { toast(`Export failed: ${e.message}`, "err"); }
  finally { busy(btn, false); }
}

/* =====================================================================
   SETTINGS
   ===================================================================== */
function renderSettings(root) {
  const tab = S.ui.settingsTab;
  const admin = isAdmin();
  root.innerHTML = `
    <div class="page">
      <div class="page-head"><div><h2>Settings</h2><p>${admin ? "Manage your organization. Changes apply to everyone in it." : "Read-only — only administrators can change settings."}</p></div></div>
      ${admin ? "" : `<div class="banner info">${icon("shield")}<div>You are signed in as <strong>${esc(role())}</strong>. Firestore security rules prevent non-admins from changing these settings.</div></div>`}
      <div class="card">
        <div class="tabs">${[["org", "Organization"], ["products", "Products & ranges"], ["locations", "Storage locations"], ["users", "User access"]].map(([k, l]) => `<button data-st="${k}" class="${tab === k ? "active" : ""}">${l}</button>`).join("")}</div>
        <div class="card-body" id="stBody"></div>
      </div>
    </div>`;
  $$("[data-st]").forEach((b) => (b.onclick = () => { S.ui.settingsTab = b.dataset.st; route(); }));
  const body = $("#stBody");
  ({ org: settingsOrg, products: settingsProducts, locations: settingsLocations, users: settingsUsers })[tab](body, admin);
  hydrateIcons(body);
}

function settingsOrg(body, admin) {
  const o = S.store.org || {};
  const s = o.settings || {};
  body.innerHTML = `
    <form id="orgForm" style="max-width:640px">
      <div class="form-grid">
        <div class="field full"><label>Organization name</label><input class="input" id="oName" maxlength="120" value="${esc(o.name)}" ${admin ? "" : "disabled"} required></div>
        <div class="field"><label>Timezone</label><input class="input" id="oTz" maxlength="64" value="${esc(s.timezone || "")}" ${admin ? "" : "disabled"}><div class="hint">Display only; times are shown in each viewer's local time.</div></div>
        <div class="field"><label>Contact email for alerts</label><input class="input" id="oEmail" type="email" maxlength="120" value="${esc(s.contactEmail || "")}" ${admin ? "" : "disabled"}><div class="hint">Shown on reports. ColdGuard does not send emails automatically.</div></div>
        <div class="field full"><label>Compliance / handling notes</label><textarea class="input" id="oNotes" maxlength="1000" ${admin ? "" : "disabled"} placeholder="e.g. Vaccine excursions must be reported to the pharmacist on duty.">${esc(s.complianceNotes || "")}</textarea></div>
      </div>
      ${admin ? `<div class="actions mt"><button class="btn btn-primary" id="oSave">${icon("checkSm")}Save organization</button></div>` : ""}
    </form>
    <div class="fineprint mt">Organization ID: <code>${esc(S.store.profile.orgId)}</code> · Data mode: <strong>${S.store.mode === "demo" ? "Local (saved in this browser)" : "Firebase Firestore"}</strong></div>`;
  if (!admin) return;
  $("#orgForm").onsubmit = async (e) => {
    e.preventDefault();
    const name = $("#oName").value.trim();
    const email = $("#oEmail").value.trim();
    if (name.length < 2) return toast("Organization name is too short.", "err");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Contact email is not valid.", "err");
    const btn = $("#oSave");
    busy(btn, true, "Saving…");
    try {
      await S.store.updateOrg({ name, settings: { ...(S.store.org.settings || {}), timezone: $("#oTz").value.trim(), contactEmail: email, complianceNotes: $("#oNotes").value.trim() } });
      $("#userRole").textContent = `${role()} · ${S.store.org.name}`;
      toast(S.store.mode === "demo" ? "Saved in demo memory (not cloud)" : "Organization saved");
    } catch (err) { toast(errMsg(err), "err"); }
    busy(btn, false);
  };
}

function settingsProducts(body, admin) {
  body.innerHTML = `
    <div class="banner warn">${icon("alert")}<div>Values marked <span class="tag demo">Demo default</span> are illustrative starting points only. Replace them with the limits in the manufacturer's instructions and the regulations that apply to you. Editing a product marks it as organization-configured.</div></div>
    ${admin ? `<div class="actions" style="margin-bottom:12px"><button class="btn btn-primary" id="pAdd">${icon("plus")}Add product</button><button class="btn btn-ghost" id="pReset">${icon("refresh")}Add missing demo defaults</button></div>` : ""}
    <div class="table-wrap"><table class="table"><thead><tr><th>Product</th><th>Category</th><th class="num">Min °C</th><th class="num">Max °C</th><th class="num">Critical dev.</th><th class="num">Critical exposure</th><th>Humidity</th><th>ML fruit</th><th>Source</th>${admin ? "<th></th>" : ""}</tr></thead><tbody>
    ${S.products.map((p) => `<tr>
      <td><strong>${esc(p.name)}</strong></td><td>${esc(catName(p.category))}</td>
      <td class="num">${esc(p.minTemp)}</td><td class="num">${esc(p.maxTemp)}</td><td class="num">${esc(p.criticalDeviation)} °C</td><td class="num">${esc(p.criticalExposureMinutes)} min</td>
      <td>${p.minHumidity != null ? `${esc(p.minHumidity)}–${esc(p.maxHumidity)}%` : "—"}</td><td>${esc(p.mlFruit || "—")}</td>
      <td>${p.isDemoDefault ? '<span class="tag demo">Demo default</span>' : '<span class="tag">Org-configured</span>'}</td>
      ${admin ? `<td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-pe="${esc(p.id)}">${icon("edit")}</button> <button class="btn btn-danger btn-sm" data-pd="${esc(p.id)}">${icon("trash")}</button></td>` : ""}
    </tr>`).join("") || `<tr><td colspan="10">${emptyState("No products configured.", "box")}</td></tr>`}
    </tbody></table></div>`;
  if (!admin) return;
  $("#pAdd").onclick = () => productModal(null);
  $("#pReset").onclick = async (e) => {
    const have = new Set(S.products.map((p) => p.key));
    const missing = S.defaultProducts.filter((p) => !have.has(p.key));
    if (!missing.length) return toast("All demo defaults are already present.");
    busy(e.currentTarget, true, "Adding…");
    try { for (const p of missing) await S.store.saveProduct(p); await refreshData(); toast(`Added ${missing.length} demo default product(s)`); route(); }
    catch (err) { toast(errMsg(err), "err"); busy(e.currentTarget, false); }
  };
  $$("[data-pe]").forEach((b) => (b.onclick = () => productModal(S.products.find((p) => p.id === b.dataset.pe))));
  $$("[data-pd]").forEach((b) => (b.onclick = () => {
    const p = S.products.find((x) => x.id === b.dataset.pd);
    modal({ title: "Delete product?", danger: true, confirmText: "Delete", body: `<p>Delete <strong>${esc(p.name)}</strong>? Existing readings keep the range that was used when they were recorded.</p>`,
      onConfirm: async () => { await S.store.deleteProduct(p.id); await refreshData(); toast("Product deleted"); route(); } });
  }));
}

function productModal(p) {
  const fruits = S.metrics?.known_fruits || ["Banana", "Orange", "Pineapple", "Tomato"];
  const v = (k, d = "") => esc(p?.[k] ?? d);
  modal({
    title: p ? `Edit ${p.name}` : "Add product", wide: true,
    body: `<form class="form-grid" id="pf" novalidate>
      <div class="field full"><label>Product name</label><input class="input" name="name" maxlength="120" value="${v("name")}" required></div>
      <div class="field"><label>Category</label><select class="input" name="category">${Object.entries(S.categories).map(([k, l]) => `<option value="${esc(k)}" ${p?.category === k ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
      <div class="field"><label>ML fruit link <span class="opt">(produce only)</span></label><select class="input" name="mlFruit"><option value="">None</option>${fruits.map((f) => `<option ${p?.mlFruit === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
      <div class="field"><label>Minimum temperature (°C)</label><input class="input" name="minTemp" type="number" step="0.1" value="${v("minTemp")}" required></div>
      <div class="field"><label>Maximum temperature (°C)</label><input class="input" name="maxTemp" type="number" step="0.1" value="${v("maxTemp")}" required></div>
      <div class="field"><label>Critical deviation (°C)</label><input class="input" name="criticalDeviation" type="number" step="0.1" min="0.1" value="${v("criticalDeviation", 2)}" required><div class="hint">Deviation beyond the range that is critical immediately.</div></div>
      <div class="field"><label>Critical exposure (minutes)</label><input class="input" name="criticalExposureMinutes" type="number" step="1" min="1" value="${v("criticalExposureMinutes", 60)}" required><div class="hint">Any out-of-range exposure this long is critical.</div></div>
      <div class="field"><label>Min humidity (%) <span class="opt">(optional)</span></label><input class="input" name="minHumidity" type="number" step="1" min="0" max="100" value="${v("minHumidity")}"></div>
      <div class="field"><label>Max humidity (%) <span class="opt">(optional)</span></label><input class="input" name="maxHumidity" type="number" step="1" min="0" max="100" value="${v("maxHumidity")}"></div>
      <div class="field full"><label>Source / reference</label><input class="input" name="source" maxlength="300" value="${p?.isDemoDefault ? "" : v("source")}" placeholder="e.g. Manufacturer SmPC section 6.4, rev. 2026-03"></div>
      <div class="err full" id="pfErr"></div></form>`,
    onConfirm: async (w) => {
      const f = Object.fromEntries(new FormData($("#pf", w)).entries());
      const err = (m) => { $("#pfErr", w).textContent = m; return false; };
      if (f.name.trim().length < 2) return err("Name is required.");
      const n = (k) => (f[k] === "" ? null : Number(f[k]));
      const [mn, mx, cd, ce, hmin, hmax] = ["minTemp", "maxTemp", "criticalDeviation", "criticalExposureMinutes", "minHumidity", "maxHumidity"].map(n);
      if (mn == null || mx == null || !isFinite(mn) || !isFinite(mx)) return err("Minimum and maximum temperature are required.");
      if (mn < -90 || mx > 60) return err("Temperatures must be between -90 and 60 °C.");
      if (mn >= mx) return err("Maximum temperature must be greater than minimum.");
      if (!(cd > 0) || !(ce >= 1)) return err("Critical deviation must be > 0 and critical exposure ≥ 1 minute.");
      if ((hmin == null) !== (hmax == null)) return err("Give both humidity limits or neither.");
      if (hmin != null && (hmin < 0 || hmax > 100 || hmin >= hmax)) return err("Humidity range must be within 0–100% with min < max.");
      await S.store.saveProduct({ id: p?.id, key: p?.key || f.name, name: f.name.trim(), category: f.category, mlFruit: f.category === "produce" ? f.mlFruit || null : null,
        minTemp: mn, maxTemp: mx, criticalDeviation: cd, criticalExposureMinutes: ce, minHumidity: hmin, maxHumidity: hmax, isDemoDefault: false, source: f.source.trim() });
      await refreshData();
      toast(S.store.mode === "demo" ? "Product saved (demo memory only)" : "Product saved");
      route();
    },
  });
}

function settingsLocations(body, admin) {
  const locs = S.store.org?.locations || [];
  body.innerHTML = `
    <p class="muted" style="margin-top:0">Locations appear as suggestions on the Add Reading form.</p>
    <div class="chips">${locs.map((l, i) => `<span class="chip">${icon("pin")}${esc(l)}${admin ? `<button data-li="${i}" aria-label="Remove">${icon("x")}</button>` : ""}</span>`).join("") || '<span class="muted">No locations yet.</span>'}</div>
    ${admin ? `<form class="actions mt" id="locForm" style="max-width:520px"><input class="input" id="locName" maxlength="80" placeholder="e.g. Walk-in Freezer 2" style="flex:1"><button class="btn btn-primary">${icon("plus")}Add location</button></form>` : ""}`;
  if (!admin) return;
  const save = async (list) => {
    try { await S.store.updateOrg({ locations: list }); toast("Locations updated"); route(); }
    catch (e) { toast(errMsg(e), "err"); }
  };
  $("#locForm").onsubmit = (e) => {
    e.preventDefault();
    const v = $("#locName").value.trim();
    if (!v) return;
    if (locs.some((l) => l.toLowerCase() === v.toLowerCase())) return toast("That location already exists.", "warn");
    if (locs.length >= 100) return toast("Maximum of 100 locations.", "warn");
    save([...locs, v]);
  };
  $$("[data-li]").forEach((b) => (b.onclick = () => save(locs.filter((_, i) => i !== Number(b.dataset.li)))));
}

async function settingsUsers(body, admin) {
  if (!admin) {
    body.innerHTML = `<p class="muted">Your role: <strong>${esc(role())}</strong>. Ask an administrator to change your access.</p>`;
    return;
  }
  if (S.store.mode === "demo") {
    body.innerHTML = `<div class="banner info">${icon("info")}<div>User management and invitations require Firebase Authentication. Configure <code>firebase-config.js</code> to enable them.</div></div>`;
    return;
  }
  body.innerHTML = `<div class="empty"><span class="spinner" style="border-color:#dbe3ef;border-top-color:var(--navy-700);display:inline-block"></span></div>`;
  let users = [], invites = [];
  try { [users, invites] = await Promise.all([S.store.listUsers(), S.store.listInvites()]); }
  catch (e) { body.innerHTML = `<div class="banner crit">${icon("alert")}<div>${esc(errMsg(e))}</div></div>`; hydrateIcons(body); return; }
  const me = S.store.user.uid;
  body.innerHTML = `
    <div class="grid main-side">
      <div>
        <h3 style="font-size:14px;margin-bottom:10px">Members (${users.length})</h3>
        <div class="table-wrap"><table class="table"><thead><tr><th>User</th><th>Role</th><th>Access</th></tr></thead><tbody>
        ${users.map((u) => `<tr>
          <td><strong>${esc(u.displayName || "—")}</strong><div class="small muted">${esc(u.email)}</div></td>
          <td>${u.uid === me ? `<span class="tag">${esc(u.role)} (you)</span>` : `<select class="input" data-role="${esc(u.uid)}" style="width:auto;padding:5px 8px">${ROLES.map((r) => `<option ${u.role === r ? "selected" : ""}>${r}</option>`).join("")}</select>`}</td>
          <td>${u.uid === me ? '<span class="badge normal">active</span>' :`<button class="btn btn-sm ${u.active ? "btn-danger" : "btn-ghost"}" data-act="${esc(u.uid)}" data-v="${u.active ? "0" : "1"}">${u.active ? "Disable" : "Enable"}</button>`}</td>
        </tr>`).join("")}</tbody></table></div>
        <div class="fineprint"><strong>admin</strong> — everything incl. settings and users · <strong>operator</strong> — add readings, acknowledge alerts, run predictions · <strong>viewer</strong> — read-only. You cannot change your own role.</div>
      </div>
      <div>
        <h3 style="font-size:14px;margin-bottom:10px">Invite a user</h3>
        <form id="invForm" class="card" style="padding:16px">
          <div class="field" style="margin-bottom:10px"><label>Email</label><input class="input" id="invEmail" type="email" maxlength="120" required placeholder="colleague@example.com"></div>
          <div class="field" style="margin-bottom:12px"><label>Role</label><select class="input" id="invRole"><option>operator</option><option>viewer</option><option>admin</option></select></div>
          <button class="btn btn-primary btn-block">${icon("mail")}Create invitation</button>
          <div class="small muted" style="margin-top:10px">The person registers with this email, verifies it, and can then join your organization. No email is sent automatically — tell them to register.</div>
        </form>
        <h3 style="font-size:14px;margin:18px 0 10px">Pending invitations (${invites.length})</h3>
        ${invites.length ? `<ul class="list card">${invites.map((i) => `<li><div class="grow"><div class="title">${esc(i.email)}</div><div class="meta">${esc(i.role)}</div></div><button class="btn btn-danger btn-sm" data-inv="${esc(i.email)}">Revoke</button></li>`).join("")}</ul>` : '<div class="muted small">None.</div>'}
      </div>
    </div>`;
  hydrateIcons(body);
  $$("[data-role]").forEach((s) => (s.onchange = async () => {
    try { await S.store.updateUser(s.dataset.role, { role: s.value }); toast("Role updated"); }
    catch (e) { toast(errMsg(e), "err"); route(); }
  }));
  $$("[data-act]").forEach((b) => (b.onclick = async () => {
    try { await S.store.updateUser(b.dataset.act, { active: b.dataset.v === "1" }); toast(b.dataset.v === "1" ? "User enabled" : "User disabled"); route(); }
    catch (e) { toast(errMsg(e), "err"); }
  }));
  $$("[data-inv]").forEach((b) => (b.onclick = async () => {
    try { await S.store.deleteInvite(b.dataset.inv); toast("Invitation revoked"); route(); } catch (e) { toast(errMsg(e), "err"); }
  }));
  $("#invForm").onsubmit = async (e) => {
    e.preventDefault();
    const email = $("#invEmail").value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Enter a valid email address.", "err");
    if (users.some((u) => (u.email || "").toLowerCase() === email)) return toast("That user is already a member.", "warn");
    try { await S.store.createInvite(email, $("#invRole").value); toast("Invitation created"); route(); }
    catch (err) { toast(errMsg(err), "err"); }
  };
}

/* =====================================================================
   DEMO SAMPLE DATA (demo mode only, clearly labelled)
   ===================================================================== */
boot();

})();
