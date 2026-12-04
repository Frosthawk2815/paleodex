// Land and shallow seas through time.
//
// Before the Quaternary the maps come from the PALEOMAP PaleoDEMs (Scotese & Wright 2018), one
// every 5 million years; the nearest map is used and its pieces ride on their plates, so the
// continents move smoothly while coastlines change every 5 million years.
//
// In the Quaternary (the last 2.58 million years) the modern map is used at the sea level of the
// time, from a sea-level curve (Spratt & Lisiecki 2016; Bintanja & van de Wal 2008 before 798 ka).
// That is what exposes land bridges such as Doggerland during ice ages.

import { geoArea } from 'd3-geo';

import paleoData from '@/data/globe/paleogeography.json';
import seaLevelData from '@/data/globe/sealevel.json';
import biomeData from '@/data/globe/biomes.json';
import deepData from '@/data/globe/deep-continents.json';
import mountainData from '@/data/globe/mountains.json';
import { WETLANDS } from '@/data/globe/wetlands';
import presentWetlandData from '@/data/globe/wetlands-present.json';
import swampData from '@/data/globe/swamps.json';
import { DEG, fromPole, IDENTITY, plateRotation, type Quat, rotate, rotatePoint, multiply, slerp } from '@/lib/plates';

export const QUATERNARY_MA = 2.58;

type RawPolygon = (number | string)[]; // [plate, exterior ring, ...holes]; rings are base64
type Layer = RawPolygon[];
type Slice = { age: number; land: Layer; shelf: Layer };
type SeaLevelStep = { minSeaLevel: number; land: Layer; shelf: Layer };

const DATA = paleoData as unknown as { slices: Slice[]; quaternary: SeaLevelStep[] };
const SEA_LEVEL = seaLevelData as { stepKa: number; metres: number[] };

// Land cover, drawn over the land: thick forest, desert and ice; other land is open country.
// Today (and through the Quaternary) from the RESOLVE Ecoregions 2017 map (Dinerstein et al. 2017,
// CC BY 4.0). Before that, one map every 20 million years from 540 million years ago, from the
// Köppen climate zones of a climate model run on the PALEOMAP continents (Pohl et al. 2022,
// CC BY 4.0): forest is a fully humid climate (from 380 million years ago, after the first forests),
// desert a hot or cold desert climate. Older than 540 million years: no cover.
//
// Ice:
// - Ice sheets (`sheet`) are drawn at their own outline, as they sit on rock partly below sea
//   level. Today's come from the ecoregion map (all of Antarctica). In the Quaternary the Northern
//   Hemisphere ice sheets of Batchelor et al. (2019, CC BY 4.0) are added: each outline stands for a
//   window of time and shows while sea level is near that window's low point, the ice-age peak.
// - Before the Quaternary (`ice`, kept within the coastline), one map per stage from 5 to 540 million
//   years ago: land whose mean annual temperature was below -18 °C on the Scotese et al. (2021,
//   CC BY 4.0) temperature maps, a threshold that picks out 91% of today's ice sheets.
// - Snowball Earth (Sturtian and Marinoan glaciations): the whole globe.
type CoverSet = { forest: Layer; desert: Layer };
type QuaternaryIce = { key: string; fromKa: number; toKa: number; minSeaLevel: number; warm: boolean; ice: Layer };
const BIOMES = biomeData as unknown as {
  present: CoverSet & { sheet: Layer };
  slices: (CoverSet & { age: number })[];
  iceSlices: { age: number; ice: Layer }[];
  quaternaryIce: QuaternaryIce[];
};
// Mountains: ground above 1,500 m on the Scotese & Wright (2018, CC BY 4.0) PaleoDEMs, one map
// every 10 million years from today back to 540 million years ago.
const MOUNTAINS = mountainData as unknown as { slices: { age: number; mountains: Layer }[] };
// wetlands: lakes, ponds and river floodplains (teal); swamps: swamps and mires (dark green-teal).
export type Biomes = { forest: Polygon[]; desert: Polygon[]; ice: Polygon[]; sheet: Polygon[]; mountains: Polygon[]; wetlands: Polygon[]; swamps: Polygon[] };

// Today's great wetlands (RESOLVE ecoregions), shown through the Holocene.
const PRESENT_WETLANDS = (presentWetlandData as unknown as { wetlands: Layer }).wetlands;
const HOLOCENE_MA = 0.0117;

// Hand-drawn great wetlands and lakes (e.g. the Pebas mega-wetland) active at a time, moved with their plate.
function wetlandsAt(timeMa: number, cache: Map<number, Quat>): Polygon[] {
  const today = timeMa <= HOLOCENE_MA ? reconstruct(PRESENT_WETLANDS, timeMa, cache) : [];
  return [...today, ...siteWetlandsAt(timeMa, cache, 'water'), ...drawnWetlandsAt(timeMa, cache)];
}

// Ancient swamps, floodplains and lakes around fossil sites in coal or from mires, wet floodplains,
// deltas and lakes (Paleobiology Database), filled over low ground and spread through humid climate
// zones nearby; one map every 5 million years. Places with no such sites nearby show nothing.
const SWAMPS = swampData as unknown as { stepMa: number; slices: { age: number; water: Layer; swamp: Layer }[] };
function siteWetlandsAt(timeMa: number, cache: Map<number, Quat>, kind: 'water' | 'swamp'): Polygon[] {
  if (timeMa <= HOLOCENE_MA) return [];
  const s = nearest(SWAMPS.slices, timeMa);
  return Math.abs(s.age - timeMa) <= SWAMPS.stepMa / 2 ? reconstruct(s[kind], timeMa, cache) : [];
}

function drawnWetlandsAt(timeMa: number, cache: Map<number, Quat>): Polygon[] {
  return WETLANDS.filter((w) => timeMa <= w.fromMa && timeMa > w.toMa).map((w) => {
    const q = plateRotation(w.plate, timeMa, cache);
    const ring: Ring = w.ring.map(([lon, lat]) => rotatePoint(q, lon, lat));
    ring.push(ring[0]!);
    return [ring];
  });
}

export type Ring = [number, number][]; // [lon, lat]
export type Polygon = Ring[]; // exterior then holes

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_INDEX = new Uint8Array(128);
for (let i = 0; i < B64.length; i++) B64_INDEX[B64.charCodeAt(i)] = i;

// A ring is int16 little-endian values in hundredths of a degree: the first point, then deltas.
// Returns the raw bytes.
function ringBytes(s: string): Uint8Array {
  const len = s.length;
  const pad = s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array((len / 4) * 3 - pad);
  for (let i = 0, j = 0; i < len; i += 4) {
    const n =
      (B64_INDEX[s.charCodeAt(i)] << 18) |
      (B64_INDEX[s.charCodeAt(i + 1)] << 12) |
      (B64_INDEX[s.charCodeAt(i + 2)] << 6) |
      B64_INDEX[s.charCodeAt(i + 3)];
    if (j < bytes.length) bytes[j++] = (n >> 16) & 255;
    if (j < bytes.length) bytes[j++] = (n >> 8) & 255;
    if (j < bytes.length) bytes[j++] = n & 255;
  }
  return bytes;
}

// Decodes a ring to its points as [lon, lat] in degrees, closed (last point = first).
export function decodeLonLatRing(s: string): Ring {
  const bytes = ringBytes(s);
  const ring: Ring = [];
  let x = 0;
  let y = 0;
  for (let k = 0; k < bytes.length / 4; k++) {
    let dx = bytes[k * 4] | (bytes[k * 4 + 1] << 8);
    let dy = bytes[k * 4 + 2] | (bytes[k * 4 + 3] << 8);
    if (dx > 32767) dx -= 65536;
    if (dy > 32767) dy -= 65536;
    x += dx;
    y += dy;
    ring.push([(((x / 100 + 540) % 360) - 180), y / 100]);
  }
  if (ring.length > 0) ring.push(ring[0]);
  return ring;
}

// Decodes a ring to its points as unit vectors (x, y, z per point).
function decodeRing(s: string): Float64Array {
  const bytes = ringBytes(s);
  const count = bytes.length / 4;
  const xs = new Int32Array(count);
  const ys = new Int32Array(count);
  const seen = new Map<number, number>();
  let x = 0;
  let y = 0;
  for (let k = 0; k < count; k++) {
    let dx = bytes[k * 4] | (bytes[k * 4 + 1] << 8);
    let dy = bytes[k * 4 + 2] | (bytes[k * 4 + 3] << 8);
    if (dx > 32767) dx -= 65536;
    if (dy > 32767) dy -= 65536;
    x += dx;
    y += dy;
    xs[k] = x;
    ys[k] = y;
    const key = (((x % 36000) + 36000) % 36000) * 20000 + y;
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const out = new Float64Array(count * 3);
  let n = 0;
  for (let k = 0; k < count; k++) {
    // A point the ring passes through three or more times is left out: map grids traced along the
    // map's edge keep returning to the point that was the pole, and a ring touching itself like that
    // is drawn inside out when the globe's edge passes near the pole.
    if ((seen.get((((xs[k] % 36000) + 36000) % 36000) * 20000 + ys[k]) ?? 0) >= 3) continue;
    const lon = (xs[k] / 100) * DEG;
    const lat = (ys[k] / 100) * DEG;
    out[n * 3] = Math.cos(lat) * Math.cos(lon);
    out[n * 3 + 1] = Math.cos(lat) * Math.sin(lon);
    out[n * 3 + 2] = Math.sin(lat);
    n++;
  }
  return cleanRing(out.subarray(0, n * 3));
}

// Removes repeated points and out-and-back spikes (A → B → back to A) from a ring of unit vectors.
// Map grids traced along the edge of the map leave such spikes to the pole, and a ring that keeps
// touching itself there makes d3 draw it inside out when the globe's edge passes near the pole.
// tools/globe-data/check_globe.ts tests for this.
function cleanRing(v: Float64Array): Float64Array {
  const pts: number[] = [];
  for (let i = 0; i < v.length; i += 3) pts.push(i);
  const d = (a: number, b: number) => Math.hypot(v[a] - v[b], v[a + 1] - v[b + 1], v[a + 2] - v[b + 2]);
  let changed = true;
  while (changed && pts.length > 3) {
    changed = false;
    for (let k = 0; k < pts.length && pts.length > 3; k++) {
      const a = pts[(k - 1 + pts.length) % pts.length];
      const b = pts[k];
      const c = pts[(k + 1) % pts.length];
      const ab = d(a, b);
      if (ab < 1e-9 || d(a, c) < 0.05 * Math.min(ab, d(b, c))) {
        pts.splice(k, 1);
        k--;
        changed = true;
      }
    }
  }
  if (pts.length * 3 === v.length) return v;
  const out = new Float64Array(pts.length * 3);
  pts.forEach((p, k) => out.set(v.subarray(p, p + 3), k * 3));
  return out;
}

type Decoded = { plate: number; rings: Float64Array[] }[];
const decoded = new Map<Layer, Decoded>();

// Whether a ring (unit vectors) encloses a real area: at least 4 points, and an area between about
// 1 km² and half the sphere (a hole is wound the other way, so its own area is measured from outside).
function solid(r: Float64Array, hole: boolean): boolean {
  if (r.length < 12) return false;
  const ring: [number, number][] = [];
  for (let i = 0; i < r.length; i += 3) ring.push([Math.atan2(r[i + 1], r[i]) / DEG, Math.asin(Math.max(-1, Math.min(1, r[i + 2]))) / DEG]);
  ring.push(ring[0]!);
  const a = geoArea({ type: 'Polygon', coordinates: [ring] });
  const area = hole ? 4 * Math.PI - a : a;
  return area > 2.5e-8 && area < 2 * Math.PI;
}

function decodeLayer(layer: Layer): Decoded {
  let d = decoded.get(layer);
  if (!d) {
    // Outlines and holes left with under 4 points, or with almost no area (a line of points), are
    // slivers: d3 can draw them inside out, so they are dropped.
    d = layer
      .map(([plate, ...rings]) => ({ plate: plate as number, rings: (rings as string[]).map(decodeRing) }))
      .filter((p) => p.rings[0] !== undefined && solid(p.rings[0], false))
      .map((p) => ({ plate: p.plate, rings: [p.rings[0]!, ...p.rings.slice(1).filter((r) => solid(r, true))] }));
    decoded.set(layer, d);
  }
  return d;
}

// `turn`, if given, turns the whole map after each plate is placed.
function reconstruct(layer: Layer, time: number, cache: Map<number, Quat>, turn?: Quat): Polygon[] {
  return decodeLayer(layer).map(({ plate, rings }) => {
    const placed = plateRotation(plate, time, cache);
    const q = turn ? multiply(turn, placed) : placed;
    return rings.map((xyz) => {
      const ring: Ring = [];
      for (let j = 0; j < xyz.length; j += 3) {
        const [x, y, z] = rotate(q, xyz[j], xyz[j + 1], xyz[j + 2]);
        ring.push([Math.atan2(y, x) / DEG, Math.asin(Math.max(-1, Math.min(1, z))) / DEG]);
      }
      ring.push(ring[0]);
      return ring;
    });
  });
}

// Global sea level in metres relative to today, for times in the Quaternary.
export function seaLevelAt(timeMa: number): number {
  const values = SEA_LEVEL.metres;
  const pos = Math.min(Math.max((timeMa * 1000) / SEA_LEVEL.stepKa, 0), values.length - 1);
  const i = Math.floor(pos);
  const f = pos - i;
  return i + 1 < values.length ? values[i] * (1 - f) + values[i + 1] * f : values[i];
}

export type Geography = {
  land: Polygon[];
  shelf: Polygon[];
  // Set in the Quaternary: the global sea level used.
  seaLevel?: number;
  // Age of the PaleoDEM map used before the Quaternary.
  mapAge?: number;
  biomes?: Biomes;
  // Set during the Snowball Earth glaciations, when ice reached the equator.
  snowball?: boolean;
  // Before 540 million years ago: 'model' while the continents come from the Merdith et al. (2021)
  // plate model (to 1 billion years ago), 'illustration' when they can't be placed at all.
  deep?: 'model' | 'illustration';
  // In an illustration: the newborn Earth (molten), or a world of water with scattered crust.
  stage?: 'molten' | 'water';
  // Ice caps reaching this far from each pole, in degrees (the Huronian glaciation, contested).
  polarIce?: number;
};

// Continents 1,800 to 540 million years ago from the Cao et al. (2024) full-plate model (CC BY 4.0;
// from 1 billion years ago it follows Merdith et al. 2021): one frame every 10 million years to
// 1,000 million years ago, then every 20 million, already in the positions of their time (plate 0,
// not rotated).
const DEEP = deepData as unknown as { frames: { age: number; land: Layer }[] };
export const PLATE_MODEL_LIMIT_MA = 1800;
const HURONIAN: [number, number] = [2450, 2220];

// The two models disagree about where the continents were 540 million years ago, so going straight
// from one to the other made the whole map jump. The deep model's continents are turned to line up
// as closely as they can with PALEOMAP's at 540 million years ago (the best fit over the whole globe:
// about 81° about a pole at 70°N, 16°E), and the turn eases away to nothing by 720 million years
// ago, where the deep model is followed as it is.
const ALIGN = fromPole(70.13, 15.98, 81.24);
const ALIGN_UNTIL_MA = 720;
function deepAlignment(timeMa: number): Quat {
  const f = Math.min(1, Math.max(0, (timeMa - 540) / (ALIGN_UNTIL_MA - 540)));
  return slerp(ALIGN, IDENTITY, f * f * (3 - 2 * f));
}

function deepGeographyAt(timeMa: number): Geography {
  const huronian = timeMa <= HURONIAN[0] && timeMa >= HURONIAN[1];
  if (timeMa <= PLATE_MODEL_LIMIT_MA + 10) {
    let best = DEEP.frames[0]!;
    for (const f of DEEP.frames) if (Math.abs(f.age - timeMa) < Math.abs(best.age - timeMa)) best = f;
    return { land: reconstruct(best.land, timeMa, new Map(), deepAlignment(timeMa)), shelf: [], deep: 'model', snowball: isSnowball(timeMa) };
  }
  // The Moon-forming impact and the magma ocean after it; liquid water by about 4.4 billion years ago.
  if (timeMa > 4400) return { land: [], shelf: [], deep: 'illustration', stage: 'molten' };
  // The Hadean: some crust existed (the Jack Hills zircons), but nothing shows where.
  if (timeMa > 4031) return { land: [], shelf: [], deep: 'illustration', stage: 'water' };
  // Older than the plate model: an illustration, with the continents as the model places them at its
  // start, 1.8 billion years ago. Where they were before that is unknown.
  const oldest = DEEP.frames[DEEP.frames.length - 1]!;
  return { land: reconstruct(oldest.land, timeMa, new Map()), shelf: [], deep: 'illustration', stage: 'water', polarIce: huronian ? 45 : undefined };
}

// Snowball Earth glaciations (million years ago): Sturtian and Marinoan (Rooney et al. 2015).
const SNOWBALLS: [number, number][] = [
  [717, 660],
  [650, 635],
];
export const isSnowball = (timeMa: number) => SNOWBALLS.some(([from, to]) => timeMa <= from && timeMa >= to);

const nearest = <T extends { age: number }>(list: T[], timeMa: number): T => {
  let best = list[0]!;
  for (const s of list) if (Math.abs(s.age - timeMa) < Math.abs(best.age - timeMa)) best = s;
  return best;
};

// The Quaternary Northern Hemisphere ice outline for a time: the one whose window holds it (or
// the nearest in time), while sea level is at least 60% of the way down to that window's low
// point; otherwise the smallest ice-age outline (MIS 5a) while sea level is 20 m or more below
// today's; otherwise none.
function quaternaryIceAt(timeMa: number, seaLevel: number): QuaternaryIce | undefined {
  const ka = timeMa * 1000;
  const list = BIOMES.quaternaryIce;
  const gap = (q: QuaternaryIce) => (ka < q.toKa && ka > q.fromKa ? 0 : Math.min(Math.abs(ka - q.fromKa), Math.abs(ka - q.toKa)));
  let primary = list[0]!;
  for (const q of list) if (gap(q) < gap(primary)) primary = q;
  if (!primary.warm && seaLevel <= 0.6 * primary.minSeaLevel) return primary;
  if (seaLevel <= -20) return primary.warm && gap(primary) === 0 ? primary : list.find((q) => q.key === 'mis5a');
  return undefined;
}

function biomesAt(timeMa: number, cache: Map<number, Quat>, seaLevel?: number): Biomes | undefined {
  const r = (layer: Layer) => reconstruct(layer, timeMa, cache);
  if (timeMa <= QUATERNARY_MA) {
    const q = seaLevel === undefined ? undefined : quaternaryIceAt(timeMa, seaLevel);
    const set = BIOMES.present;
    return { forest: r(set.forest), desert: r(set.desert), ice: [], sheet: [...r(set.sheet), ...(q ? r(q.ice) : [])], mountains: r(MOUNTAINS.slices[0]!.mountains), wetlands: wetlandsAt(timeMa, cache), swamps: siteWetlandsAt(timeMa, cache, 'swamp') };
  }
  const last = BIOMES.slices[BIOMES.slices.length - 1]!.age;
  if (timeMa > last + 10) return undefined;
  const set = nearest(BIOMES.slices, timeMa);
  const ice = nearest(BIOMES.iceSlices, timeMa);
  return { forest: r(set.forest), desert: r(set.desert), ice: r(ice.ice), sheet: [], mountains: r(nearest(MOUNTAINS.slices, timeMa).mountains), wetlands: wetlandsAt(timeMa, cache), swamps: siteWetlandsAt(timeMa, cache, 'swamp') };
}

export function geographyAt(timeMa: number): Geography {
  const cache = new Map<number, Quat>();
  if (timeMa <= QUATERNARY_MA) {
    const seaLevel = seaLevelAt(timeMa);
    const step = DATA.quaternary.find((s) => seaLevel >= s.minSeaLevel) ?? DATA.quaternary[DATA.quaternary.length - 1];
    return { land: reconstruct(step.land, timeMa, cache), shelf: reconstruct(step.shelf, timeMa, cache), seaLevel, biomes: biomesAt(timeMa, cache, seaLevel) };
  }
  if (timeMa > DATA.slices[DATA.slices.length - 1]!.age) return deepGeographyAt(timeMa);
  let slice = DATA.slices[0];
  for (const s of DATA.slices) if (Math.abs(s.age - timeMa) < Math.abs(slice.age - timeMa)) slice = s;
  return { land: reconstruct(slice.land, timeMa, cache), shelf: reconstruct(slice.shelf, timeMa, cache), mapAge: slice.age, biomes: biomesAt(timeMa, cache), snowball: isSnowball(timeMa) };
}

// Average position of the land, used to turn the globe towards the continents.
export function landCentre(land: Polygon[]): [number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const polygon of land) {
    for (const [lon, lat] of polygon[0]) {
      const la = lat * DEG;
      const lo = lon * DEG;
      x += Math.cos(la) * Math.cos(lo);
      y += Math.cos(la) * Math.sin(lo);
      z += Math.sin(la);
    }
  }
  const n = Math.hypot(x, y, z) || 1;
  return [Math.atan2(y, x) / DEG, Math.asin(z / n) / DEG];
}
