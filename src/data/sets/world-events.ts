// Explainers for unusual times and places in Earth's history: climate upheavals, lost landscapes,
// megafloods and the like. Each has a marker on the globe while it was happening. Checked against
// Wikipedia and its sources, December 2026; contested points are marked "(contested)".

import type { PointIconKind } from '@/components/point-icon';
import type { EventPoint } from '@/data/events';
import type { DataSet } from '@/data/sets/types';

type P = { lon: number; lat: number; plate: number; label: string; fromMa: number; toMa: number; jumpMa?: number; jumpLabel: string; icon: PointIconKind; zoom?: number };
const pt = (p: P): EventPoint => ({ body: 'earth', zoom: 2.5, jumpMa: (p.fromMa + p.toMa) / 2, ...p });

export const WORLD_EVENTS: DataSet = {
  events: [
    {
      id: 'pebas-wetland',
      kind: 'Lost landscape',
      title: 'Pebas mega-wetland',
      dateText: 'About 23 to 7 million years ago (Miocene); largest about 16 to 11 million years ago',
      placeText: 'Western Amazonia: Peru, Colombia, Ecuador, Brazil and Bolivia',
      points: [
        pt({ lon: -70, lat: -4, plate: 201, label: 'Early Pebas', fromMa: 23, toMa: 16, jumpMa: 19, jumpLabel: 'The wetland forms, about 19 million years ago', icon: 'lake' }),
        pt({ lon: -71, lat: -3, plate: 201, label: 'Pebas wetland', fromMa: 16, toMa: 11.3, jumpMa: 14, jumpLabel: 'At its largest, about 14 million years ago', icon: 'swamp' }),
        pt({ lon: -68.5, lat: -8, plate: 201, label: 'Acre wetland', fromMa: 11.3, toMa: 7, jumpMa: 9, jumpLabel: 'The Acre wetland, about 9 million years ago', icon: 'river' }),
      ],
      summary: [
        'For about 15 million years, where the western Amazon rainforest grows today, there was a maze of shallow lakes, swamps and slow rivers covering more than a million square kilometres, perhaps 1.5 million at its largest. It is shown in teal on the globe (outline approximate).',
        'The Andes made it. Their weight pressed down the land to their east into a vast sinking lowland, and they blocked the rivers from the Pacific, so water gathered there. Rivers flowed north to the Caribbean through the Llanos basin of Colombia and Venezuela, and at times the sea seems to have reached in the same way, bringing brackish water (how salty it became is contested).',
        'The wetland teemed with life. Its molluscs and tiny shelled crustaceans (ostracods) split into dozens of species found nowhere else. Crocodilians were especially varied: Gnatusuchus dug for clams in the mud, Mourasuchus strained small prey with a flat duck-like snout, Gryposuchus was a long-snouted gharial, and Purussaurus was one of the largest crocodilians ever, perhaps 10 m long or more. River dolphins lived there too, and giant turtles such as Stupendemys and huge rodents lived in and around it.',
        'A later burst of Andean uplift ended it. From about 12 to 7 million years ago the northern Andes rose fast, closing the way to the Caribbean and pouring sediment into the lowland. The wetland shrank to the river-dominated Acre wetland in the south-west, then the land tilted, the water broke through the Purus Arch, a ridge of old rock to the east, and drained to the Atlantic: the start of the modern Amazon River. When it first flowed all the way across the continent is contested: sea-floor sediments off its mouth suggest about 9.4 to 9 million years ago (Hoorn et al. 2017), while other studies argue for much later.',
      ],
      facts: [
        { label: 'When', value: 'About 23 to 7 million years ago; the Pebas phase about 16 to 11.3 million years ago' },
        { label: 'Size', value: 'More than 1 million km², perhaps 1.5 million at its largest' },
        { label: 'Made by', value: 'The rising Andes, which pressed down the land to their east' },
        { label: 'Ended by', value: 'Faster Andean uplift, about 12 to 7 million years ago' },
        { label: 'Rock formations', value: 'Pebas Formation (Peru), Solimões Formation (Brazil)' },
        { label: 'Sources', value: 'Hoorn et al. 2010; Hoorn et al. 2022 review' },
      ],
      keywords: ['pebas', 'mega-wetland', 'megawetland', 'amazon', 'amazonia', 'acre', 'solimões', 'miocene', 'andes', 'wetland', 'lake pebas', 'purussaurus'],
    },
    {
      id: 'carnian-pluvial-episode',
      kind: 'Climate event',
      title: 'Carnian Pluvial Episode',
      dateText: 'About 234 to 232 million years ago (Late Triassic, Carnian)',
      placeText: 'Worldwide; first recognised in the Dolomites and the Alps',
      points: [
        pt({ lon: 11.8, lat: 46.5, plate: 307, label: 'Carnian rains', fromMa: 234, toMa: 232, jumpMa: 233, jumpLabel: 'The rainy episode, about 233 million years ago', icon: 'flag' }),
      ],
      summary: [
        'In the middle of the Triassic’s hot, dry world, the climate turned much wetter for around 1 to 2 million years: about 1.2 million by counting rock cycles, about 1.6 to 1.7 million by other methods. It was not one long downpour but several pulses of humid climate, with stronger monsoons, more rivers and lakes, and deserts giving way to wetter land.',
        'In 1989 Michael Simms and Alastair Ruffell pulled the evidence together: river sandstones between dry red rocks in Britain’s Mercia Mudstone and Germany’s Schilfsandstein, and the loss of sea creatures such as sea lilies. The idea was long doubted until studies in the Dolomites backed it from the late 2000s. The likely trigger was a burst of volcanic eruptions that poured out the Wrangellia basalts, now in Alaska and British Columbia, releasing carbon dioxide and warming the climate (the link is likely but contested, as the eruptions are not precisely dated).',
        'Many groups suffered, at sea and on land. Afterwards the living world looked more modern: dinosaurs became far more varied and common, and the episode also saw the first reefs of modern-style corals, the first rock-forming chalky plankton, and new conifers, insects, crocodile relatives, lizards, turtles and mammal relatives.',
      ],
      facts: [
        { label: 'When', value: 'About 234 to 232 million years ago' },
        { label: 'How long', value: 'About 1.2 to 1.7 million years, in several humid pulses' },
        { label: 'Likely cause', value: 'Wrangellia volcanic eruptions (contested)' },
        { label: 'Aftermath', value: 'Dinosaurs diversified; modern-style reefs and conifers spread' },
        { label: 'Source', value: 'Dal Corso et al. 2020, Science Advances' },
      ],
      keywords: ['carnian pluvial', 'carnian pluvial episode', 'carnian pluvial event', 'cpe', 'rain', 'triassic', 'wrangellia', 'monsoon', 'dinosaurs'],
    },
    {
      id: 'carboniferous-rainforest-collapse',
      kind: 'Climate event',
      title: 'Carboniferous rainforest collapse',
      dateText: 'About 305 million years ago (Late Carboniferous)',
      placeText: 'The coal forests of Euramerica (today North America and Europe)',
      points: [
        pt({ lon: -89, lat: 38.5, plate: 101, label: 'Rainforest collapse', fromMa: 307, toMa: 303, jumpMa: 305, jumpLabel: 'The coal forests break up, about 305 million years ago', icon: 'flag' }),
      ],
      summary: [
        'The great coal swamps of the Carboniferous, forests of giant club mosses 30 to 40 m tall, covered huge areas along the equator. Around 305 million years ago they broke up into scattered islands as the climate swung between wet and dry, and tree ferns and seed ferns took over. Why exactly is contested: a drier climate linked to ice ages in the south is the main idea.',
        'For land animals the change mattered greatly. Amphibians, which needed wet ground, declined, while reptiles and the ancestors of mammals, whose eggs and skin resist drying, diversified, with new plant-eaters and predators (whether each forest island then had its own animals is contested).',
      ],
      facts: [
        { label: 'When', value: 'About 305 million years ago (Moscovian to Kasimovian)' },
        { label: 'What changed', value: 'Club-moss coal swamps gave way to drier forests' },
        { label: 'Winners', value: 'Reptiles and early relatives of mammals' },
        { label: 'Cause', value: 'A drying, swinging climate (details contested)' },
        { label: 'Source', value: 'Sahney, Benton & Falcon-Lang 2010, Geology' },
      ],
      keywords: ['carboniferous rainforest collapse', 'crc', 'coal forest', 'coal swamp', 'lepidodendron', 'carboniferous', 'amphibians', 'reptiles'],
    },
    {
      id: 'western-interior-seaway',
      kind: 'Lost landscape',
      title: 'Western Interior Seaway',
      dateText: 'About 100 to 66 million years ago (Late Cretaceous)',
      placeText: 'Across the middle of North America, from the Gulf of Mexico to the Arctic',
      points: [
        pt({ lon: -99, lat: 38.8, plate: 101, label: 'Western Interior Seaway', fromMa: 100, toMa: 66, jumpMa: 85, jumpLabel: 'The seaway, about 85 million years ago', icon: 'sea', zoom: 2 }),
      ],
      summary: [
        'In the Late Cretaceous, with sea levels far higher than today, a shallow sea flooded the middle of North America, about 1,000 km wide or more, mostly around 200 m deep and perhaps 600 to 760 m at its deepest. It split the continent into two: Laramidia in the west, home of Tyrannosaurus and Triceratops, and Appalachia in the east, each with its own dinosaurs.',
        'Its warm waters were full of mosasaurs, plesiosaurs, giant fish such as Xiphactinus, sharks and huge clams, with Pteranodon flying overhead. The chalk of Kansas and the shales of the Dakotas are its sea floor. As sea level fell towards the end of the Cretaceous, the sea drained away to the south and north.',
      ],
      facts: [
        { label: 'When', value: 'About 100 to 66 million years ago' },
        { label: 'Size', value: 'About 1,000 km wide or more; mostly about 200 m deep' },
        { label: 'Split', value: 'Laramidia (west) from Appalachia (east)' },
        { label: 'Rocks', value: 'Niobrara Chalk, Pierre Shale' },
      ],
      keywords: ['western interior seaway', 'laramidia', 'appalachia', 'cretaceous', 'inland sea', 'niobrara', 'mosasaur', 'kansas'],
    },
    {
      id: 'petm',
      kind: 'Climate event',
      title: 'Paleocene–Eocene Thermal Maximum',
      dateText: 'About 56 million years ago, lasting about 200,000 years',
      placeText: 'Worldwide; best known on land from the Bighorn Basin, Wyoming',
      points: [
        pt({ lon: -108.3, lat: 44.3, plate: 101, label: 'PETM', fromMa: 56.05, toMa: 55.85, jumpMa: 55.95, jumpLabel: 'The heat spike, 56 million years ago', icon: 'flag' }),
      ],
      summary: [
        'Within a few thousand years, a huge release of carbon warmed the whole Earth by about 5 to 8 °C (estimates vary), on top of an already warm climate. Where the carbon came from is contested: volcanic activity as the North Atlantic opened, and methane from the sea floor or from melting permafrost, are the main ideas. It took about 170,000 to 200,000 years to cool again.',
        'The oceans turned more acidic and many deep-sea creatures died out. On land, forests reached the Arctic, and new mammals spread across North America, Europe and Asia almost at once: the first primates, even-toed hoofed mammals and early horses. Some mammals shrank in the heat: the early horse Sifrhippus shrank by about 30%, to the size of a small house cat, then grew again as it cooled (Secord et al. 2012).',
        'It is studied closely as the best natural example of what a rapid rise in carbon dioxide does.',
      ],
      facts: [
        { label: 'When', value: 'About 56 million years ago' },
        { label: 'Warming', value: 'About 5 to 8 °C worldwide' },
        { label: 'How long', value: 'About 170,000 to 200,000 years' },
        { label: 'Carbon source', value: 'Volcanoes and methane (contested)' },
      ],
      keywords: ['petm', 'paleocene eocene thermal maximum', 'thermal maximum', 'global warming', 'hyperthermal', 'sifrhippus', 'eocene', 'paleocene'],
    },
    {
      id: 'grande-coupure',
      kind: 'Climate event',
      title: 'Eocene–Oligocene cooling and the Grande Coupure',
      dateText: 'About 34 million years ago',
      placeText: 'Worldwide; Antarctica froze over and Europe’s animals were replaced',
      points: [
        pt({ lon: 2.35, lat: 48.85, plate: 305, label: 'Grande Coupure', fromMa: 34, toMa: 33.5, jumpMa: 33.8, jumpLabel: 'The big cooling, about 34 million years ago', icon: 'flag' }),
      ],
      summary: [
        'About 34 million years ago the warm “greenhouse” world of the Eocene ended. As carbon dioxide fell, and as Antarctica was cut off by a cold current circling it, a permanent ice sheet spread across Antarctica in a few hundred thousand years. Global temperatures dropped, and the world has had ice at its poles ever since.',
        'In Europe the change is called the Grande Coupure, the “great break”. Many of the continent’s own mammals died out, including most of the horse-like palaeotheres and about three quarters of its native even-toed hoofed mammals, while newcomers from Asia arrived as the seaways between them closed: rhinos, new rodents and new carnivores. Whether the cooling or the newcomers did most of the damage is contested.',
      ],
      facts: [
        { label: 'When', value: 'About 34 million years ago (33.9)' },
        { label: 'What changed', value: 'Antarctica’s ice sheet formed; the world cooled' },
        { label: 'In Europe', value: 'Native mammals replaced by newcomers from Asia (cause contested)' },
      ],
      keywords: ['grande coupure', 'eocene oligocene', 'eocene-oligocene transition', 'antarctic ice', 'cooling', 'palaeothere', 'oligocene'],
    },
    {
      id: 'messinian-salinity-crisis',
      kind: 'Climate event',
      title: 'Messinian salinity crisis and Zanclean flood',
      dateText: 'About 5.97 to 5.33 million years ago (Late Miocene)',
      placeText: 'The Mediterranean Sea and the Strait of Gibraltar',
      points: [
        pt({ lon: 18, lat: 35, plate: 715, label: 'Salt Mediterranean', fromMa: 5.97, toMa: 5.335, jumpMa: 5.6, jumpLabel: 'The Mediterranean dries, about 5.6 million years ago', icon: 'flag', zoom: 3 }),
        pt({ lon: -5.6, lat: 35.95, plate: 707, label: 'Zanclean flood', fromMa: 5.335, toMa: 5.32, jumpMa: 5.333, jumpLabel: 'The Atlantic pours back in, 5.33 million years ago', icon: 'river', zoom: 4 }),
      ],
      summary: [
        'As Africa pushed into Europe, the channels joining the Mediterranean to the Atlantic closed. Cut off, the sea lost water to evaporation faster than rivers could replace it, and over about 640,000 years it largely dried out, leaving nearly a million cubic kilometres of salt under today’s sea floor, about 4% of all the salt in the oceans. How low it fell is contested, perhaps about 1.5 km below the ocean.',
        'Rivers such as the Nile and the Rhône cut deep canyons down to the new low level. Then, 5.33 million years ago, the Atlantic broke back through at Gibraltar in the Zanclean flood. One model suggests a trickle for perhaps thousands of years, then 90% of the water in a few months to two years, raising the sea by more than 10 m a day at its peak (Garcia-Castellanos et al. 2009; contested: others argue for a slower refilling).',
      ],
      facts: [
        { label: 'When', value: 'About 5.97 to 5.33 million years ago' },
        { label: 'Salt left behind', value: 'Nearly a million cubic kilometres' },
        { label: 'How it ended', value: 'The Zanclean flood through the Strait of Gibraltar' },
        { label: 'Refilling speed', value: 'Months to a few years, or slower (contested)' },
      ],
      keywords: ['messinian salinity crisis', 'messinian', 'zanclean flood', 'zanclean', 'mediterranean', 'gibraltar', 'salt', 'evaporite', 'miocene'],
    },
    {
      id: 'isthmus-of-panama',
      kind: 'Land bridge',
      title: 'Isthmus of Panama and the Great American Interchange',
      dateText: 'Closed about 2.8 million years ago (contested)',
      placeText: 'Panama, joining North and South America',
      points: [
        pt({ lon: -79.5, lat: 9, plate: 230, label: 'Isthmus of Panama', fromMa: 3, toMa: 2.5, jumpMa: 2.8, jumpLabel: 'The land bridge closes, about 2.8 million years ago', icon: 'flag', zoom: 3 }),
      ],
      summary: [
        'For tens of millions of years South America was an island continent with its own animals: ground sloths, glyptodonts, terror birds and marsupial predators. As volcanic islands and rising land closed the gap with Central America, animals could walk between the continents. A full land connection about 2.8 million years ago is the common view, though some argue it was largely closed much earlier, around 15 to 13 million years ago (contested).',
        'In the Great American Biotic Interchange, armadillos, ground sloths, opossums, porcupines and terror birds went north, while cats, dogs, bears, horses, camels, deer and elephant relatives went south. Northern mammals did better in the long run, and many South American groups died out. The new barrier also split the Caribbean from the Pacific and changed ocean currents, which may have helped bring on the ice ages (contested).',
      ],
      facts: [
        { label: 'Closed', value: 'About 2.8 million years ago (contested; perhaps earlier)' },
        { label: 'Went north', value: 'Armadillos, ground sloths, opossums, porcupines' },
        { label: 'Went south', value: 'Cats, dogs, bears, camels, horses, deer' },
      ],
      keywords: ['isthmus of panama', 'panama', 'great american interchange', 'great american biotic interchange', 'gabi', 'land bridge', 'pliocene', 'terror bird'],
    },
    {
      id: 'toba-supereruption',
      kind: 'Supereruption',
      title: 'Toba supereruption',
      dateText: 'About 74,000 years ago',
      placeText: 'Lake Toba, Sumatra, Indonesia',
      points: [
        pt({ lon: 98.8, lat: 2.6, plate: 616, label: 'Toba eruption', fromMa: 0.0745, toMa: 0.0735, jumpMa: 0.074, jumpLabel: 'The eruption, about 74,000 years ago', icon: 'ash', zoom: 4 }),
      ],
      summary: [
        'The largest volcanic eruption of the last 2 million years blew out thousands of cubic kilometres of magma (estimates range from 2,000 to 6,000; a recent one is about 3,800) and left a crater about 100 km long, now Lake Toba. Ash fell across South Asia, and fine glass from it has been found as far away as South Africa, Ethiopia and Lake Malawi.',
        'It was once argued that a “volcanic winter” afterwards nearly wiped out early humans, squeezing our ancestors down to a few thousand people. That is now widely doubted (contested): stone tools in India from just below and above the ash, and sites in South Africa, suggest people carried on through it, and ash in Lake Malawi shows no volcanic winter in East Africa.',
      ],
      facts: [
        { label: 'When', value: 'About 74,000 years ago' },
        { label: 'Size', value: 'Thousands of km³ of magma, perhaps about 3,800 (VEI 8)' },
        { label: 'Effect on humans', value: 'A near-extinction idea, now widely doubted (contested)' },
      ],
      keywords: ['toba', 'supereruption', 'lake toba', 'sumatra', 'volcanic winter', 'bottleneck', 'youngest toba tuff', 'volcano'],
    },
    {
      id: 'missoula-floods',
      kind: 'Megaflood',
      title: 'Missoula floods',
      dateText: 'About 20,000 to 14,000 years ago (end of the last ice age)',
      placeText: 'Montana, Idaho, Washington and Oregon, USA',
      points: [
        pt({ lon: -118.5, lat: 47.3, plate: 124, label: 'Missoula floods', fromMa: 0.02, toMa: 0.014, jumpMa: 0.016, jumpLabel: 'The floods, about 16,000 years ago', icon: 'river', zoom: 5 }),
      ],
      summary: [
        'A tongue of the ice sheet blocked the Clark Fork River in Idaho, damming Glacial Lake Missoula in western Montana, which held about half as much water as Lake Michigan. Each time the lake grew deep enough the ice dam floated and burst, and the lake drained in a great rush, sending a wall of water across Washington to the Columbia River and the Pacific.',
        'It happened again and again: dozens of times, perhaps more than a hundred. The floods stripped the soil to bare rock and carved dry waterfalls, giant ripple marks and deep channels: the Channeled Scablands. Geologist J Harlen Bretz proposed the idea of a great flood in the 1920s and was ridiculed for decades before he was proved right.',
      ],
      facts: [
        { label: 'When', value: 'About 20,000 to 14,000 years ago' },
        { label: 'How many', value: 'Dozens, perhaps more than 100 (contested)' },
        { label: 'Left behind', value: 'The Channeled Scablands, Dry Falls, giant ripples' },
      ],
      keywords: ['missoula floods', 'lake missoula', 'channeled scablands', 'bretz', 'megaflood', 'ice age flood', 'dry falls', 'washington'],
    },
    {
      id: 'green-sahara',
      kind: 'Climate event',
      title: 'Green Sahara (African Humid Period)',
      dateText: 'About 14,500 to 5,500 years ago',
      placeText: 'The Sahara, North Africa; Lake Mega-Chad',
      points: [
        pt({ lon: 15, lat: 15, plate: 715, label: 'Green Sahara', fromMa: 0.0145, toMa: 0.0055, jumpMa: 0.009, jumpLabel: 'The green Sahara, about 9,000 years ago', icon: 'lake', zoom: 3 }),
      ],
      summary: [
        'Small changes in Earth’s orbit made northern summers stronger, pulling the African monsoon far north. The Sahara turned to grassland and scrub with rivers and lakes; Lake Chad swelled into Lake Mega-Chad, about 361,000 km² and up to 160 m deep, nearly the size of the Caspian Sea today.',
        'Hippos, crocodiles, elephants and giraffes lived across what is now desert, and people fished and herded cattle there, leaving rock paintings of swimmers and cattle. As the orbit kept shifting the rains retreated south and the desert returned, ending around 5,500 years ago; whether the end was sudden or gradual is contested.',
      ],
      facts: [
        { label: 'When', value: 'About 14,500 to 5,500 years ago' },
        { label: 'Cause', value: 'Earth’s orbit strengthening the African monsoon' },
        { label: 'Biggest lake', value: 'Lake Mega-Chad, about 361,000 km²' },
      ],
      keywords: ['green sahara', 'african humid period', 'sahara', 'lake mega-chad', 'mega chad', 'monsoon', 'holocene', 'rock art'],
    },
    {
      id: 'doggerland',
      kind: 'Lost landscape',
      title: 'Doggerland',
      dateText: 'Dry land in the ice age; drowned by about 8,000 years ago',
      placeText: 'The southern North Sea, between Britain and mainland Europe',
      points: [
        pt({ lon: 2.5, lat: 54.5, plate: 315, label: 'Doggerland', fromMa: 0.02, toMa: 0.0075, jumpMa: 0.011, jumpLabel: 'Doggerland, about 11,000 years ago', icon: 'swamp', zoom: 4 }),
      ],
      summary: [
        'When the ice sheets held so much water that the sea was over 100 m lower, Britain was joined to Europe by a broad lowland of hills, marshes, lakes and rivers, now named Doggerland after the Dogger Bank. Mammoths, red deer and aurochs lived there, and hunter-gatherers fished and hunted along its rivers.',
        'As the ice melted the sea rose and slowly drowned it. By about 8,000 years ago Britain had become an island, and a huge undersea landslide off Norway, the Storegga Slide, sent a tsunami across the North Sea about 8,150 years ago (how much of the last land it flooded is contested). Fishing boats still drag up mammoth bones and stone and antler tools from the sea floor.',
      ],
      facts: [
        { label: 'Drowned', value: 'Mostly by about 8,000 years ago' },
        { label: 'Lived there', value: 'Mammoths, deer, aurochs and hunter-gatherers' },
        { label: 'Storegga tsunami', value: 'About 8,150 years ago' },
      ],
      keywords: ['doggerland', 'dogger bank', 'north sea', 'land bridge', 'storegga', 'mesolithic', 'britain', 'ice age'],
    },
  ],
};
