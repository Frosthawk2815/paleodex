# Usage: PYTHONPATH=<pygplates> python3 6_deep_continents.py <unzipped Merdith_etal_2021_ESR_v1.2.4 folder> src/data/globe/deep-continents.json
# Source: https://doi.org/10.5281/zenodo.13635864
# Continents from 1000 to 540 million years ago, reconstructed with the Merdith et al. (2021) plate
# model (CC BY 4.0), one frame every 10 million years, as polygons in the coordinates of that time.
import sys, json, base64, struct
import pygplates
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
M, OUT = sys.argv[1], sys.argv[2]
rot = pygplates.RotationModel(f'{M}/Rotations/1000_0_rotfile_Merdith_etal.rot')
cont = pygplates.FeatureCollection(f'{M}/Continents/shapes_continents.gpml')
def enc(coords):
    if coords[0][0] > 180: coords = [(x - 360, y) for x, y in coords]
    raw = []
    for (x0, y0), (x1, y1) in zip(coords[:-1], coords[1:]):
        n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) // 2) + 1)
        raw += [(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n)]
    b = bytearray(); px = py = 0
    for i, (x, y) in enumerate((round(x * 100), round(y * 100)) for x, y in raw):
        dx, dy = (x, y) if i == 0 else (x - px, y - py)
        b += struct.pack('<hh', dx, dy); px, py = x, y
    return base64.b64encode(bytes(b)).decode()
frames = []
for age in range(540, 1001, 10):
    recs = []
    pygplates.reconstruct(cont, rot, recs, float(age))
    polys = []
    for r in recs:
        g = r.get_reconstructed_geometry()
        if not isinstance(g, pygplates.PolygonOnSphere): continue
        pts = [(lon, lat) for lat, lon in g.to_lat_lon_list()]
        # Polygons crossing the antimeridian: shift into one continuous range.
        lons = [p[0] for p in pts]
        if max(lons) - min(lons) > 180:
            pts = [((x + 360) if x < 0 else x, y) for x, y in pts]
        try:
            p = Polygon(pts).buffer(0)
        except Exception:
            continue
        if not p.is_empty: polys.append(p)
    u = unary_union(polys).simplify(0.15, preserve_topology=True)
    gs = list(u.geoms) if isinstance(u, MultiPolygon) else [u]
    layer = []
    for p in gs:
        if p.area < 0.3: continue
        p = orient(p, sign=-1.0)
        layer.append([0, enc(list(p.exterior.coords))] + [enc(list(h.coords)) for h in p.interiors if Polygon(h).area > 0.3])
    frames.append({'age': age, 'land': layer})
    print(age, len(recs), len(layer), flush=True)
json.dump({'frames': frames}, open(OUT, 'w'), separators=(',', ':'))
