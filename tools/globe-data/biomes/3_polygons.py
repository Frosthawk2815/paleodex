"""Step 3 of 3 for src/data/globe/biomes.json: merge cells into polygons per plate, encoded like paleogeography.json."""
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
# Past slices (1 degree, Pohl et al.)
past = json.load(open(f'{SP}/biome/past.json'))
p1 = {}
for r, c in ice_ant: pass
slices = []
for age in sorted(past, key=int):
    s = {'age': int(age)}
    for k, name in KINDS.items():
        by = {int(p): {(i // 360, i % 360) for i in cells} for p, cells in past[age][str(k)].items()}
        sheet = {}
        if name == 'ice' and int(age) < 34:
            # The Antarctic ice sheet, from about 34 million years ago; the climate model has no ice sheets.
            for r, c in ice_ant:
                lat, lon = 89.5 - r, -179.5 + c
                plate = int(pl[int((90 - lat) / 0.5), int((lon + 180) / 0.5)])
                sheet.setdefault(plate, set()).add((r, c))
        s[name] = layer(by, 1.0, 360, 90, -180, 0.25, 1.2)
        if name == 'ice': s['sheet'] = layer(sheet, 1.0, 360, 90, -180, 0.25)
    slices.append(s)
json.dump({'present': present, 'slices': slices}, open(OUT, 'w'), separators=(',', ':'))
import os; print(os.path.getsize(OUT), {k: len(v) for k, v in present.items()}, [(s['age'], len(s['forest']), len(s['desert']), len(s['ice'])) for s in slices][:6])
