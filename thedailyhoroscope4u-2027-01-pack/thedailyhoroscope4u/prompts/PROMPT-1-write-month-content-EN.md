# PROMPT 1: Write one month of content for TheDailyHoroscope4U

> **How to use.** Everything below the line is a complete brief for an AI writing agent with file access to
> `/Users/art/Git/kb-mysticowl/thedailyhoroscope4u`. Tell it the month (`ID`, for example `2027-02`) and the previous month (`PREV`).
> The result is three source files in `source/<ID>/` that pass the validator. Nothing is built or published in this step.
> Written 2026-12-16 from the brand prompt for the July to September 2026 newsletters and the January 2027 build.

---

## 1. Objective

Write every text one month of TheDailyHoroscope4U needs, once, so the newsletter, the site page and the mirror page are all built
from the same words. The reader is a woman of 35 or older in the United States, on her phone, who wants a quick emotional reset and one
small thing to do. She should finish a reading feeling seen and a little lighter, and have a reason to come back tomorrow and next week.

## 2. What you produce

| File | Content |
|---|---|
| `source/<ID>/sky.json` | The month's sky, computed. You do not edit it by hand. |
| `source/<ID>/month.json` | Theme, monthly sections, three weekly mechanics, newsletter fields, three click emails. |
| `source/<ID>/days.txt` | One block per date: title, note, action and twelve sign readings. |

Model: `source/<PREV>/`. Keep every key and the file format. Change every sentence.

## 3. Steps

### Step 1. Sky

Run `python3 tools/sky.py <YEAR> <MONTH> > source/<ID>/sky.json` (needs `pip install ephem`). It gives, in Eastern time: the sign the
Moon is in for most of each waking day (`moon`), the phase name, Moon sign changes, the four principal phases, the day the Sun changes
sign, and Earth's perihelion if it falls in the month.

Cross-check the four phase times and the Sun's sign change against one published source from
`/Users/art/Git/kb-mysticowl/kb/05-sky-verification.md` (January 2027 was checked against cafeastrology.com/astrology-of-2027.html and
agreed within one minute for the Moon and four minutes for the Sun). A difference above five minutes: stop and report it.

You may state only what is in `sky.json`: Moon signs, phases, the Sun's sign change, perihelion. No retrogrades, eclipses or aspects
unless the month owner supplies them with a source. Clock times are always "about 3:24 PM Eastern". For the Sun give the date only.

### Step 2. Theme and monthly sections (`month.json`)

Pick one emotional frame for the month and say it in a title of the form "Your <Month> <Two or Three Words>". Earlier titles: July
Energy Reset, August Glow Check, September Back-To-You Reset, January Soft Start. Do not reuse "Reset" two months in a row. Set
`campaign` to the month and theme in snake case (January: `january_soft_start`).

| Key | What it holds | Limits |
|---|---|---|
| `theme` | kicker, title, subhead, metaDescription | metaDescription at most 160 characters |
| `hero` | two paragraphs, one pull line, five reply words | pull line under 20 words |
| `weather` | label, title, three paragraphs, one reply question | name the month's two Sun seasons and the New and Full Moon dates from `sky.json` |
| `focus` | intro and four cards, each with a reply keyword in capitals | one keyword per card, all different |
| `signs` | the monthly reading for each sign | 20 to 45 words: one theme, one action, one "Reminder:" |
| `love`, `money`, `energy` | two paragraphs each, the second starting with a small action for money and energy | no advice on investing, debt, diagnosis or treatment |
| `ritual` | title, intro, exactly five steps | doable in three minutes, secular |
| `vote` | six topics | |
| `smile` | one clean joke about a sign in season | question and answer |

Write each monthly sign reading from where the Sun spends most of the month for that sign (count signs forward from the reader's sign
to the Sun's sign and use the zone table in step 3).

### Step 3. The days (`days.txt`)

For each date write:

- `title`: two to five words, at most 40 characters.
- `note`: two sentences for everyone, 12 to 60 words, built on that day's Moon sign or phase from `sky.json`, the weekday and the season.
- `action`: one small thing to do today, 4 to 30 words.
- twelve sign lines, 10 to 40 words each: one sentence on what today touches for this sign, then one small action.

**How to choose what a sign's day is about.** Count signs from the reader's sign to the Moon's sign for that date, starting at 1 for
her own sign. That number is the zone the page shows above her reading, so the text must match it:

| Count | In focus | Pace | Count | In focus | Pace |
|---|---|---|---|---|---|
| 1 | You and your mood | Bright | 7 | Your closest person | Lively |
| 2 | Comfort and money mood | Steady | 8 | Trust and shared matters | Deep |
| 3 | Messages and errands | Lively | 9 | Big picture and learning | Bright |
| 4 | Home and family | Cozy | 10 | Work and goals | Focused |
| 5 | Joy and romance | Bright | 11 | Friends and hopes | Bright |
| 6 | Routines and well-being | Steady | 12 | Rest and quiet | Quiet |

Example, January 7, 2027, Moon in Capricorn, New Moon. Aries counts ten signs to Capricorn, so her day is about work and goals:
"The New Moon lands in your career zone. Set one intention for the work you want to be doing by summer."

The Moon stays in a sign for two or three days, so a sign keeps the same zone for two or three days. Give each of those days a
different angle and tie it to that day's note: the day of a New Moon is for choosing, the next day for a first step, a Sunday for
getting ready. On a day when the Moon changes sign in the afternoon, the line may say what changes and when. When a sign's zone comes
round a second time in the month, write new sentences.

### Step 4. The three weekly mechanics (`month.json`)

Run `node tools/build.mjs --source source/<ID> --check` once early: it tells you how many entries the month needs.

- `weeks`: one entry per Monday-to-Sunday stretch of the month. Each has a `theme`, one `gesture` (the small thing a pair can do, shown
  in Love Weather) and exactly three `cards`. A card has a `name` ("The Open Window"), a `line` of under ten words, a `meaning` of two
  sentences and a `try` to do before Sunday. Tie at least one card a week to that week's sky. Every card says the same kind of
  thing to every reader: it is a focus to choose, never a prediction.
- `lovePairs`: the ten pairs of elements (`air-air` to `water-water`). Each has a `weather` label, a `text` of two or three sentences
  and a `helps` phrase. Write new weather labels each month to suit the season. No pair is "bad"; every text ends on what works.
- `roast`: for each sign, one line per Friday-to-Thursday stretch of the month. Affectionate, clean, about habits and never about
  looks, age, intelligence, money or relationships failing. No line that appeared in any earlier month's `roast`. `kind` is the sincere
  sentence shown right after the joke; it starts with "The truth:".

### Step 5. Emails (`month.json`)

- `newsletter`: one recommended subject and seven more options, one recommended preheader and four more, the Week Card teaser, and
  the button labels. The newsletter body is assembled from the monthly sections; you do not write it twice.
- `clickEmails`: three short emails, one per mechanic (`go` is `card`, `love` or `roast`). Each has three subject options, a
  preheader, a kicker, a headline, three paragraphs of at most 35 words, one button label, a P.S. and a `sendHint`.

Judge every subject and headline by four questions: is it useful, is there an honest reason to open it this week, is it something
only this brand would send, is it specific. The reason to act now must be true: the deck does change on Monday and the roast on
Friday. Never claim something was chosen, drawn or written for one reader. Never state a number, a result or a reader reaction you
cannot point to. No fake urgency, no "last chance", no capital letters for emphasis.

## 4. Writing rules (the validator enforces the marked ones)

- Second person, present tense, warm, plain American English. Short sentences. One idea per sentence.
- A reading reflects and suggests. Use "favors", "is a good day for", "may". Never say an event will happen.
- No promises of money, love, marriage, pregnancy, health or luck. No medical, legal or financial advice. *(validator)*
- No exclamation marks, no em or en dashes, no curly quotes. *(validator)* No contractions in readings; the roast may use them.
- No two sign readings are the same text. *(validator)* A Moon sign or phase named in a note must match `sky.json`. *(validator)*
- Never mention how the text was produced.

## 5. Done when

1. `node tools/build.mjs --source source/<ID> --check` prints `Content OK: <days> days, <days x 12> sign readings, ...` and exits 0.
2. You have read aloud the first day, the last day, the New Moon day, the Full Moon day and all twelve lines of one ordinary
   Wednesday, and none of them could be moved to another sign or another day without anyone noticing.
3. Every subject line passes the four questions in step 5.

## 6. Stop and report instead of guessing

- The sky cross-check differs by more than five minutes.
- The validator rejects a sentence for a reason you believe is wrong: quote the date, the key and the sentence.
- A fact you want to use (a holiday date, an astronomical event) is not in `sky.json` and you cannot open a source for it.

## 7. Report

Files written with line counts; the validator line; the month's theme in one sentence; the Moon sign for each date as one line;
anything you were unsure about, with the date and key.
