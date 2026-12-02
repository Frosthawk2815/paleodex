// Checks the globe's map layers for the drawing bugs we have hit before. Run with: npm run test:globe
//
// Run with FULL=1 for more viewing angles.
//
// 1. Inside-out polygons. A ring wound the wrong way covers the rest of the sphere instead of its
//    own area, and the globe fills with that colour (the "all white globe" bug). Every polygon of
//    every layer must cover less than half the sphere. And seen face on, a shape can never be drawn
//    bigger than its true area, so for every polygon the app draws (src/lib/globe-math.ts decides
//    which, and how), its drawn area must not exceed its true area, at many times and viewing angles,
//    including tilts of exactly 0 and round longitudes, where d3 used to fill some inside out.
// 2. Bad coordinates. Every ring must have at least 4 points, all finite and in range.
// 3. The land clip's id. On Android a clip keeps its first shape, so the id must change whenever
//    the coastline changes (the "forests stay where today's coast is" bug).
// 4. The zero-tilt guard: the globe's tilt is never exactly 0.
import { geoArea, geoOrthographic, geoPath } from 'd3-geo';


import { geographyAt, type Geography, type Polygon } from '@/lib/geography';
import { drawnPolygons, type GlobeView, pathTag, safeTilt, viewProjection } from '@/lib/globe-math';


const R = 200; // globe radius in pixels
const DISC = Math.PI * R * R;
const failures: string[] = [];
// Viewing angles: longitudes all round, tilts including exactly 0 (the app keeps it off 0 itself).
const views: [number, number][] = [];
const fail = (msg: string) => {
  if (failures.length < 40) console.log('  FAIL', msg);
  failures.push(msg);
};

// Times to check: today, the Quaternary, every 2.5 Myr to 66 Ma, every 5 Myr to 540 Ma, and deep time.
const times: number[] = [0, 0.005, 0.009, 0.0115, 0.016, 0.02, 0.03, 0.1, 0.5, 1, 2, 2.58];
for (let t = 2.5; t <= 66; t += 2.5) times.push(t);
for (let t = 70; t <= 540; t += 5) times.push(t);
times.push(560, 635, 650, 700, 1000, 1500, 1800, 2000, 2300, 3000, 4100, 4500);

function layers(g: Geography): [string, Polygon[]][] {
  const b = g.biomes;
  const out: [string, Polygon[]][] = [
    ['land', g.land],
    ['shelf', g.shelf],
  ];
  if (b) out.push(['forest', b.forest], ['desert', b.desert], ['ice', b.ice], ['sheet', b.sheet], ['mountains', b.mountains], ['wetlands', b.wetlands], ['swamps', b.swamps]);
  return out;
}

// FULL=1 checks more viewing angles (about 8 minutes instead of 2).
declare const process: { exitCode: number; env: Record<string, string | undefined> };
const FULL = !!process.env.FULL;
const tilts = FULL ? [-85, -45, -10, -2, -0.5, -0.01, 0, 0.001, 0.05, 0.3, 1, 5, 30, 60, 85] : [-60, -2, -0.01, 0, 0.3, 1, 5, 45];
for (let lon = -180; lon < 180; lon += FULL ? 30 : 45) for (const lat of tilts) views.push([lon, lat]);

let polygons = 0;
// Shapes the app had to skip for a frame (drawn inside out even after the redraw): reported, and a
// failure if a big one goes missing.
const skippedShapes: string[] = [];
for (const t of times) {
  const g = geographyAt(t);
  for (const [name, polys] of layers(g)) {
    polys.forEach((poly, i) => {
      polygons++;
      for (const ring of poly) {
        if (ring.length < 4) fail(`${t} Ma ${name}[${i}]: a ring with ${ring.length} points`);
        for (const [x, y] of ring)
          if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 90.0001) {
            fail(`${t} Ma ${name}[${i}]: bad point ${x},${y}`);
            break;
          }
      }
      const a = geoArea({ type: 'Polygon', coordinates: poly });
      if (a > 2 * Math.PI) fail(`${t} Ma ${name}[${i}]: inside out (covers ${((a / (4 * Math.PI)) * 100).toFixed(0)}% of the sphere)`);
    });
  }
  for (const [lon, lat] of views) {
    const view: GlobeView = { scale: R, translate: [R, R], rotate: [lon, lat], precision: 0.5 };
    for (const [name, polys] of layers(g)) {
      const drawnList = drawnPolygons(polys, view);
      const kept = new Set(drawnList.map((d) => d.poly));
      for (const poly of polys) {
        if (kept.has(poly)) continue;
        const km2 = geoArea({ type: 'Polygon', coordinates: poly }) * 6371 * 6371;
        skippedShapes.push(`${t} Ma ${name}, view ${lon},${lat}: ${Math.round(km2).toLocaleString('en-US')} km²`);
        // A skipped shape is missing for that frame: fine for a speck, not for a landmass.
        if (km2 > 20000) fail(`${t} Ma ${name}, view ${lon},${lat}: a ${Math.round(km2).toLocaleString('en-US')} km² shape could not be drawn`);
      }
      for (const { poly, nudge } of drawnList) {
        const drawn = geoPath(viewProjection(view, nudge)).area({ type: 'Polygon', coordinates: poly });
        const real = R * R * geoArea({ type: 'Polygon', coordinates: poly });
        if (drawn > real * 1.01 + 2) fail(`${t} Ma ${name}, view ${lon},${lat}: a shape drawn ${((drawn / DISC) * 100).toFixed(0)}% of the globe, bigger than its true size (inside out)`);
      }
    }
  }
}

// The land clip id changes with the coastline.
let clipPairs = 0;
const p0 = geoPath(geoOrthographic().scale(R).translate([R, R]).rotate([20, safeTilt(-10)]).clipAngle(90));
let prev: { t: number; d: string; tag: string } | undefined;
for (const t of times) {
  const d = p0({ type: 'MultiPolygon', coordinates: geographyAt(t).land }) ?? '';
  const tag = pathTag(d);
  if (prev && prev.d !== d) {
    clipPairs++;
    if (prev.tag === tag) fail(`land clip id unchanged between ${prev.t} and ${t} Ma though the coastline changed`);
  }
  prev = { t, d, tag };
}

for (const t of [0, -0, 0.001, -0.05]) if (Math.abs(safeTilt(t)) < 0.1) fail(`safeTilt lets a tilt of ${t} through`);
if (safeTilt(23.5) !== 23.5) fail('safeTilt changes a normal tilt');

console.log(`Checked ${times.length} times, ${views.length} views, ${polygons} polygons, ${clipPairs} coastline changes.`);
if (skippedShapes.length) console.log(`Shapes skipped for a frame (${skippedShapes.length}): ${skippedShapes.slice(0, 10).join('; ')}`);
if (failures.length) {
  console.log(`${failures.length} problem(s) found.`);
  process.exitCode = 1;
} else console.log('All globe checks passed.');
