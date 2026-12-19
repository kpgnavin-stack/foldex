export type NavTab =
  | 'home'
  | 'pokedex'
  | 'favorites'
  | 'settings'
  | 'tm'
  | 'hm'
  | 'items'
  | 'maps'
  | 'gym-leaders'
  | 'champions'
  | 'villains'
  | 'rivals'
  | 'companions'
  | 'ash'
  | 'team-builder';

export type PokemonCategory =
  | 'all'
  | 'legendary'
  | 'mythical'
  | 'starter'
  | 'mega'
  | 'gmax'
  | 'regional';

export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type ThemeMode = 'light' | 'dark' | 'system';
export type UnitSystem = 'metric' | 'imperial';
export type ArtworkStyle = 'official' | 'home' | 'sprite';
export type SortOption = 'id-asc' | 'id-desc' | 'name-asc' | 'name-desc';
export type ViewMode = 'grid' | 'list';

export interface AppSettings {
  themeMode: ThemeMode;
  units: UnitSystem;
  artworkStyle: ArtworkStyle;
}

export interface PokemonIndexEntry {
  id: number;
  name: string; // PokéAPI slug e.g. "charizard-mega-x"
  displayName: string;
  baseSpeciesId?: number;
  baseDisplayName?: string;
  megaStone?: string;
  isMega: boolean;
  isPrimal: boolean;
  isGmax: boolean;
  isRegional: boolean;
  regionalTag?: 'Alolan' | 'Galarian' | 'Hisuian' | 'Paldean';
}

export interface MachineMove {
  slug: string;
  name: string;
  category: 'TM' | 'HM';
  hmCode?: string;
}

export interface PokemonStat {
  key: 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed';
  label: string;
  shortLabel: string;
  value: number;
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
}

export interface PokemonVariety {
  id: number;
  name: string;
  displayName: string;
  isDefault: boolean;
}

export interface EvolutionStage {
  id: number;
  name: string;
  displayName: string;
  triggerLabel: string | null;
  isSpecialForm?: boolean;
  formKind?: 'mega' | 'primal' | 'gmax';
  evolvesTo: EvolutionStage[];
}

export interface PokemonSummary {
  id: number;
  name: string;
  displayName: string;
  types: PokemonTypeName[];
  height: number; // decimeters
  weight: number; // hectograms
  stats: PokemonStat[];
  baseStatTotal: number;
  abilities: PokemonAbility[];
  speciesId: number;
  baseExperience: number | null;
  cryUrl: string | null;
  machineMoves: MachineMove[];
  tmCount: number;
  hmCount: number;
}

export interface PokemonDetail extends PokemonSummary {
  genus: string;
  description: string;
  captureRate: number | null;
  baseHappiness: number | null;
  isLegendary: boolean;
  isMythical: boolean;
  generation: string | null;
  habitat: string | null;
  eggGroups: string[];
  evolutionChain: EvolutionStage | null;
  varieties: PokemonVariety[];
}

export interface TypeEffectiveness {
  quadWeak: PokemonTypeName[];
  weak: PokemonTypeName[];
  neutral: PokemonTypeName[];
  resistant: PokemonTypeName[];
  quadResistant: PokemonTypeName[];
  immune: PokemonTypeName[];
}

export interface CacheStats {
  indexCount: number;
  detailCount: number;
  summaryCount: number;
  typeCacheCount: number;
  estimatedBytes: number;
}

export interface MoveDetail {
  slug: string;
  name: string;
  type: PokemonTypeName;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  damageClass: 'physical' | 'special' | 'status';
  effect: string;
  generation: string | null;
  learnedByIds: number[];
  machineGames: string[];
  hmCode?: string;
}

export interface MachineItemEntry {
  itemSlug: string; // e.g. 'tm01', 'hm03'
  code: string; // e.g. 'TM01', 'HM03'
  kind: 'tm' | 'hm';
  number: number;
  moveSlug: string;
  moveName: string;
  versionGroup: string;
  type: PokemonTypeName;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  damageClass: 'physical' | 'special' | 'status';
  effect: string;
}

export interface ItemIndexEntry {
  slug: string;
  name: string;
  categoryGroup?: string;
}

export interface ItemDetail {
  slug: string;
  name: string;
  category: string;
  cost: number;
  effect: string;
  spriteUrl: string;
}

export interface RegionLocationEntry {
  name: string;
  slug: string;
}

export interface RegionApiData {
  slug: string;
  mainGeneration: string | null;
  locations: RegionLocationEntry[];
}

export type TrainerRoleCategory =
  | 'gym-leaders'
  | 'champions'
  | 'villains'
  | 'rivals'
  | 'companions';

export interface TrainerPokemonSlot {
  id: number;
  name: string;
  note?: string;
}

export interface TrainerEntry {
  id: string;
  name: string;
  title: string;
  organization?: string;
  region: string;
  generation: string;
  specialtyType?: PokemonTypeName | 'multi';
  badgeOrMotif?: string;
  summary: string;
  team: TrainerPokemonSlot[];
  otherOwned: TrainerPokemonSlot[];
}

export interface AshPokemonSlot {
  id: number;
  name: string;
  note?: string;
  status?: string;
  form?: string;
}

export interface AshGenerationEntry {
  id: string;
  generation: string;
  eraTitle: string;
  region: string;
  seasons: string;
  summary: string;
  ownedInGen: AshPokemonSlot[];
  usedFromEarlier: AshPokemonSlot[];
}

export interface CustomTeam {
  id: string;
  name: string;
  pokemonIds: number[]; // Up to 6 PokéAPI IDs
  createdAt: number;
  updatedAt: number;
}
