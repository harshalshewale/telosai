# telosai

Website for **TELOS AI** — *Intelligence with purpose.* AI products and consulting from Vietnam.

A static, dependency-free site: plain HTML, CSS and JavaScript. No build step.

## Structure

| File | What it does |
|---|---|
| `index.html` | The page. English copy lives here; every translatable element has a `data-i18n` key. |
| `i18n.js` | Vietnamese translations (keyed by `data-i18n`) and the EN / VI switch. |
| `main.js` | Scroll engine (pinned scenes, word highlight, horizontal track, rings), particle hero, nav, form. |
| `styles.css` | All styles. Brand: midnight navy `#0B1B33`, warm ivory `#F5ECD7`, muted brass `#B59A64`, slate `#6E7B8B`. |
| `assets/` | TELOS logo mark. GrowIQ screenshots load from `growiq.me/guide/{en,vi}/`. |
| `vercel.json` | Clean URLs, caching for `assets/`, security headers. |
| `404.html` | Not-found page. |

## Run locally

```bash
python3 -m http.server 5178
```

Then open http://localhost:5178. Add `?lang=vi` to open the Vietnamese version.

## Deploy on Vercel

1. Import this repository at vercel.com/new.
2. Framework preset: **Other**. Build command: none. Output directory: `.` (the repository root).
3. Deploy. Every push to `main` redeploys.

## Before launch

- Contact form: there is no backend yet. It opens the visitor's email app addressed to `hello@telos-ai.example` (a placeholder). Replace it with a real address or a form service (`main.js`, `index.html` footer).
- Founder portraits: the cards show initials until photos are supplied.
- Vietnamese copy: have a native speaker review `i18n.js`.
