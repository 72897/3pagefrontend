# Security scan dashboard

A dashboard for security scans: overview, scan details and schedule.

## The problem it solves

Security scanners produce long lists of findings. A team needs to see quickly which system is at risk, what is running now and what is planned.

**What users run into**

- Critical findings are hidden among hundreds of small ones
- Nobody knows if a scan is running, planned or failed
- Results have to be copied by hand into a report

## Features

- Totals by severity, worked out from the scans in the list
- Search, filters, sorting and pages
- New scans that run now or later, with live progress
- Scan page with console, findings, stop and delete
- Risk level for every scan, and a list of the hosts to fix first
- Schedule page, CSV and JSON export
- Filters are remembered while you look at a scan
- Light and dark theme, layout for phones

## Built with

- React 19, TypeScript and Vite
- Tailwind CSS 4 and shadcn/ui
- Vitest

## How to run it

1. Install [Node.js](https://nodejs.org) 22 or newer.

2. On this page, click the green **Code** button, then **Download ZIP**. Extract the ZIP file.

3. Open the extracted folder. On Windows, click the address bar, type `cmd` and press Enter. A black window opens in this folder.

4. Install the libraries. This is needed only once.

   ```bash
   npm install
   ```

5. Start the app.

   ```bash
   npm run dev
   ```

6. Open http://localhost:5173 in your browser.

To stop the app, press Ctrl + C in the black window.

| Command | What it does |
| --- | --- |
| `npm run build` | Type check and production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |

## Good to know

This is a front end only. Scans are simulated and saved in your browser, and no system is really tested. The pages Projects, Notifications, Settings and Support are placeholders.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
