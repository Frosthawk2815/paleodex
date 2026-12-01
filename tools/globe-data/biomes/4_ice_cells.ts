// Step 4: ice sheets before the Quaternary. For each Scotese et al. (2021) temperature map (one per
// stage, 5 to 540 million years ago), the present-day 1-degree cells (on their plates) whose mean
// annual surface temperature was below -18 C at that time. At -18 C, the present-day map picks out
// 91% of today's ice sheets, with false hits equal to 7% of their area (mostly Siberia).
//   npx esbuild tools/globe-data/biomes/4_ice_cells.ts --bundle --platform=node --alias:@=./src --outfile=WORK/biome/ice.js && node WORK/biome/ice.js WORK
import { plateRotation, rotatePoint } from '@/lib/plates';
import { plateAt } from '@/lib/user-places';

declare const require: (m: string) => { readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, d: string) => void };
const fs = require('fs');
const SP = process.argv[2]!;
// Grids: 181 rows from 90N to 90S, 360 columns from 180W, 1 degree apart.
const grids = JSON.parse(fs.readFileSync(`${SP}/temp/scotese.json`, 'utf8')) as Record<string, number[][]>;
const out: Record<string, Record<string, number[]>> = {};
for (const ageS of Object.keys(grids)) {
  const age = Number(ageS);
  if (age === 0) continue;
  const g = grids[ageS]!;
  const cache = new Map();
  const res: Record<string, number[]> = {};
  for (let r = 0; r < 180; r++)
    for (let c = 0; c < 360; c++) {
      const lat = 89.5 - r;
      const lon = -179.5 + c;
      const plate = plateAt(lat, lon);
      const [plon, plat] = rotatePoint(plateRotation(plate, age, cache), lon, lat);
      const i = Math.max(0, Math.min(180, Math.round(90 - plat)));
      const j = ((Math.round(plon + 180) % 360) + 360) % 360;
      if (g[i]![j]! < -18) (res[plate] ??= []).push(r * 360 + c);
    }
  out[ageS] = res;
}
fs.writeFileSync(`${SP}/biome/ice_cells.json`, JSON.stringify(out));
