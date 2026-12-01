// Ages come from the ICS International Chronostratigraphic Chart (version 2026-06).
// "Ma" means millions of years ago. Colours are the official ICS chart colours.

export type Era = 'Hadean' | 'Archean' | 'Paleoproterozoic' | 'Mesoproterozoic' | 'Neoproterozoic' | 'Paleozoic' | 'Mesozoic' | 'Cenozoic';

export type Period = {
  id: string;
  name: string;
  era: Era;
  startMa: number;
  endMa: number; // 0 = present day
  color: string;
  tagline: string;
  summary: string;
  highlights: string[];
  ending: string;
  // Shown above the name instead of "{era} Era", e.g. "Archean Eon · Eoarchean Era".
  kicker?: string;
  // A note on how far the globe's map can be trusted for this time.
  mapNote?: string;
};

// Era colours are the official ICS chart colours.
// The Precambrian is shown with its eons and eras as the era row: the Hadean and Archean eons, then
// the three eras of the Proterozoic Eon. The Hadean has no subdivisions, and the four Archean eras
// stand in the period row.
export const ERAS: { name: Era; color: string }[] = [
  { name: 'Hadean', color: '#AE027E' },
  { name: 'Archean', color: '#F0047F' },
  { name: 'Paleoproterozoic', color: '#F74370' },
  { name: 'Mesoproterozoic', color: '#FDB462' },
  { name: 'Neoproterozoic', color: '#FEB342' },
  { name: 'Paleozoic', color: '#99C08D' },
  { name: 'Mesozoic', color: '#67C5CA' },
  { name: 'Cenozoic', color: '#F2F91D' },
];

export const PERIODS: Period[] = [
  {
    id: 'hadean',
    name: 'Hadean',
    era: 'Hadean',
    startMa: 4567.3,
    endMa: 4031,
    color: '#AE027E',
    kicker: 'Hadean Eon',
    tagline: 'The newborn Earth',
    summary:
      'Earth formed from the dust and rock circling the young Sun about 4.57 billion years ago. Early on, a collision with a Mars-sized body is thought to have made the Moon and left the surface molten. Almost no rock survives from this eon, and what we know comes mostly from tiny zircon crystals.',
    highlights: [
      'A giant impact early in the eon is thought to have formed the Moon (the giant-impact hypothesis)',
      'Zircon crystals from the Jack Hills of Western Australia, up to about 4.4 billion years old, are the oldest known pieces of Earth; their chemistry suggests liquid water and some continental crust already existed',
      'Carbon inside a 4.1-billion-year-old Jack Hills zircon has been put forward as a trace of life (contested)',
      'Volcanic gases and impacts built an atmosphere of nitrogen and carbon dioxide, with no free oxygen',
    ],
    ending: 'By convention the Hadean ends 4,031 million years ago, the age of the Acasta Gneiss in northern Canada, the oldest dated rock formation.',
    mapNote: 'Almost nothing survives from the Hadean, so there is no map at all. The globe is an illustration: first a molten world after the Moon-forming impact, then an ocean world. Some crust existed, as the Jack Hills zircons show, but where it lay is unknown.',
  },
  {
    id: 'eoarchean',
    name: 'Eoarchean',
    era: 'Archean',
    startMa: 4031,
    endMa: 3600,
    color: '#DA037F',
    kicker: 'Archean Eon · Eoarchean Era',
    tagline: 'The dawn of the rock record',
    summary:
      'The first era from which whole rock formations survive. The air had no oxygen and the surface pressure may have been far higher than today. The oldest claimed traces of life come from rocks of this age, but none is accepted by all scientists.',
    highlights: [
      'The Acasta Gneiss of northern Canada, about 4.03 billion years old, is the oldest dated rock formation',
      'The Isua Greenstone Belt of south-west Greenland, about 3.8 to 3.7 billion years old, holds graphite that may come from life and possible 3.7-billion-year-old stromatolites (both contested)',
      'Tube-like structures in the Nuvvuagittuq Belt of Quebec have been described as microfossils at least 3.77 billion years old (contested)',
    ],
    ending: 'The era ends by convention 3,600 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'paleoarchean',
    name: 'Paleoarchean',
    era: 'Archean',
    startMa: 3600,
    endMa: 3200,
    color: '#F4449F',
    kicker: 'Archean Eon · Paleoarchean Era',
    tagline: 'The first definite life',
    summary:
      'The earliest evidence of life accepted by most scientists comes from this era: microbial mats and the mounds they built, called stromatolites, in the Pilbara of Western Australia and the Barberton belt of South Africa. Both regions are among the very few places where rocks this old survive barely changed.',
    highlights: [
      'First definite evidence of life: stromatolites and microbial mat textures in 3.48-billion-year-old rocks of the Dresser Formation, Pilbara, Western Australia, laid down around hot springs',
      'Stromatolites of the 3.43-billion-year-old Strelley Pool Formation, also in the Pilbara, are among the best-studied early life',
      'Fossil microbial mats with preserved cells in the Buck Reef and Josefsdal cherts of the Barberton Greenstone Belt, South Africa, about 3.4 billion years old',
      'A giant asteroid, perhaps 37–58 km wide, hit Earth about 3.26 billion years ago, leaving a layer of molten droplets in the Barberton rocks',
      'The Pilbara and Kaapvaal cratons may have been joined as an early supercontinent, Vaalbara (contested)',
    ],
    ending: 'The era ends by convention 3,200 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'mesoarchean',
    name: 'Mesoarchean',
    era: 'Archean',
    startMa: 3200,
    endMa: 2800,
    color: '#F768A9',
    kicker: 'Archean Eon · Mesoarchean Era',
    tagline: 'Growing continents',
    summary:
      'Continental crust grew as volcanic arcs and small landmasses collided, much as plates do today. The air still had almost no oxygen, though small oxygen-rich patches of shallow sea may have existed near the coast.',
    highlights: [
      'In the Pilbara, a volcanic arc between two crustal blocks closed by about 2.97 billion years ago, early evidence of plate-tectonic-style collision',
      'The Pongola glaciation, about 2.9 billion years ago in South Africa, is the oldest known ice age',
      'Banded iron formations, layered iron-rich rocks laid down in oxygen-poor seas, are common',
    ],
    ending: 'The era ends by convention 2,800 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'neoarchean',
    name: 'Neoarchean',
    era: 'Archean',
    startMa: 2800,
    endMa: 2500,
    color: '#F99BC1',
    kicker: 'Archean Eon · Neoarchean Era',
    tagline: 'Oxygen makers take hold',
    summary:
      'Cyanobacteria, microbes that make oxygen by photosynthesis, were at work, and brief “whiffs” of oxygen appear in the chemistry of rocks before oxygen built up in the air for good. Large stretches of stable continental crust formed.',
    highlights: [
      'Oxygen-making photosynthesis by cyanobacteria is thought to have spread, setting up the Great Oxygenation Event',
      'The earliest evidence of sulphur-oxidising bacteria, about 2.52 billion years ago, comes from the Gamohaan Formation of South Africa',
      'Microfossils from South Africa, 2.8 to 2.7 billion years old, have been compared to algae and claimed as the oldest eukaryotes (contested)',
      'A supercontinent, Kenorland, has been proposed for about 2.7 billion years ago, but its existence is debated',
    ],
    ending: 'The Archean Eon ends by convention 2,500 million years ago, giving way to the Proterozoic.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'siderian',
    name: 'Siderian',
    era: 'Paleoproterozoic',
    startMa: 2500,
    endMa: 2300,
    color: '#F74F7C',
    kicker: 'Proterozoic Eon · Paleoproterozoic Era',
    tagline: 'Iron, oxygen and ice',
    summary:
      'Named from the Greek for iron, after its banded iron formations. Oxygen made by cyanobacteria began to build up in the air for the first time, in the Great Oxygenation Event. As oxygen destroyed the greenhouse gas methane, Earth plunged into the Huronian glaciation, possibly a Snowball Earth.',
    highlights: [
      'The Great Oxygenation Event began about 2.46 to 2.43 billion years ago',
      'Banded iron formations reached their peak, forming many of the world’s iron ores',
      'The Huronian glaciation, named after rocks near Lake Huron, Canada, may have frozen the whole planet (contested)',
    ],
    ending: 'The period ends by convention 2,300 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'rhyacian',
    name: 'Rhyacian',
    era: 'Paleoproterozoic',
    startMa: 2300,
    endMa: 2050,
    color: '#F75B89',
    kicker: 'Proterozoic Eon · Paleoproterozoic Era',
    tagline: 'Streams of lava',
    summary:
      'Named from the Greek for a stream of lava, after the Bushveld Igneous Complex of South Africa, a vast body of once-molten rock. The Great Oxygenation Event ran through most of the period, and complex cells (eukaryotes) may have first evolved.',
    highlights: [
      'The Bushveld Igneous Complex formed, now the world’s largest source of platinum',
      'A huge swing in carbon chemistry, the Lomagundi–Jatuli excursion, records major changes to life and oxygen',
      'Eukaryotes are thought to have arisen from a partnership between an archaeon and a bacterium that became the mitochondrion',
      'Centimetre-sized structures in 2.1-billion-year-old shales at Franceville, Gabon, have been claimed as early multicellular life (contested)',
    ],
    ending: 'The Great Oxygenation Event is usually taken to end around 2.06 billion years ago; the period ends by convention 2,050 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'orosirian',
    name: 'Orosirian',
    era: 'Paleoproterozoic',
    startMa: 2050,
    endMa: 1800,
    color: '#F76898',
    kicker: 'Proterozoic Eon · Paleoproterozoic Era',
    tagline: 'Mountains and giant impacts',
    summary:
      'Named from the Greek for mountain range, after the mountain building of the time, as continents came together into the supercontinent Columbia (also called Nuna). Two of the largest asteroid impacts known struck in this period.',
    highlights: [
      'The Vredefort impact, about 2.02 billion years ago in South Africa, left the largest confirmed crater on Earth',
      'The Sudbury impact in Ontario followed about 1.85 billion years ago',
      'The Gunflint Chert of Ontario, about 1.88 billion years old, preserves a rich community of microfossils, the first Precambrian microfossils widely accepted when described in the 1950s',
      'Grypania, a coiled ribbon-like fossil about 1.87 billion years old from Michigan, may be an early alga',
    ],
    ending: 'The period ends by convention 1,800 million years ago.',
    mapNote: 'Where the continents were this long ago cannot be worked out with any confidence: the rocks are too few, too changed and too scattered. The globe is an illustration, not a map: it shows the continents as the oldest available plate model (Cao et al. 2024) places them at its start, 1.8 billion years ago. How the crust grew before that, and where it lay, is not shown.',
  },
  {
    id: 'statherian',
    name: 'Statherian',
    era: 'Paleoproterozoic',
    startMa: 1800,
    endMa: 1600,
    color: '#F875A7',
    kicker: 'Proterozoic Eon · Paleoproterozoic Era',
    tagline: 'A stable world',
    summary:
      'Named from the Greek for stable, after the steady continents of the time. The supercontinent Columbia had come together, and oxygen stood at perhaps a tenth to a fifth of today’s level. Life in the sea was microbial, with the first undoubted eukaryotes appearing in the fossil record.',
    highlights: [
      'Natural nuclear reactors ran in uranium ore at Oklo, Gabon, about 1.7 billion years ago',
      'Rafatazmia, from India, has been claimed as the oldest eukaryote fossil, an early red alga (contested)',
    ],
    ending: 'The period ends by convention 1,600 million years ago, closing the Paleoproterozoic Era.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'calymmian',
    name: 'Calymmian',
    era: 'Mesoproterozoic',
    startMa: 1600,
    endMa: 1400,
    color: '#FDC07A',
    kicker: 'Proterozoic Eon · Mesoproterozoic Era',
    tagline: 'The Boring Billion begins',
    summary:
      'Named from the Greek for cover, after new layers of sediment and volcanic rock spreading over the continents. It opens the “Boring Billion”, a long stretch of steady climate and slow change in life. The supercontinent Columbia began to break apart.',
    highlights: [
      'Columbia started to break up about 1.5 billion years ago',
      'Grandilingulata, a centimetre-scale fossil from the Gaoyuzhuang Formation of China, about 1.56 billion years old, may be an early multicellular eukaryote',
    ],
    ending: 'The period ends by convention 1,400 million years ago.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'ectasian',
    name: 'Ectasian',
    era: 'Mesoproterozoic',
    startMa: 1400,
    endMa: 1200,
    color: '#FDCC8A',
    kicker: 'Proterozoic Eon · Mesoproterozoic Era',
    tagline: 'Spreading and splitting',
    summary:
      'Named from the Greek for extension, after the continued spreading of sediment covers. Columbia finished breaking apart, marked by huge swarms of volcanic dykes. Oxygen stayed low, perhaps 0.1–1% of today’s level, but microbial mats may have made oxygen-rich oases on shallow sea floors.',
    highlights: [
      'The Mackenzie dyke swarm of Canada, one of the largest on Earth, formed about 1.27 billion years ago',
      'Eukaryote microfossils from the Dismal Lakes Group of Arctic Canada show that complex cells were spreading',
    ],
    ending: 'The period ends by convention 1,200 million years ago.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'stenian',
    name: 'Stenian',
    era: 'Mesoproterozoic',
    startMa: 1200,
    endMa: 1000,
    color: '#FED99A',
    kicker: 'Proterozoic Eon · Mesoproterozoic Era',
    tagline: 'Rodinia and the first sex',
    summary:
      'Named from the Greek for narrow, after the narrow belts of intensely deformed rock left by mountain building as the supercontinent Rodinia came together. The oldest fossils of organisms that reproduced sexually come from this time.',
    highlights: [
      'Bangiomorpha pubescens, a red alga from the Hunting Formation of Somerset Island, Arctic Canada, is the oldest known sexually reproducing organism',
      'Proterocladus, about 1 billion years old from China, is the oldest known many-celled green alga',
      'The Grenville mountain building helped weld Rodinia together',
      'Stromatolites reached their greatest variety and then declined',
    ],
    ending: 'The period ends by convention 1,000 million years ago, closing the Mesoproterozoic Era.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'tonian',
    name: 'Tonian',
    era: 'Neoproterozoic',
    startMa: 1000,
    endMa: 720,
    color: '#FEBF4E',
    kicker: 'Proterozoic Eon · Neoproterozoic Era',
    tagline: 'Rodinia stretches apart',
    summary:
      'Named from the Greek for stretch, after the rifting that began to tear Rodinia apart. Eukaryotes diversified, and the first possible animals appear.',
    highlights: [
      'The first possible animal fossils date from about 890 to 800 million years ago (contested)',
      'Otavia antiqua from Namibia, about 800 million years old, has been described as a primitive sponge (contested)',
      'The supercontinent Rodinia began to rift apart',
    ],
    ending: 'The period ends at about 720 million years ago, just as the first Snowball Earth glaciation began.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'cryogenian',
    name: 'Cryogenian',
    era: 'Neoproterozoic',
    startMa: 720,
    endMa: 635,
    color: '#FECC5C',
    kicker: 'Proterozoic Eon · Neoproterozoic Era',
    tagline: 'Snowball Earth',
    summary:
      'Named from the Greek for cold birth. Two of the greatest ice ages in Earth’s history struck: the Sturtian and Marinoan glaciations, when ice reached sea level near the equator. Whether the oceans froze over entirely or kept a band of open water is debated.',
    highlights: [
      'The Sturtian glaciation lasted from about 717 to 660 million years ago',
      'The Marinoan glaciation followed and ended about 635 million years ago',
      'Glacial deposits such as the Elatina Formation of South Australia record ice at low latitudes',
    ],
    ending: 'The period ends with the melting of the Marinoan ice, about 635 million years ago.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'ediacaran',
    name: 'Ediacaran',
    era: 'Neoproterozoic',
    startMa: 635,
    endMa: 538.8,
    color: '#FED96A',
    kicker: 'Proterozoic Eon · Neoproterozoic Era',
    tagline: 'The first large complex life',
    summary:
      'Named after the Ediacara Hills of South Australia, where geologist Reg Sprigg found fossils of strange soft-bodied organisms in 1946. After the Snowball Earth ended, the first large, complex many-celled life appeared: the Ediacaran biota, some of them early animals. It was the first new geological period to be named in 120 years when it was ratified in 2004.',
    highlights: [
      'Fossils of Dickinsonia, Spriggina, Kimberella and Charnia record the first large complex life',
      'Rangeomorph “fronds” at Mistaken Point, Newfoundland, about 565 million years old, are among the oldest large complex fossils',
      'Cloudina built some of the first mineralised skeletons near the end of the period',
      'The period’s base is marked in the Enorama Creek section of the Flinders Ranges, South Australia',
    ],
    ending: 'Most of the Ediacaran biota disappeared by the end of the period, 538.8 million years ago, as the Cambrian explosion began.',
    mapNote: 'The globe’s map for this time comes from a plate model (Cao et al. 2024, which follows Merdith et al. 2021 for the last billion years) and is much less certain than for later times. It shows the outlines of the continental blocks, not real coastlines, mountains or land cover, and different models place the continents differently.',
  },
  {
    id: 'cambrian',
    name: 'Cambrian',
    era: 'Paleozoic',
    startMa: 538.8,
    endMa: 486.85,
    color: '#7FA056',
    tagline: 'The explosion of animal life',
    summary:
      'Life was almost entirely in the sea. In a geologically short burst known as the Cambrian explosion, most of the major animal groups alive today appear in the fossil record.',
    highlights: [
      'Trilobites spread through the oceans and became the signature fossil of the era',
      'Anomalocaris, a metre-long predator with grasping limbs, hunted the seafloor',
      'Early chordates such as Pikaia hint at the ancestors of all vertebrates',
      'Exceptional fossil sites like the Burgess Shale (Canada) and Chengjiang (China) preserve soft bodies',
    ],
    ending: 'A series of extinction pulses hit trilobites and reef builders hard, closing the period.',
  },
  {
    id: 'ordovician',
    name: 'Ordovician',
    era: 'Paleozoic',
    startMa: 486.85,
    endMa: 443.1,
    color: '#009270',
    tagline: 'Seas full of new life',
    summary:
      'Warm, shallow seas covered much of the continents. Marine diversity multiplied in the Great Ordovician Biodiversification Event, and the first plants crept onto land.',
    highlights: [
      'Giant straight-shelled nautiloids were the top predators',
      'Jawless fish became more common',
      'Graptolites drifted in huge numbers and are used to date rocks today',
      'Simple plants related to liverworts began colonising land',
    ],
    ending:
      'An ice age over the southern supercontinent Gondwana drained shallow seas, causing one of the "Big Five" mass extinctions. Around 85% of marine species died out.',
  },
  {
    id: 'silurian',
    name: 'Silurian',
    era: 'Paleozoic',
    startMa: 443.1,
    endMa: 419.62,
    color: '#B3E1B6',
    tagline: 'Life gains a foothold on land',
    summary:
      'Melting ice raised sea levels and life recovered. Reefs flourished, jawed fish spread, and the first vascular plants and land animals appeared.',
    highlights: [
      'Cooksonia, one of the earliest plants with water-carrying tissue, grew a few centimetres tall',
      'Jawed fish diversified, a key step towards all later vertebrates',
      'Sea scorpions (eurypterids) grew to over two metres long',
      'Millipede-like arthropods were among the first animals to live on land',
    ],
    ending: 'No major extinction marks its end; the boundary is defined by changes in graptolite species.',
  },
  {
    id: 'devonian',
    name: 'Devonian',
    era: 'Paleozoic',
    startMa: 419.62,
    endMa: 358.86,
    color: '#CB8C37',
    tagline: 'The Age of Fishes',
    summary:
      'Fish diversified dramatically, the first forests grew, and four-limbed vertebrates (tetrapods) took their first steps.',
    highlights: [
      'Dunkleosteus, an armoured placoderm fish up to several metres long, had bony blades for jaws',
      'Tiktaalik, a fish with wrist-like fins, shows the transition from water to land',
      'Archaeopteris formed some of the first true forests',
      'Ammonoids appeared and would thrive for over 300 million years',
    ],
    ending:
      'A series of crises, including the Kellwasser and Hangenberg events, collapsed reef ecosystems in another "Big Five" mass extinction.',
  },
  {
    id: 'carboniferous',
    name: 'Carboniferous',
    era: 'Paleozoic',
    startMa: 358.86,
    endMa: 298.9,
    color: '#67A599',
    tagline: 'Coal swamps and giant insects',
    summary:
      'Vast swamp forests covered the tropics. Their buried remains became much of the coal mined today, which gave the period its name.',
    highlights: [
      'Tree-sized club mosses like Lepidodendron grew up to 30 metres tall',
      'High oxygen levels supported giants such as Meganeura, a griffinfly with a 70 cm wingspan',
      'Arthropleura, a millipede relative, grew over two metres long',
      'The first amniotes (animals that lay shelled eggs), such as Hylonomus, appeared',
    ],
    ending:
      'As the climate cooled and dried, the rainforests collapsed into isolated patches, and the continents kept merging into Pangaea.',
  },
  {
    id: 'permian',
    name: 'Permian',
    era: 'Paleozoic',
    startMa: 298.9,
    endMa: 251.902,
    color: '#F04028',
    tagline: 'One supercontinent, then the Great Dying',
    summary:
      'All major landmasses were joined as Pangaea, with harsh, dry interiors. Synapsids, the group that later gave rise to mammals, dominated life on land.',
    highlights: [
      'Dimetrodon, a sail-backed synapsid, was a top predator early in the period',
      'Gorgonopsians, sabre-toothed predators, hunted later in the period',
      'Conifers and seed ferns spread across drier landscapes',
    ],
    ending:
      'The end-Permian extinction, the worst in Earth’s history, was likely triggered by the Siberian Traps eruptions. Most marine species and around 70% of land vertebrate species vanished.',
  },
  {
    id: 'triassic',
    name: 'Triassic',
    era: 'Mesozoic',
    startMa: 251.902,
    endMa: 201.4,
    color: '#812B92',
    tagline: 'Recovery and the first dinosaurs',
    summary:
      'Life slowly rebuilt after the Great Dying. By the late Triassic the first dinosaurs, pterosaurs and mammal relatives had appeared.',
    highlights: [
      'Lystrosaurus, a stocky plant-eater, was one of the most common land animals early on',
      'Early dinosaurs like Eoraptor and Herrerasaurus appeared around 230 million years ago',
      'Pterosaurs became the first vertebrates to fly',
      'Ichthyosaurs, dolphin-shaped marine reptiles, ruled the seas',
    ],
    ending:
      'Massive volcanism as Pangaea began to split caused the end-Triassic extinction, clearing the way for dinosaurs to dominate.',
  },
  {
    id: 'jurassic',
    name: 'Jurassic',
    era: 'Mesozoic',
    startMa: 201.4,
    endMa: 143.1,
    color: '#34B2C9',
    tagline: 'Dinosaurs rule the land',
    summary:
      'Pangaea broke apart and the Atlantic Ocean began to open. Dinosaurs became the dominant land animals, and the first birds took flight.',
    highlights: [
      'Giant sauropods such as Brachiosaurus and Diplodocus were the largest land animals of their time',
      'Stegosaurus and the predator Allosaurus lived in what is now North America',
      'Archaeopteryx, around 150 million years old, links dinosaurs and birds',
      'Plesiosaurs and ichthyosaurs hunted in the seas',
    ],
    ending: 'No major mass extinction marks the boundary with the Cretaceous.',
  },
  {
    id: 'cretaceous',
    name: 'Cretaceous',
    era: 'Mesozoic',
    startMa: 143.1,
    endMa: 66.0,
    color: '#7FC64E',
    tagline: 'Flowers, giants and an asteroid',
    summary:
      'The longest period of the Phanerozoic. Flowering plants appeared and spread, sea levels were high, and dinosaurs reached their greatest variety. Its name comes from the Latin for chalk.',
    highlights: [
      'Tyrannosaurus rex and Triceratops lived at the very end of the period',
      'Flowering plants spread rapidly alongside pollinating insects',
      'Mosasaurs, huge marine lizards, were the top ocean predators',
      'Tiny plankton shells built the chalk cliffs of Dover',
    ],
    ending:
      'An asteroid struck Chicxulub, Mexico, 66 million years ago. About three-quarters of species died out, including all non-bird dinosaurs.',
  },
  {
    id: 'paleogene',
    name: 'Paleogene',
    era: 'Cenozoic',
    startMa: 66.0,
    endMa: 23.04,
    color: '#FD9A52',
    tagline: 'Mammals take over',
    summary:
      'With the dinosaurs gone, mammals diversified rapidly into the open niches. The climate started hot, then cooled as ice began forming on Antarctica.',
    highlights: [
      'Early primates and the ancestors of horses, elephants and whales appeared',
      'Whales evolved from land mammals: Pakicetus walked, Basilosaurus swam',
      'Giant flightless "terror birds" were top predators in South America',
      'A sudden warming spike 56 million years ago (the PETM) is studied as a guide to climate change',
    ],
    ending: 'No mass extinction; the period closed as the climate continued to cool.',
  },
  {
    id: 'neogene',
    name: 'Neogene',
    era: 'Cenozoic',
    startMa: 23.04,
    endMa: 2.58,
    color: '#FFE619',
    tagline: 'Grasslands and the first hominins',
    summary:
      'Grasslands spread across the continents and many modern mammal groups took shape. In Africa, the human lineage split from that of chimpanzees.',
    highlights: [
      'Megalodon, a shark estimated at 15 metres or more, patrolled the oceans',
      'Horses and other grazers adapted to open grasslands',
      'Early hominins appeared, and Australopithecus ("Lucy") walked upright about 3.2 million years ago',
      'The Isthmus of Panama joined the Americas, triggering the Great American Interchange',
    ],
    ending: 'Ice sheets began to grow across the Northern Hemisphere, starting the ice ages.',
  },
  {
    id: 'quaternary',
    name: 'Quaternary',
    era: 'Cenozoic',
    startMa: 2.58,
    endMa: 0,
    color: '#F9F97F',
    tagline: 'Ice ages and humans',
    summary:
      'The current period, defined by repeated glacial cycles. It includes the Pleistocene ice ages and the warmer Holocene, which began 11,700 years ago.',
    highlights: [
      'Woolly mammoths, sabre-toothed cats and giant ground sloths roamed the ice-age world',
      'Homo sapiens appeared in Africa around 300,000 years ago',
      'Humans spread across every continent except Antarctica',
      'Farming began around 12,000 to 10,000 years ago',
    ],
    ending: 'Still ongoing. We are living in it.',
  },
];

export const OLDEST_MA = PERIODS[0].startMa;

// The Phanerozoic periods (from the Cambrian on), the ones animals and quizzes are about.
export const PHANEROZOIC_PERIODS = PERIODS.filter((p) => p.startMa <= 538.8);

// The header line for a period, e.g. "Mesozoic Era · Jurassic", "Proterozoic Eon · Paleoproterozoic
// Era · Siderian", or "Archean Eon · Eoarchean Era" for an Archean era shown as a period.
export function periodHeading(p: Period, t: (s: string, v?: Record<string, string>) => string): string {
  if (!p.kicker) return `${t('{era} Era', { era: t(p.era) })} · ${t(p.name)}`;
  const own = p.kicker.endsWith(`${p.name} Era`) || p.kicker === `${p.name} Eon`;
  return own ? t(p.kicker) : `${t(p.kicker)} · ${t(p.name)}`;
}

// The Anthropocene is a proposed series, not an official one: in 2024 geologists voted
// against adding it to the chart. It is shown as an informal last series of the Quaternary.
export const ANTHROPOCENE = {
  name: 'Anthropocene',
  color: '#9E9E9E',
  rangeLabel: 'c. 1950 CE – present',
  durationLabel: 'about 75 years',
  note: 'A proposed series for the time when human activity became a dominant force on Earth’s geology and climate, starting around 1950. Plutonium fallout from nuclear tests marks it worldwide, and Crawford Lake in Canada was put forward as its reference site. In 2024 geologists voted against making it official, but the name is widely used informally.',
};

export function getPeriod(id: string | undefined): Period | undefined {
  return PERIODS.find((p) => p.id === id);
}

function formatMa(ma: number): string {
  if (ma === 0) return 'present';
  if (ma >= 1000) return Math.round(ma).toLocaleString('en-US');
  return ma < 10 ? ma.toFixed(2) : ma.toFixed(1);
}

export function rangeLabel(p: Period): string {
  const end = p.endMa === 0 ? 'present' : `${formatMa(p.endMa)} Ma`;
  return `${formatMa(p.startMa)} – ${end}`;
}

export function durationLabel(p: Period): string {
  const my = p.startMa - p.endMa;
  return `${my < 10 ? my.toFixed(1) : Math.round(my)} million years`;
}

// Ages for series and stages keep the chart's own precision. Anything under a
// million years old reads better in years ("11,700 years ago").
function withCommas(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function years(ma: number): string {
  return withCommas(Math.round(ma * 1_000_000));
}

export function spanRange(startMa: number, endMa: number): string {
  if (startMa < 1) {
    return endMa === 0 ? `${years(startMa)} years ago – present` : `${years(startMa)} – ${years(endMa)} years ago`;
  }
  return endMa === 0 ? `${startMa} Ma – present` : `${startMa} – ${endMa} Ma`;
}

export function spanDuration(startMa: number, endMa: number): string {
  const my = startMa - endMa;
  if (my >= 1) {
    const rounded = my >= 10 ? Math.round(my) : Math.round(my * 10) / 10;
    return `${rounded} million years`;
  }
  const yrs = Number((my * 1_000_000).toPrecision(3));
  return `${withCommas(yrs)} years`;
}

// Picks black or white text for readable contrast on a period colour.
export function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.18 ? '#111111' : '#FFFFFF';
}
