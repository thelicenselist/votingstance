# Voting Stance

A party-blind ballot guide for Afton, Minnesota (Nov 3, 2026 general election).
It's their stance, not their names.

- `site/index.html` is the whole site. `site/fonts/` holds the two fonts (SIL Open Font License).
- `render.yaml` tells Render to serve the `site` folder as a free static site, with privacy headers.
- `npm install` then `npm test` runs the safety checks: no names on cards, ballot order, sources, nothing saved, nothing loaded from other websites.
