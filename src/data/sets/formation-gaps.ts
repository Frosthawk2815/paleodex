// Animals that formation write-ups name but whose species lists left out: new entries, plus
// existing species linked to the formations they were found in. Checked against current
// literature (2026).

import type { DataSet } from '@/data/sets/types';

const CDP_AGE = 'About 73.5 million years ago (Late Cretaceous, late Campanian)';

export const FORMATION_GAPS: DataSet = {
  species: [
    // ---- Kirtland and Fruitland ----
    {
      id: 'bistahieversor-sealeyi',
      name: 'Bistahieversor sealeyi',
      common: 'Bistahieversor',
      clade: 'tyrannosauroidea',
      status: 'full',
      ageText: 'About 75.5 to 74.5 million years ago (Late Cretaceous, late Campanian)',
      placeText: 'Bisti/De-Na-Zin Wilderness, San Juan Basin, New Mexico, USA',
      formations: ['kirtland'],
      summary: [
        'A big tyrannosaur about 8 to 9 m long, nicknamed the “Bisti Beast”, known from a skull and skeleton of an adult and a younger animal. It had a deep, narrow snout and an extra opening in the bone above each eye socket, unusual among tyrannosaurs.',
        'Exactly where it sits in the family is debated: some studies place it just outside the tyrannosaurids, others inside them, alongside other southern tyrannosaurs such as Teratophoneus.',
      ],
      facts: [
        { label: 'Named', value: 'Thomas Carr and Thomas Williamson, 2010' },
        { label: 'Length', value: 'About 8–9 m' },
      ],
      keywords: ['bistahieversor', 'bisti beast', 'tyrannosaur', 'theropod', 'new mexico', 'cretaceous'],
    },
    {
      id: 'parasaurolophus-cyrtocristatus',
      name: 'Parasaurolophus cyrtocristatus',
      common: 'Parasaurolophus cyrtocristatus',
      clade: 'hadrosauridae',
      status: 'full',
      ageText: 'About 75.5 million years ago (Late Cretaceous, late Campanian)',
      placeText: 'San Juan Basin, New Mexico, USA',
      formations: ['kirtland'],
      summary: [
        'A Parasaurolophus with a short, strongly curved crest, much shorter than the long tube of its Canadian relative P. walkeri. The first skeleton was collected by Charles H. Sternberg in 1923, near the boundary between the Fruitland and Kirtland formations.',
        'Its short crest led some to suggest it was a female or a young animal of another species. A second skull, found in the Fruitland Formation and described in 2021, showed the short, curled crest belonged to adults and that it was a species of its own.',
      ],
      facts: [{ label: 'Named', value: 'John Ostrom, 1961' }],
      related: [{ id: 'parasaurolophus-walkeri', note: 'The long-crested type species, from Alberta.' }],
      keywords: ['parasaurolophus', 'cyrtocristatus', 'lambeosaurine', 'hadrosaur', 'duck-billed dinosaur', 'new mexico', 'cretaceous'],
    },
    // ---- Deinosuchus on both sides of the seaway ----
    {
      id: 'deinosuchus-schwimmeri',
      name: 'Deinosuchus schwimmeri',
      common: 'Deinosuchus schwimmeri',
      clade: 'crocodylia',
      status: 'full',
      ageText: 'About 82 to 75 million years ago (Late Cretaceous, Campanian)',
      placeText: 'Eastern North America (Appalachia), from New Jersey to Georgia, Alabama and Mississippi',
      formations: ['demopolis'],
      summary: [
        'The eastern Deinosuchus, which lived along the coasts of Appalachia, the eastern landmass cut off from the west by the Western Interior Seaway. It was one of the largest crocodylians ever, and bite marks on sea turtle shells from Alabama and Georgia suggest turtles were a regular meal.',
        'Its bones and teeth come from Georgia, Alabama, Mississippi, North Carolina and New Jersey, including the Mooreville and Demopolis chalks of Alabama and Mississippi. They were long filed as D. rugosus, a name based on teeth too poor to tell species apart; in 2020 they were given this new name, after the palaeontologist David Schwimmer.',
      ],
      facts: [{ label: 'Named', value: 'Adam Cossette and Christopher Brochu, 2020' }],
      related: [{ id: 'deinosuchus-riograndensis', note: 'Its western relative, on Laramidia.' }],
      keywords: ['deinosuchus', 'schwimmeri', 'giant crocodile', 'appalachia', 'alabama', 'georgia', 'cretaceous'],
    },
    {
      id: 'deinosuchus-hatcheri',
      name: 'Deinosuchus hatcheri',
      common: 'Deinosuchus hatcheri',
      clade: 'crocodylia',
      status: 'full',
      ageText: 'About 77 million years ago (Late Cretaceous, Campanian)',
      placeText: 'Montana, USA',
      formations: ['judith-river'],
      summary: [
        'The first species of Deinosuchus named, from bones and bony armour found in Montana, and named after the fossil collector John Bell Hatcher.',
        'Its fossils are too incomplete to tell it apart from the Texas species D. riograndensis, so a 2020 review suggested making the better-known Texas species the standard for the genus. Whether the two are the same species is still open.',
      ],
      facts: [{ label: 'Named', value: 'William Holland, 1909' }],
      related: [{ id: 'deinosuchus-riograndensis', note: 'The better-known western species; possibly the same animal.' }],
      keywords: ['deinosuchus', 'hatcheri', 'giant crocodile', 'montana', 'cretaceous'],
    },
    // ---- Nemegt ----
    {
      id: 'avimimus-nemegtensis',
      name: 'Avimimus nemegtensis',
      common: 'Avimimus nemegtensis',
      clade: 'oviraptorosauria',
      status: 'full',
      ageText: 'About 70 million years ago (Late Cretaceous, Maastrichtian)',
      placeText: 'Nemegt Basin, Gobi Desert, Mongolia',
      formations: ['nemegt'],
      summary: [
        'A second species of the small, long-legged, bird-like oviraptorosaur Avimimus, named from a skull and skeleton and from a bonebed in the lower Nemegt Formation first found by poachers in 2006.',
        'The bonebed holds many individuals that died together, nearly all young adults rather than babies. It was the first oviraptorosaur bonebed found, and suggests these animals lived in flocks, perhaps grouping by age outside the nesting season.',
      ],
      facts: [{ label: 'Named', value: 'Gregory Funston and colleagues, 2018' }],
      related: [{ id: 'avimimus-portentosus', note: 'The first-named species of Avimimus.' }],
      keywords: ['avimimus', 'oviraptorosaur', 'bonebed', 'flock', 'nemegt', 'mongolia', 'cretaceous'],
    },
    // ---- Antarctica ----
    {
      id: 'trinisaura-santamartaensis',
      name: 'Trinisaura santamartaensis',
      common: 'Trinisaura',
      clade: 'elasmaria',
      status: 'full',
      ageText: 'About 73 million years ago (Late Cretaceous, late Campanian)',
      placeText: 'Santa Marta Cove, James Ross Island, Antarctica',
      formations: ['santa-marta'],
      summary: [
        'A small, two-legged plant-eater about 1.5 m long, known from a partial skeleton with a nearly complete hind leg. It was the first ornithopod named from Antarctica and belongs to the elasmarians, a group known mostly from the southern continents.',
        'Its name honours the Argentine geologist Trinidad “Trini” Díaz, and the cove where it was found. The rocks it came from are placed in the Santa Marta Formation by some studies and the Snow Hill Island Formation by others.',
      ],
      facts: [{ label: 'Named', value: 'Rodolfo Coria and colleagues, 2013' }],
      keywords: ['trinisaura', 'elasmarian', 'ornithopod', 'antarctica', 'james ross island', 'cretaceous'],
    },
    // ---- Judith River ----
    {
      id: 'deinodon-horridus',
      name: 'Deinodon horridus',
      common: 'Deinodon',
      clade: 'tyrannosauridae',
      status: 'full',
      ageText: 'About 77 million years ago (Late Cretaceous, Campanian)',
      placeText: 'North-central Montana, USA',
      formations: ['judith-river'],
      summary: [
        'The first tyrannosaur ever named, from teeth that Ferdinand Hayden collected in 1855. Its name means “terrible tooth”.',
        'Teeth alone cannot tell the tyrannosaurs of the time apart, so Deinodon is now treated as a doubtful name (a nomen dubium), not a separate animal. For decades Gorgosaurus and other tyrannosaur skeletons were filed under Deinodon.',
      ],
      facts: [{ label: 'Named', value: 'Joseph Leidy, 1856' }],
      keywords: ['deinodon', 'tyrannosaur', 'nomen dubium', 'teeth', 'montana', 'cretaceous'],
    },
    {
      id: 'medusaceratops-lokii',
      name: 'Medusaceratops lokii',
      common: 'Medusaceratops',
      clade: 'ceratopsidae',
      status: 'full',
      ageText: 'About 77.5 million years ago (Late Cretaceous, Campanian)',
      placeText: 'Near Havre, Montana, USA',
      formations: ['judith-river'],
      summary: [
        'A horned dinosaur with large, curling hooks along the edge of its frill, named after Medusa, whose hair was snakes, and the god Loki, for its horn shapes. It is known from a bonebed in Montana.',
        'It was first described as a chasmosaurine, the long-frilled group of Triceratops. A restudy in 2018, with more of the skull, moved it to the centrosaurines, the group of Centrosaurus and Styracosaurus.',
      ],
      facts: [{ label: 'Named', value: 'Michael Ryan, Anthony Russell and Scott Hartman, 2010' }],
      keywords: ['medusaceratops', 'centrosaurine', 'ceratopsid', 'horned dinosaur', 'montana', 'cretaceous'],
    },
    // ---- Santa Maria ----
    {
      id: 'saturnalia-tupiniquim',
      name: 'Saturnalia tupiniquim',
      common: 'Saturnalia',
      clade: 'sauropodomorpha',
      status: 'full',
      ageText: 'About 233 million years ago (Late Triassic, Carnian)',
      placeText: 'Around Santa Maria, Rio Grande do Sul, Brazil',
      formations: ['santa-maria'],
      summary: [
        'One of the earliest dinosaurs, a slender two-legged animal about 1.5 m long with a small head. It was an early sauropodomorph, a distant relative of the later long-necked giants.',
        'Its name comes from the Roman winter festival Saturnalia, because it was found during Brazil’s carnival; tupiniquim is a word for things native to Brazil.',
      ],
      facts: [
        { label: 'Named', value: 'Max Langer and colleagues, 1999' },
        { label: 'Length', value: 'About 1.5 m' },
      ],
      keywords: ['saturnalia', 'sauropodomorph', 'early dinosaur', 'brazil', 'triassic'],
    },
    // ---- Cañadón Asfalto ----
    {
      id: 'condorraptor-currumili',
      name: 'Condorraptor currumili',
      common: 'Condorraptor',
      clade: 'megalosauroidea',
      status: 'full',
      ageText: 'About 179 to 177 million years ago (Early Jurassic, Toarcian)',
      placeText: 'Cerro Cóndor, Chubut, Argentina',
      formations: ['canadon-asfalto'],
      summary: [
        'A medium-sized meat-eating dinosaur, among the earliest large predators known from South America. It is named from a shin bone, with a partial skeleton that may belong to the same animal.',
        'It is a close relative of Piatnitzkysaurus from the same rocks; the two form a small family, the piatnitzkysaurids. Its species name honours Hipólito Currumil, the landowner who found the site.',
      ],
      facts: [{ label: 'Named', value: 'Oliver Rauhut, 2005' }],
      related: [{ id: 'piatnitzkysaurus-floresi', note: 'Its closest known relative, from the same formation.' }],
      keywords: ['condorraptor', 'piatnitzkysaurid', 'megalosauroid', 'theropod', 'argentina', 'jurassic'],
    },
    // ---- Karoo ----
    {
      id: 'dicynodon-lacerticeps',
      name: 'Dicynodon lacerticeps',
      common: 'Dicynodon',
      clade: 'dicynodontia',
      status: 'full',
      ageText: 'About 255 to 252 million years ago (latest Permian)',
      placeText: 'Karoo Basin, South Africa',
      formations: ['karoo-daptocephalus'],
      summary: [
        'A plant-eating synapsid with a turtle-like beak and a pair of tusks, and no other teeth. It was the first dicynodont named, and the whole group takes its name from it; its name means “two dog-teeth”.',
        'For over a century almost any dicynodont was put in Dicynodon, until there were more than 160 species. A 2011 revision cut it down to this species and one from Tanzania. These rocks were once called the Dicynodon Assemblage Zone after it.',
      ],
      facts: [{ label: 'Named', value: 'Richard Owen, 1845' }],
      keywords: ['dicynodon', 'dicynodont', 'synapsid', 'therapsid', 'karoo', 'south africa', 'permian'],
    },
    // ---- Cerro del Pueblo ----
    {
      id: 'coahuilaceratops-magnacuerna',
      name: 'Coahuilaceratops magnacuerna',
      common: 'Coahuilaceratops',
      clade: 'ceratopsidae',
      status: 'full',
      ageText: CDP_AGE,
      placeText: 'Coahuila, Mexico',
      formations: ['cerro-del-pueblo'],
      summary: [
        'A chasmosaurine horned dinosaur, the first named from Mexico. Its brow horns may have been over 1 m long, among the largest of any horned dinosaur, which is what its species name, “great horn”, means.',
        'It is known from a partial skull and skeleton of an adult, and some bones of a young one.',
      ],
      facts: [{ label: 'Named', value: 'Mark Loewen and colleagues, 2010' }],
      keywords: ['coahuilaceratops', 'chasmosaurine', 'ceratopsid', 'horned dinosaur', 'mexico', 'cretaceous'],
    },
    // ---- Donguz ----
    {
      id: 'eryosuchus-garjainovi',
      name: 'Eryosuchus garjainovi',
      common: 'Eryosuchus',
      clade: 'temnospondyli',
      status: 'full',
      ageText: 'About 245 to 240 million years ago (Middle Triassic)',
      placeText: 'Orenburg Oblast, southern Urals, Russia',
      formations: ['donguz'],
      summary: [
        'A huge, flat-headed amphibian that lurked in rivers like a crocodile, with a skull over 1 m long in the largest specimens and a body up to about 3.5 m. It is the most common animal of the Donguz rocks, known from many skulls and skeletons.',
        'Three species were named from here in 1966; this one and the type species are the best supported.',
      ],
      facts: [{ label: 'Named', value: 'Vitaly Ochev, 1966' }],
      keywords: ['eryosuchus', 'capitosaur', 'temnospondyl', 'amphibian', 'russia', 'triassic'],
    },
    // ---- Csehbánya ----
    {
      id: 'hungarosaurus-tormai',
      name: 'Hungarosaurus tormai',
      common: 'Hungarosaurus',
      clade: 'ankylosauria',
      status: 'full',
      ageText: 'About 86 to 84 million years ago (Late Cretaceous, Santonian)',
      placeText: 'Iharkút, Bakony Mountains, Hungary',
      formations: ['csehbanya'],
      summary: [
        'A nodosaur, an armoured dinosaur without a tail club, about 4 to 4.8 m long and covered in hundreds of bony plates. It is the most completely known Cretaceous ankylosaur from Europe, from several partial skeletons.',
      ],
      facts: [
        { label: 'Named', value: 'Attila Ősi, 2005' },
        { label: 'Length', value: 'About 4–4.8 m' },
      ],
      keywords: ['hungarosaurus', 'nodosaur', 'ankylosaur', 'armoured dinosaur', 'hungary', 'europe', 'cretaceous'],
    },
    // ---- Griman Creek ----
    {
      id: 'kollikodon-ritchiei',
      name: 'Kollikodon ritchiei',
      common: 'Kollikodon',
      clade: 'monotremata',
      status: 'full',
      ageText: 'About 100 to 96 million years ago (Late Cretaceous, Cenomanian)',
      placeText: 'Lightning Ridge, New South Wales, Australia',
      formations: ['griman-creek'],
      summary: [
        'An early monotreme, a relative of the platypus, known from a jaw and part of an upper jaw turned to opal. Its teeth had low, rounded bumps, unlike any other monotreme, perhaps for crushing hard food such as shellfish.',
      ],
      facts: [{ label: 'Named', value: 'Tim Flannery and colleagues, 1995' }],
      keywords: ['kollikodon', 'monotreme', 'mammal', 'opal', 'lightning ridge', 'australia', 'cretaceous'],
    },
    {
      id: 'fostoria-dhimbangunmal',
      name: 'Fostoria dhimbangunmal',
      common: 'Fostoria',
      clade: 'iguanodontia',
      status: 'full',
      ageText: 'About 100 to 96 million years ago (Late Cretaceous, Cenomanian)',
      placeText: 'Lightning Ridge, New South Wales, Australia',
      formations: ['griman-creek'],
      summary: [
        'A plant-eating ornithopod known from opalised bones of several animals, found by opal miner Robert Foster in the 1980s. It is the most complete dinosaur from New South Wales.',
        'Its species name means “sheep yard” in the Yuwaalaraay, Yuwaalayaay and Gamilaraay languages, after the Sheepyard opal field.',
      ],
      facts: [{ label: 'Named', value: 'Phil Bell and colleagues, 2019' }],
      keywords: ['fostoria', 'iguanodontian', 'ornithopod', 'opal', 'lightning ridge', 'australia', 'cretaceous'],
    },
    // ---- Crato ----
    {
      id: 'dastilbe-crandalli',
      name: 'Dastilbe crandalli',
      common: 'Dastilbe',
      clade: 'gonorynchiformes',
      status: 'full',
      ageText: 'About 115 to 113 million years ago (Early Cretaceous, Aptian)',
      placeText: 'Chapada do Araripe, Ceará, Brazil',
      formations: ['crato'],
      summary: [
        'A small fish, usually a few centimetres long, related to the modern milkfish. It is by far the commonest fossil in the Crato limestone, where whole layers are covered in them, perhaps killed when the lake became too salty or low in oxygen.',
        'Some specimens have smaller Dastilbe in their stomachs, so adults ate their own young. Several other species were named, but most are now treated as the same species.',
      ],
      facts: [{ label: 'Named', value: 'David Starr Jordan, 1910' }],
      keywords: ['dastilbe', 'milkfish', 'gonorynchiform', 'fish', 'crato', 'brazil', 'cretaceous'],
    },
    // ---- Madygen ----
    {
      id: 'saurichthys-orientalis',
      name: 'Saurichthys orientalis',
      common: 'Saurichthys orientalis',
      clade: 'saurichthyidae',
      status: 'full',
      ageText: 'About 237 to 230 million years ago (Middle to Late Triassic)',
      placeText: 'Batken region, south-western Kyrgyzstan',
      formations: ['madygen'],
      summary: [
        'A long-snouted predatory fish shaped like a modern needlefish or gar, which ambushed smaller fish in the Madygen lake. Most Saurichthys lived in the sea; this one is among the few known from a lake.',
      ],
      facts: [{ label: 'Named', value: 'Elena Sytchevskaya, 1999' }],
      related: [{ id: 'saurichthys-curionii', note: 'A marine relative from Monte San Giorgio.' }],
      keywords: ['saurichthys', 'fish', 'madygen', 'kyrgyzstan', 'triassic'],
    },
    // ---- John Day ----
    {
      id: 'hypertragulus-hesperius',
      name: 'Hypertragulus hesperius',
      common: 'Hypertragulus',
      clade: 'artiodactyla',
      status: 'full',
      ageText: 'About 30 to 26 million years ago (Oligocene)',
      placeText: 'John Day Fossil Beds National Monument, Oregon, USA',
      formations: ['john-day'],
      summary: [
        'A tiny, hornless hoofed animal like a mouse-deer, related to the living chevrotains. Hypertragulids are the most common fossils in the Turtle Cove Member, where they browsed on shrubs.',
        'Three hypertragulid species have been named from the John Day rocks, but a 2024 study found too little difference among the fossils to show that more than one lived there.',
      ],
      facts: [{ label: 'Named', value: 'Oliver Perry Hay, 1902' }],
      keywords: ['hypertragulus', 'hypertragulid', 'ruminant', 'mouse-deer', 'oregon', 'oligocene'],
    },
    // ---- Siwaliks ----
    {
      id: 'sivatherium-giganteum',
      name: 'Sivatherium giganteum',
      common: 'Sivatherium',
      clade: 'giraffidae',
      status: 'full',
      ageText: 'About 2.6 to 1 million years ago (Pleistocene)',
      placeText: 'Siwalik Hills, northern India and Pakistan',
      formations: ['siwaliks'],
      summary: [
        'A massive, short-necked relative of the giraffe, built more like a moose or an ox. It had two pairs of bony horns (ossicones): small cone-shaped ones over the eyes and huge, broad branching ones behind. By weight it was one of the largest ruminants that ever lived.',
        'Its name means “Shiva’s beast”. Hugh Falconer and Proby Cautley named it from a skull found in the Siwalik Hills.',
      ],
      facts: [{ label: 'Named', value: 'Hugh Falconer and Proby Cautley, 1836' }],
      keywords: ['sivatherium', 'giraffid', 'giraffe', 'ruminant', 'siwaliks', 'india', 'pleistocene'],
    },
  ],
  // Existing species linked to the formations whose write-ups name them.
  upgrades: {
    'alamosaurus-sanjuanensis': { formations: ['ojo-alamo', 'javelina'] },
    'gansus-yumenensis': { formations: ['xiagou', 'jiufotang'] },
    'yunnanosaurus-huangi': { formations: ['lufeng', 'fengjiahe'] },
    'brachylophosaurus-canadensis': { formations: ['oldman', 'judith-river'] },
    // Troodon formosus was named in 1856 from a tooth from the Judith River Formation.
    'stenonychosaurus-inequalis': { formations: ['two-medicine', 'dinosaur-park', 'prince-creek', 'judith-river'] },
    'varanus-komodoensis': { formations: ['liang-bua'] },
    'mammuthus-columbi': { formations: ['la-brea', 'santa-rosa-island'] },
    // Widespread animals added to more of the formations they are known from.
    // Cretoxyrhina was named from teeth from the English Chalk at Lewes.
    'cretoxyrhina-mantelli': { formations: ['niobrara', 'greenhorn-carlile', 'pierre-shale', 'chalk'] },
    'squalicorax-falcatus': { formations: ['niobrara', 'pierre-shale', 'chalk'] },
    'xiphactinus-audax': { formations: ['niobrara', 'pierre-shale'] },
    'clidastes-propython': { formations: ['demopolis', 'niobrara', 'pierre-shale'] },
    'edmontosaurus-annectens': { formations: ['hell-creek', 'lance', 'frenchman', 'scollard'] },
    // Both were named from Dockum fossils from Texas (Post Quarry and near Spur).
    'postosuchus-kirkpatricki': { formations: ['dockum', 'chinle'] },
    'desmatosuchus-spurensis': { formations: ['dockum', 'chinle'] },
    // Named from a skull from the John Day Formation.
    'daeodon-shoshonensis': { formations: ['john-day', 'agate'] },
    'pogonodon-davisi': { formations: ['john-day', 'white-river'] },
    'arctodus-simus': { formations: ['la-brea'] },
    'camelops-hesternus': { formations: ['la-brea'] },
    'ursus-arctos': { formations: ['harbin'] },
    'equus-ferus-przewalskii': { formations: ['harbin'] },
    'homo-erectus': { formations: ['olduvai', 'chongzuo-caves', 'koobi-fora', 'nachukui'] },
  },
};
