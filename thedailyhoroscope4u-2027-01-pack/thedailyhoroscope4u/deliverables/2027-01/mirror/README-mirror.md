# TheDailyHoroscope4U: January 2027 mirror page for all-zodiac-signs.com

One self-contained file. It is the January page of TheDailyHoroscope4U (daily reading for every sign, Week Card, Love Weather, Gentle Roast, monthly reading, ritual timer) in TheDailyHoroscope4U branding, with ad units and Google Tag Manager for the mirror domain. Noindex, no-referrer, system fonts, no build step on the host.

## 1. Where to upload

| What | Value |
|---|---|
| File | `mirror/thedaily4u/january/index.html` from this pack |
| Folder on the host | `/thedaily4u/january/` (so the file is `/thedaily4u/january/index.html`) |
| Public URL | `https://all-zodiac-signs.com/thedaily4u/january` and `https://all-zodiac-signs.com/thedaily4u/january/`, both HTTP 200 with this file |
| Alias | `/thedaily4u/january/index.html` answers 301 to `/thedaily4u/january` and keeps the whole query string |
| Unknown files below the folder | 404 |

Query parameters must reach the page untouched. Visitors arrive from thedailyhoroscope4u.com with their campaign parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`) and with `go` and `date`, which open the right section and day.

## 2. What to finish on the host

1. Create four responsive display units in the AdSense account `ca-pub-4054609897076892`: `AZS-Daily4U-Today`, `AZS-Daily4U-Week`, `AZS-Daily4U-Play`, `AZS-Daily4U-Month`.
2. Open the file and edit the first script, `azs-config`. Paste each ten-digit slot ID into `slots.today`, `slots.week`, `slots.play` and `slots.month`. An empty or invalid value keeps that unit hidden and makes no ad request.
3. Check that `ads.txt` at the domain root carries the publisher line for `ca-pub-4054609897076892`.
4. Auto ads for this URL: bottom anchor on, in-page insertion off. The page asks for the anchor itself when `anchor` is `true`.
5. Google Tag Manager `GTM-W49RRXT` loads when `tagsEnabled` is `true`. An empty `gtm` turns it off. `tagsEnabled: false` turns off every Google loader and every ad request.
6. Open the test URLs below and confirm the reading, then tell the campaign owner the URL is live.

Nothing else needs editing. No slot from another site is reused, and no slot ID was created by this pack.

## 3. Ad positions

| Unit | Config key | Position | Loads |
|---|---|---|---|
| AZS-Daily4U-Today | `today` | after the daily reading, before the sign reading | on page load |
| AZS-Daily4U-Week | `week` | directly under the Week Card | on page load |
| AZS-Daily4U-Play | `play` | after Love Weather and the Gentle Roast | within 800 px of the viewport |
| AZS-Daily4U-Month | `month` | after the monthly reading by sign | within 800 px of the viewport |

Each unit is labelled "Advertisements", keeps a reserved height (280 px for the first two, 250 px for the others), sits outside every widget, and collapses when AdSense reports it unfilled. With Global Privacy Control the page sets `requestNonPersonalizedAds = 1`. The site's own consent tool, tags and regional rules govern Google services; `tagsEnabled` is a deployment switch, not a visitor's consent choice.

## 4. Events sent to the dataLayer

`daily4u_day_view{day_of_month, sign_known, via}`, `daily4u_day_nav{from, to}`, `daily4u_locked_tap{}`, `daily4u_sign_pick{sign}`, `daily4u_card_pick{week, card}`, `daily4u_card_reveal{week, card}`, `daily4u_love_check{you, them}`, `daily4u_roast_view{sign, week}`, `daily4u_roast_copy{}`, `daily4u_ritual_start{}`, `daily4u_ritual_done{}`, `daily4u_more_click{kind}`, `daily4u_go{section}`. No contact data and no free text. The reader's sign and progress stay in the browser's localStorage.

Links under the sign reading go to `/tomorrow/{sign}`, `/weekly/{sign}` and `/monthly/{sign}` on the mirror domain and carry the visitor's `utm_*` parameters.

## 5. Test URLs

- `https://all-zodiac-signs.com/thedaily4u/january?today=2027-01-18` shows the reading for January 18.
- `https://all-zodiac-signs.com/thedaily4u/january?today=2027-01-01&date=2027-01-31&preview=1` opens the last day before its date.
- `https://all-zodiac-signs.com/thedaily4u/january?go=card&utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start` jumps to the Week Card and keeps the campaign parameters on the links under the sign reading.
- `https://all-zodiac-signs.com/thedaily4u/january?sign=leo&go=roast` preselects Leo and jumps to the Gentle Roast.

Future days stay locked until their date. `preview=1` unlocks them and `today=YYYY-MM-DD` simulates a date. Both are for checking only.

## 6. The gate for campaigns

thedailyhoroscope4u.com sends a visitor here only when the link carries exactly one `utm_mirror=reflect`. The site page shows for three seconds, then replaces the location with `https://all-zodiac-signs.com/thedaily4u/january`, keeping every other parameter and the hash. Email links with `utm_mirror=reflect` go out only after this URL answers HTTP 200 with the January reading. Until then the links would land on the host's 404 page.

## 7. Next month

The path changes every month: `/thedaily4u/<month>`. Keep the old month's folder in place for at least 14 days after the new one goes live, because old emails still point at it.
