# PROMPT 2: Build the site page and the emails for one month of TheDailyHoroscope4U

> **How to use.** Everything below the line is a complete brief for an AI coding agent with file access to
> `/Users/art/Git/kb-mysticowl/thedailyhoroscope4u`. Run it after PROMPT 1 produced `source/<ID>/`. Tell it the month (`ID`).
> The result is a folder a person uploads and four emails a person loads into the email platform. The agent uploads and sends nothing.
> Written 2026-12-16 from the January 2027 build.

---

## 1. Objective

Turn `source/<ID>/` into (a) `deliverables/<ID>/site/index.html`, the one page served at `https://thedailyhoroscope4u.com/` for the
whole month, and (b) the monthly newsletter and three click emails as HTML and plain text. Prove in a browser that the page works,
that campaign parameters survive, and that the mirror handoff behaves exactly as specified.

## 2. Context

- The site is one self-contained file: inline CSS, inline data, inline script, system fonts, no images, no network requests, no
  cookies, no analytics, no ads. A Content-Security-Policy meta tag forbids everything except inline script and style. The reader's
  sign and progress are kept in `localStorage` and nowhere else.
- The page opens the reading for the visitor's local date. Later dates stay locked until their morning. Parameters:
  `go=today|card|love|roast|month|ritual` scrolls to a section, `sign=<sign>` preselects a sign, `date=YYYY-MM-DD` opens a released
  day, `preview=1` unlocks later days, `today=YYYY-MM-DD` simulates a date. The last two are for checking.
- **Campaign parameters and the mirror handoff.** These rules are fixed. They copy the Mystic Owl contract in
  `/Users/art/Git/mysticowl-frontend/docs/static-html-routes.md` ("Opt-in mirrorreflect handoff"):
  1. On `thedailyhoroscope4u.com` or `www.thedailyhoroscope4u.com`, at `/` or `/index.html`, a query with exactly one
     `utm_mirror=reflect` (case-sensitive) shows the page, waits 3,000 ms, shows "Loading your personalized experience" and calls
     `location.replace()` with the month's mirror URL.
  2. Every other query parameter, in its original order, and the hash go to the mirror. Only `utm_mirror` is removed.
  3. A missing, different or repeated trigger leaves the visitor on the site. The mirror host is fixed in the file; no parameter can
     choose it. Escape or the `mirrorreflect:cancel` event cancels. No cookies, storage or analytics are involved.
  4. Moving between days keeps every campaign parameter in the address.
- Every email link goes to `https://thedailyhoroscope4u.com/?go=<section>&utm_source=newsletter&utm_medium=email&utm_campaign=<campaign>&utm_content=<slot>`
  and, by default, `&utm_mirror=reflect`. The values come from `config.json` and `month.json`.
- The emails follow the July to September 2026 newsletters: table layout, 600 px, inline styles, no images, no script, hidden
  preheader, a reply prompt in every block, and five merge tags the email platform fills at send time
  (`{{view_in_browser_url}}`, `{{sender_legal_name}}`, `{{physical_address}}`, `{{unsubscribe_link}}`, `{{manage_preferences_link}}`).
  Leave those five exactly as they are.

## 3. Steps

1. Validate: `node tools/build.mjs --source source/<ID> --check`. Fix content problems in `source/<ID>/` only.
2. Build: `node tools/build.mjs --source source/<ID>`. It writes into `deliverables/<ID>/`:
   `site/index.html`, `site/sitemap.xml`, `site/robots.txt`, the static pages copied from `site-static/`,
   `emails/thedaily4u_<slug>.html` and `.txt`, three `emails/thedaily4u_<slug>_click*.html` and `.txt`, `manifest.json`,
   and the mirror files that PROMPT 3 covers.
3. Check: `pip install playwright && playwright install chromium`, then `python3 tools/qa.py deliverables/<ID>`.
   It serves the files to a headless browser under the real host names, so the handoff runs as in production while nothing leaves the
   machine. It writes `deliverables/<ID>/QA.md` and screenshots in `deliverables/<ID>/qa/`.
4. Look at `qa/site-375.png`, `qa/site-1280.png` and the four email screenshots. Fix anything that overflows, overlaps or reads badly.
5. If the mirror URL for this month is not live yet, also build the emails without the trigger into a second folder for the email
   team: `node tools/build.mjs --source source/<ID> --no-mirror-links --out deliverables/<ID>-direct`.

Month-specific texts belong in `source/<ID>/`. Change `templates/page.html`, `tools/build.mjs` or `tools/emails.mjs` only for a
defect that would repeat next month, and say so in the report. Do not change `templates/handoff.js`.

## 4. Acceptance

All of these are measured by `tools/qa.py`; the run must end with every check passed.

| Area | Must hold |
|---|---|
| Ordinary visit | Stays on the site; zero requests to any other host; no script or CSP errors; layout shift under 0.1 |
| Content | Day title, sky line and sign reading equal the source text; a later day is locked; an earlier day opens and keeps the campaign parameters |
| Handoff | Page shown first, mirror opened after 2.9 to 4.2 s; destination equals the mirror URL plus the original query without `utm_mirror`, plus the hash; history length does not grow |
| No handoff | Wrong case, duplicate trigger, other value, other `utm_*` name, no trigger, cancel event: visitor stays |
| Aliases | `/index.html` and the `www` host hand off the same way |
| Week Card | Waiting screen has no link or button; reveal after about 3 s (about 1.5 s with reduced motion); the pick is remembered; the box keeps its height at every width |
| Love Weather, Roast, Ritual | Correct text for the week; next-change date shown; timer runs, pauses and resets |
| Dates | Before the month shows day one with a notice; after the month shows the last day with a notice |
| Widths | No horizontal overflow at 320, 375, 390, 768 and 1280 px |
| Emails | Every site link carries `go` and the four UTM values (and `utm_mirror` unless built without it); under 95 KB; no script; exactly the five merge tags; no overflow at 375 px |

## 5. Not allowed

No upload, no send, no test send. No external script, font, image, pixel or analytics in the site file. No change to the handoff
rules. No removal or weakening of a check. No edit to earlier months.

## 6. Stop and ask

- A check fails and the cause is not in this month's source or in an obvious template defect.
- The fix would need a network resource, a tracker or a change to the handoff.

## 7. Report

The validator line; the QA count and any check you had to fix, with what you changed; SHA-256 and size of `site/index.html` and
each email from `manifest.json`; the send plan (which email, which weekday, from each `sendHint`); what a person does next:
upload `deliverables/<ID>/site/` to the web root, load the emails, and send links with `utm_mirror=reflect` only after the mirror
URL answers 200 with this month's reading.
