# ColdGuard AI — Smart Cold Chain Monitoring (HTML / CSS / JS prototype)

A front-end-only prototype: **no Python, no server, no install**. Everything runs in the browser:

* Rule-based temperature assessment (Normal / Warning / Critical) for dairy, vaccines, medicines, frozen food and produce
* Fruit spoilage prediction using the real trained Random Forest (300 trees), exported to `model.js`
  (gives the same Good/Bad result as the original Python model on all 1,623 held-out test rows)
* Dashboard, reading history, batch monitoring, alerts, analytics charts, CSV and PDF reports
* **How to make everything normal:** every Warning / Critical reading shows numbered steps to fix it
  (how many °C to cool or warm it, what to check for that product type, when to quarantine, re-measure and
  acknowledge). The dashboard lists every batch whose latest reading is not normal, with its steps.

## Files

| File | What it is |
|---|---|
| `index.html` | Dashboard (opens straight into local mode with sample readings) |
| `login.html`, `register.html` | Sign-in pages (used only if you connect Firebase) |
| `style.css` | All styling |
| `app.js` | Dashboard logic, temperature rules, ML prediction, reports |
| `auth.js` | Sign-in / register logic |
| `model.js` | The trained fruit spoilage model + its test metrics (generated, do not edit) |
| `firebase-config.js` | Optional: paste your Firebase web config here for real cloud storage |
| `favicon.svg` | Tab icon |

## Run it

* **Quickest:** double-click `index.html`.
* **VS Code:** open this folder, right-click `index.html` → **Open with Live Server**.
* **GitHub Pages:** upload all files to the top level of a repository →
  *Settings → Pages → Deploy from a branch → main / (root)* → open `https://<user>.github.io/<repo>/`.

An internet connection is needed for the fonts, charts (Chart.js) and PDF export (jsPDF), which load from CDNs.

## Local mode (your readings are saved in the browser)

Without Firebase the app runs in **local mode**: readings, alerts, batches, predictions and product settings are
saved in this browser's local storage, so they are still there after you reload or reopen the page.

* **Built-in sample data:** 42 readings across 11 batches (milk, cheese, vaccines, medicines, frozen food,
  fresh produce, banana, orange, pineapple, tomato) are written directly in `app.js` (search for `SAMPLE_READINGS`).
  They load automatically the first time the app opens, with their alerts and fruit predictions.
  To change the sample data, edit the rows in `SAMPLE_READINGS`.
* **Reset to sample data:** deletes everything saved in this browser and loads the built-in sample data again.

Data is per browser and per computer: it is not shared with other people or devices. Connect Firebase
(`firebase-config.js`) for shared cloud storage.

Default temperature ranges are demonstration values only — replace them in *Settings* with manufacturer /
regulatory limits. Fruit predictions are machine-learning estimates, not food-safety guarantees.
