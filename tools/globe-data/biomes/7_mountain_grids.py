"""Mountains, step 1 of 3 (for src/data/globe/mountains.json): high ground from the PALEOMAP PaleoDEMs.

Source: Scotese, C.R. & Wright, N. (2018) PALEOMAP Paleodigital Elevation Models (PaleoDEMS) for the
Phanerozoic, CC BY 4.0, https://doi.org/10.5281/zenodo.5460860 (the 1-degree netCDF files, one per
5 million years from 0 to 540 Ma). Each map is in the coordinates of its own time.

Writes WORK/dem/high.json: for every 10 million years, the 1-degree cells (181 rows from 90N, 361
columns from 180W) higher than 1,500 m. Usage:
  python3 7_mountain_grids.py WORK   (with the unzipped files in WORK/dem/raw/)
  npx esbuild tools/globe-data/biomes/8_mountain_cells.ts --bundle --platform=node --alias:@=./src --outfile=WORK/dem/m.js && node WORK/dem/m.js WORK
  python3 9_mountain_polygons.py WORK src/data/globe/mountains.json
"""
import sys, glob, re, json
import netCDF4, numpy as np
SP = sys.argv[1]
HIGH = 1500  # metres
out = {}
for f in glob.glob(f'{SP}/dem/raw/*/*.nc'):
    age = float(re.search(r'_([\d.]+)Ma\.nc$', f).group(1))
    if age % 10: continue
    d = netCDF4.Dataset(f)
    z = d['z'][:].filled(-9999) if hasattr(d['z'][:], 'filled') else d['z'][:]
    if d['lat'][0] < d['lat'][-1]: z = z[::-1]
    out[int(age)] = [int(i) for i in np.flatnonzero(np.asarray(z) > HIGH)]
json.dump(out, open(f'{SP}/dem/high.json', 'w'))
print(len(out), 'maps', sorted(out)[:3], sorted(out)[-3:])
