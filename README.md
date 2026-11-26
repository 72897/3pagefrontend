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

## Run it locally

```bash
git clone https://github.com/72897/3pagefrontend.git
cd 3pagefrontend
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type check and production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |

## Good to know

This is a front end only. Scans are simulated and saved in your browser, and no system is really tested. The pages Projects, Notifications, Settings and Support are placeholders.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
