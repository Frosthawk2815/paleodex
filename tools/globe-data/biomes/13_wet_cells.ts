// Wetlands, step 2: for each 5-million-year map, the present-day 1-degree cells (on their plates)
// to draw as wetland around the fossil sites in WORK/coal/sites.json (see 11_swamps.py):
// - within NEAR degrees of a site of that time: low ground (12_lowland_grids.py);
// - within FAR degrees (less for loosely dated coal-atlas sites): low ground whose climate was
//   humid all year on the nearest Pohl et al. (2022) Köppen map (Df, Cf, Am or Af), so a few
//   sites can stand for a wider wet region.
// Each cell takes the kind of its nearest site: open water (lakes, ponds, river floodplains and
// deltas) or swamp (coal, mires).
// Distances are measured on the site's own plate, so they hold at any age.
//   npx esbuild tools/globe-data/biomes/13_wet_cells.ts --bundle --platform=node --alias:@=./src --outfile=WORK/coal/w.js && node WORK/coal/w.js WORK
import { plateRotation, rotatePoint } from '@/lib/plates';
import { plateAt } from '@/lib/user-places';

declare const require: (m: string) => { readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, d: string) => void };
const fs = require('fs');
const SP = process.argv[2]!;
const NEAR = 2;
const FAR = 3.5;
const FAR_ATLAS = 2.5;
const SLACK = 3;
const HUMID = new Set([5, 8, 12, 13]);
type Site = { lon: number; lat: number; max: number; min: number; plate: number; why: string };
const SWAMP = new Set(['coal', 'coal-atlas', 'mire/swamp']);
const sites = JSON.parse(fs.readFileSync(`${SP}/coal/sites.json`, 'utf8')) as Site[];
const low = JSON.parse(fs.readFileSync(`${SP}/dem/low.json`, 'utf8')) as Record<string, number[]>;
const pohl = JSON.parse(fs.readFileSync(`${SP}/biome/pohl.json`, 'utf8')) as Record<string, { lon: number[]; lat: number[]; k: number[][] }>;
const pohlAges = Object.keys(pohl).map(Number);
const plates: number[] = [];
for (let r = 0; r < 180; r++) for (let c = 0; c < 360; c++) plates.push(plateAt(89.5 - r, -179.5 + c));
const D = Math.PI / 180;
const dist = (a: [number, number], b: [number, number]) => {
  const s = Math.sin(a[1] * D) * Math.sin(b[1] * D) + Math.cos(a[1] * D) * Math.cos(b[1] * D) * Math.cos((a[0] - b[0]) * D);
  return Math.acos(Math.max(-1, Math.min(1, s))) / D;
};
const out: Record<string, Record<string, Record<string, number[]>>> = {};
for (let age = 5; age <= 420; age += 5) {
  const active = sites.filter((s) => s.min - SLACK <= age && age <= s.max + SLACK);
  if (!active.length) continue;
  const lowSet = new Set(low[age] ?? []);
  const pa = pohlAges.reduce((b, a) => (Math.abs(a - age) < Math.abs(b - age) ? a : b));
  const g = pohl[pa]!;
  const cache = new Map();
  const best = new Map<number, [number, Site]>(); // cell -> nearest site (same plate) and its distance
  for (const s of active) {
    const r0 = Math.max(0, Math.floor(89.5 - s.lat - FAR - 1));
    const r1 = Math.min(179, Math.ceil(89.5 - s.lat + FAR + 1));
    const k = 1 / Math.max(0.15, Math.cos(s.lat * D));
    for (let r = r0; r <= r1; r++)
      for (let dc = -Math.ceil(FAR * k) - 1; dc <= Math.ceil(FAR * k) + 1; dc++) {
        const c = (((Math.floor(s.lon + 180) + dc) % 360) + 360) % 360;
        const i = r * 360 + c;
        if (plates[i] !== s.plate) continue;
        const d = dist([-179.5 + c, 89.5 - r], [s.lon, s.lat]);
        const far = s.why === 'coal-atlas' ? FAR_ATLAS : FAR;
        if (d <= far && d < (best.get(i)?.[0] ?? Infinity)) best.set(i, [d, s]);
      }
  }
  const res: Record<string, Record<string, number[]>> = { water: {}, swamp: {} };
  for (const [i, [d, site]] of best) {
    const r = Math.floor(i / 360), c = i % 360;
    const lon = -179.5 + c, lat = 89.5 - r;
    const plate = plates[i]!;
    const [plon, plat] = rotatePoint(plateRotation(plate, age, cache), lon, lat);
    const gi = Math.round(90 - plat), gj = Math.round((((plon + 180) % 360) + 360) % 360);
    if (!lowSet.has(gi * 361 + gj)) continue;
    if (d > NEAR) {
      const pi = Math.round((plat - g.lat[0]!) / (g.lat[1]! - g.lat[0]!));
      const pj = Math.round(((((plon - g.lon[0]!) % 360) + 360) % 360) / (g.lon[1]! - g.lon[0]!)) % g.lon.length;
      if (!HUMID.has(g.k[Math.max(0, Math.min(g.lat.length - 1, pi))]![pj]!)) continue;
    }
    (res[SWAMP.has(site.why) ? 'swamp' : 'water']![plate] ??= []).push(i);
  }
  out[age] = res;
}
fs.writeFileSync(`${SP}/coal/wet_cells.json`, JSON.stringify(out));
console.log(Object.keys(out).length, 'maps');
