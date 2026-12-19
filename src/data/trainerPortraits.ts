import cissyPortrait from '../assets/images/cissy_portrait_1797681967026.jpg';
import dannyPortrait from '../assets/images/danny_portrait_1797681967402.jpg';
import rudyPortrait from '../assets/images/rudy_portrait_1797681968030.jpg';
import luanaPortrait from '../assets/images/luana_portrait_1797681968512.jpg';
import drakeOrangePortrait from '../assets/images/drake_orange_portrait_1797681968707.jpg';

const SHOWDOWN_BASE = 'https://play.pokemonshowdown.com/sprites/trainers';

/**
 * Verified official Pokémon trainer sprite URLs keyed by trainer ID or Ash era ID.
 * Supports multi-trainer entries (e.g. Tate & Liza, Cilan/Chili/Cress).
 */
export const TRAINER_PORTRAITS: Record<string, string[]> = {
  // Kanto Gym Leaders
  brock: [`${SHOWDOWN_BASE}/brock.png`],
  misty: [`${SHOWDOWN_BASE}/misty.png`],
  'lt-surge': [`${SHOWDOWN_BASE}/ltsurge.png`],
  erika: [`${SHOWDOWN_BASE}/erika.png`],
  koga: [`${SHOWDOWN_BASE}/koga.png`],
  janine: [`${SHOWDOWN_BASE}/janine.png`],
  sabrina: [`${SHOWDOWN_BASE}/sabrina.png`],
  blaine: [`${SHOWDOWN_BASE}/blaine.png`],

  // Johto Gym Leaders
  falkner: [`${SHOWDOWN_BASE}/falkner.png`],
  bugsy: [`${SHOWDOWN_BASE}/bugsy.png`],
  whitney: [`${SHOWDOWN_BASE}/whitney.png`],
  morty: [`${SHOWDOWN_BASE}/morty.png`],
  chuck: [`${SHOWDOWN_BASE}/chuck.png`],
  jasmine: [`${SHOWDOWN_BASE}/jasmine.png`],
  pryce: [`${SHOWDOWN_BASE}/pryce.png`],
  clair: [`${SHOWDOWN_BASE}/clair.png`],

  // Hoenn Gym Leaders
  roxanne: [`${SHOWDOWN_BASE}/roxanne.png`],
  brawly: [`${SHOWDOWN_BASE}/brawly.png`],
  wattson: [`${SHOWDOWN_BASE}/wattson.png`],
  flannery: [`${SHOWDOWN_BASE}/flannery.png`],
  norman: [`${SHOWDOWN_BASE}/norman.png`],
  winona: [`${SHOWDOWN_BASE}/winona.png`],
  'tate-liza': [`${SHOWDOWN_BASE}/tate.png`, `${SHOWDOWN_BASE}/liza.png`],
  juan: [`${SHOWDOWN_BASE}/juan.png`],

  // Sinnoh Gym Leaders
  roark: [`${SHOWDOWN_BASE}/roark.png`],
  gardenia: [`${SHOWDOWN_BASE}/gardenia.png`],
  maylene: [`${SHOWDOWN_BASE}/maylene.png`],
  'crasher-wake': [`${SHOWDOWN_BASE}/crasherwake.png`],
  fantina: [`${SHOWDOWN_BASE}/fantina.png`],
  byron: [`${SHOWDOWN_BASE}/byron.png`],
  candice: [`${SHOWDOWN_BASE}/candice.png`],
  volkner: [`${SHOWDOWN_BASE}/volkner.png`],

  // Unova Gym Leaders
  'cilan-chili-cress': [
    `${SHOWDOWN_BASE}/cilan.png`,
    `${SHOWDOWN_BASE}/chili.png`,
    `${SHOWDOWN_BASE}/cress.png`,
  ],
  lenora: [`${SHOWDOWN_BASE}/lenora.png`],
  burgh: [`${SHOWDOWN_BASE}/burgh.png`],
  elesa: [`${SHOWDOWN_BASE}/elesa.png`],
  clay: [`${SHOWDOWN_BASE}/clay.png`],
  skyla: [`${SHOWDOWN_BASE}/skyla.png`],
  brycen: [`${SHOWDOWN_BASE}/brycen.png`],
  drayden: [`${SHOWDOWN_BASE}/drayden.png`],
  'roxie-marlon': [`${SHOWDOWN_BASE}/roxie.png`],
  marlon: [`${SHOWDOWN_BASE}/marlon.png`],

  // Kalos Gym Leaders
  viola: [`${SHOWDOWN_BASE}/viola.png`],
  grant: [`${SHOWDOWN_BASE}/grant.png`],
  korrina: [`${SHOWDOWN_BASE}/korrina.png`],
  ramos: [`${SHOWDOWN_BASE}/ramos.png`],
  clemont: [`${SHOWDOWN_BASE}/clemont.png`],
  valerie: [`${SHOWDOWN_BASE}/valerie.png`],
  olympia: [`${SHOWDOWN_BASE}/olympia.png`],
  wulfric: [`${SHOWDOWN_BASE}/wulfric.png`],

  // Alola Kahunas
  hala: [`${SHOWDOWN_BASE}/hala.png`],
  olivia: [`${SHOWDOWN_BASE}/olivia.png`],
  nanu: [`${SHOWDOWN_BASE}/nanu.png`],
  hapu: [`${SHOWDOWN_BASE}/hapu.png`],

  // Galar Gym Leaders
  milo: [`${SHOWDOWN_BASE}/milo.png`],
  nessa: [`${SHOWDOWN_BASE}/nessa.png`],
  kabu: [`${SHOWDOWN_BASE}/kabu.png`],
  bea: [`${SHOWDOWN_BASE}/bea.png`],
  allister: [`${SHOWDOWN_BASE}/allister.png`],
  opal: [`${SHOWDOWN_BASE}/opal.png`],
  'gordie-melony': [`${SHOWDOWN_BASE}/gordie.png`, `${SHOWDOWN_BASE}/melony.png`],
  piers: [`${SHOWDOWN_BASE}/piers.png`],
  raihan: [`${SHOWDOWN_BASE}/raihan.png`],

  // Paldea Gym Leaders
  katy: [`${SHOWDOWN_BASE}/katy.png`],
  brassius: [`${SHOWDOWN_BASE}/brassius.png`],
  iono: [`${SHOWDOWN_BASE}/iono.png`],
  kofu: [`${SHOWDOWN_BASE}/kofu.png`],
  larry: [`${SHOWDOWN_BASE}/larry.png`],
  ryme: [`${SHOWDOWN_BASE}/ryme.png`],
  tulip: [`${SHOWDOWN_BASE}/tulip.png`],
  grusha: [`${SHOWDOWN_BASE}/grusha.png`],

  // Orange Islands Gym Leaders (Anime)
  cissy: [cissyPortrait],
  danny: [dannyPortrait],
  rudy: [rudyPortrait],
  luana: [luanaPortrait],
  'drake-orange': [drakeOrangePortrait],

  // Champions
  red: [`${SHOWDOWN_BASE}/red.png`],
  'blue-champ': [`${SHOWDOWN_BASE}/blue.png`],
  lance: [`${SHOWDOWN_BASE}/lance.png`],
  steven: [`${SHOWDOWN_BASE}/steven.png`],
  wallace: [`${SHOWDOWN_BASE}/wallace.png`],
  cynthia: [`${SHOWDOWN_BASE}/cynthia.png`],
  alder: [`${SHOWDOWN_BASE}/alder.png`],
  'iris-champ': [`${SHOWDOWN_BASE}/iris-gen5bw2.png`],
  diantha: [`${SHOWDOWN_BASE}/diantha.png`],
  leon: [`${SHOWDOWN_BASE}/leon.png`],
  geeta: [`${SHOWDOWN_BASE}/geeta.png`],
  kukui: [`${SHOWDOWN_BASE}/kukui.png`],

  // Villains
  giovanni: [`${SHOWDOWN_BASE}/giovanni.png`],
  'jessie-james': [`${SHOWDOWN_BASE}/rocketgruntf.png`, `${SHOWDOWN_BASE}/rocketgrunt.png`],
  maxie: [`${SHOWDOWN_BASE}/maxie-gen6.png`],
  archie: [`${SHOWDOWN_BASE}/archie-gen6.png`],
  cyrus: [`${SHOWDOWN_BASE}/cyrus.png`],
  ghetsis: [`${SHOWDOWN_BASE}/ghetsis.png`],
  lysandre: [`${SHOWDOWN_BASE}/lysandre.png`],
  guzma: [`${SHOWDOWN_BASE}/guzma.png`],
  lusamine: [`${SHOWDOWN_BASE}/lusamine.png`],
  rose: [`${SHOWDOWN_BASE}/rose.png`],
  volo: [`${SHOWDOWN_BASE}/volo.png`],
  'team-star-sada-turo': [`${SHOWDOWN_BASE}/sada-ai.png`, `${SHOWDOWN_BASE}/turo-ai.png`],

  // Rivals
  silver: [`${SHOWDOWN_BASE}/silver.png`],
  wally: [`${SHOWDOWN_BASE}/wally.png`],
  barry: [`${SHOWDOWN_BASE}/barry.png`],
  'n-rival': [`${SHOWDOWN_BASE}/n.png`],
  'cheren-bianca': [`${SHOWDOWN_BASE}/cheren.png`],
  hugh: [`${SHOWDOWN_BASE}/hugh.png`],
  gladion: [`${SHOWDOWN_BASE}/gladion.png`],
  hop: [`${SHOWDOWN_BASE}/hop.png`],
  marnie: [`${SHOWDOWN_BASE}/marnie.png`],
  bede: [`${SHOWDOWN_BASE}/bede.png`],
  nemona: [`${SHOWDOWN_BASE}/nemona-s.png`],
  arven: [`${SHOWDOWN_BASE}/arven-s.png`],
  kieran: [`${SHOWDOWN_BASE}/kieran-champion.png`],

  // Companions
  'comp-brock': [`${SHOWDOWN_BASE}/brock.png`],
  'comp-misty': [`${SHOWDOWN_BASE}/misty.png`],
  'comp-may': [`${SHOWDOWN_BASE}/may.png`],
  'comp-dawn': [`${SHOWDOWN_BASE}/dawn.png`],
  'comp-cilan': [`${SHOWDOWN_BASE}/cilan.png`],
  'comp-serena': [`${SHOWDOWN_BASE}/serena.png`],
  'comp-clemont': [`${SHOWDOWN_BASE}/clemont.png`],
  'comp-lillie': [`${SHOWDOWN_BASE}/lillie.png`],
  'comp-kiawe-mallow-lana-sophocles': [
    `${SHOWDOWN_BASE}/kiawe.png`,
    `${SHOWDOWN_BASE}/mallow.png`,
    `${SHOWDOWN_BASE}/lana.png`,
    `${SHOWDOWN_BASE}/sophocles.png`,
  ],
  'comp-liko-roy-dot': [`${SHOWDOWN_BASE}/liko.png`, `${SHOWDOWN_BASE}/roy.png`],

  // Ash Ketchum eras
  'ash-kanto': [`${SHOWDOWN_BASE}/ash.png`],
  'ash-orange': [`${SHOWDOWN_BASE}/ash.png`],
  'ash-johto': [`${SHOWDOWN_BASE}/ash-johto.png`],
  'ash-hoenn': [`${SHOWDOWN_BASE}/ash-hoenn.png`],
  'ash-sinnoh': [`${SHOWDOWN_BASE}/ash-sinnoh.png`],
  'ash-unova': [`${SHOWDOWN_BASE}/ash-unova.png`],
  'ash-kalos': [`${SHOWDOWN_BASE}/ash-kalos.png`],
  'ash-alola': [`${SHOWDOWN_BASE}/ash-alola.png`],
  'ash-journeys': [`${SHOWDOWN_BASE}/ash.png`],
};

export function getTrainerPortraits(id: string): string[] {
  return TRAINER_PORTRAITS[id] || [];
}

export function isPixelSprite(url: string): boolean {
  return url.includes('pokemonshowdown.com/sprites/');
}
