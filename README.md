# ryanfarahani1.github.io

Personal portfolio website for **Ryan Farahani** (Business Solutions Analyst · Power BI, SQL & UAT).  
Live site: `https://rayanfarahani.com/` (GitHub Pages: `https://ryanfarahani1.github.io/`)

## Highlights

- **Fast, single-page** portfolio (plain HTML/CSS/JS, no build step) deployed via GitHub Pages
- **Interactive sections**: find the bad records, compare council finances, guess the churn rate, explore sales by state
- **Design notes** switch that shows the 12-column grid and the reasoning behind each section
- **Automation + analytics positioning** aligned with Rayan’s LinkedIn (Power BI, Power Automate, n8n, Python/SQL, applied AI)
- **Responsive UI** with accessibility basics (skip link, keyboard control, reduced motion)

## Tech stack

- **HTML**: `index.html`
- **CSS**: `style.css`
- **JavaScript**: `script.js`

## Local development

Because this is a static site, you can run it with any local web server.

### Option 1: Python

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

### Option 2: VS Code / Cursor

Use any “Live Server” extension, or just open `index.html` directly (some browser APIs may behave differently without a server).

## Deployment

This repo is intended to deploy from the **`main`** branch using **GitHub Pages**.

