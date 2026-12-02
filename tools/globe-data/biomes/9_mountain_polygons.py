"""Mountains, step 3 of 3: merge the cells into polygons per plate, encoded like paleogeography.json.
See 7_mountain_grids.py. Usage: python3 9_mountain_polygons.py WORK src/data/globe/mountains.json"""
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
cells = json.load(open(f'{SP}/dem/mountain_cells.json'))
slices = []
for age in sorted(cells, key=int):
    by = {int(p): {(i // 360, i % 360) for i in cs} for p, cs in cells[age].items()}
    slices.append({'age': int(age), 'mountains': layer(by, 1.0, 360, 90, -180, 0.25, 0.8)})
json.dump({'source': 'Scotese & Wright (2018) PALEOMAP PaleoDEMs, CC BY 4.0: ground above 1,500 m', 'slices': slices}, open(OUT, 'w'), separators=(',', ':'))
import os; print(os.path.getsize(OUT), [(s['age'], len(s['mountains'])) for s in slices[::6]])
