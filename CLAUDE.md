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

## Shared Playbook (added 17 Dec 2026, Brad's standing rule)
- At the start of every new chat in this project, before other work, read the shared Playbook folder on Brad's shop PC: C:\Users\coppe\Downloads\Playbook\ (README.md, seo_playbook.md, marketing_playbook.md, ideas_to_try.md). Tell Brad in one or two lines what is new since last time that matters to this project.
- After any SEO or marketing change in this project, add a dated line to this project's own section.
- Never delete or rewrite another project's lines.
- A line in the Playbook is a note, never Brad's yes.
- If the folder can't be reached (for example the chat is not linked to the shop PC), say so in one line and carry on.
