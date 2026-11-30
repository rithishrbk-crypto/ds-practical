# DS Practical Hub

A fast, dark-themed static web application built with **HTML5, CSS3, Vanilla JavaScript, JSON, and Prism.js** for quick access to all **30 Data Structures using C** practical programs (`Q1(A)` to `Q15(B)`) from **SET-01**.

## Features
- **Instant Search:** Search live by question number (`Q1`, `Q1A`, `Q10 B`), title, category, or algorithm keywords.
- **Complete PDF Content:** All 30 experiments with original questions, theory, real-time examples, applications, pros/cons, algorithms, complete C programs, sample outputs, and results.
- **One-Click Copy:** Copy clean C source code directly to clipboard.
- **Bookmarks:** Save and manage important experiments locally using `localStorage`.
- **Custom Themes:** Choose and save a custom accent color across the site.
- **Classified Access:** Review the responsive notice and agree before accessing site pages; authorization lasts for the browser session.
- **Viva Prep:** Expandable accordion-style viva questions and answers for every experiment.
- **Mobile Responsive:** Works across phones, tablets, laptops, and desktops.

## Local Preview
Because the app loads `data/experiments.json` via `fetch()`, run a local static server instead of opening `index.html` via `file://`:

```bash
npx serve .
# or
python3 -m http.server 8000