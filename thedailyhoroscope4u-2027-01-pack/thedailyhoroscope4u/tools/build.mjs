#!/usr/bin/env node
// TheDailyHoroscope4U monthly build.
// One month of source text in, three deliverables out:
//   1. site/index.html                      the single page for https://thedailyhoroscope4u.com/ (no ads, mirror handoff)
//   2. mirror/<prefix>/<month>/index.html   the same page for https://all-zodiac-signs.com (ad units, GTM, no handoff)
//   3. emails/*.html + *.txt                the monthly newsletter and the short click emails
//
// Usage:
//   node tools/build.mjs --source source/2027-01
//   node tools/build.mjs --source source/2027-01 --check            validate only, write nothing
//   node tools/build.mjs --source source/2027-01 --no-mirror-links  email links without utm_mirror=reflect
//   node tools/build.mjs --source source/2027-01 --slots today=1234567890,week=...,play=...,month=...
//   node tools/build.mjs --source source/2027-01 --tags off         mirror file with Google tags disabled
// No dependencies. Node 18 or newer.

import { readFile, writeFile, mkdir, readdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newsletter, clickEmail, esc } from './emails.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const argv = process.argv.slice(2);
const flag = name => argv.includes('--' + name);
const option = name => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : undefined; };
if (!option('source')) { console.error('Missing --source <folder>, for example --source source/2027-01'); process.exit(2); }
const sourceDir = path.resolve(root, option('source'));

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const GLYPH = { aries: 9800, taurus: 9801, gemini: 9802, cancer: 9803, leo: 9804, virgo: 9805, libra: 9806, scorpio: 9807, sagittarius: 9808, capricorn: 9809, aquarius: 9810, pisces: 9811 };
const cap = s => s[0].toUpperCase() + s.slice(1);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PAIRS = ['air-air', 'air-earth', 'air-fire', 'air-water', 'earth-earth', 'earth-fire', 'earth-water', 'fire-fire', 'fire-water', 'water-water'];
const words = s => s.trim().split(/\s+/).filter(Boolean).length;
const sha256 = s => createHash('sha256').update(s).digest('hex');

// ---------- load ----------
const config = JSON.parse(await readFile(path.join(root, 'config.json'), 'utf8'));
const month = JSON.parse(await readFile(path.join(sourceDir, 'month.json'), 'utf8'));
const sky = JSON.parse(await readFile(path.join(sourceDir, 'sky.json'), 'utf8'));
const daysText = await readFile(path.join(sourceDir, 'days.txt'), 'utf8');
if (flag('no-mirror-links')) config.email.mirrorTrigger = false;
if (flag('tags') || option('tags')) config.mirror.azs.tagsEnabled = option('tags') !== 'off';
for (const pair of (option('slots') || '').split(',').filter(Boolean)) { const [k, v] = pair.split('='); config.mirror.azs.slots[k] = v; }

const problems = [];
const warnings = [];
const need = (ok, message) => { if (!ok) problems.push(message); };

// ---------- calendar ----------
const dim = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
const dates = Array.from({ length: dim }, (_, i) => `${month.year}-${String(month.month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);
const weekday = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
const dayNum = iso => Number(iso.slice(8));
function buckets(startsOn, noun) {
  const list = [];
  for (const d of dates) {
    if (!list.length || weekday(d) === startsOn) list.push({ start: d, end: d });
    else list.at(-1).end = d;
  }
  for (const b of list) b.label = b.start === b.end ? `${noun} of ${month.monthName} ${dayNum(b.start)}` : `${noun} of ${month.monthName} ${dayNum(b.start)} to ${dayNum(b.end)}`;
  return list;
}
const weekBuckets = buckets(1, 'Week');     // a new card deck and love gesture every Monday
const roastBuckets = buckets(5, 'Roast');   // a new roast every Friday

// ---------- days.txt ----------
const days = new Map();
{
  let current = null;
  daysText.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    if (line.startsWith('@')) { current = { signs: {} }; days.set(line.slice(1).trim(), current); return; }
    const cut = line.indexOf(':');
    const key = line.slice(0, cut).trim().toLowerCase();
    const value = line.slice(cut + 1).trim();
    if (!current || cut < 1) { problems.push(`days.txt line ${i + 1}: not inside a "@ date" block or missing "key:"`); return; }
    if (SIGNS.includes(key)) current.signs[key] = value;
    else if (['title', 'note', 'action'].includes(key)) current[key] = value;
    else problems.push(`days.txt line ${i + 1}: unknown key "${key}"`);
  });
}

// ---------- validation ----------
const BANNED = [
  [/!/, 'exclamation mark'], [/[—–]/, 'em or en dash'], [/[‘’“”]/, 'curly quote'], [/\{\{|\}\}/, 'merge tag'],
  [/\b(guarantee[ds]?|destiny|destined|doomed|curse[ds]?|miracle|jackpot|lottery|get rich|soulmate|twin flame)\b/i, 'promise or fate language'],
  [/\b(cure[ds]?|diagnos\w+|symptom\w*|medication|therapy|invest(ing|ment)?s?|stocks?|crypto|lawsuit)\b/i, 'medical, financial or legal language'],
  [/\b(you will (meet|win|lose|receive|get|find love)|will happen|is certain)\b/i, 'prediction stated as fact'],
  [/\bAI\b/, 'mention of AI'],
];
const lint = (text, where) => { for (const [re, why] of BANNED) if (re.test(text)) problems.push(`${where}: ${why} in "${text.slice(0, 70)}"`); };
const lintAll = (value, where) => {
  if (typeof value === 'string') lint(value, where);
  else if (Array.isArray(value)) value.forEach((v, i) => lintAll(v, `${where}[${i}]`));
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) if (k !== 'glyph') lintAll(v, `${where}.${k}`);
};

need(sky.year === month.year && sky.month === month.month, 'sky.json is for a different month; run tools/sky.py for this month');
need(sky.days.length === dim, `sky.json has ${sky.days.length} days, the month has ${dim}`);
need(days.size === dim, `days.txt has ${days.size} date blocks, the month has ${dim}`);
const skyByDate = new Map(sky.days.map(d => [d.date, d]));
const seen = new Map();
for (const date of dates) {
  const d = days.get(date);
  if (!d) { problems.push(`days.txt: no block for ${date}`); continue; }
  for (const key of ['title', 'note', 'action']) need(d[key], `${date}: missing ${key}`);
  if (d.title) need(d.title.length <= 40, `${date}: title is longer than 40 characters`);
  if (d.note) need(words(d.note) >= 12 && words(d.note) <= 60, `${date}: note has ${words(d.note)} words (12 to 60)`);
  if (d.action) need(words(d.action) >= 4 && words(d.action) <= 30, `${date}: action has ${words(d.action)} words (4 to 30)`);
  for (const key of ['title', 'note', 'action']) if (d[key]) lint(d[key], `${date} ${key}`);
  for (const s of SIGNS) {
    const text = d.signs[s];
    if (!text) { problems.push(`${date}: missing ${s}`); continue; }
    need(words(text) >= 10 && words(text) <= 40, `${date} ${s}: ${words(text)} words (10 to 40)`);
    lint(text, `${date} ${s}`);
    if (seen.has(text)) problems.push(`${date} ${s}: same text as ${seen.get(text)}`);
    seen.set(text, `${date} ${s}`);
  }
  // A Moon sign named in the daily text must be one the sky data gives for that date.
  const sd = skyByDate.get(date);
  if (sd && d.note) {
    const allowed = new Set([sd.moon, sd.moonSignNoonET, sd.ingress?.sign, sd.phaseExact?.moonSign].filter(Boolean));
    const prev = skyByDate.get(dates[dates.indexOf(date) - 1]);
    if (prev) allowed.add(prev.moon);
    const text = [d.note, d.action, ...Object.values(d.signs)].join(' ');
    for (const s of SIGNS) {
      const named = new RegExp(`\\b(Moon (in|enters|leaves)( [a-z]+){0,3} ${cap(s)}|${cap(s)} Moon)\\b`).test(text);
      if (named && !allowed.has(s)) problems.push(`${date}: text names the Moon in ${cap(s)}, sky.json says ${cap(sd.moon)}`);
    }
    for (const [name, key] of [['New Moon', 'new'], ['Full Moon', 'full'], ['First Quarter', 'first_quarter'], ['Last Quarter', 'last_quarter']]) {
      const near = sky.phases.some(p => p.phase === key && Math.abs(dayNum(p.dateET) - dayNum(date)) <= 3);
      // "since the New Moon" or "before the next Full Moon" looks back or ahead on purpose; a bare mention must be near the event
      const relative = new RegExp(`\\b(since|after|before|until|next|last)( the| the next| the last)? ${name}`).test(d.note);
      if (d.note.includes(name) && !near && !relative) problems.push(`${date}: note mentions ${name} but sky.json has none within three days`);
    }
  }
}
for (const key of ['theme', 'hero', 'weather', 'focus', 'signs', 'love', 'money', 'energy', 'ritual', 'vote', 'smile', 'newsletter', 'weeks', 'lovePairs', 'roast', 'kind', 'clickEmails']) need(month[key], `month.json: missing "${key}"`);
if (!problems.length) {
  for (const s of SIGNS) {
    need(month.signs[s] && words(month.signs[s]) >= 20 && words(month.signs[s]) <= 50, `month.json signs.${s}: 20 to 50 words`);
    need(Array.isArray(month.roast[s]) && month.roast[s].length === roastBuckets.length, `month.json roast.${s}: needs ${roastBuckets.length} lines (one per Friday-to-Thursday stretch)`);
    need(month.kind[s], `month.json kind.${s}: missing`);
  }
  need(month.weeks.length === weekBuckets.length, `month.json weeks: needs ${weekBuckets.length} entries (one per Monday-to-Sunday stretch), has ${month.weeks.length}`);
  month.weeks.forEach((w, i) => { need(w.gesture && w.cards?.length === 3, `month.json weeks[${i}]: needs a gesture and exactly 3 cards`); w.cards?.forEach((c, j) => need(c.name && c.line && c.meaning && c.try, `month.json weeks[${i}].cards[${j}]: needs name, line, meaning, try`)); });
  for (const p of PAIRS) need(month.lovePairs[p]?.weather && month.lovePairs[p]?.text && month.lovePairs[p]?.helps, `month.json lovePairs.${p}: needs weather, text, helps`);
  need(month.focus.cards.length === 4, 'month.json focus.cards: exactly 4');
  need(month.ritual.steps.length === 5, 'month.json ritual.steps: exactly 5');
  need(month.vote.options.length === 6, 'month.json vote.options: exactly 6');
  need(month.clickEmails.length >= 1, 'month.json clickEmails: at least 1');
  for (const e of month.clickEmails) need(['today', 'card', 'love', 'roast', 'month', 'ritual'].includes(e.go) && e.subject && e.headline && e.button && e.file, `month.json clickEmails ${e.id}: needs go, subject, headline, button, file`);
  // jokes may use one question mark or contraction, but the same safety list applies everywhere
  const { roast, ...rest } = month;
  lintAll(rest, 'month.json');
  lintAll(roast, 'month.json.roast');
  const all = Object.values(month.roast).flat();
  need(new Set(all).size === all.length, 'month.json roast: duplicate lines');
}

if (problems.length) {
  console.error(`PROBLEMS (${problems.length}):\n- ` + problems.join('\n- '));
  process.exit(1);
}
const signLines = dates.length * SIGNS.length;
console.log(`Content OK: ${dates.length} days, ${signLines} sign readings, ${weekBuckets.length} card weeks, ${roastBuckets.length} roast weeks.`);
if (flag('check')) process.exit(0);

// ---------- sky lines ----------
function skyLine(date) {
  const s = skyByDate.get(date);
  const parts = [];
  parts.push(s.ingress && s.ingress.sign === s.moon ? `Moon in ${cap(s.moon)} from about ${s.ingress.timeET} Eastern` : `Moon in ${cap(s.moon)}`);
  parts.push(s.phaseExact ? `${s.phaseName} at about ${s.phaseExact.timeET} Eastern` : s.phaseName);
  if (s.ingress && s.ingress.sign !== s.moon) parts.push(`enters ${cap(s.ingress.sign)} at about ${s.ingress.timeET} Eastern`);
  if (sky.sunIngress?.dateET === date) parts.push(`Sun enters ${cap(sky.sunIngress.sign)} today`);
  if (sky.perihelion?.dateET === date) parts.push('Earth is closest to the Sun today');
  return parts.join(' · ');
}

// ---------- page ----------
const template = await readFile(path.join(root, 'templates/page.html'), 'utf8');
const handoffSource = await readFile(path.join(root, 'templates/handoff.js'), 'utf8');
const runtimeSource = await readFile(path.join(root, 'templates/azs-runtime.js'), 'utf8');
const inline = code => code.replace(/<\/script/gi, '<\\/script');
const mirrorPath = `${config.mirror.pathPrefix}/${month.slug}`;
const mirrorUrl = config.mirror.origin + mirrorPath;
const title = `${month.theme.title}: ${month.monthName} ${month.year} Horoscope | ${config.brand.name}`;
const P = (list, indent = '      ') => list.map(p => `${indent}<p>${esc(p)}</p>`).join('\n');

function page(variant) {
  const isMirror = variant === 'mirror';
  const azs = config.mirror.azs;
  const tags = isMirror && azs.tagsEnabled === true;
  const data = {
    id: month.id, monthName: month.monthName, variant,
    days: dates.map(date => { const d = days.get(date); return { date, title: d.title, note: d.note, action: d.action, moon: skyByDate.get(date).moon, sky: skyLine(date), signs: d.signs }; }),
    weekBuckets, roastBuckets, weeks: month.weeks, lovePairs: month.lovePairs, sameSignNote: month.sameSignNote, roast: month.roast, kind: month.kind,
    more: isMirror ? config.mirror.origin : null,
    shareUrl: `${config.site.origin}/?go=roast&utm_source=share`,
  };
  const ad = (id, placement) => !isMirror ? '' : `  <aside class="ad-unit" id="ad-${id}" data-ad-placement="${placement}" hidden aria-label="Advertisements"><p>Advertisements</p><ins class="adsbygoogle" data-ad-client="${azs.adClient}" data-ad-slot="${/^\d{10}$/.test(azs.slots[id] || '') ? azs.slots[id] : ''}" data-ad-format="auto" data-full-width-responsive="true"></ins></aside>\n`;
  const legal = (isMirror ? config.mirror.legal : config.site.legal).map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join('');
  const destinations = Object.fromEntries(config.site.paths.map(p => [p.replace(/\/+$/, '') || '/', mirrorPath]));
  const tokens = {
    CSP: isMirror ? '' : `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'">\n`,
    TITLE: esc(title), DESC: esc(month.theme.metaDescription),
    CANONICAL: isMirror ? mirrorUrl : config.site.origin + '/',
    ROBOTS: isMirror ? 'noindex, follow' : 'index, follow',
    REFERRER: isMirror ? '<meta name="referrer" content="no-referrer">\n' : '',
    BRAND: esc(config.brand.name), GENERATOR: `${config.brand.name} monthly build ${month.id} (${variant})`,
    HEAD_SCRIPTS: !isMirror ? '' : `<script id="azs-config">window.AZS_DAILY4U = ${inline(JSON.stringify(azs, null, 2))};</script>\n<script id="azs-runtime">\n${inline(runtimeSource)}</script>\n`,
    GTM_NOSCRIPT: tags && /^GTM-[A-Z0-9]+$/.test(azs.gtm || '') ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${azs.gtm}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>\n` : '',
    HOME_HREF: isMirror ? mirrorPath : '/',
    MONTH: month.monthName, YEAR: String(month.year),
    KICKER: esc(month.theme.kicker), H1: esc(month.theme.title), SUBHEAD: esc(month.theme.subhead), PULL: esc(month.hero.pull),
    AD_TODAY: ad('today', 'after_today'), AD_WEEK: ad('week', 'after_week_card'), AD_PLAY: ad('play', 'after_roast'), AD_MONTH: ad('month', 'after_month_signs'),
    WEATHER_LABEL: esc(month.weather.label), WEATHER_TITLE: esc(month.weather.title), WEATHER_PARAS: P(month.weather.paragraphs),
    FOCUS_LABEL: esc(month.focus.label), FOCUS_TITLE: esc(month.focus.title), FOCUS_INTRO: esc(month.focus.intro.replace(/,? and reply with its keyword\.?$/, '.')),
    FOCUS_CARDS: month.focus.cards.map(c => `        <div><h3>${c.glyph}&#xFE0E; ${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join('\n'),
    MONTH_SIGNS: SIGNS.map(s => `        <li data-sign="${s}"><strong>&#${GLYPH[s]};&#xFE0E; ${cap(s)}</strong> ${esc(month.signs[s])}</li>`).join('\n'),
    LOVE_TITLE: esc(month.love.title), LOVE_PARAS: P(month.love.paragraphs),
    MONEY_TITLE: esc(month.money.title), MONEY_PARAS: P(month.money.paragraphs),
    ENERGY_LABEL: esc(month.energy.label), ENERGY_TITLE: esc(month.energy.title), ENERGY_PARAS: P(month.energy.paragraphs),
    RITUAL_TITLE: esc(month.ritual.title), RITUAL_INTRO: esc(month.ritual.intro),
    RITUAL_STEPS: month.ritual.steps.map(s => `        <li>${esc(s)}</li>`).join('\n'),
    FOOTER_BRAND: esc(config.brand.domain), TAGLINE: esc(config.brand.tagline), FOOTER_LINKS: legal,
    FOOTER_NOTE: isMirror ? '' : `    <p class="fine">Some readings open on our partner site, ${config.mirror.origin.replace('https://', '')}, which shows advertising.</p>\n`,
    COPYRIGHT: isMirror ? `&copy; ${config.brand.name} ${month.year} &middot; on ${config.mirror.origin.replace('https://', '')}` : `&copy; ${month.year} ${config.brand.domain}. All rights reserved.`,
    DATA: JSON.stringify(data).replace(/</g, '\\u003c'),
    HANDOFF: isMirror ? '' : `<script id="tdh-handoff">\n${inline(handoffSource.replace('%%DESTINATIONS%%', JSON.stringify(destinations)).replace('%%HOSTS%%', JSON.stringify(config.site.hosts)).replace('%%MIRROR_ORIGIN%%', JSON.stringify(config.mirror.origin)))}</script>\n`,
  };
  const html = template.replace(/%%([A-Z0-9_]+)%%/g, (all, name) => { if (!(name in tokens)) throw new Error('Unknown template token ' + name); return tokens[name]; });
  if (/%%[A-Z0-9_]+%%/.test(html)) throw new Error('Unresolved template token in ' + variant);
  return html;
}

// ---------- write ----------
const out = path.resolve(root, option('out') || path.join('deliverables', month.id));
const written = [];
async function put(rel, content) {
  const file = path.join(out, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
  written.push({ file: rel, bytes: Buffer.byteLength(content), sha256: sha256(content) });
}

await put('site/index.html', page('site'));
await put(`mirror${mirrorPath}/index.html`, page('mirror'));

// static site pages kept beside the index (about, privacy, terms, contact, stylesheet), if the pack has them
const staticDir = path.join(root, 'site-static');
const walk = async dir => (await readdir(dir, { withFileTypes: true }).catch(() => [])).flatMap(e => e.isDirectory() ? [] : [e.name]);
for (const name of await walk(staticDir)) { await mkdir(path.join(out, 'site'), { recursive: true }); await copyFile(path.join(staticDir, name), path.join(out, 'site', name)); }
for (const name of await walk(path.join(staticDir, 'assets'))) { await mkdir(path.join(out, 'site/assets'), { recursive: true }); await copyFile(path.join(staticDir, 'assets', name), path.join(out, 'site/assets', name)); }
const stamp = new Date().toISOString().slice(0, 10);
await put('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` + [['', '1.0', 'daily'], ...config.site.legal.map(([, href]) => [href, '0.3', 'yearly'])].map(([p, pr, cf]) => `  <url><loc>${config.site.origin}/${p}</loc><lastmod>${stamp}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`).join('\n') + '\n</urlset>\n');
await put('site/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${config.site.origin}/sitemap.xml\n`);

const nl = newsletter(config, month);
await put(`emails/thedaily4u_${month.slug}.html`, nl.html);
await put(`emails/thedaily4u_${month.slug}.txt`, nl.txt);
for (const e of month.clickEmails) {
  const mail = clickEmail(config, month, e);
  await put(`emails/${e.file}.html`, mail.html);
  await put(`emails/${e.file}.txt`, mail.txt);
}

const azs = config.mirror.azs;
const testDay = `${month.id}-${String(Math.min(18, dim)).padStart(2, '0')}`;
await put('mirror/README-mirror.md', `# ${config.brand.name}: ${month.monthName} ${month.year} mirror page for ${config.mirror.origin.replace('https://', '')}

One self-contained file. It is the ${month.monthName} page of ${config.brand.name} (daily reading for every sign, Week Card, Love Weather, Gentle Roast, monthly reading, ritual timer) in ${config.brand.name} branding, with ad units and Google Tag Manager for the mirror domain. Noindex, no-referrer, system fonts, no build step on the host.

## 1. Where to upload

| What | Value |
|---|---|
| File | \`mirror${mirrorPath}/index.html\` from this pack |
| Folder on the host | \`${mirrorPath}/\` (so the file is \`${mirrorPath}/index.html\`) |
| Public URL | \`${mirrorUrl}\` and \`${mirrorUrl}/\`, both HTTP 200 with this file |
| Alias | \`${mirrorPath}/index.html\` answers 301 to \`${mirrorPath}\` and keeps the whole query string |
| Unknown files below the folder | 404 |

Query parameters must reach the page untouched. Visitors arrive from ${config.site.origin.replace('https://', '')} with their campaign parameters (\`utm_source\`, \`utm_medium\`, \`utm_campaign\`, \`utm_content\`) and with \`go\` and \`date\`, which open the right section and day.

## 2. What to finish on the host

1. Create four responsive display units in the AdSense account \`${azs.adClient}\`: \`${Object.values(config.mirror.unitNames).join('`, `')}\`.
2. Open the file and edit the first script, \`azs-config\`. Paste each ten-digit slot ID into \`slots.today\`, \`slots.week\`, \`slots.play\` and \`slots.month\`. An empty or invalid value keeps that unit hidden and makes no ad request.
3. Check that \`ads.txt\` at the domain root carries the publisher line for \`${azs.adClient}\`.
4. Auto ads for this URL: bottom anchor on, in-page insertion off. The page asks for the anchor itself when \`anchor\` is \`true\`.
5. Google Tag Manager \`${azs.gtm}\` loads when \`tagsEnabled\` is \`true\`. An empty \`gtm\` turns it off. \`tagsEnabled: false\` turns off every Google loader and every ad request.
6. Open the test URLs below and confirm the reading, then tell the campaign owner the URL is live.

Nothing else needs editing. No slot from another site is reused, and no slot ID was created by this pack.

## 3. Ad positions

| Unit | Config key | Position | Loads |
|---|---|---|---|
| ${config.mirror.unitNames.today} | \`today\` | after the daily reading, before the sign reading | on page load |
| ${config.mirror.unitNames.week} | \`week\` | directly under the Week Card | on page load |
| ${config.mirror.unitNames.play} | \`play\` | after Love Weather and the Gentle Roast | within 800 px of the viewport |
| ${config.mirror.unitNames.month} | \`month\` | after the monthly reading by sign | within 800 px of the viewport |

Each unit is labelled "Advertisements", keeps a reserved height (280 px for the first two, 250 px for the others), sits outside every widget, and collapses when AdSense reports it unfilled. With Global Privacy Control the page sets \`requestNonPersonalizedAds = 1\`. The site's own consent tool, tags and regional rules govern Google services; \`tagsEnabled\` is a deployment switch, not a visitor's consent choice.

## 4. Events sent to the dataLayer

\`daily4u_day_view{day_of_month, sign_known, via}\`, \`daily4u_day_nav{from, to}\`, \`daily4u_locked_tap{}\`, \`daily4u_sign_pick{sign}\`, \`daily4u_card_pick{week, card}\`, \`daily4u_card_reveal{week, card}\`, \`daily4u_love_check{you, them}\`, \`daily4u_roast_view{sign, week}\`, \`daily4u_roast_copy{}\`, \`daily4u_ritual_start{}\`, \`daily4u_ritual_done{}\`, \`daily4u_more_click{kind}\`, \`daily4u_go{section}\`. No contact data and no free text. The reader's sign and progress stay in the browser's localStorage.

Links under the sign reading go to \`/tomorrow/{sign}\`, \`/weekly/{sign}\` and \`/monthly/{sign}\` on the mirror domain and carry the visitor's \`utm_*\` parameters.

## 5. Test URLs

- \`${mirrorUrl}?today=${testDay}\` shows the reading for ${MONTHS[month.month - 1]} ${Number(testDay.slice(8))}.
- \`${mirrorUrl}?today=${month.id}-01&date=${month.id}-${String(dim).padStart(2, '0')}&preview=1\` opens the last day before its date.
- \`${mirrorUrl}?go=card&utm_source=newsletter&utm_medium=email&utm_campaign=${month.campaign}\` jumps to the Week Card and keeps the campaign parameters on the links under the sign reading.
- \`${mirrorUrl}?sign=leo&go=roast\` preselects Leo and jumps to the Gentle Roast.

Future days stay locked until their date. \`preview=1\` unlocks them and \`today=YYYY-MM-DD\` simulates a date. Both are for checking only.

## 6. The gate for campaigns

${config.site.origin.replace('https://', '')} sends a visitor here only when the link carries exactly one \`utm_mirror=reflect\`. The site page shows for three seconds, then replaces the location with \`${mirrorUrl}\`, keeping every other parameter and the hash. Email links with \`utm_mirror=reflect\` go out only after this URL answers HTTP 200 with the ${month.monthName} reading. Until then the links would land on the host's 404 page.

## 7. Next month

The path changes every month: \`${config.mirror.pathPrefix}/<month>\`. Keep the old month's folder in place for at least 14 days after the new one goes live, because old emails still point at it.
`);

await put('manifest.json', JSON.stringify({ id: month.id, built: new Date().toISOString(), siteUrl: config.site.origin + '/', mirrorUrl, emailLinksCarryMirrorTrigger: config.email.mirrorTrigger, files: written }, null, 2) + '\n');

console.log(`Built ${written.length} files into ${path.relative(root, out)}`);
for (const f of written) if (/index\.html$|emails\/.*\.html$/.test(f.file)) console.log(`  ${String(f.bytes).padStart(7)} bytes  ${f.sha256.slice(0, 12)}  ${f.file}`);
console.log(`Site:   ${config.site.origin}/`);
console.log(`Mirror: ${mirrorUrl}`);
