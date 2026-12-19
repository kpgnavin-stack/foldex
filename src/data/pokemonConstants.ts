import {
  PokemonCategory,
  PokemonIndexEntry,
  PokemonTypeName,
  TypeEffectiveness,
  UnitSystem,
} from '../types/pokemon';

export interface TypeVisualConfig {
  label: string;
  color: string; // primary saturated accent
  tintLight: string;
  tintDark: string;
  textLight: string;
  textDark: string;
}

export const ALL_TYPES: PokemonTypeName[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export const TYPE_CONFIG: Record<PokemonTypeName, TypeVisualConfig> = {
  normal: {
    label: 'Normal',
    color: '#8E8E82',
    tintLight: 'rgba(142, 142, 130, 0.14)',
    tintDark: 'rgba(168, 168, 155, 0.18)',
    textLight: '#52524A',
    textDark: '#D6D6CB',
  },
  fire: {
    label: 'Fire',
    color: '#E86A33',
    tintLight: 'rgba(232, 106, 51, 0.13)',
    tintDark: 'rgba(240, 128, 72, 0.2)',
    textLight: '#A83F14',
    textDark: '#FDBA94',
  },
  water: {
    label: 'Water',
    color: '#3B82F6',
    tintLight: 'rgba(59, 130, 246, 0.13)',
    tintDark: 'rgba(96, 165, 250, 0.2)',
    textLight: '#1D4ED8',
    textDark: '#BFDBFE',
  },
  electric: {
    label: 'Electric',
    color: '#D99B00',
    tintLight: 'rgba(234, 179, 8, 0.15)',
    tintDark: 'rgba(250, 204, 21, 0.18)',
    textLight: '#854D0E',
    textDark: '#FDE68A',
  },
  grass: {
    label: 'Grass',
    color: '#2F9E5A',
    tintLight: 'rgba(47, 158, 90, 0.13)',
    tintDark: 'rgba(74, 222, 128, 0.18)',
    textLight: '#166534',
    textDark: '#BBF7D0',
  },
  ice: {
    label: 'Ice',
    color: '#28A9C7',
    tintLight: 'rgba(40, 169, 199, 0.13)',
    tintDark: 'rgba(103, 232, 249, 0.18)',
    textLight: '#0E7490',
    textDark: '#CFFAFE',
  },
  fighting: {
    label: 'Fighting',
    color: '#C23B2B',
    tintLight: 'rgba(194, 59, 43, 0.13)',
    tintDark: 'rgba(248, 113, 113, 0.18)',
    textLight: '#991B1B',
    textDark: '#FECACA',
  },
  poison: {
    label: 'Poison',
    color: '#9333EA',
    tintLight: 'rgba(147, 51, 234, 0.13)',
    tintDark: 'rgba(192, 132, 252, 0.2)',
    textLight: '#6B21A8',
    textDark: '#E9D5FF',
  },
  ground: {
    label: 'Ground',
    color: '#B8893D',
    tintLight: 'rgba(184, 137, 61, 0.15)',
    tintDark: 'rgba(217, 174, 96, 0.2)',
    textLight: '#78501A',
    textDark: '#F2DDA8',
  },
  flying: {
    label: 'Flying',
    color: '#6D7BE8',
    tintLight: 'rgba(109, 123, 232, 0.13)',
    tintDark: 'rgba(129, 140, 248, 0.2)',
    textLight: '#3730A3',
    textDark: '#C7D2FE',
  },
  psychic: {
    label: 'Psychic',
    color: '#D9468F',
    tintLight: 'rgba(217, 70, 143, 0.13)',
    tintDark: 'rgba(244, 114, 182, 0.2)',
    textLight: '#9D174D',
    textDark: '#FBCFE8',
  },
  bug: {
    label: 'Bug',
    color: '#7A9A1A',
    tintLight: 'rgba(122, 154, 26, 0.14)',
    tintDark: 'rgba(163, 230, 53, 0.16)',
    textLight: '#4D630D',
    textDark: '#D9F99D',
  },
  rock: {
    label: 'Rock',
    color: '#8D7E52',
    tintLight: 'rgba(141, 126, 82, 0.15)',
    tintDark: 'rgba(190, 173, 124, 0.19)',
    textLight: '#5A4F30',
    textDark: '#E5DCC2',
  },
  ghost: {
    label: 'Ghost',
    color: '#6248A8',
    tintLight: 'rgba(98, 72, 168, 0.14)',
    tintDark: 'rgba(167, 139, 250, 0.2)',
    textLight: '#4C1D95',
    textDark: '#DDD6FE',
  },
  dragon: {
    label: 'Dragon',
    color: '#5B3FE0',
    tintLight: 'rgba(91, 63, 224, 0.14)',
    tintDark: 'rgba(139, 92, 246, 0.22)',
    textLight: '#4338CA',
    textDark: '#D8CCFF',
  },
  dark: {
    label: 'Dark',
    color: '#524A4E',
    tintLight: 'rgba(82, 74, 78, 0.14)',
    tintDark: 'rgba(161, 150, 156, 0.2)',
    textLight: '#363033',
    textDark: '#DFD8DC',
  },
  steel: {
    label: 'Steel',
    color: '#6B7A90',
    tintLight: 'rgba(107, 122, 144, 0.14)',
    tintDark: 'rgba(148, 163, 184, 0.2)',
    textLight: '#334155',
    textDark: '#CBD5E1',
  },
  fairy: {
    label: 'Fairy',
    color: '#CE5BA8',
    tintLight: 'rgba(206, 91, 168, 0.13)',
    tintDark: 'rgba(244, 155, 214, 0.19)',
    textLight: '#9D176D',
    textDark: '#F8CEE8',
  },
};

export const CATEGORY_OPTIONS: Array<{ id: PokemonCategory; label: string; subtitle: string }> = [
  { id: 'all', label: 'All Pokémon', subtitle: 'National Pokédex' },
  { id: 'legendary', label: 'Legendary', subtitle: 'Apex guardians & deities' },
  { id: 'mythical', label: 'Mythical', subtitle: 'Rare event species' },
  { id: 'starter', label: 'Starters', subtitle: 'First partners Gen I–IX' },
  { id: 'mega', label: 'Mega Evolutions', subtitle: 'All Mega & Primal evolutions' },
  { id: 'gmax', label: 'Gigantamax', subtitle: 'All Gigantamax forms' },
  { id: 'regional', label: 'Regional', subtitle: 'Alolan, Galarian, Hisuian & Paldean' },
];

export const GENERATIONS: Array<{ id: string; label: string; range: [number, number] }> = [
  { id: 'all', label: 'All Regions', range: [1, 1025] },
  { id: 'gen1', label: 'Gen I · Kanto', range: [1, 151] },
  { id: 'gen2', label: 'Gen II · Johto', range: [152, 251] },
  { id: 'gen3', label: 'Gen III · Hoenn', range: [252, 386] },
  { id: 'gen4', label: 'Gen IV · Sinnoh', range: [387, 493] },
  { id: 'gen5', label: 'Gen V · Unova', range: [494, 649] },
  { id: 'gen6', label: 'Gen VI · Kalos', range: [650, 721] },
  { id: 'gen7', label: 'Gen VII · Alola', range: [722, 809] },
  { id: 'gen8', label: 'Gen VIII · Galar', range: [810, 905] },
  { id: 'gen9', label: 'Gen IX · Paldea', range: [906, 1025] },
];

// Complete National Dex IDs for Legendary Pokémon (Gen I–IX)
export const LEGENDARY_IDS = new Set<number>([
  144, 145, 146, 150, // Kanto
  243, 244, 245, 249, 250, // Johto
  377, 378, 379, 380, 381, 382, 383, 384, // Hoenn
  480, 481, 482, 483, 484, 485, 486, 487, 488, // Sinnoh
  638, 639, 640, 641, 642, 643, 644, 645, 646, // Unova
  716, 717, 718, // Kalos
  772, 773, 785, 786, 787, 788, 789, 790, 791, 792, 800, // Alola
  888, 889, 890, 891, 892, 894, 895, 896, 897, 898, 905, // Galar & Hisui
  1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024, // Paldea
]);

// Complete National Dex IDs for Mythical Pokémon (Gen I–IX)
export const MYTHICAL_IDS = new Set<number>([
  151, // Mew
  251, // Celebi
  385, 386, // Jirachi, Deoxys
  489, 490, 491, 492, 493, // Phione, Manaphy, Darkrai, Shaymin, Arceus
  494, 647, 648, 649, // Victini, Keldeo, Meloetta, Genesect
  719, 720, 721, // Diancie, Hoopa, Volcanion
  801, 802, 807, 808, 809, // Magearna, Marshadow, Zeraora, Meltan, Melmetal
  893, // Zarude
  1025, // Pecharunt
]);

// All 27 main Starter Pokémon (Gen I–IX) + partner Pikachu/Eevee
export const STARTER_IDS = new Set<number>([
  1, 4, 7, // Kanto
  152, 155, 158, // Johto
  252, 255, 258, // Hoenn
  387, 390, 393, // Sinnoh
  495, 498, 501, // Unova
  650, 653, 656, // Kalos
  722, 725, 728, // Alola
  810, 813, 816, // Galar
  906, 909, 912, // Paldea
  25, 133, // Partner Pikachu & Eevee
]);

// Type chart: Attacking -> Defending -> multiplier (only non-1x listed)
const TYPE_CHART: Record<PokemonTypeName, Partial<Record<PokemonTypeName, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function computeTypeEffectiveness(defendingTypes: PokemonTypeName[]): TypeEffectiveness {
  const result: TypeEffectiveness = {
    quadWeak: [],
    weak: [],
    neutral: [],
    resistant: [],
    quadResistant: [],
    immune: [],
  };

  for (const attacker of ALL_TYPES) {
    let multiplier = 1;
    for (const defender of defendingTypes) {
      const m = TYPE_CHART[attacker]?.[defender];
      if (m !== undefined) {
        multiplier *= m;
      }
    }
    if (multiplier === 0) result.immune.push(attacker);
    else if (multiplier >= 4) result.quadWeak.push(attacker);
    else if (multiplier >= 2) result.weak.push(attacker);
    else if (multiplier <= 0.25) result.quadResistant.push(attacker);
    else if (multiplier <= 0.5) result.resistant.push(attacker);
    else result.neutral.push(attacker);
  }

  return result;
}

const SPECIAL_NAMES: Record<string, string> = {
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'mr-mime': 'Mr. Mime',
  'mr-mime-galar': 'Galarian Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'mr-rime': 'Mr. Rime',
  'ho-oh': 'Ho-Oh',
  'farfetchd': "Farfetch'd",
  'farfetchd-galar': "Galarian Farfetch'd",
  'sirfetchd': "Sirfetch'd",
  'porygon-z': 'Porygon-Z',
  'type-null': 'Type: Null',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'tapu-koko': 'Tapu Koko',
  'tapu-lele': 'Tapu Lele',
  'tapu-bulu': 'Tapu Bulu',
  'tapu-fini': 'Tapu Fini',
  'great-tusk': 'Great Tusk',
  'scream-tail': 'Scream Tail',
  'brute-bonnet': 'Brute Bonnet',
  'flutter-mane': 'Flutter Mane',
  'slither-wing': 'Slither Wing',
  'sandy-shocks': 'Sandy Shocks',
  'iron-treads': 'Iron Treads',
  'iron-bundle': 'Iron Bundle',
  'iron-hands': 'Iron Hands',
  'iron-jugulis': 'Iron Jugulis',
  'iron-moth': 'Iron Moth',
  'iron-thorns': 'Iron Thorns',
  'iron-valiant': 'Iron Valiant',
  'iron-leaves': 'Iron Leaves',
  'iron-boulder': 'Iron Boulder',
  'iron-crown': 'Iron Crown',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
  'roaring-moon': 'Roaring Moon',
  'walking-wake': 'Walking Wake',
  'gouging-fire': 'Gouging Fire',
  'raging-bolt': 'Raging Bolt',
  'flabebe': 'Flabébé',
  'charizard-mega-x': 'Mega Charizard X',
  'charizard-mega-y': 'Mega Charizard Y',
  'mewtwo-mega-x': 'Mega Mewtwo X',
  'mewtwo-mega-y': 'Mega Mewtwo Y',
  'kyogre-primal': 'Primal Kyogre',
  'groudon-primal': 'Primal Groudon',
  'necrozma-ultra': 'Ultra Necrozma',
  'toxtricity-amped-gmax': 'Gigantamax Toxtricity (Amped)',
  'toxtricity-low-key-gmax': 'Gigantamax Toxtricity (Low Key)',
  'urshifu-single-strike-gmax': 'Gigantamax Urshifu (Single Strike)',
  'urshifu-rapid-strike-gmax': 'Gigantamax Urshifu (Rapid Strike)',
  'pyroar-male': 'Pyroar',
  'zygarde-50': 'Zygarde',
  'meowstic-male': 'Meowstic',
  'toxtricity-amped': 'Toxtricity',
  'urshifu-single-strike': 'Urshifu',
  'tatsugiri-curly': 'Tatsugiri',
};

function titleWord(word: string): string {
  if (!word) return '';
  if (['x', 'y', 'z'].includes(word.toLowerCase())) return word.toUpperCase();
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function formatPokemonName(slug: string): string {
  if (SPECIAL_NAMES[slug]) return SPECIAL_NAMES[slug];

  if (slug.includes('-mega-')) {
    const [base, suffix] = slug.split('-mega-');
    return `Mega ${base.split('-').map(titleWord).join(' ')} ${suffix
      .split('-')
      .map(titleWord)
      .join(' ')}`.trim();
  }
  if (slug.endsWith('-mega')) {
    const base = slug.slice(0, -5);
    return `Mega ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.endsWith('-primal')) {
    const base = slug.slice(0, -7);
    return `Primal ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.endsWith('-gmax')) {
    const base = slug.slice(0, -5);
    return `Gigantamax ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.endsWith('-alola')) {
    const base = slug.slice(0, -6);
    return `Alolan ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.endsWith('-galar')) {
    const base = slug.slice(0, -6);
    return `Galarian ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.endsWith('-hisui')) {
    const base = slug.slice(0, -6);
    return `Hisuian ${base.split('-').map(titleWord).join(' ')}`;
  }
  if (slug.includes('-paldea')) {
    const parts = slug.split('-paldea');
    const base = parts[0].split('-').map(titleWord).join(' ');
    const extra = parts[1]
      ? ` (${parts[1].replace(/^-/, '').split('-').map(titleWord).join(' ')})`
      : '';
    return `Paldean ${base}${extra}`;
  }

  return slug
    .split('-')
    .map(titleWord)
    .join(' ');
}

export function formatPokedexNumber(id: number, baseSpeciesId?: number): string {
  if (id > 10000 && baseSpeciesId) {
    return `#${String(baseSpeciesId).padStart(4, '0')}`;
  }
  if (id > 10000) return `#F${id - 10000}`;
  return `#${String(id).padStart(4, '0')}`;
}

function getFormSortRank(entry: PokemonIndexEntry): number {
  if (entry.isPrimal) return 2;
  if (entry.isMega) return 1;
  if (entry.isGmax) return 3;
  if (entry.isRegional) return 4;
  return 0;
}

/**
 * Sorts Pokémon by base National Dex ID while placing Mega, Primal, and
 * Gigantamax cards immediately after their corresponding base Pokémon.
 */
export function compareByBaseSpecies(
  a: PokemonIndexEntry,
  b: PokemonIndexEntry,
  direction: 'asc' | 'desc' = 'asc'
): number {
  const baseA = a.baseSpeciesId ?? a.id;
  const baseB = b.baseSpeciesId ?? b.id;
  if (baseA !== baseB) {
    return direction === 'asc' ? baseA - baseB : baseB - baseA;
  }
  const rankDiff = getFormSortRank(a) - getFormSortRank(b);
  if (rankDiff !== 0) return rankDiff;
  return a.id - b.id;
}

export function formatHeight(decimeters: number, units: UnitSystem): string {
  const meters = decimeters / 10;
  if (units === 'imperial') {
    const totalInches = meters * 39.3701;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return inches === 12 ? `${feet + 1}'00"` : `${feet}'${String(inches).padStart(2, '0')}"`;
  }
  return `${meters.toFixed(1)} m`;
}

export function formatWeight(hectograms: number, units: UnitSystem): string {
  const kg = hectograms / 10;
  if (units === 'imperial') {
    return `${(kg * 2.20462).toFixed(1)} lbs`;
  }
  return `${kg.toFixed(1)} kg`;
}

export function formatAbilityName(slug: string): string {
  return slug
    .split('-')
    .map(titleWord)
    .join(' ');
}

const BASE_SLUG_ALIASES: Record<string, string> = {
  pyroar: 'pyroar-male',
  zygarde: 'zygarde-50',
  'meowstic-female': 'meowstic-male',
  'magearna-original': 'magearna',
  'tatsugiri-droopy': 'tatsugiri-curly',
  'tatsugiri-stretchy': 'tatsugiri-curly',
  'toxtricity-low-key': 'toxtricity-amped',
  'urshifu-rapid-strike': 'urshifu-single-strike',
};

export function resolveBaseSlug(slug: string): string | null {
  let base: string | null = null;
  if (slug.includes('-mega-')) base = slug.split('-mega-')[0];
  else if (slug.endsWith('-mega')) base = slug.slice(0, -5);
  else if (slug.endsWith('-primal')) base = slug.slice(0, -7);
  else if (slug.endsWith('-gmax')) base = slug.slice(0, -5);

  if (!base) return null;
  return BASE_SLUG_ALIASES[base] || base;
}

export function parseEntryFlags(id: number, name: string): Pick<
  PokemonIndexEntry,
  'isMega' | 'isPrimal' | 'isGmax' | 'isRegional' | 'regionalTag'
> {
  const isPrimal = name.endsWith('-primal');
  const isMega =
    name.endsWith('-mega') ||
    name.includes('-mega-') ||
    isPrimal;
  const isGmax = name.endsWith('-gmax');

  let regionalTag: PokemonIndexEntry['regionalTag'];
  if (name.endsWith('-alola') || name.includes('-alola-')) regionalTag = 'Alolan';
  else if (name.endsWith('-galar') || name.includes('-galar-')) regionalTag = 'Galarian';
  else if (name.endsWith('-hisui') || name.includes('-hisui-')) regionalTag = 'Hisuian';
  else if (name.endsWith('-paldea') || name.includes('-paldea-')) regionalTag = 'Paldean';

  const isRegional = Boolean(regionalTag) && id > 10000;
  return { isMega, isPrimal, isGmax, isRegional, regionalTag };
}

export function isCleanDefaultOrSpecialForm(entry: PokemonIndexEntry): boolean {
  if (entry.id <= 1025) return true;
  if (entry.isMega || entry.isGmax || entry.isRegional) return true;
  return false;
}

export function matchesCategory(entry: PokemonIndexEntry, category: PokemonCategory): boolean {
  switch (category) {
    case 'all':
      return entry.id <= 1025 || entry.isMega || entry.isGmax;
    case 'legendary':
      return LEGENDARY_IDS.has(entry.id);
    case 'mythical':
      return MYTHICAL_IDS.has(entry.id);
    case 'starter':
      return STARTER_IDS.has(entry.id);
    case 'mega':
      return entry.isMega;
    case 'gmax':
      return entry.isGmax;
    case 'regional':
      return entry.isRegional;
    default:
      return true;
  }
}

export function getArtworkUrl(
  id: number,
  style: 'official' | 'home' | 'sprite' = 'official',
  shiny = false
): string {
  const base = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
  if (style === 'home') {
    return shiny ? `${base}/other/home/shiny/${id}.png` : `${base}/other/home/${id}.png`;
  }
  if (style === 'sprite') {
    return shiny ? `${base}/shiny/${id}.png` : `${base}/${id}.png`;
  }
  return shiny
    ? `${base}/other/official-artwork/shiny/${id}.png`
    : `${base}/other/official-artwork/${id}.png`;
}

export function getFallbackArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function cleanFlavorText(text: string): string {
  return text
    .replace(/\f/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\r/g, ' ')
    .replace(/\u00ad/g, '')
    .replace(/POKéMON/g, 'Pokémon')
    .replace(/\s+/g, ' ')
    .trim();
}

// Official Mega Stones, Primal Orbs, and signature requirement (all 99 Mega/Primal forms in PokéAPI)
export const MEGA_STONE_MAP: Record<string, string> = {
  'venusaur-mega': 'Venusaurite',
  'charizard-mega-x': 'Charizardite X',
  'charizard-mega-y': 'Charizardite Y',
  'blastoise-mega': 'Blastoisinite',
  'beedrill-mega': 'Beedrillite',
  'pidgeot-mega': 'Pidgeotite',
  'alakazam-mega': 'Alakazite',
  'slowbro-mega': 'Slowbronite',
  'gengar-mega': 'Gengarite',
  'kangaskhan-mega': 'Kangaskhanite',
  'pinsir-mega': 'Pinsirite',
  'gyarados-mega': 'Gyaradosite',
  'aerodactyl-mega': 'Aerodactylite',
  'mewtwo-mega-x': 'Mewtwonite X',
  'mewtwo-mega-y': 'Mewtwonite Y',
  'ampharos-mega': 'Ampharosite',
  'steelix-mega': 'Steelixite',
  'scizor-mega': 'Scizorite',
  'heracross-mega': 'Heracronite',
  'houndoom-mega': 'Houndoominite',
  'tyranitar-mega': 'Tyranitarite',
  'sceptile-mega': 'Sceptilite',
  'blaziken-mega': 'Blazikenite',
  'swampert-mega': 'Swampertite',
  'gardevoir-mega': 'Gardevoirite',
  'sableye-mega': 'Sablenite',
  'mawile-mega': 'Mawilite',
  'aggron-mega': 'Aggronite',
  'medicham-mega': 'Medichamite',
  'manectric-mega': 'Manectite',
  'sharpedo-mega': 'Sharpedonite',
  'camerupt-mega': 'Cameruptite',
  'altaria-mega': 'Altarianite',
  'banette-mega': 'Banettite',
  'absol-mega': 'Absolite',
  'absol-mega-z': 'Absolite Z',
  'glalie-mega': 'Glalitite',
  'salamence-mega': 'Salamencite',
  'metagross-mega': 'Metagrossite',
  'latias-mega': 'Latiasite',
  'latios-mega': 'Latiosite',
  'kyogre-primal': 'Blue Orb',
  'groudon-primal': 'Red Orb',
  'rayquaza-mega': 'Dragon Ascent (move)',
  'lopunny-mega': 'Lopunnite',
  'garchomp-mega': 'Garchompite',
  'garchomp-mega-z': 'Garchompite Z',
  'lucario-mega': 'Lucarionite',
  'lucario-mega-z': 'Lucarionite Z',
  'abomasnow-mega': 'Abomasite',
  'gallade-mega': 'Galladite',
  'audino-mega': 'Audinite',
  'diancie-mega': 'Diancite',
  'clefable-mega': 'Clefablite',
  'victreebel-mega': 'Victreebelite',
  'starmie-mega': 'Starminite',
  'dragonite-mega': 'Dragoninite',
  'meganium-mega': 'Meganiumite',
  'feraligatr-mega': 'Feraligite',
  'skarmory-mega': 'Skarmorite',
  'froslass-mega': 'Froslassite',
  'emboar-mega': 'Emboarite',
  'excadrill-mega': 'Excadrite',
  'scolipede-mega': 'Scolipite',
  'scrafty-mega': 'Scraftinite',
  'eelektross-mega': 'Eelektrossite',
  'chandelure-mega': 'Chandelurite',
  'chesnaught-mega': 'Chesnaughtite',
  'delphox-mega': 'Delphoxite',
  'greninja-mega': 'Greninjite',
  'pyroar-mega': 'Pyroarite',
  'floette-mega': 'Floettite',
  'malamar-mega': 'Malamarite',
  'barbaracle-mega': 'Barbaracite',
  'dragalge-mega': 'Dragalgite',
  'hawlucha-mega': 'Hawluchanite',
  'zygarde-mega': 'Zygardite',
  'drampa-mega': 'Drampanite',
  'falinks-mega': 'Falinksite',
  'raichu-mega-x': 'Raichunite X',
  'raichu-mega-y': 'Raichunite Y',
  'chimecho-mega': 'Chimechite',
  'staraptor-mega': 'Staraptite',
  'heatran-mega': 'Heatranite',
  'darkrai-mega': 'Darkranite',
  'golurk-mega': 'Golurkite',
  'meowstic-male-mega': 'Meowsticite',
  'meowstic-female-mega': 'Meowsticite',
  'crabominable-mega': 'Crabominite',
  'golisopod-mega': 'Golisopite',
  'magearna-mega': 'Magearnite',
  'magearna-original-mega': 'Magearnite',
  'zeraora-mega': 'Zeraorite',
  'scovillain-mega': 'Scovillainite',
  'glimmora-mega': 'Glimmoranite',
  'tatsugiri-curly-mega': 'Tatsugirinite',
  'tatsugiri-droopy-mega': 'Tatsugirinite',
  'tatsugiri-stretchy-mega': 'Tatsugirinite',
  'baxcalibur-mega': 'Baxcalibrite',
};

export function getMegaStoneName(slug: string): string | undefined {
  return MEGA_STONE_MAP[slug];
}

// Canonical HM moves across main-series Pokémon games
export const HM_MOVE_CODES: Record<string, string> = {
  cut: 'HM01',
  fly: 'HM02',
  surf: 'HM03',
  strength: 'HM04',
  flash: 'HM05',
  defog: 'HM05',
  whirlpool: 'HM05/06',
  'rock-smash': 'HM06',
  dive: 'HM06/08',
  waterfall: 'HM07',
  'rock-climb': 'HM08',
};

export function getHmCode(moveSlug: string): string | undefined {
  return HM_MOVE_CODES[moveSlug];
}
