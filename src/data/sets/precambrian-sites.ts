// Fossil sites and other records of Precambrian life, from the oldest minerals to the Ediacaran biota.
// Checked against Wikipedia and its sources, December 2026.
//
// Where it formed: from 1,800 million years ago on, the position at the time comes from the Cao et
// al. (2024) plate model (the model the globe uses then), so the marker sits on the right continent.
// Older sites can't be placed (the globe is an illustration), so like the continents drawn then,
// their past marker is where the model puts them 1.8 billion years ago (Jack Hills, in the Hadean,
// has no crust drawn under it). Past markers use plate 0, so they are not moved again.

import type { HistoryEvent } from '@/data/events';
import { formation } from '@/data/sets/formation';
import type { DataSet } from '@/data/sets/types';

type Spec = Parameters<typeof formation>[0];

// A formation whose past marker is at `past` [lon, lat] (default: where it is today).
function deepSite(f: Spec, past?: [number, number]): HistoryEvent {
  const e = formation(f);
  const [lon, lat] = past ?? [f.lon, f.lat];
  e.points[0] = { ...e.points[0]!, lon, lat, plate: 0 };
  return e;
}

export const PRECAMBRIAN_SITES: DataSet = {
  events: [
    deepSite({
      id: 'jack-hills', title: 'Jack Hills zircons', short: 'Jack Hills',
      dateText: 'Zircons up to about 4.4 billion years old (Hadean)', placeText: 'Jack Hills, Mid West, Western Australia',
      lon: 117.15, lat: -26.12, plate: 0, fromMa: 4404, toMa: 4000, jumpMa: 4100, icon: 'pickaxe', zoom: 3,
      summary: [
        'Tiny zircon crystals, washed into a much younger sandstone, are the oldest known pieces of Earth: the oldest formed about 4.404 billion years ago. Their chemistry suggests there was already liquid water and some continental crust in the Hadean.',
        'Graphite inside one 4.1-billion-year-old zircon has carbon isotopes like those made by living things, so it has been put forward as the oldest trace of life (contested): the carbon could also have formed without life.',
      ],
      facts: [
        { label: 'Oldest zircon', value: 'About 4.404 billion years old' },
        { label: 'Possible life', value: 'Graphite in a 4.1-billion-year-old zircon (contested)' },
        { label: 'Where today', value: 'Jack Hills, Western Australia' },
      ],
      keywords: ['jack hills', 'zircon', 'hadean', 'oldest mineral', 'oldest earth', 'western australia', 'origin of life'],
    }, [-25.08, 20.74]),
    deepSite({
      id: 'nuvvuagittuq', title: 'Nuvvuagittuq Greenstone Belt', short: 'Nuvvuagittuq',
      dateText: 'At least 3.75 and perhaps 4.3 billion years old (debated)', placeText: 'East shore of Hudson Bay, near Inukjuak, Quebec, Canada',
      lon: -77.75, lat: 58.3, plate: 0, fromMa: 4300, toMa: 3750, jumpMa: 3770, icon: 'sea', zoom: 3,
      summary: [
        'Some of the oldest surface rocks on Earth, ancient sea-floor lava and sediment much changed by heat and pressure. Their age is debated: one study gave about 3.75 billion years, another about 4.39 billion.',
        'In 2017 researchers described tiny tubes and threads of iron minerals in rocks from old sea-floor hot springs here as fossil microbes at least 3.77 billion years old. If they are, they are the oldest fossils known, but many scientists think they formed without life (contested).',
      ],
      facts: [
        { label: 'Age', value: 'About 3.75 to 4.39 billion years (debated)' },
        { label: 'Possible life', value: 'Iron-mineral tubes described as microfossils, 2017 (contested)' },
      ],
      keywords: ['nuvvuagittuq', 'quebec', 'hudson bay', 'oldest rocks', 'microfossils', 'hydrothermal vents', 'origin of life'],
    }, [-154.7, 43.74]),
    deepSite({
      id: 'isua', title: 'Isua Greenstone Belt', short: 'Isua',
      dateText: 'About 3.8 to 3.7 billion years ago (Eoarchean)', placeText: 'South-west Greenland, north-east of Nuuk',
      lon: -50.0, lat: 65.17, plate: 0, fromMa: 3800, toMa: 3700, jumpMa: 3700, icon: 'sea', zoom: 3,
      summary: [
        'The largest exposure of rocks this old on Earth, sea-floor lava and sediment from 3.8 to 3.7 billion years ago. It is the oldest rock unit with signs of life: graphite whose carbon may have been made by microbes.',
        'In 2016, cone-shaped structures here were described as 3.7-billion-year-old stromatolites, mounds built by microbes. Others have argued they were made by rock deformation instead (contested).',
      ],
      facts: [
        { label: 'Age', value: 'About 3.8 to 3.7 billion years' },
        { label: 'Possible life', value: 'Biological-looking graphite; possible stromatolites (contested)' },
      ],
      keywords: ['isua', 'greenland', 'eoarchean', 'stromatolites', 'graphite', 'origin of life'],
    }, [-165.7, 37.6]),
    deepSite({
      id: 'dresser', title: 'Dresser Formation', short: 'Dresser',
      dateText: 'About 3.48 billion years ago (Paleoarchean)', placeText: 'North Pole Dome, Pilbara, Western Australia',
      lon: 119.4, lat: -21.1, plate: 0, fromMa: 3490, toMa: 3470, jumpMa: 3480, icon: 'lake', zoom: 3,
      summary: [
        'The first definite evidence of life on Earth accepted by most scientists. Rocks laid down around volcanic hot springs, some on land, preserve stromatolites (layered mounds built by microbial mats) and the wrinkled textures that microbial mats leave on sediment.',
        'Its hot-spring deposits, described in 2017, are also the oldest evidence of life on land, and have been used to argue that life may have begun in hot springs rather than in the deep sea.',
      ],
      facts: [
        { label: 'Age', value: 'About 3.48 billion years' },
        { label: 'Life', value: 'Stromatolites and microbial mat textures: the oldest widely accepted' },
        { label: 'Where today', value: 'North Pole Dome, Pilbara, Western Australia' },
      ],
      keywords: ['dresser', 'pilbara', 'north pole dome', 'stromatolites', 'first life', 'earliest life', 'microbial mats', 'hot springs', 'western australia'],
    }, [-30.84, 20.17]),
    deepSite({
      id: 'strelley-pool', title: 'Strelley Pool Formation', short: 'Strelley Pool',
      dateText: 'About 3.43 billion years ago (Paleoarchean)', placeText: 'East Pilbara, Western Australia',
      lon: 119.2, lat: -21.2, plate: 0, fromMa: 3440, toMa: 3420, jumpMa: 3430, icon: 'reef', zoom: 3,
      summary: [
        'A shallow sea-floor “reef” of stromatolites in many shapes, cones, domes and egg-carton forms, traced for kilometres. Its variety and the way the shapes follow the environment are among the strongest evidence that microbes built them, although a few researchers still argue some could have formed without life.',
      ],
      facts: [
        { label: 'Age', value: 'About 3.43 billion years' },
        { label: 'Life', value: 'Stromatolites of several kinds' },
      ],
      keywords: ['strelley pool', 'pilbara', 'stromatolites', 'archean', 'western australia', 'early life'],
    }, [-30.65, 20.06]),
    deepSite({
      id: 'barberton', title: 'Barberton Greenstone Belt', short: 'Barberton',
      dateText: 'About 3.6 to 3.2 billion years ago (Paleoarchean)', placeText: 'Makhonjwa Mountains, Mpumalanga, South Africa, and Eswatini',
      lon: 31.0, lat: -25.8, plate: 0, fromMa: 3420, toMa: 3330, jumpMa: 3416, icon: 'sea', zoom: 3,
      summary: [
        'Some of the oldest and best-preserved rocks on Earth. Cherts such as the Buck Reef and Josefsdal cherts hold fossil microbial mats with preserved cells, about 3.4 billion years old.',
        'The rocks also record giant asteroid impacts as layers of once-molten droplets, including one about 3.26 billion years ago from an object perhaps 37–58 km wide. The Barberton Makhonjwa Mountains are a UNESCO World Heritage Site.',
      ],
      facts: [
        { label: 'Life', value: 'Fossil microbial mats, about 3.4 billion years old' },
        { label: 'Also', value: 'Impact layers from giant asteroids' },
      ],
      keywords: ['barberton', 'makhonjwa', 'south africa', 'eswatini', 'buck reef', 'josefsdal', 'microbial mats', 'archean', 'impact'],
    }, [-32.33, 4.8]),
    deepSite({
      id: 'francevillian', title: 'Francevillian biota', short: 'Franceville',
      dateText: 'About 2.1 billion years ago (Rhyacian)', placeText: 'Near Franceville, Haut-Ogooué, Gabon',
      lon: 13.58, lat: -1.63, plate: 0, fromMa: 2140, toMa: 2080, jumpMa: 2100, icon: 'sea', zoom: 3,
      summary: [
        'Centimetre-sized flattened discs and lobed shapes in an unusually unaltered black shale, found by a team led by Abderrazak El Albani and described in 2010. They have been proposed as the oldest multicellular life, which would be more than a billion years older than other large complex fossils, but many scientists think they are mineral growths (contested).',
      ],
      facts: [
        { label: 'Age', value: 'About 2.1 billion years' },
        { label: 'Possible life', value: 'Early multicellular organisms (contested)' },
      ],
      keywords: ['francevillian', 'gabon', 'franceville', 'gabonionta', 'multicellular', 'paleoproterozoic'],
    }, [-31.58, -23.8]),
    deepSite({
      id: 'gunflint', title: 'Gunflint Chert', short: 'Gunflint',
      dateText: 'About 1.88 billion years ago (Orosirian)', placeText: 'North shore of Lake Superior, Ontario, Canada, and Minnesota, USA',
      lon: -87.28, lat: 48.8, plate: 0, fromMa: 1890, toMa: 1870, jumpMa: 1880, icon: 'reef', zoom: 3,
      summary: [
        'Stromatolites in a banded iron formation, packed with beautifully preserved microfossils of bacteria. Described by Stanley Tyler and Elso Barghoorn in 1954, they were the first Precambrian microfossils widely accepted, and at the time the earliest known life and the earliest evidence of photosynthesis.',
      ],
      facts: [
        { label: 'Age', value: 'About 1.88 billion years' },
        { label: 'Life', value: 'Microfossils of bacteria in stromatolites' },
        { label: 'Described', value: 'Stanley Tyler and Elso Barghoorn, 1954' },
      ],
      keywords: ['gunflint', 'chert', 'lake superior', 'ontario', 'minnesota', 'microfossils', 'banded iron formation', 'stromatolites'],
    }, [-148.17, 53.91]),
    deepSite({
      id: 'negaunee-grypania', title: 'Negaunee Iron Formation (Grypania)', short: 'Negaunee',
      dateText: 'About 1.87 billion years ago (Orosirian)', placeText: 'Empire Mine, near Negaunee, Michigan, USA',
      lon: -87.6, lat: 46.48, plate: 0, fromMa: 1880, toMa: 1860, jumpMa: 1870, icon: 'sea', zoom: 3,
      summary: [
        'Coiled ribbons about a centimetre across, named Grypania, found in a banded iron formation. Their size and regular shape suggest a many-celled alga, but they could have been a giant bacterium or a bacterial colony. They were first dated to 2.1 billion years and later redated to about 1.87 billion.',
      ],
      facts: [
        { label: 'Age', value: 'About 1.87 billion years' },
        { label: 'Life', value: 'Grypania, perhaps an early alga' },
      ],
      keywords: ['negaunee', 'grypania', 'michigan', 'empire mine', 'alga', 'eukaryote', 'banded iron formation'],
    }, [-147.9, 56.24]),
    deepSite({
      id: 'gaoyuzhuang', title: 'Gaoyuzhuang Formation', short: 'Gaoyuzhuang',
      dateText: 'About 1.56 billion years ago (Calymmian)', placeText: 'Yanshan region, Hebei, China',
      lon: 118.5, lat: 40.3, plate: 0, fromMa: 1580, toMa: 1540, jumpMa: 1560, icon: 'sea', zoom: 3,
      summary: [
        'Limestones and shales with ribbon- and tongue-shaped fossils up to about 30 cm long, described in 2016 as many-celled eukaryotes such as Grandilingulata. At about 1.56 billion years old they are among the first large eukaryotes known. The formation also holds cyanobacteria, fungus-like fossils and possibly the earliest testate amoebae.',
      ],
      facts: [
        { label: 'Age', value: 'About 1.56 billion years' },
        { label: 'Life', value: 'Large many-celled eukaryotes, microbes' },
      ],
      keywords: ['gaoyuzhuang', 'hebei', 'china', 'grandilingulata', 'eukaryotes', 'multicellular', 'mesoproterozoic'],
    }, [-89.95, 17.33]),
    deepSite({
      id: 'hunting-formation', title: 'Hunting Formation (Bangiomorpha)', short: 'Hunting Fm',
      dateText: 'About 1.05 billion years ago (Stenian)', placeText: 'Somerset Island, Nunavut, Canada',
      lon: -93.8, lat: 73.1, plate: 0, fromMa: 1060, toMa: 1030, jumpMa: 1047, icon: 'sea', zoom: 3,
      summary: [
        'Tidal-flat rocks with filaments of Bangiomorpha pubescens, a red alga almost identical to the living Bangia. Dated to about 1,047 million years ago, it is the oldest known organism that reproduced sexually and the oldest fossil that belongs to a group still living today.',
      ],
      facts: [
        { label: 'Age', value: 'About 1,047 million years' },
        { label: 'Life', value: 'Bangiomorpha pubescens, red alga' },
        { label: 'Firsts', value: 'Oldest sexual reproduction; oldest member of a living group' },
      ],
      keywords: ['hunting formation', 'somerset island', 'nunavut', 'bangiomorpha', 'red alga', 'sexual reproduction', 'first sex'],
    }, [159.28, 9.04]),
    deepSite(
      {
        id: 'otavi-group', title: 'Otavi Group (Otavia)', short: 'Otavi',
        dateText: 'About 760 million years ago (Tonian)', placeText: 'Etosha National Park, Namibia',
        lon: 16.0, lat: -18.9, plate: 0, fromMa: 770, toMa: 750, jumpMa: 760, icon: 'reef', zoom: 3,
        summary: [
          'Tiny egg-shaped bodies with openings, named Otavia antiqua, described as the oldest sponges and so the oldest animals. If correct, animals arose before the Snowball Earth glaciations; similar fossils continue up into the Ediacaran. Whether they are sponges, or animals at all, is disputed (contested).',
        ],
        facts: [
          { label: 'Age', value: 'About 760 million years' },
          { label: 'Possible life', value: 'Otavia antiqua, possible sponge (contested)' },
        ],
        keywords: ['otavi', 'otavia', 'etosha', 'namibia', 'sponge', 'first animal', 'tonian'],
      },
      [49.4, -24.97],
    ),
    deepSite(
      {
        id: 'doushantuo', title: 'Doushantuo Formation (Weng’an biota)', short: 'Doushantuo',
        dateText: 'About 600 million years ago (Ediacaran)', placeText: 'Weng’an, Guizhou, and Hubei, China',
        lon: 107.48, lat: 27.08, plate: 0, fromMa: 610, toMa: 590, jumpMa: 600, icon: 'sea', zoom: 3,
        summary: [
          'Phosphate rocks that preserve microscopic fossils in three dimensions, down to single cells, so well that this kind of preservation is named after the formation. The Weng’an biota includes tiny balls of dividing cells that have been interpreted as animal embryos, though some may be other kinds of organisms (contested), along with algae and acritarchs.',
        ],
        facts: [
          { label: 'Age', value: 'About 600 million years' },
          { label: 'Life', value: 'Possible animal embryos, algae, acritarchs' },
        ],
        keywords: ['doushantuo', 'wengan', 'guizhou', 'hubei', 'china', 'embryos', 'ediacaran', 'phosphate'],
      },
      [75.44, 22.11],
    ),
    deepSite(
      {
        id: 'mistaken-point', title: 'Mistaken Point', short: 'Mistaken Point',
        dateText: 'About 580 to 560 million years ago (Ediacaran)', placeText: 'Avalon Peninsula, Newfoundland, Canada',
        lon: -53.19, lat: 46.63, plate: 0, fromMa: 580, toMa: 560, jumpMa: 565, icon: 'sea', zoom: 3,
        summary: [
          'Thousands of fossils of large, soft-bodied organisms preserved under volcanic ash on a deep sea floor, among them feather-like rangeomorph “fronds” such as Fractofusus. They are among the oldest large, complex many-celled life known, and the site holds some of the oldest trace fossils of animals moving. Mistaken Point is a UNESCO World Heritage Site (2016).',
        ],
        facts: [
          { label: 'Age', value: 'About 580 to 560 million years' },
          { label: 'Life', value: 'Rangeomorph fronds and other Ediacaran organisms' },
          { label: 'Protected', value: 'UNESCO World Heritage Site, 2016' },
        ],
        keywords: ['mistaken point', 'newfoundland', 'avalon', 'rangeomorphs', 'fractofusus', 'ediacaran', 'world heritage'],
      },
      [-46.55, -64.64],
    ),
    deepSite(
      {
        id: 'charnwood', title: 'Charnwood Forest', short: 'Charnwood',
        dateText: 'About 565 to 556 million years ago (Ediacaran)', placeText: 'Charnwood Forest, Leicestershire, England',
        lon: -1.25, lat: 52.7, plate: 0, fromMa: 565, toMa: 556, jumpMa: 561, icon: 'sea', zoom: 3,
        summary: [
          'Where Charnia, a frond with leaf-like ridges, was found. Tina Negus, a 15-year-old schoolgirl, saw it in 1956, but her teacher told her there could be no fossils in rocks that old; in 1957 schoolboy Roger Mason and his friends found it again while rock climbing, and it was named after him. It was the first fossil accepted as large, complex life from before the Cambrian.',
        ],
        facts: [
          { label: 'Age', value: 'About 565 to 556 million years' },
          { label: 'Life', value: 'Charnia and other fronds' },
          { label: 'Found', value: 'Tina Negus, 1956; Roger Mason, 1957' },
          { label: 'Firsts', value: 'First accepted large Precambrian fossil' },
        ],
        keywords: ['charnwood', 'charnia', 'leicestershire', 'england', 'roger mason', 'tina negus', 'ediacaran'],
      },
      [-55.71, -59.86],
    ),
    deepSite(
      {
        id: 'white-sea', title: 'White Sea Ediacaran sites (Zimnie Gory)', short: 'White Sea',
        dateText: 'About 558 to 555 million years ago (Ediacaran)', placeText: 'Winter Coast of the White Sea, Arkhangelsk Oblast, Russia',
        lon: 39.9, lat: 65.5, plate: 0, fromMa: 559, toMa: 554, jumpMa: 557, icon: 'sea', zoom: 3,
        summary: [
          'Sea cliffs with rich beds of Ediacaran fossils, including many specimens of Kimberella, a slug-like animal found with the scratch marks it made grazing microbial mats, and Dickinsonia, whose fossils kept traces of cholesterol, a sign that it was an animal.',
        ],
        facts: [
          { label: 'Age', value: 'About 558 to 555 million years' },
          { label: 'Life', value: 'Kimberella, Dickinsonia and others' },
        ],
        keywords: ['white sea', 'zimnie gory', 'arkhangelsk', 'russia', 'kimberella', 'dickinsonia', 'ediacaran'],
      },
      [-95.87, -22.99],
    ),
    deepSite(
      {
        id: 'nilpena', title: 'Nilpena Ediacara (Ediacara Hills)', short: 'Nilpena',
        dateText: 'About 555 to 550 million years ago (Ediacaran)', placeText: 'Nilpena Ediacara National Park, Flinders Ranges, South Australia',
        lon: 138.13, lat: -30.81, plate: 0, fromMa: 556, toMa: 548, jumpMa: 552, icon: 'sea', zoom: 3,
        summary: [
          'Where geologist Reg Sprigg found the first Ediacaran fossils in 1946, giving the Ediacaran Period its name. Whole sea floors are preserved bed by bed in the sandstone, with Dickinsonia, Spriggina, Kimberella and Tribrachidium on the microbial mats where they lived.',
          'Dense beds of Funisia dorothea, a colonial sponge-like animal up to about 30 cm tall that grew in thickets of same-aged individuals, were found here in 2007: it is one of the oldest animals with evidence of sexual reproduction. The site lies on the traditional lands of the Adnyamathanha people.',
        ],
        facts: [
          { label: 'Age', value: 'About 555 to 550 million years' },
          { label: 'Life', value: 'Dickinsonia, Spriggina, Funisia, Kimberella, Tribrachidium' },
          { label: 'Found', value: 'Reg Sprigg, 1946' },
          { label: 'Rocks', value: 'Ediacara Member, Rawnsley Quartzite' },
        ],
        keywords: ['nilpena', 'ediacara', 'ediacara hills', 'flinders ranges', 'south australia', 'reg sprigg', 'dickinsonia', 'spriggina', 'funisia', 'sponge', 'ediacaran'],
      },
      [113.93, 4.46],
    ),
    deepSite(
      {
        id: 'nama-group', title: 'Nama Group', short: 'Nama',
        dateText: 'About 550 to 539 million years ago (late Ediacaran)', placeText: 'Southern Namibia',
        lon: 16.3, lat: -26.6, plate: 0, fromMa: 550, toMa: 539, jumpMa: 545, icon: 'reef', zoom: 3,
        summary: [
          'Shallow-sea limestones and sandstones from the very end of the Ediacaran. Cloudina, a tiny animal that built nested cones of calcite, is among the first animals with a mineral skeleton, and it formed small reefs. Frond- and bag-shaped organisms such as Ernietta and Swartpuntia lived alongside it.',
        ],
        facts: [
          { label: 'Age', value: 'About 550 to 539 million years' },
          { label: 'Life', value: 'Cloudina, Namacalathus, Ernietta, Swartpuntia' },
          { label: 'Firsts', value: 'Some of the first mineral skeletons' },
        ],
        keywords: ['nama', 'namibia', 'cloudina', 'ernietta', 'swartpuntia', 'skeletons', 'reef', 'ediacaran'],
      },
      [152.4, -48.57],
    ),
  ],
};
