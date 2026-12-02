// Great wetlands the elevation maps miss, drawn by hand in present-day coordinates on the plate they
// sit on, and moved with it. Outlines are approximate.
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
];
