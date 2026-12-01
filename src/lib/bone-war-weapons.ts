// Bone War: how each animal attacks, for the attack animations. Most animals bite, with teeth like
// their own; animals whose main weapon is something else use that: birds of prey close their
// talons, therizinosaurs, megaraptors and ground sloths slash with their arm claws (as many claws as
// they have), giants stomp with their family's footprint, and animals with horns, tusks, antlers,
// domes, clubs or spikes bash with them.

import { cladePath } from '@/lib/life';
import { cardFor } from '@/lib/bone-war';

// Teeth (and beaks) for a bite.
export type Jaw =
  | 'moray'
  | 'thylacoleo'
  | 'archaeocete'
  | 'sperm'
  | 'tusked'
  | 'toothcomb'
  | 'hominin'
  | 'robust'
  | 'pavement'
  | 'whorl'
  | 'needles'
  | 'frog'
  | 'leaf'
  | 'toothless'
  | 'crusher' | 'serrated' | 'notched' | 'spinosaur' | 'conical' | 'rosette' | 'peg' | 'shark' | 'fangs' | 'sabre' | 'venom' | 'beak' | 'incisors' | 'blades';
// Footprints for a stomp.
// Footprints. Four-legged animals show the print of a front foot, two-legged ones a hind foot.
// sauropod: the horseshoe-shaped hand print with its thumb claw; titanosaur: the same without the
// claw (titanosaurs had lost their fingers); sauropodiform: the hand of the near-sauropods, which
// still had fingers. bird: three toes forward and one back; ratite: three toes and no back toe;
// rhino, fourtoe, fivetoe: three, four or five toes round a pad; threetoe: a middle hoof with a
// smaller toe each side; cloven4: two hooves with two side toes that reach the ground; camel: two
// broad, soft pads with small nails; sthenurine: the one big toe of short-faced kangaroos.
export type Foot =
  | 'sauropod' | 'titanosaur' | 'sauropodiform' | 'elephant' | 'ornithopod' | 'bird' | 'ratite' | 'ostrich'
  | 'rhino' | 'fourtoe' | 'fivetoe' | 'horse' | 'threetoe' | 'cloven' | 'cloven4' | 'camel' | 'diprotodon' | 'kangaroo' | 'sthenurine';
// Weapons for a bash, rising from below (and the spear humans thrust).
// Tail weapons: the thagomizer, clubs and fish tail fins swing in an arc; whales and manatees
// slap their flukes down.
export type Bash =
  | 'thagomizer'
  | 'thagomizer4'
  | 'kentro'
  | 'macuahuitl'
  | 'spikedclub'
  | 'mace'
  | 'ringed'
  | 'slap'
  | 'humpback'
  | 'paddle'
  | 'manta'
  | 'tailfin'
  | 'sharktail'
  | 'thresher'
  | 'spear' | 'ceratopsian' | 'rhino' | 'twin' | 'bovid' | 'antlers' | 'dome' | 'club' | 'spikes' | 'tusks' | 'lance' | 'forked' | 'rump';

// Teeth on the roof of the mouth: pterygoid teeth (a short row near the middle, as in mosasaurs and
// iguanas), palatine teeth (a row running alongside the main teeth, as in snakes, the tuatara, pike
// and salmon), or palatal fangs (big fangs on the palate, as in early tetrapods, temnospondyls and
// lobe-finned fish).
export type Palate = 'pterygoid' | 'palatine' | 'fangs';

export type Weapon =
  // palate: a second row of teeth on the roof of the mouth, seen behind the main row.
  | { kind: 'bite'; jaw: Jaw; palate?: Palate }
  // Closing feet (birds of prey) or pincers (crabs, sea scorpions, radiodonts, insects' mandibles).
  | { kind: 'grip'; style: 'talons' | 'pincer' }
  | { kind: 'slash'; claws: number }
  | { kind: 'stomp'; foot: Foot }
  | { kind: 'bash'; shape: Bash };

const bite = (jaw: Jaw, palate?: Palate): Weapon => (palate ? { kind: 'bite', jaw, palate } : { kind: 'bite', jaw });
const stomp = (foot: Foot): Weapon => ({ kind: 'stomp', foot });
const bash = (shape: Bash): Weapon => ({ kind: 'bash', shape });
const slash = (claws: number): Weapon => ({ kind: 'slash', claws });
const TALONS: Weapon = { kind: 'grip', style: 'talons' };
const PINCER: Weapon = { kind: 'grip', style: 'pincer' };

// By group; a species takes the weapon of the most specific group it belongs to.
const BY_CLADE: Record<string, Weapon> = {
  // Dinosaurs
  theropoda: bite('serrated'),
  tyrannosauridae: bite('crusher'), // thick, bone-crushing teeth
  // Interlocking snout-tip rosettes with a notch between them: a fish trap.
  spinosauridae: bite('spinosaur'),
  // A toothless gap (the subnarial notch) between the snout tip and the upper jaw.
  dilophosauridae: bite('notched'),
  coelophysidae: bite('notched'),
  // Raptors held prey down with the sickle claw but struck with the three claws on each arm.
  dromaeosauridae: slash(3),
  alvarezsauridae: slash(1), // the one big claw on each arm
  therizinosauria: slash(3),
  megaraptora: slash(3),
  ornithomimosauria: bite('beak'),
  oviraptorosauria: bite('beak'),
  aves: bite('beak'),
  avialae: bite('beak'),
  hesperornithes: bite('conical'),
  sauropodomorpha: stomp('sauropod'),
  titanosauria: stomp('titanosaur'),
  plateosauridae: slash(1), // the big thumb claw
  ornithischia: bite('beak'),
  heterodontosauridae: bite('fangs'),
  iguanodontia: stomp('ornithopod'),
  ceratopsidae: bash('ceratopsian'),
  pachycephalosauridae: bash('dome'),
  parankylosauria: bash('spikes'), // tails unknown for most; Stegouros's macuahuitl is below
  stegosauria: bash('thagomizer'),
  scelidosauridae: bash('spikes'),
  // Pterosaurs
  pterosauria: bite('conical'),
  azhdarchidae: bite('beak'),
  pteranodontidae: bite('beak'),
  tapejaridae: bite('beak'),
  // Birds
  accipitriformes: TALONS,
  accipitridae: TALONS,
  pandionidae: TALONS,
  falconidae: TALONS,
  strigiformes: TALONS,
  strigidae: TALONS,
  tytonidae: TALONS,
  aegypiinae: bite('beak'),
  gypaetinae: bite('beak'),
  cathartidae: bite('beak'),
  sagittariidae: stomp('bird'), // the secretary bird kicks its prey
  palaeognathae: stomp('ratite'),
  struthionidae: stomp('ostrich'),
  casuariidae: slash(1), // the dagger claw
  apterygidae: bite('beak'),
  tinamidae: bite('beak'),
  dromornithidae: stomp('ratite'),
  // Other reptiles
  crocodylomorpha: bite('conical'),
  phytosauria: bite('conical'),
  choristodera: bite('conical'),
  proterosuchidae: bite('conical'),
  rauisuchidae: bite('serrated'),
  ornithosuchidae: bite('serrated'),
  poposauroidea: bite('beak'),
  aetosauria: bash('spikes'),
  mosasauridae: bite('peg', 'pterygoid'),
  sauropterygia: bite('rosette'),
  ichthyosauria: bite('peg'),
  thalattosauria: bite('conical'),
  testudines: bite('beak'),
  squamata: bite('conical'),
  varanidae: bite('serrated'),
  serpentes: bite('venom', 'palatine'), // snakes' palatine and pterygoid rows, behind the fangs
  boidae: bite('peg', 'palatine'), // constrictors: rows of hooked teeth, no fangs, and more on the palate
  pythonidae: bite('peg', 'palatine'),
  pareiasauria: bash('dome'),
  rhynchosauria: bite('beak'),
  // Synapsids
  synapsida: bite('conical'),
  sphenacodontidae: bite('serrated'),
  varanopidae: bite('serrated'),
  gorgonopsia: bite('sabre'),
  therocephalia: bite('fangs'),
  cynodontia: bite('fangs'),
  dinocephalia: bash('dome'), // head-butting
  dicynodontia: bash('tusks'),
  // Mammals
  mammalia: bite('fangs'),
  machairodontinae: bite('sabre'),
  nimravidae: bite('sabre'),
  thylacoleonidae: bite('thylacoleo'),
  odobenidae: bash('tusks'),
  cetacea: bite('peg'),
  mysticeti: bash('slap'), // flukes move up and down, so whales slap rather than swing
  sirenia: bash('slap'), // dugongs and Steller's sea cow have whale-like flukes
  trichechidae: bash('paddle'), // manatees have a rounded paddle
  proboscidea: stomp('elephant'),
  rhinocerotidae: bash('rhino'),
  brontotheriidae: bash('forked'),
  chalicotheriidae: slash(3),
  dinocerata: bash('tusks'),
  embrithopoda: bash('twin'),
  giraffidae: stomp('cloven'),
  camelidae: stomp('camel'), // living camels and llamas walk on soft pads, not hoof tips
  diprotodontidae: stomp('diprotodon'),
  vombatidae: bash('rump'), // wombats defend themselves with the tough plate over their rump
  pilosa: slash(3),
  cingulata: slash(3),
  glyptodontidae: bash('ringed'), // a tail armoured in flexible rings; only Doedicurus had a club
  pholidota: slash(3),
  tubulidentata: slash(4),
  perissodactyla: stomp('horse'),
  tapiridae: stomp('fourtoe'), // four toes on the front feet, three behind
  artiodactyla: stomp('cloven'),
  cervidae: bash('antlers'),
  bovidae: bash('bovid'),
  antilocapridae: bash('bovid'),
  suidae: bash('tusks'),
  litopterna: stomp('threetoe'),
  notoungulata: stomp('rhino'), // toxodonts, leontiniids and notohippids: three toes on each foot
  macropodidae: stomp('kangaroo'),
  rodentia: bite('incisors'),
  lagomorpha: bite('incisors'),
  multituberculata: bite('incisors'),
  monotremata: slash(3),
  ornithorhynchidae: slash(1), // the venomous spur
  // Fish
  vertebrata: bite('conical'),
  chondrichthyes: bite('shark'),
  batoidea: bash('manta'), // mantas slap down with their wings
  rhincodontidae: bash('sharktail'), // sharks sweep their tails side to side
  placodermi: bite('blades'),
  xiphiidae: bash('lance'),
  // Invertebrates
  animalia: bash('dome'),
  arthropoda: PINCER,
  radiodonta: PINCER,
  cephalopoda: bite('beak'),

  // ---- Teeth checked family by family ----
  herrerasauridae: bite('serrated'),
  archaeopterygidae: bite('peg'),
  enantiornithes: bite('peg'),
  anchiornithidae: bite('peg'),
  teratornithidae: bite('beak'), // giant soaring scavengers and hunters, not talon-killers
  ankylosauria: bash('spikes'), // armour and spikes; only some had tail clubs (below)
  notosuchia: bite('fangs'), // mammal-like crocodile relatives with incisor, canine and cheek teeth
  mahajangasuchidae: bite('fangs'),
  gavialidae: bite('peg'),
  silesauridae: bite('beak'),
  rhynchocephalia: bite('peg', 'palatine'), // the tuatara's second row, which the lower teeth bite between
  procolophonidae: bite('peg'),
  edaphosauridae: bite('peg'),
  iguanidae: bite('leaf', 'pterygoid'),
  agamidae: bite('peg'),
  chamaeleonidae: bite('peg'),
  gekkonidae: bite('peg'),
  eublepharidae: bite('peg'),
  scincidae: bite('peg'),
  phrynosomatidae: bite('peg'),
  corytophanidae: bite('peg'),
  anura: bite('frog'),
  caudata: bite('peg'),
  gymnophiona: bite('peg'),
  // Pterosaurs
  ctenochasmatidae: bite('needles'),
  dimorphodontidae: bite('rosette'),
  rhamphorhynchidae: bite('rosette'),
  anhangueridae: bite('rosette'),
  ornithocheiridae: bite('rosette'),
  anurognathidae: bite('peg'),
  pterodactylidae: bite('peg'),
  nyctosauridae: bite('beak'),
  // Fish
  actinopterygii: bite('peg'),
  cyprinidae: bite('toothless'),
  danionidae: bite('toothless'),
  characidae: bite('peg'),
  clupeiformes: bite('toothless'),
  acipenseriformes: bite('toothless'),
  syngnathidae: bite('toothless'),
  regalecidae: bite('toothless'),
  tetraodontidae: bite('beak'),
  molidae: bite('beak'),
  serrasalmidae: bite('shark'), // a single row of triangular, razor-edged teeth
  melanocetidae: bite('needles'),
  lepisosteidae: bite('conical'),
  // Morays: long fangs, and a second set of jaws in the throat that shoots forward to grab prey.
  muraenidae: bite('moray'),
  esocidae: bite('conical', 'palatine'), // pike: rows of teeth on the roof of the mouth too
  salmonidae: bite('peg', 'palatine'), // salmon: vomerine and palatine teeth
  temnospondyli: bite('conical', 'fangs'),
  tetrapodomorpha: bite('conical', 'fangs'),
  sarcopterygii: bite('conical', 'fangs'),
  actinistia: bite('conical'),
  ichthyodectidae: bite('rosette'), // Xiphactinus: big fangs at the front
  aulopiformes: bite('rosette'), // Enchodus, the "sabre-toothed herring"
  dipnoi: bite('pavement'),
  holocephali: bite('pavement'),
  eugeneodontida: bite('whorl'),
  pteraspidomorphi: bash('dome'), // jawless: armoured heads, no bite
  osteostraci: bash('dome'),
  myllokunmingiidae: bash('dome'),
  petromyzontiformes: bite('peg'),
  // Mammals
  odontoceti: bite('peg'),
  physeteridae: bite('sperm'),
  kogiidae: bite('sperm'),
  ziphiidae: bite('tusked'),
  strepsirrhini: bite('toothcomb'),
  daubentoniidae: bite('incisors'), // the aye-aye's ever-growing incisors
  diprotodontia: bite('incisors'), // wombats, koalas and possums: big front incisors, no lower canines
  hyracoidea: bite('incisors'),
  myrmecobiidae: bite('peg'),
  pampatheriidae: slash(3),
  entelodontidae: bite('fangs'),
  hippopotamidae: bite('fangs'),
  tayassuidae: bash('tusks'),
  moschidae: bite('sabre'), // musk deer: long tusk-like upper canines, no antlers
  tragulidae: bite('sabre'),
  // Others
  trilobita: bash('dome'),
};

// Single animals that don't follow their group.
const BY_SPECIES: Record<string, Weapon> = {
  'thylacosmilus-atrox': bite('sabre'),
  // Teeth checked one by one
  'australopithecus-afarensis': bite('hominin'),
  // Humans (the genus Homo) fight with a spear, thrust up from below.
  'homo-habilis': bash('spear'),
  'homo-naledi': bash('spear'),
  'homo-erectus': bash('spear'),
  'homo-neanderthalensis': bash('spear'),
  'homo-floresiensis': bash('spear'),
  'homo-longi': bash('spear'),
  'homo-sapiens': bash('spear'),
  'paranthropus-boisei': bite('robust'),
  'paranthropus-robustus': bite('robust'),
  'gigantopithecus-blacki': bite('robust'),
  'pakicetus-inachus': bite('archaeocete'),
  'ambulocetus-natans': bite('archaeocete'),
  'basilosaurus-isis': bite('archaeocete'),
  'dorudon-atrox': bite('archaeocete'),
  'peregocetus-pacificus': bite('archaeocete'),
  'perucetus-colossus': bite('archaeocete'),
  'odobenocetops-peruvianus': bash('tusks'),
  'livyatan-melvillei': bite('conical'), // huge teeth in both jaws, unlike living sperm whales
  'messapicetus-gregarius': bite('peg'), // an early beaked whale that still had a full set
  'placodus-gigas': bite('pavement'),
  'paraplacodus-broilii': bite('pavement'),
  'cyamodus-hildegardis': bite('pavement'),
  'sinocyamodus-xinpuensis': bite('pavement'),
  'psephochelys-polyosteoderma': bite('pavement'),
  'globidens-dakotensis': bite('pavement'), // a mosasaur with ball-shaped shell-crushing teeth
  'ptychodus-mortoni': bite('pavement'),
  'myledaphus-bipartitus': bite('pavement'),
  'heliobatis-radians': bite('pavement'),
  'onchopristis-numida': bash('lance'), // sawfish: the toothed rostrum
  'atlanticopristis-equatorialis': bash('lance'),
  'cetorhinus-maximus': bash('sharktail'),
  'alopias-vulpinus': bash('thresher'), // whips its huge tail to stun fish // the basking shark filters its food
  'leedsichthys-problematicus': bash('tailfin'),
  'limusaurus-inextricabilis': bite('beak'), // toothless as an adult
  'pelecanimimus-polyodon': bite('peg'), // over 200 tiny teeth
  'incisivosaurus-gauthieri': bite('incisors'), // rodent-like front teeth
  'ichthyornis-dispar': bite('peg'),
  'yanornis-martini': bite('peg'),
  'jeholornis-prima': bite('peg'),
  'sapeornis-chaoyangensis': bite('peg'),
  'hydropotes-inermis': bite('sabre'), // the water deer: tusks, no antlers
  'tiarajudens-eccentricus': bite('sabre'), // a plant-eater with sabre-like canines
  'dromaius-novaehollandiae': stomp('ratite'), // emus kick, but have no dagger claw
  'eurotamandua-joresi': slash(3),
  'beelzebufo-ampinga': bite('frog'),
  // Ankylosaurids with tail clubs
  'ankylosaurus-magniventris': bash('club'),
  'euoplocephalus-tutus': bash('club'),
  'pinacosaurus-grangeri': bash('club'),
  'tarchia-tumanovae': bash('club'),
  'scolosaurus-cutleri': bash('club'),
  'akainacephalus-johnsoni': bash('club'),
  'saichania-chulsanensis': bash('club'),
  'anodontosaurus-lambei': bash('club'),
  'zaraapelta-nomadis': bash('club'),
  'talarurus-plicatospineus': bash('club'),
  'tsagantegia-longicranialis': bash('club'),
  'minotaurasaurus-ramachandrani': bash('club'),
  'oohkotokia-horneri': bash('club'),
  'nodocephalosaurus-kirtlandensis': bash('club'),
  'zuul-crurivastator': bash('spikedclub'), // spikes along the tail as well as the club
  // Tails checked one by one
  'kentrosaurus-aethiopicus': bash('kentro'), // pairs of spikes all along the back half of the tail
  'chungkingosaurus-jiangbeiensis': bash('thagomizer4'), // three pairs pointing out and one pair back
  'stegouros-elengassen': bash('macuahuitl'), // a flat frond of paired bony blades
  'antarctopelta-oliveroi': bash('macuahuitl'), // probably, from its tail vertebrae and osteoderms
  'doedicurus-clavicaudatus': bash('mace'), // a fused, spiked tail club about 1 m long
  'megaptera-novaeangliae': bash('humpback'), // flukes with a scalloped trailing edge
  'protosiren-smithae': bash('paddle'),

  'anteosaurus-magnificus': bite('fangs'),
  'moschops-capensis': bash('dome'),
  'monodon-monoceros': bash('lance'),
  'elasmotherium-sibiricum': bash('lance'),
  'paraceratherium-bugtiense': stomp('rhino'),
  'helicoprion-davisii': bite('whorl'),
  'hippopotamus-amphibius': bite('fangs'),
  'diplocaulus-magnicornis': bash('twin'),
  // Footprints checked one by one.
  // Early sauropodomorphs walked on two legs (or sometimes four) with clawed feet, not on a
  // sauropod's elephant-like pads; they fought with the big thumb claw, like Plateosaurus.
  'eoraptor-lunensis': slash(1),
  'sarahsaurus-aurifontanalis': slash(1),
  'glacialisaurus-hammeri': slash(1),
  'massospondylus-carinatus': slash(1),
  'massospondylus-kaalae': slash(1),
  'aardonyx-celestae': slash(1),
  'panphagia-protos': slash(1),
  'ruehleia-bedheimensis': slash(1),
  'lufengosaurus-huenei': slash(1),
  'lufengosaurus-magnus': slash(1),
  'xingxiulong-chengi': slash(1),
  'lishulong-wangi': slash(1),
  'nhandumirim-waldsangae': slash(1),
  'coloradisaurus-brevis': slash(1),
  'yunnanosaurus-huangi': slash(1),
  'yunnanosaurus-youngi': slash(1),
  'yimenosaurus-youngi': slash(1),
  'plateosauravus-cullingworthi': slash(1),
  'tuebingosaurus-maierfritzorum': slash(1),
  'ahvaytum-bahndooiveche': slash(1),
  'efraasia-minor': slash(1),
  'guaibasaurus-candelariensis': slash(1),
  'nyana-rooiwalensis': slash(1),
  'saturnalia-tupiniquim': slash(1),
  'thecodontosaurus-antiquus': slash(1),
  'irisosaurus-yimenensis': slash(1),
  'ignavusaurus-rachelis': slash(1),
  'sefapanosaurus-zastronensis': slash(1),
  'leyesaurus-marayensis': slash(1),
  'adeopapposaurus-mognai': slash(1),
  'anchisaurus-polyzelus': slash(1),
  'chuxiongosaurus-lufengensis': slash(1),
  'jingshanosaurus-xinwaensis': slash(1),
  'leonerasaurus-taquetrensis': slash(1),
  'mussaurus-patagonicus': slash(1),
  'ngwevu-intloko': slash(1),
  'pradhania-gracilis': slash(1),
  'seitaad-ruessi': slash(1),
  'buriolestes-schultzi': bite('serrated'), // a small meat-eater with curved, serrated teeth
  // Near-sauropods: big and four-legged, but their hands still had fingers.
  'antetonitrus-ingenipes': stomp('sauropodiform'),
  'blikanasaurus-cromptoni': stomp('sauropodiform'),
  'melanorosaurus-readi': stomp('sauropodiform'),
  'riojasaurus-incertus': stomp('sauropodiform'),
  'lessemsaurus-sauropoides': stomp('sauropodiform'),
  'eucnemesaurus-fortis': stomp('sauropodiform'),
  'eucnemesaurus-entaxonis': stomp('sauropodiform'),
  'meroktenos-thabanensis': stomp('sauropodiform'),
  'ingentia-prima': stomp('sauropodiform'),
  'camelotia-borealis': stomp('sauropodiform'),
  'schleitheimia-schutzi': stomp('sauropodiform'),
  // The first horses had four toes on each front foot; then three, with the middle one largest.
  'eohippus-angustidens': stomp('fourtoe'),
  'sifrhippus-sandrae': stomp('fourtoe'),
  'protorohippus-venticolum': stomp('fourtoe'),
  'eurohippus-messelensis': stomp('fourtoe'),
  'eurohippus-parvulus': stomp('fourtoe'),
  'mesohippus-bairdi': stomp('threetoe'),
  'miohippus-annectens': stomp('threetoe'),
  'hippotherium-primigenium': stomp('threetoe'),
  'cormohipparion-occidentale': stomp('threetoe'),
  'pseudhipparion-gratum': stomp('threetoe'),
  'pseudhipparion-hessei': stomp('threetoe'),
  'pseudhipparion-simpsoni': stomp('threetoe'),
  'pseudhipparion-skinneri': stomp('threetoe'),
  'pseudhipparion-curtivallum': stomp('threetoe'),
  // Diadiaphorus's side toes were rudimentary and only the middle hoof touched the ground;
  // Thoatherium had a single hoof, without even splint bones.
  'diadiaphorus-majusculus': stomp('horse'),
  'diadiaphorus-caniadensis': stomp('horse'),
  'thoatherium-minusculum': stomp('horse'),
  // Hyracodon: three toes, the middle one enlarged. Amynodonts: four toes on the front feet.
  'hyracodon-nebraskensis': stomp('threetoe'),
  'hyracodon-medius': stomp('threetoe'),
  'hyracodon-primus': stomp('threetoe'),
  'amynodon-advenus': stomp('fourtoe'),
  'rostriamynodon-grangeri': stomp('fourtoe'),
  'amynodontopsis-bodei': stomp('fourtoe'),
  // Isotemnids (Thomashuxleya had four toes on each foot), interatheres (Protypotherium: four
  // clawed toes), hegetotheres (Pachyrukhos: four) and the small early notoungulates, whose feet
  // are mostly unknown and given the four toes of their relatives.
  'thomashuxleya-rostrata': stomp('fourtoe'),
  'thomashuxleya-externa': stomp('fourtoe'),
  'pleurostylodon-similis': stomp('fourtoe'),
  'pleurostylodon-complanatus': stomp('fourtoe'),
  'pleurostylodon-modicus': stomp('fourtoe'),
  'periphragnis-exauctus': stomp('fourtoe'),
  'periphragnis-vicentei': stomp('fourtoe'),
  'periphragnis-palmeri': stomp('fourtoe'),
  'periphragnis-harmeri': stomp('fourtoe'),
  'rhyphodon-lankesteri': stomp('fourtoe'),
  'protypotherium-australe': stomp('fourtoe'),
  'protypotherium-antiquum': stomp('fourtoe'),
  'interatherium-rodens': stomp('fourtoe'),
  'cochilius-volvens': stomp('fourtoe'),
  'cochilius-fumensis': stomp('fourtoe'),
  'pachyrukhos-moyani': stomp('fourtoe'),
  'pachyrukhos-politus': stomp('fourtoe'),
  'paedotherium-minor': stomp('fourtoe'),
  'paedotherium-kakai': stomp('fourtoe'),
  'paedotherium-typicum': stomp('fourtoe'),
  'paedotherium-bonaerense': stomp('fourtoe'),
  'hegetotherium-mirabile': stomp('fourtoe'),
  'hegetotherium-cerdasensis': stomp('fourtoe'),
  'prosotherium-garzoni': stomp('fourtoe'),
  'archaeohyrax-suniensis': stomp('fourtoe'),
  'archaeohyrax-patagonicus': stomp('fourtoe'),
  'archaeotypotherium-pattersoni': stomp('fourtoe'),
  'archaeotypotherium-tinguiriricaense': stomp('fourtoe'),
  'archaeotypotherium-transitum': stomp('fourtoe'),
  'pseudhyrax-strangulatus': stomp('fourtoe'),
  'pseudhyrax-eutrachytheroides': stomp('fourtoe'),
  'eohyrax-isotemnoides': stomp('fourtoe'),
  'eohyrax-praerusticus': stomp('fourtoe'),
  'eohyrax-rusticus': stomp('fourtoe'),
  'oldfieldthomasia-parvidens': stomp('fourtoe'),
  'oldfieldthomasia-anfractuosa': stomp('fourtoe'),
  'oldfieldthomasia-debilitata': stomp('fourtoe'),
  'colbertia-lumbrerense': stomp('fourtoe'),
  'colbertia-falui': stomp('fourtoe'),
  'colbertia-magellanica': stomp('fourtoe'),
  'ultrapithecus-rutilans': stomp('fourtoe'),
  'notostylops-appressus': stomp('fourtoe'),
  'notostylops-pendens': stomp('fourtoe'),
  'notostylops-pigafettai': stomp('fourtoe'),
  'notostylops-murinus': stomp('fourtoe'),
  'henricosbornia-lophodonta': stomp('fourtoe'),
  'henricosbornia-ampla': stomp('fourtoe'),
  'simpsonotus-major': stomp('fourtoe'),
  'simpsonotus-praecursor': stomp('fourtoe'),
  'notopithecus-adapinus': stomp('fourtoe'),
  'archaeopithecus-rogeri': stomp('fourtoe'),
  'campanorco-inauguralis': stomp('fourtoe'),
  // Mesotheriids had five digits on the front foot, with cleft nails.
  'mesotherium-cristatum': stomp('fivetoe'),
  'plesiotypotherium-achirense': stomp('fivetoe'),
  'plesiotypotherium-casirense': stomp('fivetoe'),
  'plesiotypotherium-minus': stomp('fivetoe'),
  'trachytherus-spegazzinianus': stomp('fivetoe'),
  // Miocochilius ('odd foot') walked on two main toes, like a deer.
  'miocochilius-anomopodus': stomp('cloven'),
  'miocochilius-anamopodus': stomp('cloven'),
  'miocochilius-federicoi': stomp('cloven'),
  // Oreodonts, Leptomeryx, Hypertragulus, Achaenodon and the earliest even-toed hoofed mammals
  // still had four toes on the front foot.
  'merycoidodon-culbertsoni': stomp('cloven4'),
  'leptauchenia-decora': stomp('cloven4'),
  'eporeodon-occidentalis': stomp('cloven4'),
  'indohyus-indirae': stomp('cloven4'),
  'erlianhyus-primitivus': stomp('cloven4'),
  'hypertragulus-hesperius': stomp('cloven4'),
  'achaenodon-insolens': stomp('cloven4'),
  'achaenodon-uintense': stomp('cloven4'),
  'achaenodon-robustus': stomp('cloven4'),
  'achaenodon-fremdi': stomp('cloven4'),
  'leptomeryx-evansi': stomp('cloven4'),
  'leptomeryx-mammifer': stomp('cloven4'),
  'leptomeryx-obliquidens': stomp('cloven4'),
  'leptomeryx-speciosus': stomp('cloven4'),
  'leptomeryx-yoderi': stomp('cloven4'),
  'leptomeryx-blacki': stomp('cloven4'),
  // Early camels walked on hoof tips; the soft pads came later.
  'poebrotherium-wilsoni': stomp('cloven'),
  'poebrotherium-eximium': stomp('cloven'),
  'stenomylus-hitchcocki': stomp('cloven'),
  'stenomylus-gracilis': stomp('cloven'),
  'stenomylus-keelinensis': stomp('cloven'),
  'procamelus-occidentalis': stomp('cloven'),
  'procamelus-webbi': stomp('cloven'),
  'calciavis-grandei': stomp('bird'), // a lithornithid: a flying palaeognath that kept its back toe
  'procoptodon-goliah': stomp('sthenurine'), // one big toe on each foot
  // Propleopine 'rat-kangaroos' were meat-eaters with big serrated slicing premolars.
  'ekaltadeta-ima': bite('thylacoleo'),
  'ekaltadeta-jamiemulvaneyi': bite('thylacoleo'),
  'homalodotherium-cunninghami': slash(3), // a clawed notoungulate that pulled down branches
};

const cache = new Map<string, Weapon>();

// The weapon of the card with this key (a species card; anything else bites).
export function weaponOf(key: string): Weapon {
  const hit = cache.get(key);
  if (hit) return hit;
  let w: Weapon = bite('conical');
  const c = cardFor(key, 1);
  if (c && c.kind === 'species') {
    const own = BY_SPECIES[c.id];
    if (own) w = own;
    else {
      const path = cladePath(c.species.clade);
      for (let i = path.length - 1; i >= 0; i--) {
        const x = BY_CLADE[path[i]!.id];
        if (x) {
          w = x;
          break;
        }
      }
    }
  }
  cache.set(key, w);
  return w;
}
