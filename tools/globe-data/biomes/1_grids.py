"""Step 1 of 3 for src/data/globe/biomes.json (land cover on the globe).

Sources (both CC BY 4.0)
  - Today: RESOLVE Ecoregions 2017 (Dinerstein et al. 2017), https://storage.googleapis.com/teow2016/Ecoregions2017.zip
  - Past: Pohl, Wong Hearing, Franc, Sepulchre & Scotese (2022) Phanerozoic continental climate and
    Koppen-Geiger climate classes, https://doi.org/10.5281/zenodo.6402040 (All_NC_files.zip)

Usage: put the unzipped files in WORK/eco/ and WORK/clim/nc/, then
  PYTHONPATH=<pyshp> python3 1_grids.py WORK
  npx esbuild tools/globe-data/biomes/2_cells.ts --bundle --platform=node --alias:@=./src --outfile=WORK/biome/b.js && node WORK/biome/b.js WORK
  python3 5_temperature.py WORK src/data/globe/temperature.json
  npx esbuild tools/globe-data/biomes/4_ice_cells.ts --bundle --platform=node --alias:@=./src --outfile=WORK/biome/ice.js && node WORK/biome/ice.js WORK
  python3 3_polygons.py WORK src/data/globe/biomes.json src/data/globe/sealevel.json
"""
# Present-day biome classes (1 forest, 2 desert, 3 ice, 4 other land) on a 0.5 degree grid from RESOLVE Ecoregions 2017 (CC BY 4.0),
# and the Pohl et al. 2022 Koppen grids, saved as JSON for the TypeScript step.
import sys, json, glob, numpy as np, shapefile
from shapely.geometry import shape
import shapely
SP = sys.argv[1]
FOREST = {'Tropical & Subtropical Moist Broadleaf Forests', 'Tropical & Subtropical Dry Broadleaf Forests', 'Tropical & Subtropical Coniferous Forests',
          'Temperate Broadleaf & Mixed Forests', 'Temperate Conifer Forests', 'Boreal Forests/Taiga', 'Mangroves'}
cls = np.zeros((360, 720), np.uint8)  # row 0 = 89.75N; 1 forest, 2 desert, 3 ice
lons = -179.75 + 0.5 * np.arange(720); lats = 89.75 - 0.5 * np.arange(360)
r = shapefile.Reader(f'{SP}/eco/Ecoregions2017', encoding='latin1')
for sr in r.iterShapeRecords():
    b = sr.record['BIOME_NAME']; name = sr.record['ECO_NAME']
    c = 1 if b in FOREST else 2 if b == 'Deserts & Xeric Shrublands' else 3 if name == 'Rock and Ice' else 4
    g = shape(sr.shape.__geo_interface__)
    x0, y0, x1, y1 = g.bounds
    ci = np.where((lons >= x0) & (lons <= x1))[0]; ri = np.where((lats >= y0) & (lats <= y1))[0]
    if not len(ci) or not len(ri): continue
    X, Y = np.meshgrid(lons[ci], lats[ri])
    m = shapely.contains_xy(g, X, Y)
    sub = cls[np.ix_(ri, ci)]; sub[m] = c; cls[np.ix_(ri, ci)] = sub
json.dump({'res': 0.5, 'rows': cls.tolist()}, open(f'{SP}/biome/present.json', 'w'))
import sys as _s; json.dump({'res':0.5,'rows':cls.tolist()},open(f'{SP}/biome/present.json','w'))
print('present', np.bincount(cls.flatten()))
from scipy.io import netcdf_file
out = {}
for f in glob.glob(f'{SP}/clim/nc/All_NC_files/*Ma_*.nc'):
    age = int(f.split('/')[-1].split('Ma_')[0])
    v = netcdf_file(f, 'r', mmap=False).variables
    k = v['koppen'][:].T  # [lat, lon]
    k = np.where(k > 100, 0, k).astype(int)
    out[age] = {'lon': v['lon'][:].tolist(), 'lat': v['lat'][:].tolist(), 'k': k.tolist()}
json.dump(out, open(f'{SP}/biome/pohl.json', 'w'))
print('pohl', sorted(out))
