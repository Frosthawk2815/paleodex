"""Today's great wetlands for the globe's teal layer: the 'Flooded Grasslands & Savannas' biome of
RESOLVE Ecoregions 2017 (Dinerstein et al. 2017, CC BY 4.0), e.g. the Pantanal, the Sudd, the
Zambezi floodplains, the Inner Niger Delta and the Everglades, leaving out dry salt pans. Rasterised to 0.5 degrees, split by plate
and encoded like the other layers (helpers from 9_mountain_polygons.py).
Usage (needs pyshp; WORK/eco/ holds the ecoregions shapefile, WORK/biome/plates05.json from 2_cells.ts):
  python3 10_present_wetlands.py WORK src/data/globe/wetlands-present.json
"""
import sys, json, os
import base64, struct
import numpy as np, shapefile, shapely
from shapely.geometry import box, Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from shapely.geometry import shape
SP, OUT = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
src = open(f'{here}/9_mountain_polygons.py').read()
exec(src[src.index('def enc'):src.index('cells = json.load')])  # enc, polys, layer
lons = -179.75 + 0.5 * np.arange(720); lats = 89.75 - 0.5 * np.arange(360)
wet = np.zeros((360, 720), bool)
r = shapefile.Reader(f'{SP}/eco/Ecoregions2017', encoding='latin1')
names = []
for sr in r.iterShapeRecords():
    if sr.record['BIOME_NAME'] != 'Flooded Grasslands & Savannas': continue
    # Leave out the dry salt pans (e.g. Etosha, the Sahara's), which hold water only now and then.
    if 'halophytics' in sr.record['ECO_NAME']: continue
    names.append(sr.record['ECO_NAME'])
    g = shape(sr.shape.__geo_interface__)
    x0, y0, x1, y1 = g.bounds
    ci = np.where((lons >= x0) & (lons <= x1))[0]; ri = np.where((lats >= y0) & (lats <= y1))[0]
    if not len(ci) or not len(ri): continue
    X, Y = np.meshgrid(lons[ci], lats[ri])
    m = shapely.contains_xy(g, X, Y)
    sub = wet[np.ix_(ri, ci)]; sub[m] = True; wet[np.ix_(ri, ci)] = sub
pl = np.array(json.load(open(f'{SP}/biome/plates05.json')))
by = {}
for rr, cc in zip(*np.where(wet)): by.setdefault(int(pl[rr, cc]), set()).add((int(rr), int(cc)))
L = layer(by, 0.5, 720, 90, -180, 0.12)
json.dump({'source': 'RESOLVE Ecoregions 2017, Flooded Grasslands & Savannas (CC BY 4.0)', 'wetlands': L}, open(OUT, 'w'), separators=(',', ':'))
print(os.path.getsize(OUT), int(wet.sum()), 'cells;', len(names), 'ecoregions:', '; '.join(sorted(names)))
