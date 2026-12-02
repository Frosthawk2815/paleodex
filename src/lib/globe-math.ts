// Helpers for drawing the globe, kept here so tools/globe-data/check_globe.ts can test exactly what
// the app draws. Run that check (npm run test:globe) after changing any map layer.
import { geoArea, geoOrthographic, geoPath, type GeoProjection } from 'd3-geo';

import type { Polygon } from '@/lib/geography';

// A short fingerprint of an SVG path. The land clip's id includes it, so the id changes whenever the
// coastline does: on Android, react-native-svg keeps the shape a clip first had, so a fixed id left the
// forests and deserts cut to an old coastline as the globe turned.
export function pathTag(d: string): string {
  let h = d.length;
  const step = Math.max(1, Math.floor(d.length / 64));
  for (let i = 0; i < d.length; i += step) h = (h * 31 + d.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// The globe's tilt, kept at least 0.1 degrees from 0. With (almost) no tilt the edge of the visible
// half passes through the poles, and d3 fills a polygon covering a pole inside out.
const MIN_TILT = 0.1;
export function safeTilt(lat: number): number {
  return Math.abs(lat) < MIN_TILT ? (lat < 0 ? -MIN_TILT : MIN_TILT) : lat;
}

// The map data sits on round coordinates (whole and half degrees), and a view turned by a round
// amount (e.g. jumping to a site at 30° E) can put a corner exactly on the edge of the visible half,
// which d3 can also fill inside out. A tiny odd offset keeps that from lining up.
const OFFSET_LON = 0.000713;
const OFFSET_LAT = 0.000435;

export type GlobeView = {
  scale: number;
  translate: [number, number];
  rotate: [number, number];
  extent?: [[number, number], [number, number]];
  precision: number;
};

// The globe's projection for a view, optionally nudged a little (degrees of turn and tilt) for a redraw.
export type Nudge = [number, number];
export function viewProjection(v: GlobeView, nudge: Nudge = [0, 0]): GeoProjection {
  const p = geoOrthographic()
    .scale(v.scale)
    .translate(v.translate)
    .rotate([v.rotate[0] + OFFSET_LON + nudge[0], safeTilt(v.rotate[1]) + OFFSET_LAT + nudge[1]])
    .clipAngle(90)
    .precision(v.precision);
  if (v.extent) p.clipExtent(v.extent);
  return p;
}

const nearPole = (p: Polygon) => p.some((r) => r.some(([, lat]) => Math.abs(lat) > 80));
// Nudges to try, in order, for a shape drawn inside out: all well under a degree, too small to see.
const NUDGES: Nudge[] = [[0, 0.37], [0, -0.37], [0.41, 0], [0.29, 0.53], [-0.47, -0.31], [0, 0.83], [0.79, -0.61]];

// Which polygons of a layer to draw, and with what nudge. Seen face on, a shape can never be drawn
// bigger than its true area, so one that is has been filled inside out (some map outlines touch
// themselves at a pole). Those, only ever near a pole, are redrawn with a nudge of under a degree,
// which no one can see; if every nudge fails, the shape is skipped for this frame.
export function drawnPolygons(polys: Polygon[], v: GlobeView): { poly: Polygon; nudge: Nudge }[] {
  const out: { poly: Polygon; nudge: Nudge }[] = [];
  const tests = new Map<Nudge, ReturnType<typeof geoPath>>();
  const test = (n: Nudge) => {
    let t = tests.get(n);
    if (!t) tests.set(n, (t = geoPath(viewProjection({ ...v, extent: undefined }, n))));
    return t;
  };
  const NONE: Nudge = [0, 0];
  for (const poly of polys) {
    if (!nearPole(poly)) {
      out.push({ poly, nudge: NONE });
      continue;
    }
    const limit = v.scale * v.scale * geoArea({ type: 'Polygon', coordinates: poly }) * 1.01 + 2;
    const nudge = [NONE, ...NUDGES].find((n) => test(n).area({ type: 'Polygon', coordinates: poly }) <= limit);
    if (nudge) out.push({ poly, nudge });
  }
  return out;
}

// The SVG path for a layer.
export function layerPath(polys: Polygon[], v: GlobeView): string {
  if (!polys.length) return '';
  const groups = new Map<Nudge, Polygon[]>();
  for (const { poly, nudge } of drawnPolygons(polys, v)) groups.set(nudge, [...(groups.get(nudge) ?? []), poly]);
  let d = '';
  for (const [nudge, group] of groups) d += geoPath(viewProjection(v, nudge))({ type: 'MultiPolygon', coordinates: group }) ?? '';
  return d;
}
