"""Wetlands, step 1: low ground on each PALEOMAP PaleoDEM (Scotese & Wright 2018, CC BY 4.0, the
1-degree maps every 5 million years), where swamps and lakes could lie. Writes WORK/dem/low.json:
for each age, the cells (181 rows from 90N, 361 columns from 180W) between -150 m and 400 m (coastal swamps
on these coarse maps often sit just below their sea level; the land outline trims them).
Usage: python3 12_lowland_grids.py WORK   (unzipped maps in WORK/dem/raw/)"""
import sys, glob, re, json
import netCDF4, numpy as np
SP = sys.argv[1]
out = {}
for f in glob.glob(f'{SP}/dem/raw/*/*.nc'):
    age = float(re.search(r'_([\d.]+)Ma\.nc$', f).group(1))
    if age % 5: continue
    d = netCDF4.Dataset(f)
    z = np.asarray(d['z'][:])
    if d['lat'][0] < d['lat'][-1]: z = z[::-1]
    out[int(age)] = [int(i) for i in np.flatnonzero((z > -150) & (z <= 400))]
json.dump(out, open(f'{SP}/dem/low.json', 'w'))
print(len(out), 'maps')
