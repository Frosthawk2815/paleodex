# Usage: PYTHONPATH=<pygplates> python3 6_deep_continents.py <unzipped 1.8Ga_model_GSF folder> src/data/globe/deep-continents.json <folder with frames_enc.py>
# Source: Cao et al. (2024), https://doi.org/10.5281/zenodo.13628813 (CC BY 4.0)
# Continents from 1,800 to 540 million years ago from the Cao et al. (2024) full-plate model
# (CC BY 4.0): one frame every 10 million years to 1,000 Ma, then every 20 million years, as polygons
# in the coordinates of their time. Also the continents at 1,800 Ma (the model's oldest positions),
# for the illustration before then, and the past positions of the Precambrian fossil sites.
import sys, json
import pygplates
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
sys.path.insert(0, sys.argv[3]); from frames_enc import enc
C, OUT = sys.argv[1], sys.argv[2]
rot = pygplates.RotationModel([f'{C}/1000_0_rotfile.rot', f'{C}/1800_1000_rotfile.rot'])
cont = pygplates.FeatureCollection(f'{C}/shapes_continents.gpmlz')
def frame(age):
    recs = []
    pygplates.reconstruct(cont, rot, recs, float(age))
    polys = []
    for r in recs:
        g = r.get_reconstructed_geometry()
        if not isinstance(g, pygplates.PolygonOnSphere): continue
        pts = [(lon, lat) for lat, lon in g.to_lat_lon_list()]
        if max(p[0] for p in pts) - min(p[0] for p in pts) > 180: pts = [((x + 360) if x < 0 else x, y) for x, y in pts]
        p = Polygon(pts).buffer(0)
        if not p.is_empty: polys.append(p)
    u = unary_union([p.buffer(0.05) for p in polys]).buffer(-0.05).simplify(0.15, preserve_topology=True)
    layer = []
    for p in (list(u.geoms) if isinstance(u, MultiPolygon) else [u]):
        if p.area < 0.3: continue
        p = orient(p, sign=-1.0)
        layer.append([0, enc(list(p.exterior.coords))] + [enc(list(h.coords)) for h in p.interiors if Polygon(h).area > 0.3])
    return layer
ages = list(range(540, 1000, 10)) + list(range(1000, 1801, 20))
frames = [{'age': a, 'land': frame(a)} for a in ages]
for f in frames[::10]: print(f['age'], len(f['land']), flush=True)
json.dump({'frames': frames}, open(OUT, 'w'), separators=(',', ':'))
part = pygplates.PlatePartitioner(f'{C}/static_polygons.gpmlz', rot)
sites = {'jack-hills': (-26.12, 117.15, 1800), 'nuvvuagittuq': (58.3, -77.75, 1800), 'isua': (65.17, -50.0, 1800), 'dresser': (-21.1, 119.4, 1800),
         'strelley-pool': (-21.2, 119.2, 1800), 'barberton': (-25.8, 31.0, 1800), 'francevillian': (-1.63, 13.58, 1800), 'gunflint': (48.8, -87.28, 1800),
         'negaunee-grypania': (46.48, -87.6, 1800), 'gaoyuzhuang': (40.3, 118.5, 1560), 'hunting-formation': (73.1, -93.8, 1047),
         'otavi-group': (-18.9, 16.0, 760), 'doushantuo': (27.08, 107.48, 600), 'mistaken-point': (46.63, -53.19, 565), 'charnwood': (52.7, -1.25, 561),
         'white-sea': (65.5, 39.9, 557), 'nilpena': (-30.81, 138.13, 552), 'nama-group': (-26.6, 16.3, 545)}
pos = {}
for k, (lat, lon, age) in sites.items():
    pt = pygplates.PointOnSphere(lat, lon); pp = part.partition_point(pt)
    pid = pp.get_feature().get_reconstruction_plate_id() if pp else 0
    la, lo = (rot.get_rotation(float(age), pid) * pt).to_lat_lon()
    pos[k] = [round(lo, 2), round(la, 2)]
print(json.dumps(pos))
