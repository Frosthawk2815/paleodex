// Step 2 of 3 for src/data/globe/biomes.json: for each Pohl et al. time slice, find which present-day
// 1-degree cells (on their plates) were desert, forest or ice cap at that time.
import { plateRotation, rotatePoint } from '@/lib/plates';
import { plateAt } from '@/lib/user-places';

// Node's fs, without needing Node type definitions in the app's tsconfig.
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, d: string) => void };
const fs = require('fs');
const SP = process.argv[2]!;
const pohl = JSON.parse(fs.readFileSync(`${SP}/biome/pohl.json`, 'utf8')) as Record<string, { lon: number[]; lat: number[]; k: number[][] }>;
// Koppen codes: 1 ET, 2 EF, 3 Dw, 4 Ds, 5 Df, 6 Cw, 7 Cs, 8 Cf, 9 BW, 10 BS, 11 Aw, 12 Am, 13 Af.
// Forest: fully humid climates, from 380 million years ago (after the first forests).
const kind = (k: number, age: number) => (k === 2 ? 3 : k === 9 ? 2 : [5, 8, 12, 13].includes(k) && age <= 380 ? 1 : 0);
const out: Record<string, Record<string, Record<string, number[]>>> = {};
for (const ageS of Object.keys(pohl)) {
  const age = Number(ageS);
  if (age === 0) continue;
  const g = pohl[ageS]!;
  const cache = new Map();
  const res: Record<string, Record<string, number[]>> = { 1: {}, 2: {}, 3: {} };
  for (let r = 0; r < 180; r++)
    for (let c = 0; c < 360; c++) {
      const lat = 89.5 - r;
      const lon = -179.5 + c;
      const plate = plateAt(lat, lon);
      const [plon, plat] = rotatePoint(plateRotation(plate, age, cache), lon, lat);
      const i = Math.round((plat - g.lat[0]!) / (g.lat[1]! - g.lat[0]!));
      const j = Math.round(((((plon - g.lon[0]!) % 360) + 360) % 360) / (g.lon[1]! - g.lon[0]!)) % g.lon.length;
      const t = kind(g.k[Math.max(0, Math.min(g.lat.length - 1, i))]![j]!, age);
      if (t) (res[t]![plate] ??= []).push(r * 360 + c);
    }
  out[ageS] = res;
}
fs.writeFileSync(`${SP}/biome/past.json`, JSON.stringify(out));
// Plates of present-day 0.5-degree cells, for today's map.
const pr: number[][] = [];
for (let r = 0; r < 360; r++) {
  const row: number[] = [];
  for (let c = 0; c < 720; c++) row.push(plateAt(89.75 - r * 0.5, -179.75 + c * 0.5));
  pr.push(row);
}
fs.writeFileSync(`${SP}/biome/plates05.json`, JSON.stringify(pr));
