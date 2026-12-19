import React from 'react';
import {
  LayoutGrid,
  List,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { GENERATIONS } from '../data/pokemonConstants';
import {
  ArtworkStyle,
  PokemonCategory,
  PokemonIndexEntry,
  PokemonTypeName,
  SortOption,
  ViewMode,
} from '../types/pokemon';
import { CategoryBar, SearchBar, TypeFilterStrip } from './FilterControls';
import { PokemonGrid } from './PokemonGrid';
import { GimmickGroupList, PokemonGimmickGroup } from './GimmickGroupList';

interface PokedexViewProps {
  entries: PokemonIndexEntry[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  category: PokemonCategory;
  onCategoryChange: (c: PokemonCategory) => void;
  selectedType: PokemonTypeName | 'all';
  onTypeChange: (t: PokemonTypeName | 'all') => void;
  generation: string;
  onGenerationChange: (g: string) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  isLoadingIndex: boolean;
  isFilteringType: boolean;
  error: string | null;
  onRetry: () => void;
  artworkStyle: ArtworkStyle;
  favorites: number[];
  compareIds: number[];
  onSelectPokemon: (id: number) => void;
  onOpenMoves: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onOpenCompare: () => void;
  onResetFilters: () => void;
  gimmickSummaries: Map<number, string>;
  megaStonesByBaseId: Map<number, string[]>;
  gimmickGroups: PokemonGimmickGroup[];
}

export const PokedexView: React.FC<PokedexViewProps> = ({
  entries,
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  selectedType,
  onTypeChange,
  generation,
  onGenerationChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  isLoadingIndex,
  isFilteringType,
  error,
  onRetry,
  artworkStyle,
  favorites,
  compareIds,
  onSelectPokemon,
  onOpenMoves,
  onToggleFavorite,
  onToggleCompare,
  onOpenCompare,
  onResetFilters,
  gimmickSummaries,
  megaStonesByBaseId,
  gimmickGroups,
}) => {
  const hasFilters =
    searchQuery.trim().length > 0 ||
    category !== 'all' ||
    selectedType !== 'all' ||
    generation !== 'all' ||
    sortBy !== 'id-asc';
  const showGroupedGimmicks =
    (category === 'mega' || category === 'gmax') &&
    !isLoadingIndex &&
    !isFilteringType &&
    !error &&
    gimmickGroups.length > 0;

  return (
    <div className="space-y-6 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111116] dark:text-white">
            Pokédex Index
          </h1>
          <p className="mt-1 text-[15px] text-[#5F5E6D] dark:text-[#9D9CAE]">
            Filter by region, category, and type, or select two Pokémon to compare stats side by side.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCompare}
          className="self-start sm:self-auto inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#111116] dark:bg-[#7C3AED] hover:opacity-90 text-white text-sm font-medium transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Scale className="w-4 h-4" />
          Compare Pokémon
          {compareIds.length > 0 && (
            <span className="font-mono text-xs tabular-nums opacity-85">
              ({compareIds.length}/2)
            </span>
          )}
        </button>
      </div>

      {/* Filter & Controls Surface */}
      <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07] space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <SearchBar
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Filter by name, slug, or Pokédex #..."
            className="flex-1"
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none min-w-[160px]">
              <select
                aria-label="Filter by generation"
                value={generation}
                onChange={(e) => onGenerationChange(e.target.value)}
                disabled={category === 'mega' || category === 'gmax' || category === 'regional'}
                className="w-full h-12 px-3.5 rounded-2xl bg-[#F4F3F8] dark:bg-[#1C1C26] border border-transparent focus:border-[#7C3AED] text-sm font-medium text-[#111116] dark:text-white focus:outline-none disabled:opacity-50 cursor-pointer"
              >
                {GENERATIONS.map((gen) => (
                  <option key={gen.id} value={gen.id}>
                    {gen.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex-1 sm:flex-none min-w-[155px]">
              <select
                aria-label="Sort Pokémon"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="w-full h-12 px-3.5 rounded-2xl bg-[#F4F3F8] dark:bg-[#1C1C26] border border-transparent focus:border-[#7C3AED] text-sm font-medium text-[#111116] dark:text-white focus:outline-none cursor-pointer"
              >
                <option value="id-asc">Number: Low → High</option>
                <option value="id-desc">Number: High → Low</option>
                <option value="name-asc">Name: A → Z</option>
                <option value="name-desc">Name: Z → A</option>
              </select>
            </div>

            <div
              role="group"
              aria-label="View mode"
              className="inline-flex items-center p-1 rounded-2xl bg-[#F4F3F8] dark:bg-[#1C1C26] shrink-0"
            >
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => onViewModeChange('grid')}
                className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-[#2A2A38] text-[#7C3AED] dark:text-[#DDD6FE] shadow-xs'
                    : 'text-[#6D6C7C] dark:text-[#9695A6] hover:text-[#111116] dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => onViewModeChange('list')}
                className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#2A2A38] text-[#7C3AED] dark:text-[#DDD6FE] shadow-xs'
                    : 'text-[#6D6C7C] dark:text-[#9695A6] hover:text-[#111116] dark:hover:text-white'
                }`}
              >
                <List className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>
        </div>

        <CategoryBar activeCategory={category} onChange={onCategoryChange} />
        <TypeFilterStrip selectedType={selectedType} onChange={onTypeChange} />

        <div className="flex items-center justify-between pt-2 border-t border-black/[0.05] dark:border-white/[0.06] text-xs text-[#626170] dark:text-[#9897A8]">
          <div className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Showing{' '}
              <strong className="font-mono tabular-nums text-[#111116] dark:text-white">
                {isLoadingIndex || isFilteringType
                  ? '—'
                  : showGroupedGimmicks
                  ? gimmickGroups.length
                  : entries.length}
              </strong>{' '}
              {showGroupedGimmicks
                ? `species paired with ${category === 'gmax' ? 'Gigantamax' : 'Mega & Primal'} forms`
                : 'matching entries'}
            </span>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset all
            </button>
          )}
        </div>
      </section>

      {showGroupedGimmicks ? (
        <GimmickGroupList
          groups={gimmickGroups}
          artworkStyle={artworkStyle}
          favorites={favorites}
          compareIds={compareIds}
          onSelectPokemon={onSelectPokemon}
          onOpenMoves={onOpenMoves}
          onToggleFavorite={onToggleFavorite}
          onToggleCompare={onToggleCompare}
        />
      ) : (
        <PokemonGrid
          entries={entries}
          isLoadingIndex={isLoadingIndex}
          isFilteringType={isFilteringType}
          error={error}
          onRetry={onRetry}
          artworkStyle={artworkStyle}
          favorites={favorites}
          compareIds={compareIds}
          onSelectPokemon={onSelectPokemon}
          onOpenMoves={onOpenMoves}
          onToggleFavorite={onToggleFavorite}
          onToggleCompare={onToggleCompare}
          viewMode={viewMode}
          pageSize={viewMode === 'list' ? 32 : 24}
          gimmickSummaries={gimmickSummaries}
          megaStonesByBaseId={megaStonesByBaseId}
          emptyActionLabel={hasFilters ? 'Reset filters' : undefined}
          onEmptyAction={hasFilters ? onResetFilters : undefined}
        />
      )}
    </div>
  );
};
