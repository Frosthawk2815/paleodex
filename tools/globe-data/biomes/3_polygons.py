"""Step 3 of 3 for src/data/globe/biomes.json: merge cells into polygons per plate, encoded like paleogeography.json.

Also needs WORK/ice/ice_outlines.geojson (Batchelor et al. 2019 outlines, from https://doi.org/10.5281/zenodo.24136563)
and WORK/biome/ice_cells.json from 4_ice_cells.ts (run before this step). Usage:
  python3 3_polygons.py WORK src/data/globe/biomes.json src/data/globe/sealevel.json
"""
# Merge grid cells into polygons per plate and kind, encode like paleogeography.json.
import sys, json, base64, struct
import numpy as np
from shapely.geometry import box, Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
SP, OUT = sys.argv[1], sys.argv[2]
def enc(coords):
    raw = []
    for (x0, y0), (x1, y1) in zip(coords[:-1], coords[1:]):
        n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) // 2) + 1)  # short steps, so great-circle edges follow the grid lines
        raw += [(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n)]
    pts = [(round(x * 100), round(y * 100)) for x, y in raw]
    b = bytearray(); px = py = 0
    for i, (x, y) in enumerate(pts):
        dx, dy = (x, y) if i == 0 else (x - px, y - py)
        b += struct.pack('<hh', dx, dy); px, py = x, y
    return base64.b64encode(bytes(b)).decode()
def polys(cells, res, ncol, top, left, tol, smooth=0):
    # cells: set of (r, c); merge horizontal runs into boxes, then union
    rows = {}
    for r, c in cells: rows.setdefault(r, []).append(c)
    boxes = []
    for r, cs in rows.items():
        cs.sort(); s = p = cs[0]
        for c in cs[1:] + [None]:
            if c is not None and c == p + 1: p = c; continue
            boxes.append(box(left + s * res, top - (r + 1) * res, left + (p + 1) * res, top - r * res))
            if c is not None: s = p = c
    g = unary_union(boxes)
    if smooth: g = g.buffer(smooth, join_style='round').buffer(-smooth, join_style='round').buffer(-smooth * 0.6, join_style='round').buffer(smooth * 0.6, join_style='round')
    g = g.simplify(tol, preserve_topology=True)
    gs = list(g.geoms) if isinstance(g, MultiPolygon) else [g] if isinstance(g, Polygon) else []
    out = []
    for p in gs:
        if p.is_empty or p.area < res * res * 0.9: continue
        p = orient(p, sign=-1.0)
        out.append([enc(list(p.exterior.coords))] + [enc(list(h.coords)) for h in p.interiors])
    return out
def layer(byplate, res, ncol, top, left, tol, smooth=0):
    L = []
    for plate, cells in byplate.items():
        for rings in polys(cells, res, ncol, top, left, tol, smooth): L.append([int(plate)] + rings)
    return L
KINDS = {1: 'forest', 2: 'desert', 3: 'ice'}
# Present (0.5 degree, RESOLVE)
pres = np.array(json.load(open(f'{SP}/biome/present.json'))['rows']); pl = np.array(json.load(open(f'{SP}/biome/plates05.json')))
# Antarctica is almost all ice sheet; the ecoregion map files its edges as tundra.
pres[300:, :][pres[300:, :] > 0] = 3
present = {}
ice_ant = set()
for k, name in KINDS.items():
    by = {}
    for r, c in zip(*np.where(pres == k)):
        by.setdefault(int(pl[r, c]), set()).add((int(r), int(c)))
        if k == 3 and r >= 300: ice_ant.add((int(r // 2), int(c // 2)))  # Antarctic ice on the 1-degree grid
    # Ice sheets are drawn at their own outline (they sit on rock partly below sea level).
    present['sheet' if name == 'ice' else name] = layer(by, 0.5, 720, 90, -180, 0.12)
present['ice'] = []
# Past slices (1 degree, Pohl et al.): forest and desert.
past = json.load(open(f'{SP}/biome/past.json'))
slices = []
for age in sorted(past, key=int):
    s = {'age': int(age)}
    for k, name in ((1, 'forest'), (2, 'desert')):
        by = {int(p): {(i // 360, i % 360) for i in cells} for p, cells in past[age][str(k)].items()}
        s[name] = layer(by, 1.0, 360, 90, -180, 0.25, 1.2)
    slices.append(s)
# Ice sheets before the Quaternary (1 degree, Scotese et al. 2021 temperatures below -18 C).
icecells = json.load(open(f'{SP}/biome/ice_cells.json'))
ice_slices = []
for age in sorted(icecells, key=int):
    by = {int(p): {(i // 360, i % 360) for i in cells} for p, cells in icecells[age].items()}
    ice_slices.append({'age': int(age), 'ice': layer(by, 1.0, 360, 90, -180, 0.25, 1.2)})
# Quaternary Northern Hemisphere ice sheets (Batchelor et al. 2019, best estimates), with the
# window each represents (thousand years ago) and the lowest sea level in it.
from shapely.geometry import shape
WIN = {'emat': (1780, 2600), 'mis20': (790, 928), 'mis16': (622, 677), 'mis12': (429, 477), 'mis10': (337, 365), 'mis8': (243, 279),
       'mis6': (132, 190), 'mis5d': (108, 117), 'mis5c': (92, 108), 'mis5b': (86, 92), 'mis5a': (72, 86), 'mis4': (58, 72),
       'ka45': (42.5, 47.5), 'ka40': (37.5, 42.5), 'ka35': (32.5, 37.5), 'ka30': (28, 32.5), 'lgm': (19, 28)}
WARM = {'mis5c', 'mis5a', 'ka45'}
sl = json.load(open(sys.argv[3]))
quat = []
for f in json.load(open(f'{SP}/ice/ice_outlines.geojson'))['features']:
    key = f['properties']['key']
    if key not in WIN: continue
    a, b = WIN[key]
    minsl = min(sl['metres'][int(a / sl['stepKa']):int(b / sl['stepKa']) + 1])
    g = shape(f['geometry']).buffer(0).simplify(0.06, preserve_topology=True)
    gs = list(g.geoms) if isinstance(g, MultiPolygon) else [g]
    L = []
    for p in gs:
        if p.area < 0.05: continue
        c = p.representative_point()
        plate = int(pl[min(359, max(0, int((90 - c.y) / 0.5))), int((c.x + 180) / 0.5) % 720])
        p = orient(p, sign=-1.0)
        L.append([plate, enc(list(p.exterior.coords))] + [enc(list(h.coords)) for h in p.interiors if Polygon(h).area > 0.05])
    quat.append({'key': key, 'fromKa': a, 'toKa': b, 'minSeaLevel': round(minsl, 1), 'warm': key in WARM, 'ice': L})
quat.sort(key=lambda q: q['fromKa'])
json.dump({'present': present, 'slices': slices, 'iceSlices': ice_slices, 'quaternaryIce': quat}, open(OUT, 'w'), separators=(',', ':'))
import os; print(os.path.getsize(OUT), len(ice_slices), [(q['key'], q['minSeaLevel'], len(q['ice'])) for q in quat])
