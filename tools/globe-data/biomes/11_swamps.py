"""Wetlands, step 3: ancient swamps, floodplains and lakes for the globe's teal layer, from fossil
collections in the Paleobiology Database (PBDB, CC BY 4.0) found in coal (a fossil peat swamp) or
recorded from a mire, wet floodplain, delta plain, lake or pond. Around each site, low ground is
filled (13_wet_cells.ts) and merged into smoothed polygons here. Places with no such fossils
recorded show nothing unless a nearby site and a humid climate suggest wetland.

Inputs (WORK/coal/sites.json, built from these two downloads, each site tagged with its plate):
  https://paleobiodb.org/data1.2/colls/list.json?lithology=coal&show=loc,lith,strat&vocab=pbdb
  https://paleobiodb.org/data1.2/colls/list.json?envtype=<terrother|fluvial|lacustrine>&show=env,lith&vocab=pbdb
  (environments: mire/swamp, wet floodplain, delta plain, lake and pond settings)
Plus coal deposits from Cao et al. (2019, Geological Magazine 156, 331-354; CC BY 4.0), compiled from
Boucot, Chen & Scotese (2013): Cao_etal_2018_GM.zip from earthbyte.org, the Scotese (2008) shapefile
PresentDay_Coals_Scotese2008_410-0Ma.shp, using its FROMAGE/TOAGE map windows.
PBDB sites dated less precisely than 25 million years, and atlas windows over 40, are left out.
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
src2 = src[src.index('def polys'):src.index('cells = json.load')]
exec(src2)  # polys, layer
cells = json.load(open(f'{SP}/coal/wet_cells.json'))
slices = []
for age in sorted(cells, key=int):
    entry = {'age': int(age)}
    for kind in ('water', 'swamp'):
        by = {int(p): {(i // 360, i % 360) for i in cs} for p, cs in cells[age][kind].items()}
        entry[kind] = layer(by, 1.0, 360, 90, -180, 0.2, 0.9)
    if entry['water'] or entry['swamp']: slices.append(entry)
json.dump({'source': 'Paleobiology Database wetland fossil sites and the Cao et al. (2019) coal atlas (CC BY 4.0), shaped to low ground on the PALEOMAP PaleoDEMs and spread through humid climate zones of Pohl et al. (2022)', 'stepMa': 5, 'slices': slices}, open(OUT, 'w'), separators=(',', ':'))
print(os.path.getsize(OUT), len(slices), 'maps;', [(s['age'], len(s['water']), len(s['swamp'])) for s in slices[::8]])
