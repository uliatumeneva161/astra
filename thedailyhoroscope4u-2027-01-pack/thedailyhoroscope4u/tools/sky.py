"""Compute the January 2027 sky facts the page uses (tropical zodiac, geocentric).
Output: JSON with Moon sign per day at 12:00 America/New_York, Moon ingress times (ET),
principal phases (ET) and the Sun's ingress into the next sign.
Usage: python3 -I sky.py 2027 1
"""
import sys, json, math, datetime as dt
from zoneinfo import ZoneInfo
import ephem

SIGNS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
ET = ZoneInfo('America/New_York')
UTC = dt.timezone.utc

def lon(body_cls, t_utc):
    b = body_cls()
    b.compute(ephem.Date(t_utc.replace(tzinfo=None)), epoch=ephem.Date(t_utc.replace(tzinfo=None)))
    ecl = ephem.Ecliptic(b, epoch=ephem.Date(t_utc.replace(tzinfo=None)))
    return math.degrees(ecl.lon) % 360.0

def sign_of(body_cls, t_utc):
    return int(lon(body_cls, t_utc) // 30)

def find_ingress(body_cls, a, b):
    """Bisect the moment the sign index changes between a and b (UTC datetimes)."""
    sa = sign_of(body_cls, a)
    for _ in range(40):
        m = a + (b - a) / 2
        if sign_of(body_cls, m) == sa: a = m
        else: b = m
    return b

def fmt(t):
    l = t.astimezone(ET)
    h = l.hour % 12 or 12
    return f"{h}:{l.minute:02d} {'AM' if l.hour < 12 else 'PM'}"

def main(year, month):
    first = dt.datetime(year, month, 1, tzinfo=ET)
    nxt = dt.datetime(year + (month == 12), month % 12 + 1, 1, tzinfo=ET)
    days = (nxt - first).days
    out = {'year': year, 'month': month, 'tz': 'America/New_York', 'days': [], 'moonIngresses': [], 'phases': [], 'sunIngress': None}
    # Moon ingresses across the month (scan hourly)
    t = first.astimezone(UTC) - dt.timedelta(days=1)
    end = nxt.astimezone(UTC) + dt.timedelta(days=1)
    prev = sign_of(ephem.Moon, t)
    while t < end:
        n = t + dt.timedelta(hours=1)
        s = sign_of(ephem.Moon, n)
        if s != prev:
            x = find_ingress(ephem.Moon, t, n)
            out['moonIngresses'].append({'utc': x.strftime('%Y-%m-%dT%H:%MZ'), 'dateET': x.astimezone(ET).strftime('%Y-%m-%d'), 'timeET': fmt(x), 'sign': SIGNS[s]})
            prev = s
        t = n
    # Sun ingress
    t = first.astimezone(UTC); prev = sign_of(ephem.Sun, t)
    while t < end:
        n = t + dt.timedelta(hours=1); s = sign_of(ephem.Sun, n)
        if s != prev:
            x = find_ingress(ephem.Sun, t, n)
            out['sunIngress'] = {'utc': x.strftime('%Y-%m-%dT%H:%MZ'), 'dateET': x.astimezone(ET).strftime('%Y-%m-%d'), 'timeET': fmt(x), 'sign': SIGNS[s], 'from': SIGNS[prev]}
            prev = s
        t = n
    # Phases
    start = ephem.Date(first.astimezone(UTC).replace(tzinfo=None) - dt.timedelta(days=2))
    for name, fn in (('new', ephem.next_new_moon), ('first_quarter', ephem.next_first_quarter_moon), ('full', ephem.next_full_moon), ('last_quarter', ephem.next_last_quarter_moon)):
        d = start
        while True:
            d = fn(d)
            x = d.datetime().replace(tzinfo=UTC)
            if x >= nxt.astimezone(UTC): break
            if x >= first.astimezone(UTC):
                out['phases'].append({'phase': name, 'utc': x.strftime('%Y-%m-%dT%H:%MZ'), 'dateET': x.astimezone(ET).strftime('%Y-%m-%d'), 'timeET': fmt(x), 'moonSign': SIGNS[sign_of(ephem.Moon, x)]})
            d = ephem.Date(d + 1)
    out['phases'].sort(key=lambda p: p['utc'])
    # Earth perihelion/aphelion inside the month (hourly scan of the Sun distance)
    t = first.astimezone(UTC); best = None
    while t < nxt.astimezone(UTC):
        sun = ephem.Sun(); sun.compute(ephem.Date(t.replace(tzinfo=None)))
        if best is None or sun.earth_distance < best[0]: best = (sun.earth_distance, t)
        t += dt.timedelta(minutes=20)
    edge = best[1] - first.astimezone(UTC) < dt.timedelta(hours=1) or nxt.astimezone(UTC) - best[1] < dt.timedelta(hours=1)
    out['perihelion'] = None if edge else {'utc': best[1].strftime('%Y-%m-%dT%H:%MZ'), 'dateET': best[1].astimezone(ET).strftime('%Y-%m-%d'), 'timeET': fmt(best[1]), 'au': round(best[0], 6), 'millionMiles': round(best[0] * 92.955807, 1)}
    # Per-day table
    for i in range(days):
        noon = (first + dt.timedelta(days=i)).replace(hour=12)
        nu = noon.astimezone(UTC)
        m = ephem.Moon(); m.compute(ephem.Date(nu.replace(tzinfo=None)))
        iso = noon.strftime('%Y-%m-%d')
        ing = [g for g in out['moonIngresses'] if g['dateET'] == iso]
        # sign the Moon occupies for most of the waking day, 7 AM to 11 PM ET (sampled every 10 minutes)
        tally = {}
        w = noon.replace(hour=7)
        while w < noon.replace(hour=23):
            k = sign_of(ephem.Moon, w.astimezone(UTC)); tally[k] = tally.get(k, 0) + 1
            w += dt.timedelta(minutes=10)
        dominant = SIGNS[max(tally, key=tally.get)]
        ph = [p for p in out['phases'] if p['dateET'] == iso]
        elong = (lon(ephem.Moon, nu) - lon(ephem.Sun, nu)) % 360
        if ph: pname = {'new': 'New Moon', 'first_quarter': 'First Quarter Moon', 'full': 'Full Moon', 'last_quarter': 'Last Quarter Moon'}[ph[0]['phase']]
        else: pname = 'Waxing Crescent' if elong < 90 else 'Waxing Gibbous' if elong < 180 else 'Waning Gibbous' if elong < 270 else 'Waning Crescent'
        out['days'].append({'date': iso, 'weekday': noon.strftime('%a'), 'moon': dominant, 'phaseName': pname, 'phaseExact': ph[0] if ph else None, 'moonSignNoonET': SIGNS[sign_of(ephem.Moon, nu)], 'moonLonNoon': round(lon(ephem.Moon, nu), 2), 'illum': round(m.phase), 'sunSign': SIGNS[sign_of(ephem.Sun, nu)], 'ingress': ing[0] if ing else None})
    print(json.dumps(out, indent=1))

if __name__ == '__main__':
    main(int(sys.argv[1]), int(sys.argv[2]))
