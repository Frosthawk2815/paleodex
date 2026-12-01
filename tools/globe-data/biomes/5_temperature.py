"""src/data/globe/temperature.json: area-weighted global mean of each Scotese (2021) stage temperature map
(https://doi.org/10.5281/zenodo.8238875, csv-grid files; CC BY 4.0). Also writes WORK/temp/scotese.json for 4_ice_cells.ts.
The 65 Ma file is left out: it gives 8 C in the Paleocene, which the dataset's own notes call a hothouse.
  python3 5_temperature.py WORK src/data/globe/temperature.json   (csv files in WORK/temp/grid/)
"""
import sys, glob, json
import numpy as np
SP, OUT = sys.argv[1], sys.argv[2]
grids = {}
for f in sorted(glob.glob(f'{SP}/temp/grid/*_temp.csv')):
    age = int(f.split('/')[-1][:3])
    if age == 65: continue
    a = np.loadtxt(f, delimiter=','); a[0, 0] = a[0, 1] = a[0, 2]  # the first two values of row 0 are not temperatures
    grids[age] = np.round(a[:, :360], 1).tolist()
json.dump(grids, open(f'{SP}/temp/scotese.json', 'w'))
w = np.cos(np.radians(np.linspace(90, -90, 181)))
points = [[age, round(float((np.array(g).mean(1) * w).sum() / w.sum()), 1)] for age, g in sorted(grids.items())]
json.dump({'source': 'Scotese, Song, Mills & van der Meer (2021); global means of the Scotese (2021) stage maps, CC BY 4.0. 65 Ma omitted (inconsistent file).', 'points': points}, open(OUT, 'w'), separators=(',', ':'))
