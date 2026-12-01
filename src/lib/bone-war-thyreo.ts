// Bone War: the armour of each thyreophoran (stegosaurs, ankylosaurs and their early relatives),
// seen from above with the head at the top of the card, for when an attack bounces off it. Each is
// drawn from its fossils: how its plates or spikes are arranged (in pairs or alternating), their
// shapes, shoulder spines, the half-rings of armour over an ankylosaur's neck, the keels on its
// osteoderms, its side spikes, shields over the hips and the end of its tail. Genera known only
// from fragments follow the best-known reconstruction of their closest relatives (marked).
//
// Drawn in a 100 × 140 box.

export type Shape = { d: string; fill: string; line?: number; stroke?: string };

const SKIN = '#6E5D45';
const BONE = '#9C8664';
const SPIKE = '#CDB98E';
const PLATE = '#A07A52';

const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
const f = (n: number) => n.toFixed(1);

// The outline of a stegosaur plate, from the owner's drawing: (along the base, from its back end to
// its front end; out from the body, 0 at the base and 1 at the tip). The tip leans back, toward the
// tail.
const PLATE_OUTLINE: [number, number][] = [[-0.08, 0.39], [-0.08, 0.32], [-0.07, 0.26], [-0.06, 0.2], [-0.04, 0.13], [-0.02, 0.06], [0.03, 0.01], [0.12, 0.01], [0.2, 0.02], [0.26, 0.02], [0.31, 0.01], [0.36, 0.01], [0.41, 0], [0.46, 0], [0.52, 0], [0.58, 0], [0.65, 0], [0.72, 0], [0.81, 0], [0.93, 0], [1, 0.05], [1, 0.15], [0.98, 0.24], [0.95, 0.32], [0.92, 0.39], [0.88, 0.45], [0.85, 0.51], [0.82, 0.56], [0.78, 0.6], [0.74, 0.64], [0.69, 0.67], [0.65, 0.7], [0.61, 0.73], [0.57, 0.76], [0.52, 0.78], [0.47, 0.81], [0.41, 0.84], [0.35, 0.88], [0.27, 0.93], [0.16, 1], [0.11, 0.92], [0.06, 0.84], [0.03, 0.77], [0, 0.7], [-0.02, 0.64], [-0.04, 0.58], [-0.06, 0.52], [-0.07, 0.45]];

// A plate laid out flat from the spine, seen from above: its base centred at (x, y) along the spine,
// on one side (-1 left, 1 right), this tall and this long at the base.
export function plateD(x: number, y: number, side: number, height: number, base: number): string {
  return PLATE_OUTLINE.map(([u, v], i) => `${i ? 'L' : 'M'}${f(x + side * v * height)} ${f(y + (0.5 - u) * base)}`).join('') + 'Z';
}

const SOFT = '#5E4C34';

// The x of a body's right-hand edge at height y, from the segments that draw it (straight lines and
// quadratic curves, top to bottom), so spikes sit exactly on the outline rather than near it.
type Seg = [number, number][];
function edgeX(segs: Seg[], y: number): number {
  let best = 50;
  let gap = Infinity;
  for (const s of segs)
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const [px, py] =
        s.length === 2
          ? [s[0]![0] + (s[1]![0] - s[0]![0]) * u, s[0]![1] + (s[1]![1] - s[0]![1]) * u]
          : [(1 - u) ** 2 * s[0]![0] + 2 * (1 - u) * u * s[1]![0] + u * u * s[2]![0], (1 - u) ** 2 * s[0]![1] + 2 * (1 - u) * u * s[1]![1] + u * u * s[2]![1]];
      if (Math.abs(py - y) < gap) [gap, best] = [Math.abs(py - y), px];
    }
  return best;
}
const STEGO_EDGE: Seg[] = [[[55, 6], [57, 30]], [[57, 30], [77, 40], [79, 70]], [[79, 70], [77, 98], [60, 108]], [[60, 108], [54.5, 139]]];
const ankyEdge = (rx: number): Seg[] => [[[64, 12], [66, 24]], [[66, 24], [50 + rx, 30], [50 + rx, 66]], [[50 + rx, 66], [50 + rx, 100], [58, 112]], [[58, 112], [54, 139]]];

// A spike growing out of the body: its base runs from (x, y0) to (x, y1) on the body's edge, and it
// flares into the body in soft curves at each side, with no line across its base, so it reads as
// part of the animal rather than stuck on.
function spike(x: number, y0: number, y1: number, side: number, tx: number, ty: number, fill = SPIKE): Shape[] {
  const fl = Math.max(1.5, (y1 - y0) * 0.7);
  const e0 = [x + (tx - x) * 0.22, y0 + (ty - y0) * 0.22];
  const e1 = [x + (tx - x) * 0.22, y1 + (ty - y1) * 0.22];
  const p0 = [x, y0 - fl];
  const p1 = [x, y1 + fl];
  const edge = `M${f(p0[0]!)} ${f(p0[1]!)} Q${f(x)} ${f(y0)} ${f(e0[0]!)} ${f(e0[1]!)} L${f(tx)} ${f(ty)} L${f(e1[0]!)} ${f(e1[1]!)} Q${f(x)} ${f(y1)} ${f(p1[0]!)} ${f(p1[1]!)}`;
  return [
    { d: `${edge} Z`, fill, line: 0 },
    { d: edge, fill: 'none', stroke: '#2E2418', line: 0.7 },
  ];
}

// A spike drawn under the body: its base runs well inside the outline, so the body always covers
// the join and the spike can't float clear of it, whatever the outline's curve. The base flares in
// soft curves where it meets the body.
function edgeSpike(x: number, y0: number, y1: number, side: number, tx: number, ty: number, fill = SPIKE): Shape {
  const fl = Math.max(1.5, (y1 - y0) * 0.6);
  const e0 = [x + (tx - x) * 0.22, y0 + (ty - y0) * 0.22];
  const e1 = [x + (tx - x) * 0.22, y1 + (ty - y1) * 0.22];
  const ix = x - side * 7;
  return {
    d: `M${f(ix)} ${f(y0 - fl)} L${f(x - side * 2.5)} ${f(y0 - fl)} Q${f(x)} ${f(y0)} ${f(e0[0]!)} ${f(e0[1]!)} L${f(tx)} ${f(ty)} L${f(e1[0]!)} ${f(e1[1]!)} Q${f(x)} ${f(y1)} ${f(x - side * 2.5)} ${f(y1 + fl)} L${f(ix)} ${f(y1 + fl)} Z`,
    fill,
  };
}

// An osteoderm set into the skin: a soft rim of thickened skin round a bony plate.
function osteoderm(x: number, y: number, rx: number, ry: number, fill = BONE): Shape[] {
  return [
    { d: ell(x, y, rx + 1.1, ry + 1), fill: '#7D6A4E', line: 0 },
    { d: ell(x, y, rx, ry), fill, stroke: SOFT, line: 0.6 },
  ];
}

// ---- Stegosaurs ----

// plate: about as long at the base as tall; low: longer than tall; tall: narrow; spike: a spike.
type Plate = { y: number; len: number; wd: number; kind: 'plate' | 'low' | 'tall' | 'spike' };
export type StegoSpec = {
  // Plates in two staggered rows (Stegosaurus) or in matching pairs (most others).
  arrangement: 'alternate' | 'paired';
  plates: Plate[];
  // Long spines from the shoulders, or broad wing-like shoulder plates (Yingshanosaurus).
  shoulder?: { len: number; kind: 'spine' | 'wing' };
  // Pairs of tail spikes, and how long.
  tailPairs: number;
  tailLen: number;
};

// A row of plates down the back, from neck (y≈22) to tail (y≈110).
const row = (ys: number[], lens: number[], kind: Plate['kind'], wd = 9): Plate[] => ys.map((y, i) => ({ y, len: lens[i] ?? lens[lens.length - 1]!, wd, kind }));

export const STEGOS: Record<string, StegoSpec> = {
  // Two staggered rows of huge, broad plates, biggest over the hips; two pairs of tail spikes.
  'stegosaurus-stenops': { arrangement: 'alternate', plates: row([20, 30, 41, 52, 63, 74, 85, 96], [8, 12, 17, 22, 26, 24, 18, 12], 'plate', 14), tailPairs: 2, tailLen: 26 },
  // Small plates over the neck and front of the back, then pairs of long spikes over the hips and
  // tail, and a long spike from each shoulder.
  kentrosaurus: { arrangement: 'paired', plates: [...row([22, 32, 42], [8, 10, 11], 'tall', 8), ...row([56, 68, 80, 92], [18, 20, 20, 18], 'spike', 5)], shoulder: { len: 26, kind: 'spine' }, tailPairs: 3, tailLen: 22 },
};
STEGOS['kentrosaurus-aethiopicus'] = STEGOS.kentrosaurus!;
delete STEGOS.kentrosaurus;
Object.assign(STEGOS, {
  // Two rows of (possibly alternating) plates, longer than tall; low and oval over the hips.
  'hesperosaurus-mjosi': { arrangement: 'alternate', plates: [...row([20, 31, 42, 53, 64], [7, 9, 11, 12, 12], 'low'), ...row([76, 88], [10, 8], 'low')], tailPairs: 2, tailLen: 22 },
  // Paired small plates and spikes on the neck and back, and a long shoulder spine curving back.
  'huayangosaurus-taibaii': { arrangement: 'paired', plates: [...row([20, 30, 40], [6, 7, 8], 'tall', 7), ...row([52, 64, 76, 88], [10, 12, 12, 11], 'spike', 5)], shoulder: { len: 22, kind: 'spine' }, tailPairs: 2, tailLen: 18 },
  // Small triangular neck plates, small back plates, and enormous shoulder spines, twice as long as
  // the shoulder blade.
  'gigantspinosaurus-sichuanensis': { arrangement: 'paired', plates: [...row([20, 30, 40], [5, 6, 7], 'tall', 6), ...row([54, 66, 78, 90], [8, 9, 9, 8], 'tall', 7)], shoulder: { len: 40, kind: 'spine' }, tailPairs: 2, tailLen: 18 },
  // Pairs of plates with thickened middles, taller over the hips, the rear ones triangular and
  // pointed, and a spine over each shoulder (reported, though not from its original description).
  'tuojiangosaurus-multispinus': { arrangement: 'paired', plates: [...row([20, 30, 40, 50], [6, 7, 9, 11], 'tall', 7), ...row([61, 72, 83, 94], [14, 16, 15, 13], 'tall', 8)], shoulder: { len: 20, kind: 'spine' }, tailPairs: 2, tailLen: 18 },
  // Paired plates like Tuojiangosaurus's, thick in the middle like modified spikes.
  'chungkingosaurus-jiangbeiensis': { arrangement: 'paired', plates: [...row([20, 31, 42, 53], [6, 7, 9, 10], 'tall', 7), ...row([64, 75, 86, 96], [12, 13, 12, 10], 'tall', 7)], tailPairs: 3, tailLen: 16 },
  // Paired, flattened, roughly triangular plates and a big spine at the shoulder.
  'yingshanosaurus-jichuanensis': { arrangement: 'paired', plates: row([22, 34, 46, 58, 70, 82, 94], [7, 9, 11, 12, 12, 11, 9], 'tall', 8), shoulder: { len: 24, kind: 'spine' }, tailPairs: 2, tailLen: 18 },
  // A very long neck lined with small, triangular, hooked plates in two rows, and spikes over the
  // hips (the hips aren't known; spikes as in its relative Dacentrurus).
  'miragaia-longicollum': { arrangement: 'paired', plates: [...row([16, 24, 32, 40, 48], [5, 6, 6, 7, 8], 'tall', 6), ...row([60, 72, 84, 95], [9, 11, 13, 13], 'spike', 5)], tailPairs: 2, tailLen: 20 },
  // Oblong plates that probably lay flat on the back rather than standing up, unlike any other
  // stegosaur: drawn as an armoured back below.
});

export function stegoShapes(s: StegoSpec): Shape[] {
  const out: Shape[] = [];
  // Spikes from the body's edge, drawn under it.
  const under: Shape[] = [];
  // The armour seen from above, on the neck, body and base of the tail (not the head or the tail's
  // end and its spikes), with the line of the back.
  out.push({ d: 'M45 6 Q50 3 55 6 L57 30 Q77 40 79 70 Q77 98 60 108 L54.5 139 L45.5 139 L40 108 Q23 98 21 70 Q23 40 43 30 Z', fill: SKIN });
  out.push({ d: 'M48.5 8 L51.5 8 L51.5 138 L48.5 138 Z', fill: '#5F503B', line: 0 });
  if (s.shoulder) {
    for (const side of [-1, 1]) {
      // From the shoulder, on the body's edge.
      const x = 50 + side * (edgeX(STEGO_EDGE, 46) - 50.8);
      if (s.shoulder.kind === 'spine') under.push(edgeSpike(x, 43, 49, side, x + side * s.shoulder.len, 43 - s.shoulder.len * 0.55));
      else out.push({ d: `M${x} 36 Q${x + side * s.shoulder.len} ${30} ${x + side * s.shoulder.len * 0.9} ${48} Q${x + side * 8} 52 ${x} 50 Z`, fill: PLATE });
    }
  }
  // The plates or spikes carry on down the base of the tail, getting smaller.
  const last = s.plates[s.plates.length - 1]!;
  const tailBase = [0.75, 0.55, 0.4].map((k, j) => ({ ...last, y: Math.max(last.y + 10, 104) + j * 11, len: last.len * k }));
  [...s.plates, ...tailBase].forEach((p, i) => {
    const sides = s.arrangement === 'paired' ? [-1, 1] : [i % 2 ? 1 : -1];
    for (const side of sides) {
      const x = 50 + side * (s.arrangement === 'paired' ? 3 : 1);
      // Drawn half as large again as the numbers above, to fill the card.
      const tip = x + side * p.len * 1.5;
      const h = (p.wd * 1.25) / 2;
      const y = p.y + (s.arrangement === 'alternate' && side > 0 ? 4 : 0);
      const tall = p.len * 1.5;
      if (p.kind === 'spike') out.push(...spike(x, y - h, y + h, side, tip, y + h * 0.4));
      else out.push({ d: plateD(x, y, side, tall, tall * (p.kind === 'plate' ? 0.9 : p.kind === 'low' ? 1.6 : 0.7)), fill: PLATE });
    }
  });
  return [...under, ...out];
}

// ---- Ankylosaurs and their early relatives ----

export type AnkySpec = {
  // Broad, low body (ankylosaurids, most nodosaurids) or narrower (early forms).
  body: 'wide' | 'narrow';
  // Bands of fused armour over the neck (half-rings), and how many plates on each.
  rings: number;
  ringPlates?: number;
  // Rows of osteoderms on the back: how many across, and their keels (tall points, low ridges,
  // or flat).
  across: number;
  keel: 'tall' | 'low' | 'flat';
  // Spikes along the sides (pairs) and their length.
  flank: number;
  flankLen: number;
  // Big spikes at the shoulders: long, forked (two-pronged, pointing forward), or flat blades.
  shoulder?: { n: number; len: number; kind: 'long' | 'forked' | 'blade' };
  // A shield of small fused osteoderms over the hips.
  hipShield?: boolean;
  // Big spikes over the hips (pairs) and their length.
  hipSpikes?: { n: number; len: number };
  // Spikes radiating out of the last neck half-ring, fanning forward and out (Spicomellus).
  collar?: { n: number; len: number };
  // The end of the tail.
  tail: 'club' | 'spikes' | 'macuahuitl' | 'plain';
  // Along the sides of the base of the tail: flat triangular plates (nodosaurs, polacanthids,
  // parankylosaurs), small pointed osteoderms (ankylosaurids) or nothing. By default, triangles for
  // animals without a club and small points for those with one.
  tailSide?: 'triangles' | 'small' | 'none';
};

const ANKY: AnkySpec = { body: 'wide', rings: 2, ringPlates: 6, across: 7, keel: 'low', flank: 7, flankLen: 6, tail: 'club' };

export const ANKYS: Record<string, AnkySpec> = {
  // ---- Ankylosaurids: neck half-rings, rows of osteoderms, a tail club ----
  // Small, flat, closely packed osteoderms, two half-rings, small side spikes.
  'ankylosaurus-magniventris': { ...ANKY, across: 8, keel: 'flat', flank: 6, flankLen: 5 },
  // Keeled osteoderms in bands across the back, and two neck half-rings.
  'euoplocephalus-tutus': { ...ANKY, keel: 'tall' },
  // Borealopelta, preserved in three dimensions with its armour in place: a big pair of spines at
  // each shoulder, plates on the neck rings, rows of keeled plates down the back, and no club.
  'borealopelta-markmitchelli': { body: 'wide', rings: 2, ringPlates: 4, across: 6, keel: 'low', flank: 6, flankLen: 6, shoulder: { n: 2, len: 24, kind: 'long' }, tail: 'plain' },
  // Two half-rings of keeled rectangular plates, parallel rows of smaller keeled oval osteoderms, and
  // moderately long, flat, recurved spikes along the sides; no hip shield.
  'pinacosaurus-grangeri': { ...ANKY, body: 'narrow', across: 6, keel: 'low', flank: 7, flankLen: 9 },
  // Two half-rings whose joins are hidden under extra plates, and keeled osteoderms on the body.
  'saichania-chulsanensis': { ...ANKY, keel: 'tall', ringPlates: 7, flank: 6, flankLen: 6 },
  // Armour preserved in place: keeled osteoderms, and tall pointed ones along the sides.
  'zuul-crurivastator': { ...ANKY, keel: 'tall', flank: 7, flankLen: 9 },
  // Armour preserved in place, close to Euoplocephalus: rows of keeled osteoderms.
  'scolosaurus-cutleri': { ...ANKY, keel: 'tall', ringPlates: 6 },
  // Two half-rings of six segments each, keeled osteoderms and flat oval ones.
  'shamosaurus-scutatus': { ...ANKY, ringPlates: 6, keel: 'low', flank: 5, flankLen: 5 },
  // Known from a nearly complete young skeleton: a neck half-ring of four fused segments and big,
  // flat, squarish plates at the shoulders.
  'chuanqilong-chaoyangensis': { ...ANKY, body: 'narrow', rings: 1, ringPlates: 4, across: 6, keel: 'low', flank: 4, flankLen: 4, shoulder: { n: 1, len: 7, kind: 'blade' } },
  // Almost no armour on the body: a few small plates near the neck and shoulders.
  'liaoningosaurus-paradoxus': { body: 'narrow', rings: 0, across: 0, keel: 'flat', flank: 0, flankLen: 0, shoulder: { n: 2, len: 5, kind: 'blade' }, tail: 'plain', tailSide: 'none' },
  // A hip shield of low-peaked polygonal osteoderms, a big short spike at the shoulder and hollow,
  // cap-like osteoderms across the back.
  // (Its skull and tail end aren't known, and it may be an early nodosaurid instead; the base of the
  // tail had flat triangular osteoderms.)
  'aletopelta-coombsi': { ...ANKY, keel: 'low', hipShield: true, flank: 5, flankLen: 5, shoulder: { n: 1, len: 10, kind: 'long' }, tail: 'plain' },
  // ---- Nodosaurids and polacanthids: no club ----
  // Three half-rings of keeled plates, sharp spikes along the sides and four big spikes jutting from
  // each shoulder.
  'edmontonia-rugosidens': { body: 'wide', rings: 3, ringPlates: 4, across: 6, keel: 'low', flank: 7, flankLen: 6, shoulder: { n: 3, len: 15, kind: 'long' }, tail: 'plain' },
  // Regularly shaped plates on the neck and body, but no prominent spikes anywhere.
  'panoplosaurus-mirus': { body: 'wide', rings: 2, ringPlates: 4, across: 7, keel: 'low', flank: 6, flankLen: 2.5, tail: 'plain' },
  // Rows of conical scutes set among small ossicles, a hip shield, and big spines along the sides of
  // the neck, largest at the shoulders.
  'sauropelta-edwardsorum': { body: 'wide', rings: 2, ringPlates: 2, across: 6, keel: 'tall', flank: 5, flankLen: 7, shoulder: { n: 3, len: 17, kind: 'long' }, hipShield: true, tail: 'plain' },
  // Big shoulder spines, blade-like spikes along the sides and a hip shield.
  'gastonia-burgei': { body: 'wide', rings: 2, ringPlates: 4, across: 5, keel: 'tall', flank: 6, flankLen: 9, shoulder: { n: 3, len: 18, kind: 'long' }, hipShield: true, tail: 'plain' },
  // A hip shield with four rows of bigger keeled osteoderms each side among small ones, and spikes.
  'polacanthus-foxii': { body: 'wide', rings: 2, ringPlates: 4, across: 5, keel: 'tall', flank: 6, flankLen: 9, shoulder: { n: 2, len: 16, kind: 'long' }, hipShield: true, tail: 'plain' },
  // Shoulder and back spines like Polacanthus's, but no hip shield.
  'hoplitosaurus-marshi': { body: 'wide', rings: 2, ringPlates: 4, across: 5, keel: 'tall', flank: 6, flankLen: 9, shoulder: { n: 2, len: 16, kind: 'long' }, tail: 'plain' },
  // Long sharp spines along the sides, a hip shield of tiny ossicles and a triangular neck spine.
  'mymoorapelta-maysi': { body: 'narrow', rings: 1, ringPlates: 4, across: 5, keel: 'tall', flank: 6, flankLen: 9, shoulder: { n: 1, len: 12, kind: 'long' }, hipShield: true, tail: 'plain' },
  // An odd plate on the midline of the first neck half-ring, long cone-shaped spines at the
  // shoulders and along the sides, and a shield over the hips.
  'gargoyleosaurus-parkpinorum': { body: 'narrow', rings: 2, ringPlates: 5, across: 5, keel: 'tall', flank: 6, flankLen: 8, shoulder: { n: 2, len: 14, kind: 'long' }, hipShield: true, tail: 'plain' },
  // The most complete European ankylosaur: a hip shield, rows of osteoderms, short side spikes.
  'europelta-carbonensis': { body: 'wide', rings: 2, ringPlates: 4, across: 6, keel: 'low', flank: 6, flankLen: 5, hipShield: true, tail: 'plain' },
  // Hundreds of osteoderms, close to Europelta, but with no single fused shield over the hips: four
  // big keeled osteoderms run down the middle of the hips instead (Ősi & Pereda-Suberbiola 2017).
  'hungarosaurus-tormai': { body: 'wide', rings: 2, ringPlates: 4, across: 6, keel: 'tall', flank: 6, flankLen: 6, tail: 'plain' },
  // Bands across the body: narrow ones over the ribs between wider ones covered in regular nodules.
  'nodosaurus-textilis': { body: 'wide', rings: 2, ringPlates: 4, across: 8, keel: 'flat', flank: 0, flankLen: 0, tail: 'plain' },
  // ---- Parankylosaurs and the earliest thyreophorans ----
  // Small keeled scutes in parallel rows, one ring round the neck, no hip shield.
  'kunbarrasaurus-ieversi': { body: 'narrow', rings: 1, ringPlates: 4, across: 5, keel: 'low', flank: 5, flankLen: 4, tail: 'plain' },
  // Few osteoderms on the body: oval, keeled scutes, and no neck half-rings found.
  'stegouros-elengassen': { body: 'narrow', rings: 0, across: 4, keel: 'low', flank: 0, flankLen: 0, tail: 'plain' },
  // Collars of fused plates round the neck, each with a ridged plate on the midline between a pair of
  // three-pointed arrays, then long rows of keeled oval scutes down the back and tail (Norman 2020).
  'scelidosaurus-harrisonii': { body: 'narrow', rings: 2, ringPlates: 3, across: 6, keel: 'tall', flank: 0, flankLen: 0, tail: 'plain', tailSide: 'none' },
  // Hundreds of small keeled scutes in rows.
  'scutellosaurus-lawleri': { body: 'narrow', rings: 0, across: 4, keel: 'low', flank: 0, flankLen: 0, tail: 'plain', tailSide: 'none' },
  // A stegosaur with oblong plates that probably lay flat on its back, like a nodosaur's.
  'thyreosaurus-atlasicus': { body: 'narrow', rings: 0, across: 4, keel: 'flat', flank: 0, flankLen: 0, tail: 'plain', tailSide: 'none' },
  // A bony collar round the neck with very long spikes radiating out (up to 87 cm), spikes fused to
  // the ribs, a shield over the hips and a big spike jutting out above each hip (Maidment et al. 2025).
  'spicomellus-afer': { body: 'narrow', rings: 2, ringPlates: 4, collar: { n: 6, len: 13 }, across: 5, keel: 'tall', flank: 5, flankLen: 6, shoulder: { n: 4, len: 22, kind: 'long' }, hipShield: true, hipSpikes: { n: 1, len: 20 }, tail: 'plain', tailSide: 'small' },
};

export function ankyShapes(s: AnkySpec): Shape[] {
  const out: Shape[] = [];
  // Spikes from the body's edge, drawn under it.
  const under: Shape[] = [];
  const rx = s.body === 'wide' ? 40 : 30;
  // Just the armour, seen from above: neck and body, without the head or tail.
  out.push({ d: `M36 12 Q50 8 64 12 L66 24 Q${50 + rx} 30 ${50 + rx} 66 Q${50 + rx} 100 58 112 L54 139 L46 139 L42 112 Q${50 - rx} 100 ${50 - rx} 66 Q${50 - rx} 30 34 24 Z`, fill: SKIN });
  // Neck half-rings: bands of fused plates.
  for (let i = 0; i < s.rings; i++) {
    const y = 16 + i * 9;
    if (s.collar && i === s.rings - 1) {
      // Drawn first, so their bases tuck under the collar.
      const w = 16 + i * 3;
      for (let j = 0; j < s.collar.n; j++) {
        const bx = 50 - w + (2 * w * (j + 0.5)) / s.collar.n;
        const by = y + 1;
        const dx = bx - 50;
        const dy = -9;
        const k = Math.hypot(dx, dy);
        const [ux, uy] = [dx / k, dy / k];
        // Longest at the sides of the collar.
        const L = s.collar.len * (0.5 + 0.5 * Math.abs(dx) / w);
        const [px, py] = [-uy * 2.4, ux * 2.4];
        const [tx, ty] = [bx + ux * L, by + uy * L];
        out.push({ d: `M${f(bx + px)} ${f(by + py)} Q${f(bx + px * 0.4 + ux * L * 0.3)} ${f(by + py * 0.4 + uy * L * 0.3)} ${f(tx)} ${f(ty)} Q${f(bx - px * 0.4 + ux * L * 0.3)} ${f(by - py * 0.4 + uy * L * 0.3)} ${f(bx - px)} ${f(by - py)} Z`, fill: SPIKE });
      }
    }
    out.push({ d: `M${50 - 16 - i * 3} ${y} Q50 ${y - 4} ${50 + 16 + i * 3} ${y} L${50 + 16 + i * 3} ${y + 6} Q50 ${y + 2} ${50 - 16 - i * 3} ${y + 6} Z`, fill: BONE, stroke: SOFT, line: 0.6 });
    const n = s.ringPlates ?? 4;
    for (let j = 0; j < n; j++) {
      const x = 50 - (16 + i * 3) + ((32 + i * 6) * (j + 0.5)) / n;
      out.push(...osteoderm(x, y + 2, 2.6, 2, SPIKE));
      // The collar's own plates carry spikes too.
      if (s.collar && i === s.rings - 1) out.push({ d: `M${f(x - 1.4)} ${f(y + 2.5)} L${f(x)} ${f(y - 3.5)} L${f(x + 1.4)} ${f(y + 2.5)} Z`, fill: SPIKE });
    }
  }
  // Shoulder spikes.
  if (s.shoulder)
    for (let k = 0; k < s.shoulder.n; k++)
      for (const side of [-1, 1]) {
        const y = 30 + k * 8;
        const L = s.shoulder.len;
        // On the body's edge at this height.
        const ex = 50 + side * (edgeX(ankyEdge(rx), y + 2) - 50.8);
        if (s.shoulder.kind === 'forked') {
          under.push(edgeSpike(ex, y - 2, y + 3, side, ex + side * L, y - L * 0.8));
          under.push(edgeSpike(ex, y + 2, y + 7, side, ex + side * L * 1.05, y - L * 0.2));
        } else if (s.shoulder.kind === 'blade') under.push(edgeSpike(ex, y - 3, y + 6, side, ex + side * L, y - L * 0.25));
        else under.push(edgeSpike(ex, y - 2, y + 4, side, ex + side * L, y - L * 0.35));
      }
  // Rows of osteoderms down the back.
  const rows = s.body === 'wide' ? 8 : 9;
  for (let r = 0; r < rows; r++) {
    const y = 38 + r * 8;
    const width = Math.max(2, edgeX(ankyEdge(rx), y) - 50 - 6);
    // As many across as fit where the body narrows.
    const across = Math.min(s.across, Math.floor((2 * width) / 6.5));
    for (let c = 0; c < across; c++) {
      const x = 50 - width + ((2 * width) * (c + 0.5)) / across;
      if (s.hipShield && y > 74 && y < 100) continue;
      const rr = s.keel === 'flat' ? 2.4 : 3.2;
      out.push(...osteoderm(x, y, rr * 1.15, rr));
      if (s.keel !== 'flat') out.push({ d: `M${f(x)} ${f(y - rr * 0.8)} L${f(x)} ${f(y + rr * 0.8)}`, fill: 'none', line: s.keel === 'tall' ? 1.4 : 0.8 });
      if (s.keel === 'tall') out.push({ d: `M${f(x - 1.2)} ${f(y)} L${f(x)} ${f(y - 4)} L${f(x + 1.2)} ${f(y)} Z`, fill: SPIKE });
    }
  }
  // A shield of small fused osteoderms over the hips.
  if (s.hipShield) {
    out.push({ d: ell(50, 88, rx * 0.8, 13), fill: '#8A7454' });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) out.push(...osteoderm(50 - rx * 0.62 + c * rx * 0.2 + (r % 2 ? rx * 0.1 : 0), 79 + r * 6, 1.6, 1.6, SPIKE));
  }
  // Big spikes over the hips.
  if (s.hipSpikes)
    for (let k = 0; k < s.hipSpikes.n; k++)
      for (const side of [-1, 1]) {
        // Jutting out from the body's edge above the hips.
        const y = 88 + k * 8;
        const x = 50 + side * (edgeX(ankyEdge(rx), y) - 50.8);
        under.push(edgeSpike(x, y - 3, y + 3, side, x + side * s.hipSpikes.len, y - s.hipSpikes.len * 0.3));
      }
  // Spikes along the sides.
  for (let i = 0; i < s.flank; i++) {
    const y = 44 + (i * 56) / Math.max(1, s.flank);
    const w = edgeX(ankyEdge(rx), y + 0.25) - 50;
    for (const side of [-1, 1]) {
      const x = 50 + side * (w - 0.8);
      under.push(edgeSpike(x, y - 2.5, y + 3, side, x + side * s.flankLen, y + 1.5));
    }
  }
  // The base of the tail: rows of osteoderms down the top, and plates or points along the sides.
  const tailSide = s.tailSide ?? (s.tail === 'plain' ? 'triangles' : 'small');
  [116, 125, 134].forEach((y, k) => {
    const w = edgeX(ankyEdge(rx), y) - 50;
    if (s.across > 0)
      for (const side of [-1, 1]) {
        const rr = 2.3 - k * 0.3;
        out.push(...osteoderm(50 + side * w * 0.42, y, rr * 1.15, rr));
        if (s.keel !== 'flat') out.push({ d: `M${f(50 + side * w * 0.42)} ${f(y - rr * 0.8)} L${f(50 + side * w * 0.42)} ${f(y + rr * 0.8)}`, fill: 'none', line: 0.8 });
      }
    if (tailSide === 'none') return;
    for (const side of [-1, 1]) {
      const x = 50 + side * (w - 0.6);
      if (tailSide === 'triangles') under.push(edgeSpike(x, y - 3.5, y + 2.5, side, x + side * (7 - k * 1.5), y + 4));
      else under.push(edgeSpike(x, y - 2, y + 2, side, x + side * (3.5 - k * 0.6), y + 2.5));
    }
  });
  return [...under, ...out];
}

// The plain armour of each group, for animals not yet drawn individually.
const STEGO_PLAIN: StegoSpec = { arrangement: 'alternate', plates: row([18, 29, 41, 54, 67, 80, 93], [9, 13, 17, 19, 18, 14, 10], 'plate'), tailPairs: 2, tailLen: 20 };
const ANKY_PLAIN: AnkySpec = { ...ANKY };

// Other animals with bony plates in their skin (pareiasaurs, plagiosaurs, Placodus): rows of keeled
// osteoderms set in the skin, with short spikes along the sides.
export function plainOsteoderms(): Shape[] {
  const out: Shape[] = [{ d: 'M26 4 L74 4 Q92 4 92 22 L92 118 Q92 136 74 136 L26 136 Q8 136 8 118 L8 22 Q8 4 26 4 Z', fill: SKIN }];
  for (let r = 0; r < 7; r++) {
    for (const side of [-1, 1]) out.unshift(edgeSpike(50 + side * 41.5, 13 + r * 18, 20 + r * 18, side, 50 + side * 50, 18 + r * 18, '#B9A27A'));
    for (let c = 0; c < 4; c++) {
      const x = 22 + c * 19 + (r % 2 ? 9 : 0) - (r % 2 && c === 3 ? 76 : 0);
      const y = 16 + r * 18;
      out.push(...osteoderm(x, y, 7.5, 6.5));
      out.push({ d: `M${x} ${y - 5} L${x} ${y + 5}`, fill: 'none', line: 1.2 });
    }
  }
  return out;
}

// Animals known from too little to draw their own armour use their closest well-known relative's.
export const THYREO_STAND_INS: Record<string, string> = {
  // Stegosaurs
  'dacentrurus-armatus': 'miragaia-longicollum', // its closest relative
  'loricatosaurus-priscus': 'miragaia-longicollum', // a dacentrurine; its "shoulder spine" is a tail spike
  'alcovasaurus-longispinus': 'miragaia-longicollum', // known from its tail; a dacentrurine
  'adratiklit-boulahfa': 'miragaia-longicollum', // a few vertebrae and an arm bone; closest to Dacentrurus and Miragaia
  'baiyinosaurus-baojiensis': 'huayangosaurus-taibaii', // no armour found; an early stegosaur
  'bashanosaurus-primitivus': 'huayangosaurus-taibaii', // a few plates and a spine; an early stegosaur
  'chialingosaurus-kuani': 'tuojiangosaurus-multispinus', // small, spike-like plates; from the same rocks
  'paranthodon-africanus': 'tuojiangosaurus-multispinus', // part of a skull; Tuojiangosaurus's closest relative
  'jiangjunosaurus-junggarensis': 'stegosaurus-stenops', // a neck with two neck plates; one of a group of Chinese stegosaurines
  'yanbeilong-ultimus': 'stegosaurus-stenops', // vertebrae and hips; closest to Stegosaurus and Wuerhosaurus
  // Ankylosaurids
  'anodontosaurus-lambei': 'euoplocephalus-tutus',
  'ahshislepelta-minor': 'euoplocephalus-tutus', // osteoderms like Euoplocephalus's
  'ziapelta-sanjuanensis': 'euoplocephalus-tutus', // a skull and neck half-ring
  'dyoplosaurus-acutosquameus': 'scolosaurus-cutleri',
  'oohkotokia-horneri': 'scolosaurus-cutleri', // perhaps the same animal
  'akainacephalus-johnsoni': 'saichania-chulsanensis', // close to the Asian ankylosaurines
  'nodocephalosaurus-kirtlandensis': 'saichania-chulsanensis',
  'tarchia-tumanovae': 'saichania-chulsanensis',
  'zaraapelta-nomadis': 'saichania-chulsanensis', // a skull
  'minotaurasaurus-ramachandrani': 'saichania-chulsanensis', // skulls and a neck half-ring
  'talarurus-plicatospineus': 'pinacosaurus-grangeri',
  'jinyunpelta-sinensis': 'pinacosaurus-grangeri', // its body armour isn't described
  'crichtonpelta-benxiensis': 'pinacosaurus-grangeri',
  'gobisaurus-domoculus': 'shamosaurus-scutatus', // its closest relative
  'tsagantegia-longicranialis': 'shamosaurus-scutatus', // a skull
  'tianchisaurus-nedegoapeferima': 'shamosaurus-scutatus',
  'cedarpelta-bilbeyhallorum': 'shamosaurus-scutatus',
  // Nodosaurids and polacanthids
  'denversaurus-schlessmani': 'edmontonia-rugosidens', // a skull and osteoderms
  'animantarx-ramaljonesi': 'sauropelta-edwardsorum',
  'pawpawsaurus-campbelli': 'sauropelta-edwardsorum', // a skull
  'silvisaurus-condrayi': 'sauropelta-edwardsorum',
  'texasetes-pleurohalio': 'sauropelta-edwardsorum',
  'tatankacephalus-cooneyorum': 'sauropelta-edwardsorum', // from the same rocks
  'hylaeosaurus-armatus': 'gastonia-burgei', // three long shoulder spines, like Gastonia's
  'peloroplites-cedrimontanus': 'gastonia-burgei', // polacanthine spines
  'taohelong-jinchengensis': 'gastonia-burgei', // part of a hip shield
  'dongyangopelta-yangyanensis': 'gastonia-burgei', // a hip shield and triangular side plates
  'sauroplites-scutiger': 'gastonia-burgei', // a hip shield of rosettes
  'vectipelta-barretti': 'polacanthus-foxii', // from the same rocks
  'invictarx-zephyri': 'europelta-carbonensis', // a hip shield of even polygons
  'glyptodontopelta-mimus': 'europelta-carbonensis', // osteoderms of a hip shield
  'acantholipan-gonzalezi': 'europelta-carbonensis',
  'stegopelta-landerensis': 'europelta-carbonensis',
  'zhejiangosaurus-lishuiensis': 'europelta-carbonensis', // hips
  'anoplosaurus-curtonotus': 'europelta-carbonensis', // no armour found
  'niobrarasaurus-coleii': 'borealopelta-markmitchelli', // a nodosaurine
  'hierosaurus-sternbergii': 'borealopelta-markmitchelli', // osteoderms; a nodosaurine
  'dracopelta-zbyszewskii': 'gargoyleosaurus-parkpinorum', // an early ankylosaur from the Late Jurassic
  'sarcolestes-leedsi': 'gargoyleosaurus-parkpinorum', // a jaw; one of the earliest ankylosaurs
  // Parankylosaurs
  'antarctopelta-oliveroi': 'stegouros-elengassen',
  'patagopelta-cristata': 'kunbarrasaurus-ieversi', // a crested neck half-ring
};

// ---- Which drawing a species uses ----
// thyreo: whether the animal is an ankylosaur or early relative (they get the ankylosaur's body).
export const thyreoShapes = (id: string | undefined, kind?: 'plates' | 'osteoderms', thyreo = false): Shape[] | null => {
  if (id && THYREO_STAND_INS[id]) id = THYREO_STAND_INS[id];
  if (id && STEGOS[id]) return stegoShapes(STEGOS[id]!);
  if (id && ANKYS[id]) return ankyShapes(ANKYS[id]!);
  if (kind === 'plates') return stegoShapes(STEGO_PLAIN);
  if (kind === 'osteoderms') return thyreo ? ankyShapes(ANKY_PLAIN) : plainOsteoderms();
  return null;
};
