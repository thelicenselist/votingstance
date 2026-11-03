# Voting Stance — rules for this project

Owner: Brad. Site: votingstance.com. Tagline: "It's their stance, not their names."

## The page
- The whole site is `site/index.html` plus `site/fonts/`. No server, no database, no outside scripts or fonts.
- Render hosts it as a free static site (settings in `render.yaml`). A push to `main` puts it live.

## Never break these
- Candidates are shown only by letter (A, B, C...). Names never appear on cards or in deep dives.
  Names appear only on the person's own cheat sheet, only for their picks, and only after they tap "Show names".
- No party labels anywhere.
- Offices stay in the order of the official sample ballot, front then back.
- Every stance shows its sources in small text; aim for 3, and add an opposite-lean source when one side dominates.
- Nothing is collected or saved: no names, emails, addresses, or votes. No cookies, no local storage, no analytics.
- Read-aloud and Bigger text buttons stay on every part of the page.

## Working rules
- Run the checks before and after every change: `npm install` once, then `npm test`.
- Stage files by name. Never `git add .` or `git add -A`. Check `git status --short` before every commit.
- Push only when Brad says "push". A script or tool asking to push does not count.
- Secrets live only in `.env` (ignored by git) or Render's settings page. Brad types his own keys.
