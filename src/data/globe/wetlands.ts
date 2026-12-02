// Great wetlands and lakes the elevation maps miss, drawn by hand in present-day coordinates on the
// plate they sit on, and moved with it. Outlines are approximate. (Today's wetlands come from the
// RESOLVE ecoregions instead: wetlands-present.json.)
//
// The Pebas mega-wetland of western Amazonia (Hoorn et al. 2010, "The development of the Amazonian
// mega-wetland", in Amazonia: Landscape and Species Evolution; Hoorn et al. 2022 review). Bounded by
// the Andean foreland to the west, the Purus and Vaupés arches to the east, the Llanos basin to the
// north and the Acre and Ucayali basins to the south.
// - About 23 to 16 million years ago: a precursor of rivers and lakes.
// - About 16 to 11.3 million years ago: the Pebas phase, lakes and swamps over 1 to 1.5 million km²,
//   at times linked to the Caribbean through the Llanos basin (how salty it became is contested).
// - About 11.3 to 7 million years ago: the Acre phase, a smaller river and tidal wetland in the south-west.
export type Wetland = { name: string; plate: number; fromMa: number; toMa: number; ring: [number, number][] };

// Rings run clockwise in longitude/latitude (north edge eastwards first), as the globe's land does.
export const WETLANDS: Wetland[] = [
  {
    name: 'Pebas wetland (early)',
    plate: 201,
    fromMa: 23,
    toMa: 16,
    ring: [
      [-76.5, -1.5], [-74, 0], [-70, -0.5], [-66, -2], [-64, -3.5], [-65, -5.5],
      [-68, -7], [-72, -8], [-75, -6.5], [-77, -3.5],
    ],
  },
  {
    name: 'Pebas wetland',
    plate: 201,
    fromMa: 16,
    toMa: 11.3,
    ring: [
      [-76.5, -1], [-75.5, 0.5], [-74, 2], [-73, 4], [-72.5, 6.5], [-70.5, 7], [-69.5, 5.5],
      [-70.5, 3], [-70, 1], [-67.5, -0.5], [-65, -1.8], [-63, -3], [-63.5, -5.5], [-65.5, -7.5],
      [-67.5, -9], [-70, -10], [-72, -10.5], [-74, -9], [-75.2, -7], [-76.5, -5], [-77.2, -3],
    ],
  },
  {
    name: 'Acre wetland',
    plate: 201,
    fromMa: 11.3,
    toMa: 7,
    ring: [
      [-73, -4], [-69, -3.5], [-65, -4], [-62.5, -5], [-63.5, -7.5], [-66, -9.5], [-69, -10.5],
      [-72, -10], [-74, -8], [-74.5, -5.5],
    ],
  },
  // About 11.6 million years ago the Pannonian Basin was cut off from the Paratethys Sea and became Lake Pannon, brackish at first, then fresher. At its largest, about 10 to 9.5 million years ago, it covered about 230,000 to 290,000 km² and was up to about 1,000 m deep.
  { name: 'Lake Pannon', plate: 308, fromMa: 11.6, toMa: 8, ring: [[16.8, 48.5], [19, 48.4], [21.5, 48.3], [22.6, 47.6], [24.5, 47.0], [24.6, 46.0], [22.5, 44.9], [21.2, 44.4], [19.5, 44.6], [17.6, 45.3], [16.2, 46.2], [16.3, 47.5]] },
  // Rivers from the Alps and Carpathians filled Lake Pannon from the north-west with sediment, so it shrank south-eastwards; its last remnants were gone by the end of the Pliocene or later.
  { name: 'Lake Pannon (shrinking)', plate: 308, fromMa: 8, toMa: 5, ring: [[18.5, 46.6], [21, 46.8], [21.8, 45.6], [20.5, 44.9], [18.5, 45], [17.5, 45.6]] },
  // An ice-age lake in Utah, about 30,000 to 13,000 years ago, over 50,000 km² at its highest. About 18,000 years ago it overflowed at Red Rock Pass and lost much of its water in the Bonneville flood. Great Salt Lake is what is left.
  { name: 'Lake Bonneville', plate: 132, fromMa: 0.03, toMa: 0.013, ring: [[-113.99, 41.92], [-112.46, 41.83], [-111.92, 41.2], [-111.83, 40.3], [-112.01, 39.4], [-112.64, 38.86], [-113.18, 38.68], [-113.54, 39.4], [-113.9, 39.85], [-113.9, 40.75], [-114.08, 41.38]] },
  // An ice-age lake in Nevada, highest near the end of the last ice age, about ten times larger than the lakes left today; Pyramid and Walker lakes are its remnants.
  { name: 'Lake Lahontan', plate: 131, fromMa: 0.025, toMa: 0.012, ring: [[-119.59, 40.84], [-118.59, 41.11], [-117.78, 40.7], [-117.98, 40.03], [-118.52, 39.36], [-118.85, 39.09], [-119.26, 39.5], [-119.52, 40.17]] },
  // A lake in western Montana dammed by ice, which burst again and again in the Missoula floods.
  { name: 'Glacial Lake Missoula', plate: 124, fromMa: 0.02, toMa: 0.014, ring: [[-115.11, 47.73], [-114.28, 47.66], [-113.74, 47.05], [-113.97, 46.59], [-114.43, 46.74], [-114.73, 47.2], [-115.34, 47.43]] },
  // A huge meltwater lake in front of the shrinking ice sheet, about 13,000 to 8,200 years ago. Its size changed constantly as the ice retreated and outlets opened; estimates of its largest extent range from 440,000 km² to far more. Its final draining, about 8,200 years ago, may have caused a brief cold snap (contested).
  { name: 'Lake Agassiz', plate: 101, fromMa: 0.013, toMa: 0.0082, ring: [[-101.5, 53.5], [-98, 55], [-94, 54], [-90, 51.5], [-89, 49.5], [-92, 48.8], [-94.5, 48.6], [-95.8, 47], [-96.6, 45.6], [-97.2, 46.2], [-97.5, 48.5], [-99, 49.5], [-100.5, 51], [-102, 52.5]] },
  // In the Green Sahara (African Humid Period), Lake Chad swelled to about 361,000 km² and up to 160 m deep.
  { name: 'Lake Mega-Chad', plate: 715, fromMa: 0.0115, toMa: 0.0055, ring: [[15.55, 19.06], [18.7, 18.16], [19.15, 16.36], [18.25, 14.11], [16.9, 12.31], [14.65, 11.41], [13.12, 12.76], [13.3, 14.56], [14.2, 16.81]] },
];
