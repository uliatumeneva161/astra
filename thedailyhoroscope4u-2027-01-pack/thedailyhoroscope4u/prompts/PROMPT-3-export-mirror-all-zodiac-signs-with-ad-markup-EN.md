# PROMPT 3: Export the month's page as the mirror copy for all-zodiac-signs.com, with ad-unit markup

> **How to use.** Everything below the line is a complete brief for an AI coding agent with file access to
> `/Users/art/Git/kb-mysticowl/thedailyhoroscope4u`. Run it after PROMPT 2. Tell it the month (`ID`). The result is a folder the
> mirror host publishes as it is, plus a short instruction for the mirror team. The agent publishes nothing.
> Written 2026-12-16 from the Mystic Owl mirror exports (`/Users/art/Git/mysticowl-frontend/exports/mystic-owl-7days-january-mirror/`),
> the ad rules in `/Users/art/Git/kb-mysticowl/kb/12-ad-monetization-and-3-screen-landings.md` and the January 2027 build.

---

## 1. Objective

Produce `deliverables/<ID>/mirror/thedaily4u/<slug>/index.html`: the same page as the site, in TheDailyHoroscope4U branding, running
on `https://all-zodiac-signs.com/thedaily4u/<slug>`, with four AdSense units and Google Tag Manager, and without the handoff script.
Produce `deliverables/<ID>/mirror/README-mirror.md` for the people who run the mirror host.

## 2. Context

- The mirror is where the advertising is. Readers arrive from the site after the three-second handoff, with their campaign
  parameters, `go` and `date` intact. The mirror page never redirects anywhere.
- The file differs from the site file in exactly these ways: canonical on the mirror, `noindex, follow`, `no-referrer`, no
  Content-Security-Policy tag, a config block `azs-config` as the first script, the ad and tag runtime, four ad units, events pushed
  to `dataLayer`, links to `/tomorrow/{sign}`, `/weekly/{sign}` and `/monthly/{sign}` under the sign reading (these pages answered
  on 2026-12-16), footer links `/privacy`, `/contacts`, `/terms-of-use`, and no handoff script. The readings are word for word the same.
- Config defaults, from `config.json`: `tagsEnabled: true`, `adClient: "ca-pub-4054609897076892"`, `gtm: "GTM-W49RRXT"`,
  `anchor: true`, and four empty `slots`. An empty or invalid slot keeps that unit hidden and makes no ad request. Slot IDs are
  created by the mirror team in their AdSense account; never invent one and never reuse a slot from another site.
- Ad rules that passed review on all-zodiac-signs.com and must hold here: the label reads "Advertisements"; each unit reserves its
  height (280 px for the first two, 250 px for the others); no unit sits inside a widget, a pop-up or a fixed element; every unit is
  at least 24 px from any button, select or link; never two units on one phone screen; no arrow or "click" wording near a unit; the
  first two units request on load and the other two within 800 px of the viewport; an unfilled unit collapses; with Global Privacy
  Control the page sets `requestNonPersonalizedAds = 1`.

| Unit name to create | Config key | Position |
|---|---|---|
| AZS-Daily4U-Today | `today` | after the daily reading, before the sign reading |
| AZS-Daily4U-Week | `week` | directly under the Week Card |
| AZS-Daily4U-Play | `play` | after Love Weather and the Gentle Roast |
| AZS-Daily4U-Month | `month` | after the monthly reading by sign |

## 3. Steps

1. Build: `node tools/build.mjs --source source/<ID>` (the same run as PROMPT 2 writes the mirror files).
   If the mirror team has already sent slot IDs: add `--slots today=<id>,week=<id>,play=<id>,month=<id>` with their four ten-digit
   numbers. Without them, leave the slots empty; the team pastes them into `azs-config` on the host.
2. Check: `python3 tools/qa.py deliverables/<ID>`. The mirror checks use fixture slot numbers inside the test only; the delivered
   file keeps whatever `config.json` or `--slots` gave it.
3. Look at `deliverables/<ID>/qa/mirror-375-slots.png`: four labelled, empty reserved areas, none touching a control.
4. Read `deliverables/<ID>/mirror/README-mirror.md` from top to bottom and confirm the folder, the URL, the unit names and the test
   URLs are this month's.
5. If you changed section order or spacing in `templates/page.html`, measure the gaps again on 320x568, 375x812, 390x844 and
   430x932 screens: the distance between two neighbouring units must be at least the screen height.

## 4. Acceptance (measured by `tools/qa.py`)

| Check | Must hold |
|---|---|
| No redirect | The mirror opened with `utm_mirror=reflect` stays where it is; the handoff script is absent |
| Head | Canonical is the mirror URL; robots `noindex, follow`; referrer `no-referrer` |
| Default tags | One Tag Manager loader, one AdSense loader, all four units hidden while slots are empty |
| Tags off | With `tagsEnabled: false`: zero requests to any Google host, reading fully usable |
| Fixture slots | Units one and two requested on load, three and four only when scrolled near; non-personalized flag set under Global Privacy Control |
| Geometry at 375x812 | Reserved heights met; never two units on one screen; every unit at least 24 px from any control; layout shift under 0.1 |
| Events | `daily4u_day_view` carries `day_of_month`, `sign_known`, `via`; no free text or contact data in any event |
| Links | The three links under the sign reading carry the visitor's `utm_*` parameters |
| Widths | No horizontal overflow at 320, 375, 390, 768 and 1280 px |

## 5. Not allowed

No upload to all-zodiac-signs.com. No AdSense, Tag Manager or `ads.txt` change. No invented or borrowed slot ID. No ad inside the
Week Card, the sign picker, the timer or any result panel. No change to a reading. No handoff script in the mirror file.

## 6. Stop and ask

- A geometry check fails and the only fix is moving a unit into or next to a widget.
- The mirror team asks for a different folder, a different publisher ID or a different Tag Manager container than `config.json` has:
  get the owner's word, then change `config.json` and rebuild.

## 7. Report and handoff note

Report: the mirror URL; SHA-256 and size of the mirror `index.html`; the mirror checks with measured numbers; whether slots are
empty or filled. Then give the month owner this note to send with the `deliverables/<ID>/mirror/` folder:

"Attached is this month's TheDailyHoroscope4U page for all-zodiac-signs.com and a README. Please upload `index.html` to the folder
named in the README, create the four ad units, paste their slot IDs into the first script of the file, and reply when the test URLs
in the README show the reading. Our email links start pointing at this URL as soon as you confirm."
