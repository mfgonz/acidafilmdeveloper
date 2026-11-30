"""Builds the verified B&W development-time table from the manufacturer PDFs.

Usage: python3.13 -I build_times.py <sheets_dir> <ilford_chart_json> <out_ts>
Priority when two sources give a time for the same film/developer/dilution/EI:
film's own datasheet > newest developer datasheet > Ilford 2015 chart.
Only cells printed in black on the Ilford chart are used (red = "not verified by us").
"""
import sys, json, re, pymupdf
from collections import defaultdict

sheets, chart_json, out_ts = sys.argv[1:4]

PRIORITY = {  # higher wins
    'kodak-f4017': 100, 'kodak-f4016': 100, 'kodak-f4043': 100,
    'kentmere-100-2022': 90, 'kentmere-400-2022': 90, 'kentmere-200-2025': 90,
    'ilford-ilfosol3-2024': 81,
    'fuji-acros2-2020': 100, 'foma-guide-2021': 100, 'rollei-rpx400-2025': 100,
    'rollei-rpx100-2021': 100, 'rollei-rpx25-2021': 100, 'adox-chs100ii-2024': 100,
    'ilford-hc-2025': 80, 'ilford-powder-2024': 79, 'ilford-ddx-2019': 70,
    'ilford-chart-2015': 10,
}

rows = {}  # (film, dev, dil, ei) -> (minutes_str, source)
conflicts = []

def norm_time(t):
    t = t.strip()
    if re.fullmatch(r'\d{1,2}:\d\d-\d{1,2}:\d\d', t):
        return t  # published range, kept as text
    t = t.replace('–', '').replace('-', '')
    if not t:
        return None
    if ':' in t:
        m, s = t.split(':')
        return int(m) * 60 + int(s)
    return round(float(t) * 60)

AGIT = {}

def add(film, dev, dil, ei, t, src, agitation=None):
    if film == 'ortho-80' and int(ei) != 80:
        return  # EI 40 is Ilford's tungsten-light rating; keep the daylight EI 80 only
    secs = norm_time(t) if isinstance(t, str) else t
    if secs is None:
        return
    key = (film, dev, dil, int(ei))
    if key in rows:
        old_secs, old_src = rows[key]
        if old_secs != secs:
            conflicts.append((key, old_src, old_secs, src, secs))
        if PRIORITY[src] <= PRIORITY[old_src]:
            return
    rows[key] = (secs, src)
    if agitation:
        AGIT[key] = agitation

def words_by_row(path, pno):
    page = pymupdf.open(path)[pno]
    rr = {}
    for x0, y0, x1, y1, w, *_ in page.get_text('words'):
        rr.setdefault(round((y0 + y1) / 2), []).append(((x0 + x1) / 2, w))
    merged = []
    for y in sorted(rr):
        if merged and y - merged[-1][0] <= 2:
            merged[-1][1].extend(rr[y])
        else:
            merged.append([y, list(rr[y])])
    return [(y, sorted(ws)) for y, ws in merged]

def ei_of(ws):
    """First token that looks like an EI (e.g. 400/27, or 6400 followed by /39)."""
    for i, (x, w) in enumerate(ws):
        m = re.fullmatch(r'(\d{2,5})/\d{2}', w)
        if m:
            return int(m.group(1))
        if re.fullmatch(r'\d{2,5}', w) and i + 1 < len(ws) and re.fullmatch(r'/\d{2}', ws[i + 1][1]):
            return int(w)
    return None

def at(ws, x, tol=12):
    c = [w for (wx, w) in ws if abs(wx - x) < tol]
    return c[0] if c else None

ILFORD_FILM_WORDS = [('DELTA 100', 'delta-100'), ('DELTA 400', 'delta-400'), ('DELTA 3200', 'delta-3200'),
                     ('PANF', 'panf-50'), ('PAN F', 'panf-50'), ('FP4', 'fp4-125'), ('HP5', 'hp5-400'),
                     ('SFX', 'sfx-200'), ('ORTHO', 'ortho-80'), ('Kentmere PAN100', 'kentmere-100'),
                     ('Kentmere PAN400', 'kentmere-400'), ('100 DELTA', 'delta-100')]

def film_in(line):
    for words, fid in ILFORD_FILM_WORDS:
        if line.startswith(words) or (' ' + words) in (' ' + line[:30]):
            return fid
    return None

# ---- Ilford PERCEPTOL / ID-11 / MICROPHEN, Aug 2024 (page 6) ----
cols = {230: ('perceptol', 'stock'), 266: ('perceptol', '1+1'), 302: ('perceptol', '1+3'),
        339: ('id11', 'stock'), 375: ('id11', '1+1'), 411: ('id11', '1+3'),
        447: ('microphen', 'stock'), 484: ('microphen', '1+1'), 520: ('microphen', '1+3')}
film = None
for y, ws in words_by_row(f'{sheets}/ilford-powder-2024.pdf', 5):
    line = ' '.join(w for _, w in ws)
    f = film_in(line)
    if f:
        film = f
    if film is None or film.startswith('kentmere'):
        continue  # Kentmere comes from Kentmere's own sheets (higher priority anyway)
    ei = ei_of(ws)
    if film == 'ortho-80':
        if not line.startswith('Pictorial'):
            continue  # use daylight EI 80, normal pictorial contrast
        ei = 80
    if ei is None:
        continue
    for x, (dev, dil) in cols.items():
        v = at(ws, x)
        if v and re.fullmatch(r'\d+(:\d\d)?', v):
            add(film, dev, dil, ei, v if ':' in v else f'{v}:00', 'ilford-powder-2024')
    if film == 'ortho-80':
        film = None

# ---- Ilford ILFOTEC HC, Feb 2025 (page 7). 1+11 is a 24°C dilution: skipped. ----
cols = {350: ('ilfotec-hc', '1+15'), 427: ('ilfotec-hc', '1+31'), 504: ('ilfotec-hc', '1+47')}
film = None
for y, ws in words_by_row(f'{sheets}/ilfotec-hc-2025.pdf', 6):
    line = ' '.join(w for _, w in ws)
    f = film_in(line)
    if f:
        film = f
    if film is None or film.startswith('kentmere'):
        film = None if (film or '').startswith('kentmere') else film
        continue
    ei = ei_of(ws)
    if film == 'ortho-80':
        if not line.startswith('Pictorial'):
            continue
        ei = 80
    if ei is None:
        continue
    for x, (dev, dil) in cols.items():
        v = at(ws, x)
        if v and re.fullmatch(r'\d+:\d\d', v):
            add(film, dev, dil, ei, v, 'ilford-hc-2025')
    if film == 'ortho-80':
        film = None

# ---- Ilford ILFOTEC DD-X, Aug 2019 (pages 4 and 5), 20°C column ----
DDX_FILMS = [('DELTA 100', 'delta-100'), ('DELTA 400', 'delta-400'), ('DELTA 3200', 'delta-3200'),
             ('PAN F', 'panf-50'), ('FP4', 'fp4-125'), ('HP5', 'hp5-400'), ('SFX', 'sfx-200'),
             ('ORTHO', 'ortho-80'), ('KENTMERE PAN 100', 'kentmere-100'), ('KENTMERE PAN 400', 'kentmere-400'),
             ('Kodak 100 Tmax', 'tmax-100'), ('Kodak 400 Tmax', 'tmax-400'), ('Kodak 3200 Tmax', 'tmax-p3200'),
             ('Kodak 400 Tx', 'trix-400')]
for pno in (3, 4):
    film = None
    for y, ws in words_by_row(f'{sheets}/ddx-2019.pdf', pno):
        line = ' '.join(w for _, w in ws)
        for words, fid in DDX_FILMS:
            if line.startswith(words):
                film = fid
        if line.startswith(('Agfa', 'KENTMERE FILMS', 'OTHER', 'ILFORD FILMS', '*')):
            film = None if not line.startswith('KENTMERE PAN') else film
        if film is None:
            continue
        m = re.search(r'(\d{2,5})/\d{2}', line)
        times = re.findall(r'\b(\d{1,2}:\d\d)\b', line)
        if m and times:
            add(film, 'ddx', '1+4', int(m.group(1)), times[0], 'ilford-ddx-2019')
        elif re.match(r'^(KENTMERE PAN \d00\s+)?(\d{2,4})\s+(\d{1,2}:\d\d)', line):
            mm = re.match(r'^(?:KENTMERE PAN \d00\s+)?(\d{2,4})\s+(\d{1,2}:\d\d)', line)
            add(film, 'ddx', '1+4', int(mm.group(1)), mm.group(2), 'ilford-ddx-2019')

# ---- Kentmere film sheets, 2022 ----
KDEV = {'ILFOTEC DD-X': 'ddx', 'ILFOSOL 3': 'ilfosol3', 'ILFOTEC HC': 'ilfotec-hc', 'ID-11': 'id11',
        'MICROPHEN': 'microphen', 'PERCEPTOL': 'perceptol', 'Kodak D-76': 'd76', 'ILFOTEC LC29': None}
for fname, fid, src in (('kentmere100-2022.pdf', 'kentmere-100', 'kentmere-100-2022'),
                        ('kentmere200.pdf', 'kentmere-200', 'kentmere-200-2025'),
                        ('kentmere400-2022.pdf', 'kentmere-400', 'kentmere-400-2022')):
    doc = pymupdf.open(f'{sheets}/{fname}')
    text = '\n'.join(p.get_text() for p in doc)
    layout_rows = []
    for pno in range(len(doc)):
        layout_rows += words_by_row(f'{sheets}/{fname}', pno)
    ei_cols = None
    dev = None
    active = False
    for y, ws in layout_rows:
        line = ' '.join(w for _, w in ws)
        if re.fullmatch(r'(\d{2,3}/\d{2}\s*){3}', line):
            ei_cols = [(x, int(w.split('/')[0])) for x, w in ws]
            continue
        if line.startswith('Spiral tank'):
            active = True
            continue
        if line.startswith('Dip and dunk'):
            active = False
        if not active or not ei_cols:
            continue
        for name, did in KDEV.items():
            if line.startswith(name):
                dev = did
        if dev is None:
            continue
        dil = next((w for _, w in ws if re.fullmatch(r'(stock|Stock|1\+\d+)', w)), None)
        if not dil:
            continue
        dil = dil.lower()
        for x, ei in ei_cols:
            v = at(ws, x, tol=20)
            if v and re.fullmatch(r'\d{1,2}:\d\d', v):
                add(fid, dev, dil, ei, v, src)

# ---- Ilford ILFOSOL 3, Sept 2024 (20°C columns: 1+9, 1+14) ----
IS3_FILMS = [('DELTA 100', 'delta-100'), ('DELTA 400', 'delta-400'), ('DELTA 3200', 'delta-3200'),
             ('PAN F', 'panf-50'), ('FP4', 'fp4-125'), ('HP5', 'hp5-400'), ('SFX', 'sfx-200'),
             ('ORTHO', 'ortho-80'), ('PAN 100', 'kentmere-100'), ('PAN 400', 'kentmere-400'),
             ('Kodak 100 Tmax', 'tmax-100'), ('Kodak 400 Tmax', 'tmax-400'), ('Kodak 3200 Tmax', 'tmax-p3200'),
             ('Kodak 400 Tx', 'trix-400'),
             ('Fuji Acros 100', None), ('Agfa', None)]  # original Acros / Agfa: not films in this app
import subprocess
txt = subprocess.run(['pdftotext', '-layout', f'{sheets}/ilfosol3-2024.pdf', '-'], capture_output=True, text=True).stdout
film = None
active = False
for line in txt.splitlines():
    t = line.strip()
    if t.startswith('ILFORD FILMS'):
        active = True
        continue
    if t.startswith('*Development'):
        active = False
    if not active:
        continue
    for words, fid in IS3_FILMS:
        if t.startswith(words):
            film = fid
    m = re.search(r'(\d{2,5})/\d{2}\s+(\S+)\s+(\S+)', t)
    if film and m:
        ei, a, b = int(m.group(1)), m.group(2), m.group(3)
        for dil, v in (('1+9', a), ('1+14', b)):
            if re.fullmatch(r'\d{1,2}:\d\d', v):
                add(film, 'ilfosol3', dil, ei, v, 'ilford-ilfosol3-2024')

# ---- Ilford film processing chart, Apr 2015: black cells only ----
CHART_FILMS = {'PANF PLUS': 'panf-50', 'FP4 PLUS': 'fp4-125', 'HP5 PLUS': 'hp5-400', 'DELTA 100': 'delta-100',
               'DELTA 400': 'delta-400', 'DELTA 3200': 'delta-3200', 'SFX 200': 'sfx-200'}
CHART_ROWS = {  # (row x, label) -> (developer, dilution)
    138.5: ('ddx', '1+4'), 179.9: ('ilfotec-hc', '1+15'), 189.5: ('ilfotec-hc', '1+31'),
    200.5: ('ilfosol3', '1+9'), 210.1: ('ilfosol3', '1+14'),
    221.2: ('id11', 'stock'), 230.9: ('id11', '1+1'), 240.5: ('id11', '1+3'),
    251.5: ('microphen', 'stock'), 261.2: ('microphen', '1+1'), 270.8: ('microphen', '1+3'),
    281.9: ('perceptol', 'stock'), 291.6: ('perceptol', '1+1'), 301.2: ('perceptol', '1+3'),
    312.2: ('d76', 'stock'), 322.0: ('d76', '1+1'), 331.6: ('d76', '1+3'),
    342.6: ('rodinal', '1+25'), 352.2: ('rodinal', '1+50'), 363.0: ('tmax-dev', '1+4'),
    374.0: ('xtol', 'stock'), 383.8: ('xtol', '1+1'), 393.5: ('xtol', '1+2'), 403.1: ('xtol', '1+3'),
    414.1: ('hc110', 'A'), 423.8: ('hc110', 'B'),
    # LC29 (discontinued), HC-110 E (all red), Acufine and Sprint (third-party, partly red): not used.
}
for c in json.load(open(chart_json)):
    if c['red']:
        continue
    key = CHART_ROWS.get(c['row_x'])
    if key:
        add(CHART_FILMS[c['film']], key[0], key[1], int(c['ei']), c['minutes'], 'ilford-chart-2015')

# ---- Kodak film datasheets (2016), small tank, 68°F/20°C, read from F-4017 / F-4016 / F-4043 ----
KODAK = [
    # film, dev, dil, ei, time, source
    ('trix-400', 'tmax-dev', '1+4', 400, '6:00', 'kodak-f4017'),
    ('trix-400', 'hc110', 'B', 400, '3:45', 'kodak-f4017'),
    ('trix-400', 'd76', 'stock', 400, '6:45', 'kodak-f4017'),
    ('trix-400', 'd76', '1+1', 400, '9:45', 'kodak-f4017'),
    ('trix-400', 'xtol', 'stock', 400, '7:00', 'kodak-f4017'),
    ('trix-400', 'xtol', '1+1', 400, '9:00', 'kodak-f4017'),
    ('trix-400', 'tmax-dev', '1+4', 1600, '8:45', 'kodak-f4017'),
    ('trix-400', 'hc110', 'B', 1600, '6:00', 'kodak-f4017'),
    ('trix-400', 'd76', 'stock', 1600, '9:30', 'kodak-f4017'),
    ('trix-400', 'd76', '1+1', 1600, '13:15', 'kodak-f4017'),
    ('trix-400', 'xtol', 'stock', 1600, '9:45', 'kodak-f4017'),
    ('trix-400', 'xtol', '1+1', 1600, '13:15', 'kodak-f4017'),
    ('trix-400', 'd76', 'stock', 3200, '11:00', 'kodak-f4017'),
    ('trix-400', 'd76', '1+1', 3200, '16:00', 'kodak-f4017'),
    ('trix-400', 'xtol', 'stock', 3200, '11:30', 'kodak-f4017'),
    ('trix-400', 'xtol', '1+1', 3200, '15:30', 'kodak-f4017'),
    ('tmax-100', 'tmax-dev', '1+4', 100, '7:30', 'kodak-f4016'),
    ('tmax-100', 'xtol', 'stock', 100, '7:30', 'kodak-f4016'),
    ('tmax-100', 'xtol', '1+1', 100, '9:30', 'kodak-f4016'),
    ('tmax-100', 'd76', 'stock', 100, '6:30', 'kodak-f4016'),
    ('tmax-100', 'd76', '1+1', 100, '9:30', 'kodak-f4016'),
    ('tmax-100', 'hc110', 'B', 100, '6:00', 'kodak-f4016'),
    ('tmax-400', 'tmax-dev', '1+4', 400, '6:45', 'kodak-f4043'),
    ('tmax-400', 'xtol', 'stock', 400, '6:30', 'kodak-f4043'),
    ('tmax-400', 'xtol', '1+1', 400, '9:15', 'kodak-f4043'),
    ('tmax-400', 'd76', 'stock', 400, '7:30', 'kodak-f4043'),
    ('tmax-400', 'd76', '1+1', 400, '10:15', 'kodak-f4043'),
    ('tmax-400', 'hc110', 'B', 320, '5:30', 'kodak-f4043'),
]
for r in KODAK:
    add(*r)

# ---- Fujifilm NEOPAN 100 ACROS II (135) datasheet, 2020: small tank, 20°C ----
for r in [('acros-100', 'd76', 'stock', 100, '7:15'), ('acros-100', 'd76', 'stock', 200, '10:00'),
          ('acros-100', 'd76', '1+1', 100, '10:30'), ('acros-100', 'id11', 'stock', 100, '6:45')]:
    add(*r, 'fuji-acros2-2020')

# ---- FOMA "B&W photo materials and developing information" (2021), 20°C. Ranges as published:
# lower value = lower contrast, upper = higher contrast. Columns: Fomapan 100, 200, 400, Retropan 320.
def rng(v):
    v = v.replace(',', '.').replace(' ', '')
    def mmss(x):
        f = float(x); return f'{int(f)}:{round((f - int(f)) * 60):02d}'
    if '–' in v:
        a, b = v.split('–'); return f'{mmss(a)}-{mmss(b)}'
    return mmss(v)
FOMA_FILMS = ['fomapan-100', 'fomapan-200', 'fomapan-400', 'retropan-320']
FOMA_ISO = {'fomapan-100': 100, 'fomapan-200': 200, 'fomapan-400': 400, 'retropan-320': 320}
FOMA = [
    ('fomadon-lqn', '1+10', ['7–8', '5–6', '9–10', None]),
    ('fomadon-lqn', '1+14', ['9–10', '7–8', '12–13', None]),
    ('fomadon-lqr', '1+10', ['5–6', '5–6', '7–8', '9–10']),
    ('fomadon-lqr', '1+14', ['7–8', '7–8', '9–10', '12–13']),
    ('rodinal', '1+25', ['4', '5', '6', '7–8']),
    ('rodinal', '1+50', ['9', '10', '12', '14–16']),
    ('rodinal', '1+100', ['20–22', '24–26', '32–34', None]),
    ('fomadon-p', 'stock', ['7–8', '5–6', '10–11', None]),
    ('fomadon-excel', 'stock', ['5–6', '6–7', '7', None]),
    # other makers' developers (Foma's table "Other (foreign made) developers")
    ('xtol', 'stock', ['5–6', '6–7', '7', None]),
    ('tmax-dev', '1+4', ['5–6', '5–6', '7–8', None]),
    ('hc110', 'B', [None, None, '6,5', None]),
    ('id11', 'stock', ['6–7', '5–6', '7–8', None]),
    ('d76', 'stock', ['6–7', '5–6', '7–8', None]),
    ('id11', '1+1', ['8–10', '8–9', '12–13', None]),
    ('id11', '1+3', ['15–16', '12–13', '22–23', None]),
    ('microphen', 'stock', ['5–7', '5–6', '8–9', None]),
    ('microphen', '1+1', ['8–9', None, '12–13', None]),
    ('microphen', '1+3', ['13–14', '12–13', '24–25', None]),
    ('perceptol', 'stock', ['8', '6', '9–10', None]),
    ('perceptol', '1+1', ['10–11', '7,5', None, None]),
    ('perceptol', '1+3', ['14–15', '12–13', None, None]),
]
for dev, dil, vals in FOMA:
    for film, v in zip(FOMA_FILMS, vals):
        if v:
            add(film, dev, dil, FOMA_ISO[film], rng(v), 'foma-guide-2021')

# ---- Rollei RPX 400 data sheet (2025), 20°C ----
RPX400 = [
    ('supergrain', '1+9', 400, '6:00'), ('supergrain', '1+12', 400, '7:00'), ('supergrain', '1+15', 400, '8:30'),
    ('rodinal', '1+25', 400, '12:00'), ('rodinal', '1+50', 400, '21:00'),
    ('id11', 'stock', 400, '8:00'), ('id11', 'stock', 800, '11:00'), ('id11', '1+1', 400, '14:00'),
    ('id11', '1+1', 800, '18:00'), ('id11', '1+3', 400, '25:30'),
    ('microphen', 'stock', 400, '7:00'), ('microphen', 'stock', 800, '10:00'),
    ('microphen', '1+1', 400, '13:00'), ('microphen', '1+1', 800, '16:00'),
    ('ddx', '1+4', 400, '10:00'), ('ddx', '1+4', 800, '12:00'),
    ('ilfosol3', '1+9', 400, '6:30'), ('ilfosol3', '1+9', 800, '15:00'),
    ('ilfosol3', '1+14', 400, '11:00'), ('ilfosol3', '1+14', 800, '25:00'),
    ('perceptol', '1+1', 320, '20:00'),
    ('d76', 'stock', 400, '8:00'), ('d76', 'stock', 800, '12:00'), ('d76', '1+1', 400, '14:00'),
    ('d76', '1+1', 800, '18:00'), ('d76', '1+3', 400, '23:00'),
    ('xtol', 'stock', 400, '9:00'), ('xtol', '1+1', 400, '12:00'),
    ('hc110', 'B', 400, '6:00'), ('tmax-dev', '1+4', 400, '7:00'),
]
for dev, dil, ei, t in RPX400:
    add('rpx-400', dev, dil, ei, t, 'rollei-rpx400-2025')

# ---- Rollei RPX 100 data sheet (MACO, 2021), 20°C ----
RPX100 = [
    ('supergrain', '1+9', 100, '5:30'), ('supergrain', '1+12', 100, '6:30'), ('supergrain', '1+15', 100, '7:30'),
    ('supergrain', '1+7', 200, '8:00'),
    ('rodinal', '1+25', 100, '9:00'), ('rodinal', '1+50', 100, '16:00'),
    ('id11', 'stock', 100, '9:00'), ('id11', 'stock', 200, '11:00'), ('id11', '1+1', 100, '12:00'),
    ('id11', '1+1', 200, '15:30'), ('id11', '1+3', 100, '21:00'),
    ('microphen', 'stock', 100, '9:00'), ('microphen', 'stock', 200, '9:00'), ('microphen', '1+1', 100, '11:00'),
    ('microphen', '1+1', 200, '14:00'), ('microphen', '1+3', 100, '15:00'),
    ('perceptol', 'stock', 50, '9:30'), ('perceptol', 'stock', 100, '13:00'),
    ('perceptol', '1+1', 50, '13:30'), ('perceptol', '1+1', 100, '16:00'),
    ('ilfosol3', '1+9', 100, '5:00'), ('ilfosol3', '1+14', 100, '7:30'),
    ('ddx', '1+4', 50, '8:00'), ('ddx', '1+4', 100, '9:00'), ('ddx', '1+4', 200, '11:00'),
    ('d76', 'stock', 50, '7:00'), ('d76', 'stock', 100, '9:00'), ('d76', 'stock', 200, '11:00'),
    ('d76', '1+1', 50, '8:30'), ('d76', '1+1', 100, '12:00'), ('d76', '1+1', 200, '15:30'),
    ('d76', '1+3', 50, '17:30'), ('d76', '1+3', 100, '21:00'),
    ('xtol', 'stock', 50, '7:00'), ('xtol', 'stock', 100, '8:00'), ('xtol', 'stock', 200, '11:00'),
    ('xtol', '1+1', 50, '8:30'), ('xtol', '1+1', 100, '11:00'), ('xtol', '1+1', 200, '15:30'),
    ('xtol', '1+3', 50, '17:30'), ('xtol', '1+3', 100, '21:00'),
    ('hc110', 'B', 100, '8:00'), ('tmax-dev', '1+4', 100, '7:00'), ('tmax-dev', '1+4', 200, '10:00'),
]
for dev, dil, ei, t in RPX100:
    add('rpx-100', dev, dil, ei, t, 'rollei-rpx100-2021')

# ---- Rollei RPX 25 data sheet (MACO, 2021), 20°C. ("ILFOSOL 1+19" row skipped: not an Ilfosol 3 dilution.) ----
RPX25 = [
    ('supergrain', '1+9', '4:30'), ('supergrain', '1+12', '5:30'), ('supergrain', '1+15', '6:30'),
    ('rodinal', '1+25', '6:00'), ('rodinal', '1+50', '11:00'), ('id11', '1+1', '8:00'),
    ('perceptol', '1+1', '10:00'), ('d76', '1+1', '8:00'), ('xtol', '1+1', '8:00'), ('hc110', 'B', '5:00'),
]
for dev, dil, t in RPX25:
    add('rpx-25', dev, dil, 25, t, 'rollei-rpx25-2021')

# ---- ADOX CHS 100 II Technische Beschreibung (11 Jul 2024), 20°C, EI 100.
# Default agitation "Agfa Kipp"; the HC-110 rows specify Kodak agitation instead. ----
CHS = [
    ('rodinal', '1+25', '5:30-6:00', None), ('rodinal', '1+50', '12:30-13:30', None),
    ('ddx', '1+4', '7:00', None), ('id11', '1+1', '7:30', None), ('d76', 'stock', '6:30', None),
    ('d76', '1+1', '9:00', None), ('xtol', '1+1', '8:00', None),
    ('hc110', 'B', '5:30', 'kodak'), ('hc110', 'D', '7:00', 'kodak'), ('hc110', 'E', '9:00', 'kodak'),
]
for dev, dil, t, ag in CHS:
    add('chs-100', dev, dil, 100, t, 'adox-chs100ii-2024', ag)

# ---- Emit ----
order = ['trix-400', 'tmax-100', 'tmax-400', 'tmax-p3200', 'panf-50', 'fp4-125', 'hp5-400', 'delta-100',
         'delta-400', 'delta-3200', 'sfx-200', 'ortho-80', 'kentmere-100', 'kentmere-200', 'kentmere-400',
         'fomapan-100', 'fomapan-200', 'fomapan-400', 'retropan-320', 'acros-100', 'rpx-25', 'rpx-100', 'rpx-400',
         'chs-100']
devorder = ['d76', 'xtol', 'hc110', 'tmax-dev', 'ddx', 'ilfosol3', 'ilfotec-hc', 'id11', 'microphen', 'perceptol', 'rodinal',
            'fomadon-lqn', 'fomadon-lqr', 'fomadon-p', 'fomadon-excel', 'supergrain']
dilorder = ['stock', '1+1', '1+2', '1+3', '1+4', '1+7', '1+9', '1+10', '1+12', '1+14', '1+15', '1+25', '1+31', '1+47', '1+50',
            '1+100', 'A', 'B', 'D', 'E']
keys = sorted(rows, key=lambda k: (order.index(k[0]), devorder.index(k[1]), dilorder.index(k[2]), k[3]))
fmt = lambda s: s if isinstance(s, str) else f'{s // 60}:{s % 60:02d}'
lines = []
prev = None
for k in keys:
    secs, src = rows[k]
    if prev != k[0]:
        lines.append(f'  // {k[0]}')
        prev = k[0]
    ag = f", '{AGIT[k]}'" if k in AGIT else ''
    lines.append(f"  ['{k[0]}', '{k[1]}', '{k[2]}', {k[3]}, '{fmt(secs)}', '{src}'{ag}],")
open(out_ts, 'w').write(
    '// GENERATED from the manufacturer datasheets by scripts/build_times.py — do not edit by hand.\n'
    '// [film, developer, dilution, EI, time at 20°C/68°F ("m:ss", or "m:ss-m:ss" for a published range), source, agitation override?]\n'
    "import type { TimeRow } from './types';\n\n"
    'export const BW_TIMES: TimeRow[] = [\n' + '\n'.join(lines) + '\n];\n')
print(len(rows), 'rows')
by = defaultdict(int)
for k, (s, src) in rows.items():
    by[src] += 1
print(dict(by))
print('CONFLICTS (kept higher-priority source):')
for c in conflicts:
    print('  ', c)
