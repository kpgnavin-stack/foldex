import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw, SearchX } from 'lucide-react';
import {
  ArtworkStyle,
  PokemonIndexEntry,
  PokemonSummary,
  ViewMode,
} from '../types/pokemon';
import { getPokemonSummariesBatch } from '../services/pokeapi';
import { PokemonCard, PokemonCardSkeleton } from './PokemonCard';

interface PokemonGridProps {
  entries: PokemonIndexEntry[];
  isLoadingIndex: boolean;
  isFilteringType: boolean;
  error: string | null;
  onRetry: () => void;
  artworkStyle: ArtworkStyle;
  favorites: number[];
  compareIds: number[];
  onSelectPokemon: (id: number) => void;
  onOpenMoves?: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  viewMode?: ViewMode;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  gimmickSummaries?: Map<number, string>;
  megaStonesByBaseId?: Map<number, string[]>;
}

export const PokemonGrid: React.FC<PokemonGridProps> = ({
  entries,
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
  viewMode = 'grid',
  pageSize = 24,
  emptyTitle = 'No Pokémon found',
  emptyDescription = 'Try adjusting your search or clearing active filters.',
  emptyActionLabel,
  onEmptyAction,
  gimmickSummaries,
  megaStonesByBaseId,
}) => {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [summaries, setSummaries] = useState<Map<number, PokemonSummary>>(new Map());
  const summariesRef = useRef(summaries);
  summariesRef.current = summaries;
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset pagination whenever the underlying filtered entry set identity changes
  const filterSignature = useMemo(() => {
    const first = entries[0]?.id ?? 'none';
    const last = entries[entries.length - 1]?.id ?? 'none';
    return `${entries.length}-${first}-${last}`;
  }, [entries]);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [filterSignature, pageSize]);

  const visibleEntries = useMemo(
    () => entries.slice(0, visibleCount),
    [entries, visibleCount]
  );

  // Progressive batch hydration of summaries for visible cards
  useEffect(() => {
    let cancelled = false;
    const missingIds = visibleEntries
      .map((e) => e.id)
      .filter((id) => !summariesRef.current.has(id));

    if (missingIds.length === 0) return;

    getPokemonSummariesBatch(missingIds, 8).then((batch) => {
      if (cancelled || batch.size === 0) return;
      setSummaries((prev) => {
        const next = new Map(prev);
        batch.forEach((val, key) => next.set(key, val));
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [visibleEntries]);

  // Infinite scroll IntersectionObserver
  const hasMore = visibleCount < entries.length;
  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (obs) => {
        if (obs[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + pageSize, entries.length));
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, entries.length, pageSize]);

  if (error) {
    return (
      <div className="my-12 flex flex-col items-center justify-center text-center px-6 py-12 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07]">
        <AlertCircle className="w-10 h-10 text-[#7C3AED] dark:text-[#A78BFA] mb-3" />
        <h3 className="font-display text-lg font-semibold text-[#111116] dark:text-white">
          Unable to load Pokémon
        </h3>
        <p className="mt-1.5 text-sm text-[#626170] dark:text-[#9897A8] max-w-md">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Try again
        </button>
      </div>
    );
  }

  if (isLoadingIndex || isFilteringType) {
    return (
      <div
        className={
          viewMode === 'list'
            ? 'flex flex-col gap-2.5'
            : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5'
        }
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <PokemonCardSkeleton key={i} variant={viewMode} />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="my-10 flex flex-col items-center justify-center text-center px-6 py-14 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07]">
        <SearchX className="w-10 h-10 text-[#7C3AED]/70 dark:text-[#A78BFA]/70 mb-3" />
        <h3 className="font-display text-lg font-semibold text-[#111116] dark:text-white">
          {emptyTitle}
        </h3>
        <p className="mt-1.5 text-sm text-[#626170] dark:text-[#9897A8] max-w-sm">
          {emptyDescription}
        </p>
        {emptyActionLabel && onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-5 inline-flex items-center min-h-[42px] px-5 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/25 text-[#5B21B6] dark:text-[#DDD6FE] text-sm font-medium hover:bg-[#DDD6FE] dark:hover:bg-[#7C3AED]/35 transition-colors cursor-pointer"
          >
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  const favSet = new Set(favorites);
  const cmpSet = new Set(compareIds);

  return (
    <div>
      <div
        className={
          viewMode === 'list'
            ? 'flex flex-col gap-2.5'
            : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5'
        }
      >
        {visibleEntries.map((entry) => (
          <PokemonCard
            key={entry.id}
            entry={entry}
            summary={summaries.get(entry.id)}
            artworkStyle={artworkStyle}
            isFavorite={favSet.has(entry.id)}
            isCompared={cmpSet.has(entry.id)}
            onSelect={onSelectPokemon}
            onOpenMoves={onOpenMoves}
            onToggleFavorite={onToggleFavorite}
            onToggleCompare={onToggleCompare}
            variant={viewMode}
            gimmickSummary={gimmickSummaries?.get(entry.id)}
            baseMegaStones={megaStonesByBaseId?.get(entry.id)}
          />
        ))}
      </div>

      {/* Infinite Scroll Sentinel */}
      {hasMore && (
        <div
          ref={sentinelRef}
          className="mt-8 flex flex-col items-center justify-center gap-3 py-4"
        >
          <button
            type="button"
            onClick={() =>
              setVisibleCount((prev) => Math.min(prev + pageSize, entries.length))
            }
            className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white hover:border-[#7C3AED]/50 dark:hover:border-[#A78BFA]/50 transition-colors cursor-pointer"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>
              Load more ({entries.length - visibleCount} remaining)
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
