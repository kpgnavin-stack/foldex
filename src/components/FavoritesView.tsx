import React, { useMemo, useState } from 'react';
import { Heart, Scale, Trash2 } from 'lucide-react';
import { compareByBaseSpecies } from '../data/pokemonConstants';
import {
  ArtworkStyle,
  PokemonIndexEntry,
  SortOption,
} from '../types/pokemon';
import { SearchBar } from './FilterControls';
import { PokemonGrid } from './PokemonGrid';

interface FavoritesViewProps {
  index: PokemonIndexEntry[];
  favorites: number[];
  compareIds: number[];
  artworkStyle: ArtworkStyle;
  isLoadingIndex: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectPokemon: (id: number) => void;
  onOpenMoves: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  onClearFavorites: () => void;
  onBrowsePokedex: () => void;
  onCompareFavorites: (ids: [number, number]) => void;
  gimmickSummaries: Map<number, string>;
  megaStonesByBaseId: Map<number, string[]>;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  index,
  favorites,
  compareIds,
  artworkStyle,
  isLoadingIndex,
  error,
  onRetry,
  onSelectPokemon,
  onOpenMoves,
  onToggleFavorite,
  onToggleCompare,
  onClearFavorites,
  onBrowsePokedex,
  onCompareFavorites,
  gimmickSummaries,
  megaStonesByBaseId,
}) => {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('id-asc');
  const [confirmClear, setConfirmClear] = useState(false);

  const favoriteEntries = useMemo(() => {
    const map = new Map(index.map((e) => [e.id, e]));
    let list = favorites
      .map((id) => map.get(id))
      .filter((e): e is PokemonIndexEntry => Boolean(e));

    const q = query.trim().toLowerCase().replace(/^#/, '');
    if (q) {
      list = list.filter(
        (e) =>
          e.displayName.toLowerCase().includes(q) ||
          e.name.toLowerCase().includes(q) ||
          String(e.id).includes(q)
      );
    }

    switch (sortBy) {
      case 'id-desc':
        return [...list].sort((a, b) => compareByBaseSpecies(a, b, 'desc'));
      case 'name-asc':
        return [...list].sort((a, b) => a.displayName.localeCompare(b.displayName));
      case 'name-desc':
        return [...list].sort((a, b) => b.displayName.localeCompare(a.displayName));
      default:
        return [...list].sort((a, b) => compareByBaseSpecies(a, b, 'asc'));
    }
  }, [index, favorites, query, sortBy]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#111116] dark:text-white">
            Favorites
          </h1>
          <p className="mt-1 text-[15px] text-[#5F5E6D] dark:text-[#9D9CAE]">
            <span className="font-mono tabular-nums text-[#111116] dark:text-white">
              {favorites.length}
            </span>{' '}
            {favorites.length === 1 ? 'Pokémon saved' : 'Pokémon saved'} on this device.
          </p>
        </div>

        {favorites.length > 0 && (
          <div className="flex items-center gap-2.5 flex-wrap">
            {favorites.length >= 2 && (
              <button
                type="button"
                onClick={() => onCompareFavorites([favorites[0], favorites[1]])}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white hover:border-[#7C3AED]/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                Compare top two
              </button>
            )}

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full text-sm font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4" />
                Clear all
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 p-1 rounded-full bg-[#FEE2E2] dark:bg-[#7F1D1D]/35">
                <button
                  type="button"
                  onClick={() => {
                    onClearFavorites();
                    setConfirmClear(false);
                  }}
                  className="min-h-[34px] px-3.5 rounded-full bg-[#DC2626] text-white text-xs font-medium cursor-pointer"
                >
                  Confirm clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[34px] px-3 rounded-full text-xs font-medium text-[#7F1D1D] dark:text-[#FECACA] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="my-12 flex flex-col items-center justify-center text-center px-6 py-16 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07]">
          <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] dark:bg-[#7C3AED]/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] mb-4">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-semibold text-[#111116] dark:text-white">
            No favorites yet
          </h2>
          <p className="mt-1.5 text-sm text-[#626170] dark:text-[#9897A8] max-w-sm">
            Tap the heart icon on any Pokémon card or details sheet to save it locally for quick access.
          </p>
          <button
            type="button"
            onClick={onBrowsePokedex}
            className="mt-6 min-h-[44px] px-6 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Browse Pokédex
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search saved favorites..."
              className="flex-1"
            />
            <select
              aria-label="Sort favorites"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-12 px-4 rounded-2xl bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white focus:outline-none focus:border-[#7C3AED] cursor-pointer"
            >
              <option value="id-asc">Number: Low → High</option>
              <option value="id-desc">Number: High → Low</option>
              <option value="name-asc">Name: A → Z</option>
              <option value="name-desc">Name: Z → A</option>
            </select>
          </div>

          <PokemonGrid
            entries={favoriteEntries}
            isLoadingIndex={isLoadingIndex}
            isFilteringType={false}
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
            emptyTitle="No matching favorites"
            emptyDescription="Try clearing your search query to see all saved Pokémon."
            emptyActionLabel={query ? 'Clear search' : undefined}
            onEmptyAction={query ? () => setQuery('') : undefined}
          />
        </>
      )}
    </div>
  );
};
