"""Ancient swamps for the globe's teal layer, from fossil collections in the Paleobiology Database
(PBDB, CC BY 4.0) that were found in coal (a fossil peat swamp) or whose setting is recorded as a
mire or swamp. Each site becomes a patch about 165 km across while its rocks were forming; patches
that touch merge. It only shows where swamps are proven, so it is patchy: places with no coal or
fossils recorded show nothing.

Inputs (WORK/coal/sites.json, built from these two downloads, each site tagged with its plate):
  https://paleobiodb.org/data1.2/colls/list.json?lithology=coal&show=loc,lith,strat&vocab=pbdb
  https://paleobiodb.org/data1.2/colls/list.json?envtype=terrother&show=env,lith&vocab=pbdb   (environment 'mire/swamp')
Sites dated less precisely than 25 million years are left out.
Usage: python3 11_swamps.py WORK src/data/globe/swamps.json
"""
import sys, json, os, math
import base64, struct
from shapely.geometry import Point, Polygon, MultiPolygon, box
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
SP, OUT = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
src = open(f'{here}/9_mountain_polygons.py').read()
exec(src[src.index('def enc'):src.index('def polys')])  # enc
STEP, SLACK, RADIUS = 5, 3, 1.5  # Myr between maps; Myr either side of a site's age; patch radius (degrees)
sites = json.load(open(f'{SP}/coal/sites.json'))
def patch(s):
    # A circle about RADIUS degrees across on the ground (wider in longitude away from the equator).
    k = 1 / max(0.2, math.cos(math.radians(s['lat'])))
    return Polygon([(s['lon'] + RADIUS * k * math.cos(a), s['lat'] + RADIUS * math.sin(a)) for a in [i * math.pi / 12 for i in range(24)]])
slices = []
for age in range(STEP, 425, STEP):
    by = {}
    for s in sites:
        if s['min'] - SLACK <= age <= s['max'] + SLACK: by.setdefault(s['plate'], []).append(patch(s))
    L = []
    for plate, ps in by.items():
        g = unary_union(ps).simplify(0.1, preserve_topology=True)
        for p in (list(g.geoms) if isinstance(g, MultiPolygon) else [g]):
            p = orient(p, sign=-1.0)
            L.append([int(plate), enc(list(p.exterior.coords))] + [enc(list(h.coords)) for h in p.interiors])
    if L: slices.append({'age': age, 'swamps': L})
json.dump({'source': 'Paleobiology Database: fossil collections in coal or from mires and swamps (CC BY 4.0)', 'stepMa': STEP, 'slices': slices}, open(OUT, 'w'), separators=(',', ':'))
print(os.path.getsize(OUT), len(slices), 'maps;', [(s['age'], len(s['swamps'])) for s in slices[::8]])
