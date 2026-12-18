# QA for 2027-01

Run 2026-12-16 12:58 with tools/qa.py in headless Chromium. Every request was answered locally from this folder or from a stub: nothing here proves that either live URL is published, that AdSense fills, or that Google receives anything.

**81 of 81 checks passed.**

| Check | Result | Measured |
|---|---|---|
| site: ordinary visit stays on the site | pass | https://thedailyhoroscope4u.com/?today=2027-01-07&utm_source=newsletter |
| site: makes no request to any other host | pass | [] |
| site: day title from source | pass | The Real Fresh Start |
| site: sky line shows the New Moon time | pass | Moon in Capricorn · New Moon at about 3:24 PM Eastern |
| site: 31 day buttons | pass | 31 |
| site: sign reading equals source text | pass | The New Moon is in your sign, your personal new year. Set on |
| site: Moon in own sign shows the first zone | pass | In focus: You and your mood |
| site: future day is locked | pass | That reading opens on Friday, January 8. |
| site: past day opens and keeps campaign parameters | pass | https://thedailyhoroscope4u.com/?today=2027-01-07&utm_source=newsletter&date=2027-01-03 |
| site: no script or CSP errors | pass | [] |
| site: layout shift under 0.1 | pass | 0 |
| site: sign is remembered on reload | pass | Capricorn on January 3 |
| handoff: page is shown first, then the mirror opens after about 3 s | pass | 3.13s |
| handoff: exact destination, utm_mirror removed, everything else kept | pass | https://all-zodiac-signs.com/thedaily4u/january?utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=nl_card&g |
| handoff: the mirror does not redirect again | pass | https://all-zodiac-signs.com/thedaily4u/january?utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=nl_card&g |
| handoff: go=card lands on the Week Card on the mirror | pass | 64 |
| handoff: Back does not return to the site (location.replace) | pass | 2 |
| handoff: wrong case stays on the site | pass | https://thedailyhoroscope4u.com/?utm_mirror=Reflect |
| handoff: duplicate trigger stays on the site | pass | https://thedailyhoroscope4u.com/?utm_mirror=reflect&utm_mirror=reflect |
| handoff: other value stays on the site | pass | https://thedailyhoroscope4u.com/?utm_mirror=1 |
| handoff: other utm name stays on the site | pass | https://thedailyhoroscope4u.com/?utm_source=reflect |
| handoff: no trigger stays on the site | pass | https://thedailyhoroscope4u.com/?utm_source=newsletter |
| handoff: cancel event stops it | pass | https://thedailyhoroscope4u.com/?utm_mirror=reflect |
| handoff: works from /index.html | pass | https://all-zodiac-signs.com/thedaily4u/january?utm_source=sms |
| handoff: works from www host | pass | https://all-zodiac-signs.com/thedaily4u/january?utm_source=sms |
| mirror: has no handoff unit and never redirects | pass | https://all-zodiac-signs.com/thedaily4u/january?utm_mirror=reflect&today=2027-01-12 |
| mirror default: one GTM loader, one AdSense loader, units hidden without slot IDs | pass | gtm=1 ads=1 visible=0 |
| mirror: canonical, noindex, no-referrer | pass |  |
| mirror: day_view event with day, sign flag and source | pass | {'event': 'daily4u_day_view', 'day_of_month': 12, 'sign_known': False, 'via': 'direct'} |
| mirror: events carry only numbers, flags and short labels | pass | ['daily4u_card_pick', 'daily4u_card_reveal', 'daily4u_day_view', 'daily4u_love_check', 'daily4u_roast_view', 'daily4u_sign_pick'] |
| mirror: no script errors | pass | [] |
| mirror tags off: zero Google requests and the reading still works | pass | [] |
| mirror fixture slots: first two units requested on load, last two wait | pass | [['ad-today', False, True, '1111111111'], ['ad-week', False, True, '2222222222'], ['ad-play', False, False, ''], ['ad-month', False, False,  |
| mirror: Global Privacy Control asks for non-personalized ads | pass |  |
| mirror: links under the reading carry the campaign parameters | pass | ['https://all-zodiac-signs.com/tomorrow/leo?utm_source=newsletter&utm_campaign=january_soft_start', 'https://all-zodiac-signs.com/weekly/leo |
| mirror 375x812: reserved heights (280, 280, 250, 250 or more) | pass | [311, 311, 281, 281] |
| mirror 375x812: never two ad units on one screen | pass | [1394, 974, 3385] |
| mirror 375x812: every unit at least 24 px from any control | pass | [333, 235, 95, 2104] |
| mirror: remaining units requested when scrolled near | pass | [True, True, True, True] |
| mirror: layout shift under 0.1 with units open | pass | 0 |
| week card: waiting screen has no links or buttons | pass |  |
| week card: reveal after about 3 s with the right card | pass | 3.31s The Mended Cup |
| week card: next deck date | pass | The other two stay face down. A new deck opens Monday, January 18. |
| week card: card box keeps its height through the reveal | pass | 640 -> 640 |
| week card: the pick is remembered | pass |  |
| love weather: Aries and Cancer | pass | Steam rising |
| love weather: same sign note | pass |  |
| roast: second Friday stretch for Aries, with the kind line | pass | Aries doesn't hold grudges. That would require rem |
| roast: next roast date | pass | A new roast opens Friday, January 15. |
| monthly list: own sign moved to the top | pass |  |
| ritual: timer runs and names the step | pass | 2:58 |
| ritual: reset | pass |  |
| tools: no script errors | pass | [] |
| week card: shorter wait with reduced motion | pass | 1.80s |
| dates: locked date falls back to today | pass | Say Yes to One Thing /  |
| dates: preview opens a future date | pass | A New Season Begins /  |
| dates: before the month shows day one | pass | A Quiet First Page / January readings begin on Friday, January 1. Here is a first look at day one. |
| dates: after the month shows the last day | pass | Look Ahead, Lightly / January has ended. Every January reading stays open here while the next edition is on its way. |
| site 320px: no horizontal overflow | pass | 0 |
| site 375px: no horizontal overflow | pass | 0 |
| site 390px: no horizontal overflow | pass | 0 |
| site 768px: no horizontal overflow | pass | 0 |
| site 1280px: no horizontal overflow | pass | 0 |
| mirror 320px: no horizontal overflow | pass | 0 |
| mirror 375px: no horizontal overflow | pass | 0 |
| mirror 390px: no horizontal overflow | pass | 0 |
| mirror 768px: no horizontal overflow | pass | 0 |
| mirror 1280px: no horizontal overflow | pass | 0 |
| week card: no card text makes the box grow at any width | pass | 0px |
| email thedaily4u_january.html: 7 tracked links, all with go and UTM | pass | ['https://thedailyhoroscope4u.com/?go=today&utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=nl_hero&utm_m |
| email thedaily4u_january.html: under 95 KB, no script, five ESP merge tags only | pass | 44840 bytes ['{{manage_preferences_link}}', '{{physical_address}}', '{{sender_legal_name}}', '{{unsubscribe_link}}', '{{view_in_browser_url} |
| email thedaily4u_january.html: no horizontal overflow at 375px | pass |  |
| email thedaily4u_january_click1_week_card.html: 2 tracked links, all with go and UTM | pass | ['https://thedailyhoroscope4u.com/?go=card&utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=click1_week_ca |
| email thedaily4u_january_click1_week_card.html: under 95 KB, no script, five ESP merge tags only | pass | 10589 bytes ['{{manage_preferences_link}}', '{{physical_address}}', '{{sender_legal_name}}', '{{unsubscribe_link}}', '{{view_in_browser_url} |
| email thedaily4u_january_click1_week_card.html: no horizontal overflow at 375px | pass |  |
| email thedaily4u_january_click2_love_weather.html: 2 tracked links, all with go and UTM | pass | ['https://thedailyhoroscope4u.com/?go=love&utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=click2_love_we |
| email thedaily4u_january_click2_love_weather.html: under 95 KB, no script, five ESP merge tags only | pass | 10652 bytes ['{{manage_preferences_link}}', '{{physical_address}}', '{{sender_legal_name}}', '{{unsubscribe_link}}', '{{view_in_browser_url} |
| email thedaily4u_january_click2_love_weather.html: no horizontal overflow at 375px | pass |  |
| email thedaily4u_january_click3_gentle_roast.html: 2 tracked links, all with go and UTM | pass | ['https://thedailyhoroscope4u.com/?go=roast&utm_source=newsletter&utm_medium=email&utm_campaign=january_soft_start&utm_content=click3_gentle |
| email thedaily4u_january_click3_gentle_roast.html: under 95 KB, no script, five ESP merge tags only | pass | 10594 bytes ['{{manage_preferences_link}}', '{{physical_address}}', '{{sender_legal_name}}', '{{unsubscribe_link}}', '{{view_in_browser_url} |
| email thedaily4u_january_click3_gentle_roast.html: no horizontal overflow at 375px | pass |  |

## File hashes

- `site/index.html` 110976 bytes, SHA-256 `bcbfc0a6fb70303bfc6910c996aa489e8cf9f4e891490565ddcfcaa49aa87e74`
- `mirror/thedaily4u/january/index.html` 111642 bytes, SHA-256 `3a94c7be8b85422fcd4e3c9883b77512ab90802532055194e00c6c0274e2fdc4`
- `site/robots.txt` 77 bytes, SHA-256 `2605a1897b0d981cdc694b0a1c9d8edbf04eef517dee6228c3e23355dca3fadd`
- `emails/thedaily4u_january.html` 44840 bytes, SHA-256 `e4dcc861a60d102771d6fe51acc737e2adcc791336c59b7ed59e75c9de2f6efa`
- `emails/thedaily4u_january.txt` 10520 bytes, SHA-256 `15efd09bdad916bec730b62aee31b2dd547f7f308e29194d6a6e9021c28a2648`
- `emails/thedaily4u_january_click1_week_card.html` 10589 bytes, SHA-256 `eb072c806aaca9f85eef9a194630f1612d25b0251a0780b9871851d1c2a70e4f`
- `emails/thedaily4u_january_click1_week_card.txt` 1795 bytes, SHA-256 `21cb42a8858dadb50d7eb35e9b4de60ae22e7663b894a3f6a163bd52ff2c48e5`
- `emails/thedaily4u_january_click2_love_weather.html` 10652 bytes, SHA-256 `972326bd7e3b06769f4c65ff0387081efe21ef0a66e76b65a96ef6972fe962c2`
- `emails/thedaily4u_january_click2_love_weather.txt` 1870 bytes, SHA-256 `655a050986e7145ffcfeeab6de363665dc1dc0bdc8123f8d0647da88ac150dac`
- `emails/thedaily4u_january_click3_gentle_roast.html` 10594 bytes, SHA-256 `97fbbf6409317ca8c3e16efa5c8a81b8c9f2fa140ffa21d416810cdcfbe0eb92`
- `emails/thedaily4u_january_click3_gentle_roast.txt` 1783 bytes, SHA-256 `fcc45cbf7323abedb792903c66fadb7f64d99db3de7461cec1618e0f9d845de3`
