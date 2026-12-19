import {
  ALL_TYPES,
  cleanFlavorText,
  compareByBaseSpecies,
  formatAbilityName,
  formatPokemonName,
  getHmCode,
  getMegaStoneName,
  HM_MOVE_CODES,
  isCleanDefaultOrSpecialForm,
  parseEntryFlags,
  resolveBaseSlug,
} from '../data/pokemonConstants';
import {
  EvolutionStage,
  ItemDetail,
  ItemIndexEntry,
  MachineItemEntry,
  MachineMove,
  MoveDetail,
  PokemonDetail,
  PokemonIndexEntry,
  PokemonStat,
  PokemonSummary,
  PokemonTypeName,
  PokemonVariety,
  RegionApiData,
} from '../types/pokemon';
import { cacheStore } from './cache';

const API_BASE = 'https://pokeapi.co/api/v2';

const STAT_META: Record<string, { label: string; shortLabel: string; key: PokemonStat['key'] }> = {
  hp: { key: 'hp', label: 'HP', shortLabel: 'HP' },
  attack: { key: 'attack', label: 'Attack', shortLabel: 'ATK' },
  defense: { key: 'defense', label: 'Defense', shortLabel: 'DEF' },
  'special-attack': { key: 'special-attack', label: 'Sp. Atk', shortLabel: 'SP.A' },
  'special-defense': { key: 'special-defense', label: 'Sp. Def', shortLabel: 'SP.D' },
  speed: { key: 'speed', label: 'Speed', shortLabel: 'SPD' },
};

function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`PokéAPI request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

const inflightSummaries = new Map<number, Promise<PokemonSummary>>();
const inflightDetails = new Map<number, Promise<PokemonDetail>>();
let inflightIndex: Promise<PokemonIndexEntry[]> | null = null;

interface RawPokemonListResponse {
  results: Array<{ name: string; url: string }>;
}

interface RawPokemonResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;
  cries?: { latest?: string | null };
  types: Array<{ slot: number; type: { name: PokemonTypeName } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{ ability: { name: string }; is_hidden: boolean }>;
  moves?: Array<{
    move: { name: string; url: string };
    version_group_details: Array<{
      move_learn_method: { name: string };
    }>;
  }>;
  species: { name: string; url: string };
}

interface RawSpeciesResponse {
  id: number;
  capture_rate: number | null;
  base_happiness: number | null;
  is_legendary: boolean;
  is_mythical: boolean;
  generation?: { name: string } | null;
  habitat?: { name: string } | null;
  egg_groups?: Array<{ name: string }>;
  genera: Array<{ genus: string; language: { name: string } }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }>;
  evolution_chain?: { url: string } | null;
  varieties?: Array<{
    is_default: boolean;
    pokemon: { name: string; url: string };
  }>;
}

interface RawEvolutionNode {
  species: { name: string; url: string };
  evolution_details: Array<{
    min_level?: number | null;
    trigger?: { name: string } | null;
    item?: { name: string } | null;
    min_happiness?: number | null;
    min_affection?: number | null;
    time_of_day?: string | null;
    held_item?: { name: string } | null;
    known_move_type?: { name: string } | null;
    location?: { name: string } | null;
  }>;
  evolves_to: RawEvolutionNode[];
}

interface RawEvolutionChainResponse {
  chain: RawEvolutionNode;
}

function extractMachineMoves(raw: RawPokemonResponse): MachineMove[] {
  const seen = new Set<string>();
  const moves: MachineMove[] = [];

  for (const entry of raw.moves || []) {
    const isMachine = entry.version_group_details.some(
      (v) => v.move_learn_method.name === 'machine'
    );
    if (!isMachine) continue;
    const slug = entry.move.name;
    if (seen.has(slug)) continue;
    seen.add(slug);

    const hmCode = getHmCode(slug);
    moves.push({
      slug,
      name: formatAbilityName(slug),
      category: hmCode ? 'HM' : 'TM',
      hmCode,
    });
  }

  return moves.sort((a, b) => {
    if (a.category !== b.category) return a.category === 'HM' ? -1 : 1;
    if (a.hmCode && b.hmCode) return a.hmCode.localeCompare(b.hmCode);
    return a.name.localeCompare(b.name);
  });
}

function mapRawPokemonToSummary(raw: RawPokemonResponse): PokemonSummary {
  const stats: PokemonStat[] = raw.stats
    .map((entry) => {
      const meta = STAT_META[entry.stat.name];
      if (!meta) return null;
      return {
        key: meta.key,
        label: meta.label,
        shortLabel: meta.shortLabel,
        value: entry.base_stat,
      };
    })
    .filter((s): s is PokemonStat => s !== null);

  const baseStatTotal = stats.reduce((sum, s) => sum + s.value, 0);
  const machineMoves = extractMachineMoves(raw);
  const hmCount = machineMoves.filter((m) => m.category === 'HM').length;
  const tmCount = machineMoves.length - hmCount;

  return {
    id: raw.id,
    name: raw.name,
    displayName: formatPokemonName(raw.name),
    types: raw.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    height: raw.height,
    weight: raw.weight,
    stats,
    baseStatTotal,
    abilities: raw.abilities.map((a) => ({
      name: formatAbilityName(a.ability.name),
      isHidden: a.is_hidden,
    })),
    speciesId: extractIdFromUrl(raw.species.url) || raw.id,
    baseExperience: raw.base_experience ?? null,
    cryUrl: raw.cries?.latest ?? null,
    machineMoves,
    tmCount,
    hmCount,
  };
}

function formatGenerationName(slug?: string | null): string | null {
  if (!slug) return null;
  const parts = slug.replace('generation-', '').toUpperCase();
  return `Generation ${parts}`;
}

function formatEvolutionTrigger(
  details: RawEvolutionNode['evolution_details']
): string | null {
  if (!details || details.length === 0) return null;
  const d = details[0];

  if (d.min_level) {
    if (d.time_of_day) return `Lv. ${d.min_level} (${d.time_of_day})`;
    return `Lv. ${d.min_level}`;
  }
  if (d.item?.name) {
    return formatAbilityName(d.item.name);
  }
  if (d.held_item?.name && d.trigger?.name === 'trade') {
    return `Trade + ${formatAbilityName(d.held_item.name)}`;
  }
  if (d.trigger?.name === 'trade') {
    return 'Trade';
  }
  if (d.min_happiness) {
    return d.time_of_day ? `Friendship (${d.time_of_day})` : 'High Friendship';
  }
  if (d.min_affection) {
    return 'High Affection';
  }
  if (d.known_move_type?.name) {
    return `${formatAbilityName(d.known_move_type.name)} move`;
  }
  if (d.location?.name) {
    return `At ${formatAbilityName(d.location.name)}`;
  }
  if (d.trigger?.name && d.trigger.name !== 'level-up') {
    return formatAbilityName(d.trigger.name);
  }
  return 'Level up';
}

function parseEvolutionNode(node: RawEvolutionNode): EvolutionStage {
  const id = extractIdFromUrl(node.species.url);
  return {
    id,
    name: node.species.name,
    displayName: formatPokemonName(node.species.name),
    triggerLabel: formatEvolutionTrigger(node.evolution_details),
    evolvesTo: (node.evolves_to || []).map(parseEvolutionNode),
  };
}

export async function getPokemonIndex(): Promise<PokemonIndexEntry[]> {
  const cached = await cacheStore.getMeta<PokemonIndexEntry[]>('pokemon_index_v4');
  if (cached && cached.length > 1050) return cached;

  if (inflightIndex) return inflightIndex;

  inflightIndex = (async () => {
    try {
      const data = await fetchJson<RawPokemonListResponse>(
        `${API_BASE}/pokemon?limit=2000&offset=0`
      );
      const idBySlug = new Map<string, number>();
      const nameById = new Map<number, string>();
      for (const item of data.results) {
        const id = extractIdFromUrl(item.url);
        if (id) {
          idBySlug.set(item.name, id);
          nameById.set(id, item.name);
        }
      }

      const entries: PokemonIndexEntry[] = data.results
        .map((item) => {
          const id = extractIdFromUrl(item.url);
          if (!id) return null;
          const flags = parseEntryFlags(id, item.name);
          const baseSlug = resolveBaseSlug(item.name);
          const resolvedBaseId = baseSlug ? idBySlug.get(baseSlug) : undefined;
          const resolvedBaseName = resolvedBaseId
            ? formatPokemonName(nameById.get(resolvedBaseId) || baseSlug || '')
            : undefined;

          const entry: PokemonIndexEntry = {
            id,
            name: item.name,
            displayName: formatPokemonName(item.name),
            baseSpeciesId: resolvedBaseId,
            baseDisplayName: resolvedBaseName,
            megaStone: getMegaStoneName(item.name),
            ...flags,
          };
          return isCleanDefaultOrSpecialForm(entry) ? entry : null;
        })
        .filter((e): e is PokemonIndexEntry => e !== null)
        .sort((a, b) => compareByBaseSpecies(a, b, 'asc'));

      await cacheStore.setMeta('pokemon_index_v4', entries);
      return entries;
    } finally {
      inflightIndex = null;
    }
  })();

  return inflightIndex;
}

export async function getPokemonIdsByType(typeName: PokemonTypeName): Promise<Set<number>> {
  const cached = await cacheStore.getTypeIds(typeName);
  if (cached && cached.length > 0) return new Set(cached);

  const data = await fetchJson<{
    pokemon: Array<{ pokemon: { url: string } }>;
  }>(`${API_BASE}/type/${typeName}`);
  const ids = data.pokemon
    .map((p) => extractIdFromUrl(p.pokemon.url))
    .filter((id) => id > 0);

  await cacheStore.setTypeIds(typeName, ids);
  return new Set(ids);
}

let inflightMoveTypeMap: Promise<Record<string, PokemonTypeName>> | null = null;

/**
 * Builds and caches an offline map of every Pokémon move slug to its official type
 * using the 18 PokéAPI /type/{name} endpoints.
 */
export async function getMoveTypeMap(): Promise<Record<string, PokemonTypeName>> {
  const cached = await cacheStore.getMeta<Record<string, PokemonTypeName>>('move_type_map_v1');
  if (cached && Object.keys(cached).length > 500) return cached;

  if (inflightMoveTypeMap) return inflightMoveTypeMap;

  inflightMoveTypeMap = (async () => {
    try {
      const map: Record<string, PokemonTypeName> = {};
      const concurrency = 6;
      let cursor = 0;

      async function worker() {
        while (cursor < ALL_TYPES.length) {
          const typeName = ALL_TYPES[cursor++];
          try {
            const data = await fetchJson<{
              pokemon: Array<{ pokemon: { url: string } }>;
              moves: Array<{ name: string }>;
            }>(`${API_BASE}/type/${typeName}`);

            // Opportunistically cache type Pokémon membership too
            const ids = data.pokemon
              .map((p) => extractIdFromUrl(p.pokemon.url))
              .filter((id) => id > 0);
            if (ids.length > 0) {
              cacheStore.setTypeIds(typeName, ids).catch(() => {});
            }

            for (const move of data.moves || []) {
              map[move.name] = typeName;
            }
          } catch {
            // Skip individual type failure cleanly
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(concurrency, ALL_TYPES.length) }, worker)
      );

      if (Object.keys(map).length > 100) {
        await cacheStore.setMeta('move_type_map_v1', map);
      }
      return map;
    } finally {
      inflightMoveTypeMap = null;
    }
  })();

  return inflightMoveTypeMap;
}

export async function getPokemonSummary(id: number): Promise<PokemonSummary> {
  const cached = await cacheStore.getSummary<PokemonSummary>(id);
  if (cached) return cached;

  const existing = inflightSummaries.get(id);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const raw = await fetchJson<RawPokemonResponse>(`${API_BASE}/pokemon/${id}`);
      let summary = mapRawPokemonToSummary(raw);

      // Gigantamax / special forms sometimes return 0 moves on PokéAPI; inherit base species TM/HM moves
      if (summary.machineMoves.length === 0 && summary.speciesId !== summary.id) {
        try {
          const baseSummary = await getPokemonSummary(summary.speciesId);
          summary = {
            ...summary,
            machineMoves: baseSummary.machineMoves,
            tmCount: baseSummary.tmCount,
            hmCount: baseSummary.hmCount,
          };
        } catch {
          // Leave empty if base summary unavailable
        }
      }

      await cacheStore.setSummary(id, summary);
      return summary;
    } finally {
      inflightSummaries.delete(id);
    }
  })();

  inflightSummaries.set(id, promise);
  return promise;
}

export async function getPokemonSummariesBatch(
  ids: number[],
  concurrency = 6
): Promise<Map<number, PokemonSummary>> {
  const result = new Map<number, PokemonSummary>();
  const uniqueIds = Array.from(new Set(ids));

  let index = 0;
  async function worker() {
    while (index < uniqueIds.length) {
      const currentId = uniqueIds[index++];
      try {
        const summary = await getPokemonSummary(currentId);
        result.set(currentId, summary);
      } catch {
        // Individual failure gracefully omitted; card shows minimal fallback
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, uniqueIds.length) }, worker));
  return result;
}

export async function getPokemonDetail(id: number): Promise<PokemonDetail> {
  const cached = await cacheStore.getDetail<PokemonDetail>(id);
  if (cached) return cached;

  const existing = inflightDetails.get(id);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const summary = await getPokemonSummary(id);
      let species: RawSpeciesResponse | null = null;
      try {
        species = await fetchJson<RawSpeciesResponse>(
          `${API_BASE}/pokemon-species/${summary.speciesId}`
        );
      } catch {
        species = null;
      }

      let evolutionChain: EvolutionStage | null = null;
      if (species?.evolution_chain?.url) {
        try {
          const evoRaw = await fetchJson<RawEvolutionChainResponse>(species.evolution_chain.url);
          evolutionChain = parseEvolutionNode(evoRaw.chain);
        } catch {
          evolutionChain = null;
        }
      }

      const genusEntry = species?.genera?.find((g) => g.language.name === 'en');
      const enFlavors =
        species?.flavor_text_entries?.filter((f) => f.language.name === 'en') || [];
      const chosenFlavor =
        enFlavors.find((f) =>
          ['scarlet', 'violet', 'legends-arceus', 'sword', 'shield', 'ultra-sun'].includes(
            f.version.name
          )
        ) || enFlavors[enFlavors.length - 1];

      const varieties: PokemonVariety[] = (species?.varieties || [])
        .map((v) => {
          const vid = extractIdFromUrl(v.pokemon.url);
          if (!vid) return null;
          return {
            id: vid,
            name: v.pokemon.name,
            displayName: formatPokemonName(v.pokemon.name),
            isDefault: v.is_default,
          };
        })
        .filter((v): v is PokemonVariety => v !== null);

      // Attach Mega, Primal, and Gigantamax forms directly onto this species' evolution node
      // so users see the complete lineage (e.g., Charmander → Charmeleon → Charizard → Mega/G-Max).
      const specialFormNodes: EvolutionStage[] = varieties
        .filter(
          (v) =>
            !v.isDefault &&
            (v.name.endsWith('-mega') ||
              v.name.includes('-mega-') ||
              v.name.endsWith('-primal') ||
              v.name.endsWith('-gmax'))
        )
        .map((v) => {
          const isPrimal = v.name.endsWith('-primal');
          const isGmax = v.name.endsWith('-gmax');
          return {
            id: v.id,
            name: v.name,
            displayName: v.displayName,
            triggerLabel: isPrimal
              ? 'Primal Reversion'
              : isGmax
              ? 'Gigantamax'
              : 'Mega Stone',
            isSpecialForm: true,
            formKind: isPrimal ? 'primal' : isGmax ? 'gmax' : 'mega',
            evolvesTo: [],
          };
        });

      const attachSpecialForms = (node: EvolutionStage): EvolutionStage => {
        const isTarget = node.id === summary.speciesId;
        const nextChildren = node.evolvesTo.map(attachSpecialForms);
        if (isTarget && specialFormNodes.length > 0) {
          return {
            ...node,
            evolvesTo: [...nextChildren, ...specialFormNodes],
          };
        }
        return {
          ...node,
          evolvesTo: nextChildren,
        };
      };

      const enrichedEvolutionChain = evolutionChain
        ? attachSpecialForms(evolutionChain)
        : specialFormNodes.length > 0
        ? {
            id: summary.speciesId,
            name: summary.name,
            displayName: formatPokemonName(
              varieties.find((v) => v.isDefault)?.name || summary.name
            ),
            triggerLabel: null,
            evolvesTo: specialFormNodes,
          }
        : null;

      const detail: PokemonDetail = {
        ...summary,
        genus: genusEntry?.genus || 'Pokémon',
        description: chosenFlavor
          ? cleanFlavorText(chosenFlavor.flavor_text)
          : 'No Pokédex entry description is currently recorded for this species.',
        captureRate: species?.capture_rate ?? null,
        baseHappiness: species?.base_happiness ?? null,
        isLegendary: Boolean(species?.is_legendary),
        isMythical: Boolean(species?.is_mythical),
        generation: formatGenerationName(species?.generation?.name),
        habitat: species?.habitat?.name ? formatAbilityName(species.habitat.name) : null,
        eggGroups: (species?.egg_groups || []).map((g) => formatAbilityName(g.name)),
        evolutionChain: enrichedEvolutionChain,
        varieties,
      };

      await cacheStore.setDetail(id, detail);
      return detail;
    } finally {
      inflightDetails.delete(id);
    }
  })();

  inflightDetails.set(id, promise);
  return promise;
}

export async function precacheStarterPack(
  ids: number[],
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  const total = ids.length;
  let done = 0;
  const concurrency = 4;
  let cursor = 0;

  async function worker() {
    while (cursor < ids.length) {
      const id = ids[cursor++];
      try {
        await getPokemonSummary(id);
      } catch {
        // Ignore individual network failures during background cache warm
      }
      done += 1;
      onProgress?.(done, total);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, ids.length) }, worker));
}

// ---------- Moves, TMs, HMs, Items & Regions ----------

interface RawMoveResponse {
  name: string;
  type: { name: PokemonTypeName };
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  damage_class: { name: 'physical' | 'special' | 'status' };
  generation?: { name: string } | null;
  effect_entries?: Array<{
    short_effect: string;
    effect: string;
    language: { name: string };
  }>;
  flavor_text_entries?: Array<{
    flavor_text: string;
    language: { name: string };
  }>;
  effect_chance?: number | null;
  learned_by_pokemon?: Array<{ url: string }>;
  machines?: Array<{ version_group: { name: string } }>;
}

const inflightMoves = new Map<string, Promise<MoveDetail>>();

export async function getMoveDetail(slug: string): Promise<MoveDetail> {
  const key = `move_detail_v1_${slug}`;
  const cached = await cacheStore.getMeta<MoveDetail>(key);
  if (cached) return cached;

  const existing = inflightMoves.get(slug);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const raw = await fetchJson<RawMoveResponse>(`${API_BASE}/move/${slug}`);
      const enEffect = raw.effect_entries?.find((e) => e.language.name === 'en');
      const enFlavors =
        raw.flavor_text_entries?.filter((e) => e.language.name === 'en') || [];
      const fallbackFlavor = enFlavors[enFlavors.length - 1]?.flavor_text || '';
      const rawText = (enEffect?.short_effect || fallbackFlavor || 'No description available.')
        .replace(/\$effect_chance/g, String(raw.effect_chance ?? ''));

      const learnedByIds = Array.from(
        new Set(
          (raw.learned_by_pokemon || [])
            .map((p) => extractIdFromUrl(p.url))
            .filter((id) => id > 0)
        )
      ).sort((a, b) => a - b);

      const machineGames = Array.from(
        new Set((raw.machines || []).map((m) => formatAbilityName(m.version_group.name)))
      );

      const detail: MoveDetail = {
        slug: raw.name,
        name: formatAbilityName(raw.name),
        type: raw.type.name,
        power: raw.power,
        accuracy: raw.accuracy,
        pp: raw.pp,
        damageClass: raw.damage_class.name,
        effect: cleanFlavorText(rawText),
        generation: formatGenerationName(raw.generation?.name),
        learnedByIds,
        machineGames,
        hmCode: getHmCode(raw.name),
      };

      await cacheStore.setMeta(key, detail);
      return detail;
    } finally {
      inflightMoves.delete(slug);
    }
  })();

  inflightMoves.set(slug, promise);
  return promise;
}

const HM_ORDER: Array<{ slug: string; code: string; number: number }> = Object.entries(
  HM_MOVE_CODES
)
  .map(([slug, code]) => ({
    slug,
    code,
    number: Number(code.replace(/\D/g, '').slice(0, 2)) || 99,
  }))
  .sort((a, b) => a.number - b.number || a.slug.localeCompare(b.slug));

export async function getHmCatalog(): Promise<MachineItemEntry[]> {
  const cached = await cacheStore.getMeta<MachineItemEntry[]>('hm_catalog_v1');
  if (cached && cached.length === HM_ORDER.length) return cached;

  const entries = await Promise.all(
    HM_ORDER.map(async (item) => {
      const move = await getMoveDetail(item.slug);
      return {
        itemSlug: `hm-${item.slug}`,
        code: item.code,
        kind: 'hm' as const,
        number: item.number,
        moveSlug: move.slug,
        moveName: move.name,
        versionGroup: move.machineGames.slice(0, 4).join(' · ') || 'Classic Games',
        type: move.type,
        power: move.power,
        accuracy: move.accuracy,
        pp: move.pp,
        damageClass: move.damageClass,
        effect: move.effect,
      };
    })
  );

  await cacheStore.setMeta('hm_catalog_v1', entries);
  return entries;
}

export interface TmSlugStub {
  itemSlug: string;
  code: string;
  number: number;
}

export async function getTmItemSlugs(): Promise<TmSlugStub[]> {
  const cached = await cacheStore.getMeta<TmSlugStub[]>('tm_slug_list_v1');
  if (cached && cached.length > 50) return cached;

  const data = await fetchJson<{ items: Array<{ name: string }> }>(
    `${API_BASE}/item-category/all-machines`
  );
  const stubs = data.items
    .filter((i) => /^tm\d+$/i.test(i.name))
    .map((i) => {
      const num = Number(i.name.slice(2));
      return {
        itemSlug: i.name.toLowerCase(),
        code: `TM${String(num).padStart(2, '0')}`,
        number: num,
      };
    })
    .sort((a, b) => a.number - b.number);

  await cacheStore.setMeta('tm_slug_list_v1', stubs);
  return stubs;
}

export async function getTmItemDetail(stub: TmSlugStub): Promise<MachineItemEntry> {
  const key = `tm_entry_v1_${stub.itemSlug}`;
  const cached = await cacheStore.getMeta<MachineItemEntry>(key);
  if (cached) return cached;

  const itemData = await fetchJson<{
    name: string;
    machines?: Array<{
      machine: { url: string };
      version_group: { name: string };
    }>;
  }>(`${API_BASE}/item/${stub.itemSlug}`);

  const machines = itemData.machines || [];
  const preferred =
    machines.find((m) => m.version_group.name === 'scarlet-violet') ||
    machines.find((m) => m.version_group.name === 'the-indigo-disk') ||
    machines[machines.length - 1];

  if (!preferred) {
    throw new Error(`No machine entry for ${stub.itemSlug}`);
  }

  const machineData = await fetchJson<{
    move: { name: string };
    version_group: { name: string };
  }>(preferred.machine.url);

  const move = await getMoveDetail(machineData.move.name);
  const entry: MachineItemEntry = {
    itemSlug: stub.itemSlug,
    code: stub.code,
    kind: 'tm',
    number: stub.number,
    moveSlug: move.slug,
    moveName: move.name,
    versionGroup: formatAbilityName(machineData.version_group.name),
    type: move.type,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    damageClass: move.damageClass,
    effect: move.effect,
  };

  await cacheStore.setMeta(key, entry);
  return entry;
}

export async function getTmItemsBatch(
  stubs: TmSlugStub[],
  concurrency = 6
): Promise<Map<string, MachineItemEntry>> {
  const out = new Map<string, MachineItemEntry>();
  let cursor = 0;

  async function worker() {
    while (cursor < stubs.length) {
      const stub = stubs[cursor++];
      try {
        const entry = await getTmItemDetail(stub);
        out.set(stub.itemSlug, entry);
      } catch {
        // Ignore individual failure cleanly
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, stubs.length) }, worker));
  return out;
}

export async function getAllItemsIndex(): Promise<ItemIndexEntry[]> {
  const cached = await cacheStore.getMeta<ItemIndexEntry[]>('items_index_v1');
  if (cached && cached.length > 500) return cached;

  const data = await fetchJson<{ results: Array<{ name: string; url: string }> }>(
    `${API_BASE}/item?limit=2500&offset=0`
  );
  const list: ItemIndexEntry[] = data.results
    .map((item) => ({
      slug: item.name,
      name: formatAbilityName(item.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  await cacheStore.setMeta('items_index_v1', list);
  return list;
}

export async function getItemCategoryIndex(
  groupId: string,
  categorySlugs: string[]
): Promise<ItemIndexEntry[]> {
  const key = `items_group_v1_${groupId}`;
  const cached = await cacheStore.getMeta<ItemIndexEntry[]>(key);
  if (cached && cached.length > 0) return cached;

  const seen = new Set<string>();
  const items: ItemIndexEntry[] = [];

  await Promise.all(
    categorySlugs.map(async (catSlug) => {
      try {
        const data = await fetchJson<{ items: Array<{ name: string }> }>(
          `${API_BASE}/item-category/${catSlug}`
        );
        for (const item of data.items || []) {
          if (!seen.has(item.name)) {
            seen.add(item.name);
            items.push({
              slug: item.name,
              name: formatAbilityName(item.name),
              categoryGroup: groupId,
            });
          }
        }
      } catch {
        // Ignore individual category fetch failure
      }
    })
  );

  items.sort((a, b) => a.name.localeCompare(b.name));
  await cacheStore.setMeta(key, items);
  return items;
}

const inflightItems = new Map<string, Promise<ItemDetail>>();

export async function getItemDetail(slug: string): Promise<ItemDetail> {
  const key = `item_detail_v1_${slug}`;
  const cached = await cacheStore.getMeta<ItemDetail>(key);
  if (cached) return cached;

  const existing = inflightItems.get(slug);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const raw = await fetchJson<{
        name: string;
        cost: number;
        category?: { name: string };
        sprites?: { default?: string | null };
        effect_entries?: Array<{ short_effect: string; language: { name: string } }>;
        flavor_text_entries?: Array<{ text: string; language: { name: string } }>;
      }>(`${API_BASE}/item/${slug}`);

      const enEffect = raw.effect_entries?.find((e) => e.language.name === 'en')?.short_effect;
      const enFlavors =
        raw.flavor_text_entries?.filter((e) => e.language.name === 'en') || [];
      const fallback = enFlavors[enFlavors.length - 1]?.text || '';
      const text = cleanFlavorText(enEffect || fallback || 'No item description available.');

      const detail: ItemDetail = {
        slug: raw.name,
        name: formatAbilityName(raw.name),
        category: raw.category?.name ? formatAbilityName(raw.category.name) : 'Item',
        cost: raw.cost || 0,
        effect: text,
        spriteUrl:
          raw.sprites?.default ||
          `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${raw.name}.png`,
      };

      await cacheStore.setMeta(key, detail);
      return detail;
    } finally {
      inflightItems.delete(slug);
    }
  })();

  inflightItems.set(slug, promise);
  return promise;
}

export async function getRegionData(regionSlug: string): Promise<RegionApiData> {
  const key = `region_data_v1_${regionSlug}`;
  const cached = await cacheStore.getMeta<RegionApiData>(key);
  if (cached) return cached;

  const raw = await fetchJson<{
    name: string;
    main_generation?: { name: string } | null;
    locations: Array<{ name: string }>;
  }>(`${API_BASE}/region/${regionSlug}`);

  const data: RegionApiData = {
    slug: raw.name,
    mainGeneration: formatGenerationName(raw.main_generation?.name),
    locations: (raw.locations || [])
      .map((l) => ({
        slug: l.name,
        name: formatAbilityName(l.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };

  await cacheStore.setMeta(key, data);
  return data;
}
