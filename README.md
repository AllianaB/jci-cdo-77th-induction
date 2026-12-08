# JCI Cagayan de Oro · 77th Induction & Turnover Ceremonies

Gatsby-themed invitation site with an RSVP form that saves to Google Sheets.

- `index.html`: the whole site (no build step)
- `assets/`: logo, couple and fan images
- `apps-script/Code.gs`: Google Apps Script that writes RSVPs to the "Oro Induction" sheet

## Connect the RSVP form to the sheet (one time)
1. Open the sheet → Extensions → Apps Script.
2. Replace everything in `Code.gs` with `apps-script/Code.gs` and save.
3. Deploy → New deployment → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy, then authorize.
4. Copy the Web app URL (ends in `/exec`).
5. In `index.html`, replace `PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE` with that URL.

## Host
- **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root.
- **Cloudflare Pages:** upload this folder (or connect the repo), no build command.
