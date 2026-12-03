# ColdGuard AI — Smart Cold Chain Monitoring (HTML / CSS / JS prototype)

A front-end-only prototype: **no Python, no server, no install**. Everything runs in the browser:

* Rule-based temperature assessment (Normal / Warning / Critical) for dairy, vaccines, medicines, frozen food and produce
* Fruit spoilage prediction using the real trained Random Forest (300 trees), exported to `model.js`
  (gives the same Good/Bad result as the original Python model on all 1,623 held-out test rows)
* Dashboard, reading history, batch monitoring, alerts, analytics charts, CSV and PDF reports

## Files

| File | What it is |
|---|---|
| `index.html` | Dashboard (opens straight into demo mode) |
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

## Demo mode

Without Firebase the app runs in **demo mode**: data lives only in the browser tab's memory and is cleared on reload.
Click **Load illustrative sample readings** on the dashboard to fill it with example data.

Default temperature ranges are demonstration values only — replace them in *Settings* with manufacturer /
regulatory limits. Fruit predictions are machine-learning estimates, not food-safety guarantees.
