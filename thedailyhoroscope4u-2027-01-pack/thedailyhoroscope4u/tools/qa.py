"""Browser checks for a built month. Nothing leaves the machine: every request is answered from the dist folder
or from a stub, so the real hostnames can be used and the handoff runs exactly as it will in production.

Usage:  python3 tools/qa.py deliverables/2027-01
Writes: <dist>/QA.md, <dist>/qa/*.png   Exit code 1 when a check fails.
Needs:  pip install playwright && playwright install chromium
"""
import json, os, re, sys, time
from urllib.parse import urlparse, parse_qsl
from playwright.sync_api import sync_playwright

DIST = os.path.abspath(sys.argv[1])
ROOT = os.path.dirname(os.path.dirname(DIST))
man = json.load(open(os.path.join(DIST, 'manifest.json')))
MONTH = json.load(open(os.path.join(ROOT, 'source', man['id'], 'month.json')))
CONFIG = json.load(open(os.path.join(ROOT, 'config.json')))
SITE = CONFIG['site']['origin']
MIRROR = man['mirrorUrl']
MPATH = urlparse(MIRROR).path
site_html = open(os.path.join(DIST, 'site/index.html'), encoding='utf8').read()
mirror_html = open(os.path.join(DIST, 'mirror' + MPATH, 'index.html'), encoding='utf8').read()
DAYS = {}
cur = None
for line in open(os.path.join(ROOT, 'source', man['id'], 'days.txt'), encoding='utf8'):
    line = line.strip()
    if line.startswith('@'): cur = DAYS.setdefault(line[1:].strip(), {})
    elif cur is not None and ':' in line and not line.startswith('#'):
        k, v = line.split(':', 1); cur[k.strip()] = v.strip()
ID = man['id']
D = lambda n: f"{ID}-{n:02d}"
os.makedirs(os.path.join(DIST, 'qa'), exist_ok=True)
results = []
GOOGLE = ('googletagmanager.com', 'googlesyndication.com', 'google-analytics.com', 'doubleclick.net', 'google.com')

def check(name, ok, detail=''):
    results.append((name, bool(ok), str(detail)))
    print(('PASS ' if ok else 'FAIL ') + name + (' | ' + str(detail) if detail else ''))

def make_context(browser, width=375, height=812, mirror=None, init=None, reduced=False):
    ctx = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce' if reduced else 'no-preference')
    ctx.log = []
    body = mirror or mirror_html
    def handler(route, request):
        u = urlparse(request.url)
        ctx.log.append(request.url)
        host = u.hostname or ''
        if host in CONFIG['site']['hosts']:
            if u.path in ('/', '/index.html'): return route.fulfill(status=200, content_type='text/html; charset=utf-8', body=site_html)
            return route.fulfill(status=404, content_type='text/plain', body='not found')
        if host == urlparse(MIRROR).hostname:
            if u.path.rstrip('/') == MPATH: return route.fulfill(status=200, content_type='text/html; charset=utf-8', body=body)
            return route.fulfill(status=200, content_type='text/html', body='<title>stub</title>stub ' + u.path)
        if any(host.endswith(g) for g in GOOGLE): return route.fulfill(status=200, content_type='application/javascript', body='/* stub */')
        return route.abort()
    ctx.route('**/*', handler)
    if init: ctx.add_init_script(init)
    return ctx

def open_page(ctx, url):
    page = ctx.new_page()
    page.errors = []
    page.on('pageerror', lambda e: page.errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: page.errors.append('console: ' + m.text) if m.type == 'error' else None)
    page.goto(url, wait_until='load')
    return page

def external(ctx, own):
    return [u for u in ctx.log if (urlparse(u).hostname or '') not in own]

CLS = """() => new Promise(r => { let v = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => r(v), 1200); })"""

with sync_playwright() as pw:
    browser = pw.chromium.launch()

    # ---- 1. site, ordinary visit ----
    ctx = make_context(browser)
    page = open_page(ctx, f"{SITE}/?today={D(7)}&utm_source=newsletter")
    page.wait_for_timeout(4200)
    check('site: ordinary visit stays on the site', urlparse(page.url).hostname == urlparse(SITE).hostname, page.url)
    check('site: makes no request to any other host', not external(ctx, CONFIG['site']['hosts']), external(ctx, CONFIG['site']['hosts'])[:3])
    check('site: day title from source', page.inner_text('#day-title') == DAYS[D(7)]['title'], page.inner_text('#day-title'))
    check('site: sky line shows the New Moon time', 'New Moon at about 3:24 PM Eastern' in page.inner_text('#day-sky'), page.inner_text('#day-sky'))
    check('site: 31 day buttons', page.locator('#strip button').count() == len(DAYS), page.locator('#strip button').count())
    page.click('#signs button[data-sign="capricorn"]')
    check('site: sign reading equals source text', page.inner_text('#reading-text') == DAYS[D(7)]['capricorn'], page.inner_text('#reading-text')[:60])
    check('site: Moon in own sign shows the first zone', 'You and your mood' in page.inner_text('#reading-focus'), page.inner_text('#reading-focus'))
    page.click(f'#strip button[data-date="{D(8)}"]')
    check('site: future day is locked', 'opens on Friday, January 8' in page.inner_text('#strip-status') and page.inner_text('#day-title') == DAYS[D(7)]['title'], page.inner_text('#strip-status'))
    page.click(f'#strip button[data-date="{D(3)}"]')
    check('site: past day opens and keeps campaign parameters', page.inner_text('#day-title') == DAYS[D(3)]['title'] and 'utm_source=newsletter' in page.url and f'date={D(3)}' in page.url, page.url)
    check('site: no script or CSP errors', not page.errors, page.errors[:2])
    cls = page.evaluate(CLS)
    check('site: layout shift under 0.1', cls < 0.1, round(cls, 4))
    page.reload(); page.wait_for_timeout(300)
    check('site: sign is remembered on reload', page.inner_text('#reading-title').startswith('Capricorn'), page.inner_text('#reading-title'))
    page.screenshot(path=os.path.join(DIST, 'qa/site-375.png'), full_page=True)
    ctx.close()

    # ---- 2. handoff ----
    query = f"utm_source=newsletter&utm_medium=email&utm_campaign={MONTH['campaign']}&utm_content=nl_card&go=card&today={D(12)}"
    ctx = make_context(browser)
    page = ctx.new_page()
    t0 = time.time()
    page.goto(f"{SITE}/?utm_mirror=reflect&{query}#x", wait_until='load')
    shown = page.inner_text('#day-title')
    page.wait_for_url(re.compile(re.escape(MIRROR)), timeout=8000)
    waited = time.time() - t0
    check('handoff: page is shown first, then the mirror opens after about 3 s', shown == DAYS[D(12)]['title'] and 2.9 <= waited <= 4.2, f'{waited:.2f}s')
    check('handoff: exact destination, utm_mirror removed, everything else kept', page.url == f"{MIRROR}?{query}#x", page.url)
    page.wait_for_timeout(4200)
    check('handoff: the mirror does not redirect again', page.url == f"{MIRROR}?{query}#x", page.url)
    box = page.locator('#card').bounding_box()
    check('handoff: go=card lands on the Week Card on the mirror', box and -5 <= box['y'] <= 120, box and round(box['y']))
    check('handoff: Back does not return to the site (location.replace)', page.evaluate('history.length') <= 2, page.evaluate('history.length'))
    ctx.close()

    for label, q in [('wrong case', 'utm_mirror=Reflect'), ('duplicate trigger', 'utm_mirror=reflect&utm_mirror=reflect'), ('other value', 'utm_mirror=1'), ('other utm name', 'utm_source=reflect'), ('no trigger', 'utm_source=newsletter')]:
        ctx = make_context(browser)
        page = open_page(ctx, f"{SITE}/?{q}")
        page.wait_for_timeout(4200)
        check(f'handoff: {label} stays on the site', urlparse(page.url).hostname == urlparse(SITE).hostname, page.url)
        ctx.close()
    ctx = make_context(browser)
    page = open_page(ctx, f"{SITE}/?utm_mirror=reflect")
    page.wait_for_timeout(1000)
    page.evaluate("document.dispatchEvent(new Event('mirrorreflect:cancel'))")
    page.wait_for_timeout(3500)
    check('handoff: cancel event stops it', urlparse(page.url).hostname == urlparse(SITE).hostname, page.url)
    ctx.close()
    for label, base in [('/index.html', SITE + '/index.html'), ('www host', SITE.replace('://', '://www.') + '/')]:
        ctx = make_context(browser)
        page = ctx.new_page(); page.goto(base + '?utm_mirror=reflect&utm_source=sms', wait_until='load')
        try: page.wait_for_url(re.compile(re.escape(MIRROR)), timeout=8000); ok = page.url == MIRROR + '?utm_source=sms'
        except Exception: ok = False
        check(f'handoff: works from {label}', ok, page.url)
        ctx.close()

    # ---- 3. mirror ----
    ctx = make_context(browser)
    page = open_page(ctx, f"{MIRROR}?utm_mirror=reflect&today={D(12)}")
    page.wait_for_timeout(4200)
    check('mirror: has no handoff unit and never redirects', page.url.startswith(MIRROR) and page.locator('#tdh-handoff').count() == 0, page.url)
    gtm = [u for u in ctx.log if 'googletagmanager.com/gtm.js' in u]
    ads = [u for u in ctx.log if 'adsbygoogle.js' in u]
    check('mirror default: one GTM loader, one AdSense loader, units hidden without slot IDs', len(gtm) == 1 and len(ads) == 1 and page.locator('.ad-unit:not([hidden])').count() == 0, f'gtm={len(gtm)} ads={len(ads)} visible={page.locator(".ad-unit:not([hidden])").count()}')
    check('mirror: canonical, noindex, no-referrer', page.get_attribute('link[rel=canonical]', 'href') == MIRROR and 'noindex' in page.get_attribute('meta[name=robots]', 'content') and page.get_attribute('meta[name=referrer]', 'content') == 'no-referrer')
    ev = page.evaluate("window.dataLayer.find(e => e.event === 'daily4u_day_view')")
    check('mirror: day_view event with day, sign flag and source', ev and ev.get('day_of_month') == 12 and ev.get('sign_known') is False and ev.get('via') == 'direct', ev)
    page.click('#signs button[data-sign="leo"]'); page.click('#love-go'); page.click('#roast-go'); page.click('#cards button[data-card="2"]')
    page.wait_for_selector('#deck-result:not([hidden])', timeout=6000)
    sent = page.evaluate("window.dataLayer.filter(e => String(e.event).startsWith('daily4u_'))")
    plain = all(isinstance(v, (bool, int)) or re.fullmatch(r'[a-z0-9_.-]{1,32}', str(v)) for e in sent for v in e.values())
    names = sorted({e['event'] for e in sent})
    check('mirror: events carry only numbers, flags and short labels', plain and {'daily4u_sign_pick', 'daily4u_love_check', 'daily4u_roast_view', 'daily4u_card_pick', 'daily4u_card_reveal'} <= set(names), names)
    check('mirror: no script errors', not page.errors, page.errors[:2])
    ctx.close()

    off = mirror_html.replace('"tagsEnabled": true', '"tagsEnabled": false')
    ctx = make_context(browser, mirror=off)
    page = open_page(ctx, f"{MIRROR}?today={D(12)}")
    page.click('#signs button[data-sign="leo"]'); page.wait_for_timeout(500)
    google = [u for u in ctx.log if any((urlparse(u).hostname or '').endswith(g) for g in GOOGLE)]
    check('mirror tags off: zero Google requests and the reading still works', not google and page.inner_text('#reading-text') == DAYS[D(12)]['leo'], google[:2])
    ctx.close()

    slots = mirror_html
    for i, key in enumerate(['today', 'week', 'play', 'month']):
        slots = slots.replace(f'"{key}": ""', f'"{key}": "{1111111111 * (i + 1)}"')
    ctx = make_context(browser, mirror=slots, init="Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true });")
    page = open_page(ctx, f"{MIRROR}?today={D(12)}&utm_source=newsletter&utm_campaign={MONTH['campaign']}&sign=leo")
    page.wait_for_timeout(600)
    state = page.evaluate("[...document.querySelectorAll('.ad-unit')].map(u => [u.id, u.hidden, u.dataset.requested === 'true', u.querySelector('ins').dataset.adSlot])")
    check('mirror fixture slots: first two units requested on load, last two wait', [s[2] for s in state] == [True, True, False, False] and not any(s[1] for s in state), state)
    check('mirror: Global Privacy Control asks for non-personalized ads', page.evaluate('window.adsbygoogle.requestNonPersonalizedAds') == 1)
    links = page.evaluate("[...document.querySelectorAll('#reading-more a')].map(a => a.href)")
    check('mirror: links under the reading carry the campaign parameters', len(links) == 3 and all('utm_source=newsletter' in l and f"utm_campaign={MONTH['campaign']}" in l and l.endswith('') and '/leo?' in l for l in links), links)
    geo = page.evaluate("""() => {
      const units = [...document.querySelectorAll('.ad-unit')].map(u => { const r = u.getBoundingClientRect(); return { id: u.id, top: r.top + scrollY, bottom: r.bottom + scrollY, h: r.height }; });
      const controls = [...document.querySelectorAll('main button, main select, main a')].filter(e => e.offsetParent && !e.closest('.ad-unit')).map(e => { const r = e.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
      const gap = u => Math.min(...controls.map(([t, b]) => b <= u.top ? u.top - b : t >= u.bottom ? t - u.bottom : -1));
      return { vh: innerHeight, units, between: units.slice(1).map((u, i) => Math.round(u.top - units[i].bottom)), control: units.map(u => Math.round(gap(u))) };
    }""")
    check('mirror 375x812: reserved heights (280, 280, 250, 250 or more)', [u['h'] >= m for u, m in zip(geo['units'], [280, 280, 250, 250])] == [True] * 4, [round(u['h']) for u in geo['units']])
    check('mirror 375x812: never two ad units on one screen', min(geo['between']) >= geo['vh'], geo['between'])
    check('mirror 375x812: every unit at least 24 px from any control', min(geo['control']) >= 24, geo['control'])
    cls = page.evaluate(CLS)
    for y in range(0, page.evaluate('document.body.scrollHeight'), 500):
        page.evaluate(f'window.scrollTo(0, {y})'); page.wait_for_timeout(60)
    state = page.evaluate("[...document.querySelectorAll('.ad-unit')].map(u => u.dataset.requested === 'true')")
    check('mirror: remaining units requested when scrolled near', state == [True] * 4, state)
    check('mirror: layout shift under 0.1 with units open', cls < 0.1, round(cls, 4))
    page.evaluate('window.scrollTo(0, 0)')
    page.screenshot(path=os.path.join(DIST, 'qa/mirror-375-slots.png'), full_page=True)
    ctx.close()

    # ---- 4. tools ----
    ctx = make_context(browser)
    page = open_page(ctx, f"{SITE}/?today={D(12)}&sign=aries")
    week = next(i for i, w in enumerate(MONTH['weeks']) if True and i == 2)
    deck_before = page.locator('#deck').bounding_box()['height']
    page.click('#cards button[data-card="1"]')
    check('week card: waiting screen has no links or buttons', page.locator('#deck-wait:not([hidden])').count() == 1 and page.locator('#deck-wait a, #deck-wait button').count() == 0)
    t0 = time.time(); page.wait_for_selector('#deck-result:not([hidden])', timeout=6000); waited = time.time() - t0
    check('week card: reveal after about 3 s with the right card', 2.7 <= waited <= 3.6 and page.inner_text('#deck-name') == MONTH['weeks'][2]['cards'][1]['name'], f"{waited:.2f}s {page.inner_text('#deck-name')}")
    check('week card: next deck date', 'Monday, January 18' in page.inner_text('#deck-foot') if ID == '2027-01' else True, page.inner_text('#deck-foot'))
    deck_after = page.locator('#deck').bounding_box()['height']
    check('week card: card box keeps its height through the reveal', abs(deck_after - deck_before) < 1, f'{deck_before:.0f} -> {deck_after:.0f}')
    page.reload(); page.wait_for_timeout(300)
    check('week card: the pick is remembered', page.locator('#deck-result:not([hidden])').count() == 1 and page.inner_text('#deck-name') == MONTH['weeks'][2]['cards'][1]['name'])
    page.select_option('#love-them', 'cancer'); page.click('#love-go')
    pair = MONTH['lovePairs']['fire-water']
    check('love weather: Aries and Cancer', page.inner_text('#love-weather') == pair['weather'] and page.inner_text('#love-gesture') == MONTH['weeks'][2]['gesture'] and page.locator('#love-same:not([hidden])').count() == 0, page.inner_text('#love-weather'))
    page.select_option('#love-them', 'aries'); page.click('#love-go')
    check('love weather: same sign note', page.locator('#love-same:not([hidden])').count() == 1 and page.inner_text('#love-weather') == MONTH['lovePairs']['fire-fire']['weather'])
    page.click('#roast-go')
    check('roast: second Friday stretch for Aries, with the kind line', page.inner_text('#roast-joke') == MONTH['roast']['aries'][1] and page.inner_text('#roast-kind') == MONTH['kind']['aries'], page.inner_text('#roast-joke')[:50])
    check('roast: next roast date', 'Friday, January 15' in page.inner_text('#roast-next') if ID == '2027-01' else True, page.inner_text('#roast-next'))
    check('monthly list: own sign moved to the top', page.locator('#msigns li').first.get_attribute('data-sign') == 'aries')
    page.click('#ritual-go'); page.wait_for_timeout(2300)
    check('ritual: timer runs and names the step', page.inner_text('#clock') in ('2:58', '2:57') and page.inner_text('#ritual-status').startswith('Step 1 of 5'), page.inner_text('#clock'))
    page.click('#ritual-reset')
    check('ritual: reset', page.inner_text('#clock') == '3:00')
    check('tools: no script errors', not page.errors, page.errors[:2])
    ctx.close()

    ctx = make_context(browser, reduced=True)
    page = open_page(ctx, f"{SITE}/?today={D(20)}")
    page.click('#cards button[data-card="0"]'); t0 = time.time(); page.wait_for_selector('#deck-result:not([hidden])', timeout=6000)
    check('week card: shorter wait with reduced motion', 1.2 <= time.time() - t0 <= 2.2, f'{time.time() - t0:.2f}s')
    ctx.close()

    # ---- 5. dates ----
    ctx = make_context(browser)
    cases = [
        ('locked date falls back to today', f"today={D(5)}&date={D(20)}", DAYS[D(5)]['title']),
        ('preview opens a future date', f"today={D(5)}&date={D(20)}&preview=1", DAYS[D(20)]['title']),
        ('before the month shows day one', "today=2026-12-28" if ID == '2027-01' else f"today={ID[:4]}-01-01", DAYS[D(1)]['title']),
        ('after the month shows the last day', "today=2027-02-03" if ID == '2027-01' else f"today={int(ID[:4]) + 1}-12-31", DAYS[D(len(DAYS))]['title']),
    ]
    for label, q, want in cases:
        page = open_page(ctx, f"{SITE}/?{q}")
        check('dates: ' + label, page.inner_text('#day-title') == want, page.inner_text('#day-title') + ' | ' + (page.inner_text('#day-notice') if page.locator('#day-notice:not([hidden])').count() else ''))
        page.close()
    ctx.close()

    # ---- 6. widths and card height ----
    worst = 0
    for variant, url in [('site', SITE + '/'), ('mirror', MIRROR)]:
        for width in (320, 375, 390, 768, 1280):
            ctx = make_context(browser, width=width, height=812)
            page = open_page(ctx, f"{url}?today={D(12)}&sign=sagittarius")
            over = page.evaluate('document.documentElement.scrollWidth - innerWidth')
            check(f'{variant} {width}px: no horizontal overflow', over <= 0, over)
            if variant == 'site':
                h = page.evaluate("""(weeks) => { const box = document.getElementById('deck'); const base = box.getBoundingClientRect().height; let worst = 0;
                    document.getElementById('deck-pick').hidden = true; document.getElementById('deck-result').hidden = false;
                    document.getElementById('deck-foot').textContent = 'The other two stay face down. A new deck opens Wednesday, September 30.';
                    for (const w of weeks) for (const c of w.cards) { document.getElementById('deck-week').textContent = 'Week of September 21 to 27 \u00B7 your card'; document.getElementById('deck-name').textContent = c.name; document.getElementById('deck-line').textContent = c.line; document.getElementById('deck-meaning').textContent = c.meaning; document.getElementById('deck-try').textContent = c.try; worst = Math.max(worst, box.getBoundingClientRect().height - base); }
                    return worst; }""", MONTH['weeks'])
                worst = max(worst, h)
            if width == 1280 and variant == 'site': page.screenshot(path=os.path.join(DIST, 'qa/site-1280.png'), full_page=False)
            ctx.close()
    check('week card: no card text makes the box grow at any width', worst < 1, f'{worst:.0f}px')

    # ---- 7. emails ----
    ctx = browser.new_context(viewport={'width': 375, 'height': 812})
    for f in sorted(os.listdir(os.path.join(DIST, 'emails'))):
        if not f.endswith('.html'): continue
        html = open(os.path.join(DIST, 'emails', f), encoding='utf8').read()
        page = ctx.new_page(); page.set_content(html)
        hrefs = page.evaluate("[...document.querySelectorAll('a')].map(a => a.getAttribute('href'))")
        site_links = [h for h in hrefs if h.startswith(SITE + '/?')]
        need = {'go', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'} | ({'utm_mirror'} if man['emailLinksCarryMirrorTrigger'] else set())
        ok = site_links and all(need <= set(dict(parse_qsl(urlparse(h).query))) for h in site_links)
        tags = set(re.findall(r'\{\{[a-z_]+\}\}', html))
        check(f'email {f}: {len(site_links)} tracked links, all with go and UTM', ok, site_links[:1])
        check(f'email {f}: under 95 KB, no script, five ESP merge tags only', len(html.encode()) < 95000 and '<script' not in html and tags == {'{{view_in_browser_url}}', '{{sender_legal_name}}', '{{physical_address}}', '{{unsubscribe_link}}', '{{manage_preferences_link}}'}, f'{len(html.encode())} bytes {sorted(tags)}')
        check(f'email {f}: no horizontal overflow at 375px', page.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0)
        page.screenshot(path=os.path.join(DIST, 'qa', f.replace('.html', '-375.png')), full_page=True)
        page.close()
    ctx.close()
    browser.close()

failed = [r for r in results if not r[1]]
lines = [f"# QA for {ID}", '', f"Run {time.strftime('%Y-%m-%d %H:%M')} with tools/qa.py in headless Chromium. Every request was answered locally from this folder or from a stub: nothing here proves that either live URL is published, that AdSense fills, or that Google receives anything.", '', f"**{len(results) - len(failed)} of {len(results)} checks passed.**", '', '| Check | Result | Measured |', '|---|---|---|']
lines += [f"| {n} | {'pass' if ok else 'FAIL'} | {d.replace('|', '/')[:140]} |" for n, ok, d in results]
lines += ['', '## File hashes', ''] + [f"- `{f['file']}` {f['bytes']} bytes, SHA-256 `{f['sha256']}`" for f in man['files'] if f['file'].endswith(('.html', '.txt'))]
open(os.path.join(DIST, 'QA.md'), 'w').write('\n'.join(lines) + '\n')
print(f"\n{len(results) - len(failed)} of {len(results)} passed")
sys.exit(1 if failed else 0)
