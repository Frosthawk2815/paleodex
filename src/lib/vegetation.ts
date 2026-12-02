// How green the land is drawn on the globe, following plants' spread onto land.
// - Before about 470 million years ago: bare ground. Land had only microbial crusts; the oldest
//   spores of land plants are Middle Ordovician (Rubinstein et al. 2010, about 473 Ma).
// - 470 to 385 million years ago: small plants spread from damp ground (Cooksonia about 430 Ma,
//   the Rhynie chert 407 Ma), so the land greens gradually.
// - From about 385 million years ago (the first forests, Gilboa): green for low plants such as ferns,
//   horsetails and mosses. Grass was rare until after the end-Cretaceous extinction (66 Ma), and
//   grass-dominated land spread from the Oligocene and Miocene (Strömberg 2011), so the green only
//   means grassland from the Miocene (23 Ma) on.
export const BARE_GROUND = '#B5A487';
export const LOW_PLANTS = '#9DBF7A';
const FIRST_LAND_PLANTS_MA = 470;
const GREEN_LAND_MA = 385;
export const GRASS_SPREAD_MA = 66;
export const GRASSLANDS_MA = 23;

const mix = (a: string, b: string, f: number) => {
  const c = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * f).toString(16).padStart(2, '0')).join('')}`;
};

export function landColourAt(timeMa: number): string {
  if (timeMa >= FIRST_LAND_PLANTS_MA) return BARE_GROUND;
  if (timeMa <= GREEN_LAND_MA) return LOW_PLANTS;
  return mix(BARE_GROUND, LOW_PLANTS, (FIRST_LAND_PLANTS_MA - timeMa) / (FIRST_LAND_PLANTS_MA - GREEN_LAND_MA));
}

// A line under the globe saying what the land colour means at this time (English; the caller translates).
export function landCoverNote(timeMa: number): string {
  if (timeMa >= FIRST_LAND_PLANTS_MA) return 'Bare ground · no land plants yet';
  if (timeMa > GREEN_LAND_MA) return 'Early land plants, mostly on damp ground';
  if (timeMa > GRASS_SPREAD_MA) return 'Green: ferns, mosses and other low plants · no grasslands yet';
  if (timeMa > GRASSLANDS_MA) return 'Green: low plants · grasses spreading';
  return 'Green: grass and other low plants';
}
