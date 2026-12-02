// Mountains, step 2 of 3: for each PaleoDEM map, the present-day 1-degree cells (on their plates)
// that sat on ground above 1,500 m at that time. See 7_mountain_grids.py for the commands.
import { plateRotation, rotatePoint } from '@/lib/plates';
import { plateAt } from '@/lib/user-places';

declare const require: (m: string) => { readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, d: string) => void };
const fs = require('fs');
const SP = process.argv[2]!;
// Grids: 181 rows from 90N to 90S, 361 columns from 180W to 180E, 1 degree apart.
const high = JSON.parse(fs.readFileSync(`${SP}/dem/high.json`, 'utf8')) as Record<string, number[]>;
const out: Record<string, Record<string, number[]>> = {};
for (const ageS of Object.keys(high)) {
  const age = Number(ageS);
  const set = new Set(high[ageS]);
  const cache = new Map();
  const res: Record<string, number[]> = {};
  for (let r = 0; r < 180; r++)
    for (let c = 0; c < 360; c++) {
      const lat = 89.5 - r;
      const lon = -179.5 + c;
      const plate = plateAt(lat, lon);
      const [plon, plat] = age === 0 ? [lon, lat] : rotatePoint(plateRotation(plate, age, cache), lon, lat);
      const i = Math.round(90 - plat);
      const j = Math.round((((plon + 180) % 360) + 360) % 360);
      if (set.has(i * 361 + j)) (res[plate] ??= []).push(r * 360 + c);
    }
  out[ageS] = res;
}
fs.writeFileSync(`${SP}/dem/mountain_cells.json`, JSON.stringify(out));
