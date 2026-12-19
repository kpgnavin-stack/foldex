import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GENERATIONS,
  compareByBaseSpecies,
  matchesCategory,
} from './data/pokemonConstants';
import {
  AppSettings,
  NavTab,
  PokemonCategory,
  PokemonIndexEntry,
  PokemonTypeName,
  SortOption,
  ViewMode,
} from './types/pokemon';
import { getPokemonIdsByType, getPokemonIndex } from './services/pokeapi';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { AppShell } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { PokedexView } from './components/PokedexView';
import { FavoritesView } from './components/FavoritesView';
import { SettingsView } from './components/SettingsView';
import { DetailTab, PokemonDetailModal } from './components/PokemonDetailModal';
import { CompareModal } from './components/CompareModal';
import { PokemonGimmickGroup } from './components/GimmickGroupList';
import { MachinesView } from './components/MachinesView';
import { ItemsView } from './components/ItemsView';
import { RegionMapsView } from './components/RegionMapsView';
import { TrainersView } from './components/TrainersView';
import { AshView } from './components/AshView';
import { TeamBuilderView } from './components/TeamBuilderView';

const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'system',
  units: 'metric',
  artworkStyle: 'official',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [settings, setSettings] = useLocalStorageState<AppSettings>(
    'goldex_settings_v1',
    DEFAULT_SETTINGS
  );
  const [favorites, setFavorites] = useLocalStorageState<number[]>(
    'goldex_favorites_v1',
    []
  );

  // Index data
  const [index, setIndex] = useState<PokemonIndexEntry[]>([]);
  const [isLoadingIndex, setIsLoadingIndex] = useState(true);
  const [indexError, setIndexError] = useState<string | null>(null);

  // Filters & view state
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<PokemonCategory>('all');
  const [selectedType, setSelectedType] = useState<PokemonTypeName | 'all'>('all');
  const [generation, setGeneration] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('id-asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Type membership cache
  const [typeIds, setTypeIds] = useState<Set<number> | null>(null);
  const [isFilteringType, setIsFilteringType] = useState(false);

  // Modals
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);
  const [detailInitialTab, setDetailInitialTab] = useState<DetailTab>('about');
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareToast, setCompareToast] = useState<string | null>(null);

  // Sync Tailwind v4 dark class on <html>
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const shouldBeDark =
        settings.themeMode === 'dark' ||
        (settings.themeMode === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', shouldBeDark);
    };
    apply();
    if (settings.themeMode === 'system') {
      media.addEventListener('change', apply);
      return () => media.removeEventListener('change', apply);
    }
  }, [settings.themeMode]);

  // Load full Pokémon index once
  const loadIndex = useCallback(async () => {
    setIsLoadingIndex(true);
    setIndexError(null);
    try {
      const entries = await getPokemonIndex();
      setIndex(entries);
    } catch {
      setIndexError(
        'Could not reach PokéAPI. Please verify your internet connection or try again.'
      );
    } finally {
      setIsLoadingIndex(false);
    }
  }, []);

  useEffect(() => {
    loadIndex();
  }, [loadIndex]);

  // Fetch Pokémon IDs matching selected type
  useEffect(() => {
    if (selectedType === 'all') {
      setTypeIds(null);
      setIsFilteringType(false);
      return;
    }

    let cancelled = false;
    setIsFilteringType(true);
    getPokemonIdsByType(selectedType)
      .then((ids) => {
        if (!cancelled) {
          setTypeIds(ids);
          setIsFilteringType(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTypeIds(null);
          setIsFilteringType(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedType]);

  // Apply search, category, type, generation, and sort filters
  const filteredEntries = useMemo(() => {
    let list = index;

    if (category !== 'all') {
      list = list.filter((entry) => matchesCategory(entry, category));
    } else if (!searchQuery.trim()) {
      list = list.filter((entry) => entry.id <= 1025 || entry.isMega || entry.isGmax);
    }

    if (typeIds) {
      list = list.filter((entry) => typeIds.has(entry.id));
    }

    if (
      generation !== 'all' &&
      category !== 'mega' &&
      category !== 'gmax' &&
      category !== 'regional'
    ) {
      const gen = GENERATIONS.find((g) => g.id === generation);
      if (gen) {
        list = list.filter((e) => {
          const checkId = e.baseSpeciesId ?? e.id;
          return checkId >= gen.range[0] && checkId <= gen.range[1];
        });
      }
    }

    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    if (q) {
      const isNumeric = /^\d+$/.test(q);
      list = list.filter((e) => {
        if (isNumeric) {
          const baseId = e.baseSpeciesId ?? e.id;
          return (
            String(baseId).padStart(4, '0').includes(q) ||
            String(baseId).includes(q) ||
            String(e.id).includes(q)
          );
        }
        return (
          e.displayName.toLowerCase().includes(q) ||
          e.name.toLowerCase().includes(q)
        );
      });
    }

    const sorted = [...list];
    switch (sortBy) {
      case 'id-desc':
        sorted.sort((a, b) => compareByBaseSpecies(a, b, 'desc'));
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.displayName.localeCompare(b.displayName));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.displayName.localeCompare(a.displayName));
        break;
      default:
        sorted.sort((a, b) => compareByBaseSpecies(a, b, 'asc'));
        break;
    }

    return sorted;
  }, [index, category, typeIds, generation, searchQuery, sortBy]);

  // Precompute concise gimmick labels for base Pokémon (e.g. "Mega · G-Max", "Primal")
  const gimmickSummaries = useMemo(() => {
    const counts = new Map<number, { mega: number; primal: number; gmax: number }>();
    for (const entry of index) {
      if (!entry.baseSpeciesId) continue;
      if (!entry.isMega && !entry.isPrimal && !entry.isGmax) continue;
      const current = counts.get(entry.baseSpeciesId) || { mega: 0, primal: 0, gmax: 0 };
      if (entry.isPrimal) current.primal += 1;
      else if (entry.isMega) current.mega += 1;
      if (entry.isGmax) current.gmax += 1;
      counts.set(entry.baseSpeciesId, current);
    }

    const labels = new Map<number, string>();
    counts.forEach((c, baseId) => {
      const parts: string[] = [];
      if (c.mega > 0) parts.push(c.mega > 1 ? `${c.mega} Megas` : 'Has Mega');
      if (c.primal > 0) parts.push('Has Primal');
      if (c.gmax > 0) parts.push(c.gmax > 1 ? `${c.gmax} G-Max` : 'Has G-Max');
      if (parts.length > 0) {
        labels.set(baseId, parts.join(' · '));
      }
    });
    return labels;
  }, [index]);

  // Precompute Mega Stone / Primal Orb names for base Pokémon cards
  const megaStonesByBaseId = useMemo(() => {
    const map = new Map<number, string[]>();
    for (const entry of index) {
      if (!entry.baseSpeciesId || !entry.megaStone) continue;
      const list = map.get(entry.baseSpeciesId) || [];
      if (!list.includes(entry.megaStone)) {
        list.push(entry.megaStone);
      }
      map.set(entry.baseSpeciesId, list);
    }
    return map;
  }, [index]);

  // Pair every Mega/Primal or Gigantamax form right next to its base Pokémon
  const gimmickGroups = useMemo<PokemonGimmickGroup[]>(() => {
    if (category !== 'mega' && category !== 'gmax') return [];
    const byId = new Map(index.map((e) => [e.id, e]));
    const grouped = new Map<number, PokemonIndexEntry[]>();

    for (const entry of index) {
      const isMatch = category === 'mega' ? entry.isMega : entry.isGmax;
      if (!isMatch || !entry.baseSpeciesId) continue;
      const arr = grouped.get(entry.baseSpeciesId) || [];
      arr.push(entry);
      grouped.set(entry.baseSpeciesId, arr);
    }

    const q = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const isNumeric = /^\d+$/.test(q);

    const groups: PokemonGimmickGroup[] = [];
    grouped.forEach((forms, baseId) => {
      const base = byId.get(baseId);
      if (!base) return;

      const sortedForms = [...forms].sort((a, b) => compareByBaseSpecies(a, b, 'asc'));
      const members = [base, ...sortedForms];

      if (typeIds && !members.some((m) => typeIds.has(m.id))) {
        return;
      }

      if (q) {
        const matchesQuery = members.some((m) => {
          if (isNumeric) {
            const checkId = m.baseSpeciesId ?? m.id;
            return (
              String(checkId).padStart(4, '0').includes(q) ||
              String(checkId).includes(q) ||
              String(m.id).includes(q)
            );
          }
          return (
            m.displayName.toLowerCase().includes(q) ||
            m.name.toLowerCase().includes(q)
          );
        });
        if (!matchesQuery) return;
      }

      groups.push({ base, forms: sortedForms });
    });

    switch (sortBy) {
      case 'id-desc':
        groups.sort((a, b) => b.base.id - a.base.id);
        break;
      case 'name-asc':
        groups.sort((a, b) => a.base.displayName.localeCompare(b.base.displayName));
        break;
      case 'name-desc':
        groups.sort((a, b) => b.base.displayName.localeCompare(a.base.displayName));
        break;
      default:
        groups.sort((a, b) => a.base.id - b.base.id);
        break;
    }

    return groups;
  }, [index, category, typeIds, searchQuery, sortBy]);

  // Previous / Next IDs inside the active view (keeping base -> Mega/Primal/G-Max traversal smooth)
  const { prevId, nextId } = useMemo(() => {
    if (selectedPokemonId === null) return { prevId: null, nextId: null };
    const sequence =
      gimmickGroups.length > 0
        ? gimmickGroups.flatMap((g) => [g.base, ...g.forms])
        : filteredEntries;
    const idx = sequence.findIndex((e) => e.id === selectedPokemonId);
    if (idx !== -1) {
      return {
        prevId: idx > 0 ? sequence[idx - 1].id : null,
        nextId: idx < sequence.length - 1 ? sequence[idx + 1].id : null,
      };
    }
    const allIdx = index.findIndex((e) => e.id === selectedPokemonId);
    if (allIdx !== -1) {
      return {
        prevId: allIdx > 0 ? index[allIdx - 1].id : null,
        nextId: allIdx < index.length - 1 ? index[allIdx + 1].id : null,
      };
    }
    return {
      prevId: selectedPokemonId > 1 ? selectedPokemonId - 1 : null,
      nextId: selectedPokemonId < 1025 ? selectedPokemonId + 1 : null,
    };
  }, [selectedPokemonId, gimmickGroups, filteredEntries, index]);

  const handleToggleFavorite = useCallback(
    (id: number) => {
      setFavorites((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [setFavorites]
  );

  const showToast = useCallback((msg: string) => {
    setCompareToast(msg);
    setTimeout(() => {
      setCompareToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const handleToggleCompare = useCallback(
    (id: number) => {
      setCompareIds((prev) => {
        if (prev.includes(id)) {
          return prev.filter((item) => item !== id);
        }
        if (prev.length >= 2) {
          showToast('Comparison updated — opening side-by-side view');
          setCompareOpen(true);
          return [prev[1], id];
        }
        const next = [...prev, id];
        if (next.length === 2) {
          setCompareOpen(true);
        } else {
          showToast('Added to compare — select one more Pokémon');
        }
        return next;
      });
    },
    [showToast]
  );

  const handleSelectPokemon = useCallback((id: number) => {
    setDetailInitialTab('about');
    setSelectedPokemonId(id);
  }, []);

  const handleOpenMoves = useCallback((id: number) => {
    setDetailInitialTab('moves');
    setSelectedPokemonId(id);
  }, []);

  const handleRandomPokemon = useCallback(() => {
    const pool = index.filter((e) => e.id <= 1025 || e.isMega || e.isGmax);
    if (pool.length === 0) {
      setDetailInitialTab('about');
      setSelectedPokemonId(Math.floor(Math.random() * 1025) + 1);
      return;
    }
    const randomEntry = pool[Math.floor(Math.random() * pool.length)];
    setDetailInitialTab('about');
    setSelectedPokemonId(randomEntry.id);
  }, [index]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setCategory('all');
    setSelectedType('all');
    setGeneration('all');
    setSortBy('id-asc');
  }, []);

  const handleUpdateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      setSettings((prev) => ({ ...prev, ...partial }));
    },
    [setSettings]
  );

  const handleSelectTab = useCallback((tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        favoritesCount={favorites.length}
        onRandomPokemon={handleRandomPokemon}
      >
        {activeTab === 'home' && (
          <HomeView
            entries={filteredEntries}
            totalAvailable={index.filter((e) => e.id <= 1025 || e.isMega || e.isGmax).length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            category={category}
            onCategoryChange={setCategory}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            isLoadingIndex={isLoadingIndex}
            isFilteringType={isFilteringType}
            error={indexError}
            onRetry={loadIndex}
            artworkStyle={settings.artworkStyle}
            favorites={favorites}
            compareIds={compareIds}
            onSelectPokemon={handleSelectPokemon}
            onOpenMoves={handleOpenMoves}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareOpen(true)}
            onRandomPokemon={handleRandomPokemon}
            onOpenPokedex={() => handleSelectTab('pokedex')}
            onResetFilters={handleResetFilters}
            gimmickSummaries={gimmickSummaries}
            megaStonesByBaseId={megaStonesByBaseId}
            gimmickGroups={gimmickGroups}
          />
        )}

        {activeTab === 'pokedex' && (
          <PokedexView
            entries={filteredEntries}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            category={category}
            onCategoryChange={setCategory}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            generation={generation}
            onGenerationChange={setGeneration}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            isLoadingIndex={isLoadingIndex}
            isFilteringType={isFilteringType}
            error={indexError}
            onRetry={loadIndex}
            artworkStyle={settings.artworkStyle}
            favorites={favorites}
            compareIds={compareIds}
            onSelectPokemon={handleSelectPokemon}
            onOpenMoves={handleOpenMoves}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareOpen(true)}
            onResetFilters={handleResetFilters}
            gimmickSummaries={gimmickSummaries}
            megaStonesByBaseId={megaStonesByBaseId}
            gimmickGroups={gimmickGroups}
          />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            index={index}
            favorites={favorites}
            compareIds={compareIds}
            artworkStyle={settings.artworkStyle}
            isLoadingIndex={isLoadingIndex}
            error={indexError}
            onRetry={loadIndex}
            onSelectPokemon={handleSelectPokemon}
            onOpenMoves={handleOpenMoves}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onClearFavorites={() => setFavorites([])}
            onBrowsePokedex={() => handleSelectTab('pokedex')}
            onCompareFavorites={(ids) => {
              setCompareIds(ids);
              setCompareOpen(true);
            }}
            gimmickSummaries={gimmickSummaries}
            megaStonesByBaseId={megaStonesByBaseId}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            favoritesCount={favorites.length}
            specialFormIds={index.filter((e) => e.isMega || e.isGmax).map((e) => e.id)}
            onClearFavorites={() => setFavorites([])}
          />
        )}

        {(activeTab === 'tm' || activeTab === 'hm') && (
          <MachinesView
            mode={activeTab}
            artworkStyle={settings.artworkStyle}
            onSelectPokemon={handleSelectPokemon}
          />
        )}

        {activeTab === 'items' && <ItemsView />}

        {activeTab === 'maps' && <RegionMapsView />}

        {(activeTab === 'gym-leaders' ||
          activeTab === 'champions' ||
          activeTab === 'villains' ||
          activeTab === 'rivals' ||
          activeTab === 'companions') && (
          <TrainersView
            category={activeTab}
            artworkStyle={settings.artworkStyle}
            onSelectPokemon={handleSelectPokemon}
          />
        )}

        {activeTab === 'ash' && (
          <AshView
            artworkStyle={settings.artworkStyle}
            onSelectPokemon={handleSelectPokemon}
          />
        )}

        {activeTab === 'team-builder' && (
          <TeamBuilderView
            index={index}
            artworkStyle={settings.artworkStyle}
            onSelectPokemon={handleSelectPokemon}
          />
        )}
      </AppShell>

      {/* Detail Modal / Bottom Sheet */}
      <PokemonDetailModal
        pokemonId={selectedPokemonId}
        initialTab={detailInitialTab}
        onClose={() => setSelectedPokemonId(null)}
        onNavigate={handleSelectPokemon}
        prevId={prevId}
        nextId={nextId}
        isFavorite={selectedPokemonId !== null && favorites.includes(selectedPokemonId)}
        onToggleFavorite={handleToggleFavorite}
        isCompared={selectedPokemonId !== null && compareIds.includes(selectedPokemonId)}
        onToggleCompare={handleToggleCompare}
        units={settings.units}
        artworkStyle={settings.artworkStyle}
      />

      {/* Side-by-Side Comparison Modal */}
      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        compareIds={compareIds}
        onSetCompareIds={setCompareIds}
        index={index}
        units={settings.units}
        artworkStyle={settings.artworkStyle}
      />

      {/* Quiet Compare Feedback Toast */}
      {compareToast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#111116] dark:bg-[#272736] text-white text-xs font-medium shadow-xl whitespace-nowrap animate-fade-slide-up"
        >
          {compareToast}
        </div>
      )}
    </>
  );
}
