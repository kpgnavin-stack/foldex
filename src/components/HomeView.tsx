import React from 'react';
import { ArrowRight, Scale, Shuffle } from 'lucide-react';
import {
  ArtworkStyle,
  PokemonCategory,
  PokemonIndexEntry,
  PokemonTypeName,
} from '../types/pokemon';
import { CategoryBar, SearchBar, TypeFilterStrip } from './FilterControls';
import { PokemonGrid } from './PokemonGrid';
import { GimmickGroupList, PokemonGimmickGroup } from './GimmickGroupList';

interface HomeViewProps {
  entries: PokemonIndexEntry[];
  totalAvailable: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  category: PokemonCategory;
  onCategoryChange: (c: PokemonCategory) => void;
  selectedType: PokemonTypeName | 'all';
  onTypeChange: (t: PokemonTypeName | 'all') => void;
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
  onRandomPokemon: () => void;
  onOpenPokedex: () => void;
  onResetFilters: () => void;
  gimmickSummaries: Map<number, string>;
  megaStonesByBaseId: Map<number, string[]>;
  gimmickGroups: PokemonGimmickGroup[];
}

export const HomeView: React.FC<HomeViewProps> = ({
  entries,
  totalAvailable,
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  selectedType,
  onTypeChange,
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
  onRandomPokemon,
  onOpenPokedex,
  onResetFilters,
  gimmickSummaries,
  megaStonesByBaseId,
  gimmickGroups,
}) => {
  const hasFilters =
    searchQuery.trim().length > 0 || category !== 'all' || selectedType !== 'all';
  const showGroupedGimmicks =
    (category === 'mega' || category === 'gmax') &&
    !isLoadingIndex &&
    !isFilteringType &&
    !error &&
    gimmickGroups.length > 0;

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Compact Material 3 Hero + Search Header */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-bold tracking-tight leading-[1.12] text-[#111116] dark:text-white [text-wrap:balance]">
              Explore every Pokémon
            </h1>
            <p className="mt-1.5 text-[15px] text-[#5F5E6D] dark:text-[#9D9CAE]">
              {totalAvailable > 0 ? (
                <>
                  <span className="font-mono tabular-nums text-[#111116] dark:text-[#E8E6F2]">
                    {totalAvailable}
                  </span>{' '}
                  entries · stats, evolutions, Mega, Gigantamax & regional forms cached offline.
                </>
              ) : (
                'Stats, evolutions, Mega, Gigantamax & regional forms cached for offline browsing.'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Scale className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
              Compare
              {compareIds.length > 0 && (
                <span className="font-mono text-xs tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                  ({compareIds.length}/2)
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onRandomPokemon}
              className="inline-flex sm:hidden items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/25 text-[#5B21B6] dark:text-[#DDD6FE] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              Surprise me
            </button>
            <button
              type="button"
              onClick={onOpenPokedex}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full text-sm font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:bg-[#EDE9FE]/70 dark:hover:bg-[#7C3AED]/15 transition-colors cursor-pointer whitespace-nowrap"
            >
              Advanced filters
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <SearchBar value={searchQuery} onChange={onSearchChange} />

        <div className="space-y-3">
          <CategoryBar activeCategory={category} onChange={onCategoryChange} />
          <TypeFilterStrip selectedType={selectedType} onChange={onTypeChange} />
        </div>
      </section>

      {/* Results Header */}
      <div className="flex items-center justify-between gap-4 border-b border-black/[0.06] dark:border-white/[0.08] pb-3">
        <div className="flex items-center gap-2 text-sm text-[#5A5966] dark:text-[#9D9CAE]">
          <span className="font-mono font-medium tabular-nums text-[#111116] dark:text-white">
            {isLoadingIndex || isFilteringType
              ? '—'
              : showGroupedGimmicks
              ? gimmickGroups.length
              : entries.length}
          </span>
          <span>
            {showGroupedGimmicks
              ? `species paired with ${category === 'gmax' ? 'Gigantamax' : 'Mega & Primal'} forms`
              : entries.length === 1
              ? 'Pokémon'
              : 'Pokémon shown'}
          </span>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-sm font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Pokémon Grid or Paired Gimmick Groups */}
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
          gimmickSummaries={gimmickSummaries}
          megaStonesByBaseId={megaStonesByBaseId}
          emptyActionLabel={hasFilters ? 'Clear all filters' : undefined}
          onEmptyAction={hasFilters ? onResetFilters : undefined}
        />
      )}
    </div>
  );
};
