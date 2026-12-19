import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Heart, Loader2, Scale } from 'lucide-react';
import {
  TYPE_CONFIG,
  formatPokedexNumber,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  PokemonIndexEntry,
  PokemonSummary,
} from '../types/pokemon';
import { getPokemonSummariesBatch } from '../services/pokeapi';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeLabel } from './TypeLabel';

export interface PokemonGimmickGroup {
  base: PokemonIndexEntry;
  forms: PokemonIndexEntry[];
}

interface GimmickGroupListProps {
  groups: PokemonGimmickGroup[];
  artworkStyle: ArtworkStyle;
  favorites: number[];
  compareIds: number[];
  onSelectPokemon: (id: number) => void;
  onOpenMoves?: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  pageSize?: number;
}

const MiniFormTile: React.FC<{
  entry: PokemonIndexEntry;
  summary?: PokemonSummary;
  artworkStyle: ArtworkStyle;
  isFavorite: boolean;
  isCompared: boolean;
  isBase?: boolean;
  baseStones?: string[];
  onSelect: (id: number) => void;
  onOpenMoves?: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
}> = ({
  entry,
  summary,
  artworkStyle,
  isFavorite,
  isCompared,
  isBase = false,
  baseStones,
  onSelect,
  onOpenMoves,
  onToggleFavorite,
  onToggleCompare,
}) => {
  const primaryType = summary?.types?.[0];
  const typeColor = primaryType ? TYPE_CONFIG[primaryType].color : '#7C3AED';
  const displayName = summary?.displayName || entry.displayName;
  const formTag = isBase
    ? 'Base'
    : entry.isPrimal
    ? 'Primal'
    : entry.isGmax
    ? 'G-Max'
    : 'Mega';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(entry.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(entry.id);
        }
      }}
      className={`group relative flex flex-col p-3 rounded-2xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] min-w-0 ${
        isCompared
          ? 'bg-[#EDE9FE]/35 dark:bg-[#7C3AED]/15 border-[#7C3AED] dark:border-[#A78BFA]'
          : isBase
          ? 'bg-[#F8F7FB] dark:bg-[#191923] border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED]/45'
          : 'bg-white dark:bg-[#16161F] border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/50'
      }`}
    >
      <div className="flex items-center justify-between gap-1 min-h-[24px]">
        <span
          className={`text-[11px] font-medium whitespace-nowrap ${
            isBase
              ? 'text-[#6E6D7A] dark:text-[#9695A6]'
              : 'text-[#7C3AED] dark:text-[#C4B5FD]'
          }`}
        >
          {formTag}
        </span>

        <div className="flex items-center -mr-1.5 shrink-0">
          <button
            type="button"
            aria-label={isCompared ? `Remove ${displayName} from compare` : `Compare ${displayName}`}
            aria-pressed={isCompared}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(entry.id);
            }}
            className={`min-w-[30px] min-h-[30px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
              isCompared
                ? 'text-[#7C3AED] dark:text-[#DDD6FE]'
                : 'text-[#9695A6] dark:text-[#6D6C7D] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label={isFavorite ? `Remove ${displayName} from favorites` : `Add ${displayName} to favorites`}
            aria-pressed={isFavorite}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(entry.id);
            }}
            className={`min-w-[30px] min-h-[30px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
              isFavorite
                ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                : 'text-[#9695A6] dark:text-[#6D6C7D] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div
        className="my-1.5 aspect-square max-h-[124px] w-full rounded-xl flex items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 60%, ${typeColor}22 0%, ${typeColor}08 50%, transparent 78%)`,
        }}
      >
        <PokemonArtwork
          id={entry.id}
          name={displayName}
          style={artworkStyle}
          className="w-[82%] h-[82%] object-contain transition-transform duration-200 group-hover:scale-105"
        />
      </div>

      <div className="mt-1 min-w-0 flex-1 flex flex-col">
        <div className="font-display text-sm font-semibold text-[#111116] dark:text-white truncate">
          {displayName}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 flex-wrap min-h-[18px]">
          {summary?.types?.length ? (
            summary.types.map((t, idx) => (
              <React.Fragment key={t}>
                {idx > 0 && (
                  <span className="text-[#C7C6D4] dark:text-[#454454] text-[10px]" aria-hidden="true">
                    ·
                  </span>
                )}
                <TypeLabel type={t} size="sm" />
              </React.Fragment>
            ))
          ) : (
            <span className="h-3 w-16 rounded skeleton-shimmer inline-block" />
          )}
        </div>

        {/* Mega Stone / Power / TM & HM */}
        <div className="mt-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.07] space-y-1 text-[11px]">
          {(entry.megaStone || (baseStones && baseStones.length > 0)) && (() => {
            const text = entry.megaStone || baseStones?.join(' · ') || '';
            const prefix =
              text === 'Blue Orb' || text === 'Red Orb'
                ? 'Orb: '
                : text === 'Dragon Ascent (move)'
                ? 'Req: '
                : 'Stone: ';
            return (
              <div className="font-medium text-[#5B21B6] dark:text-[#DDD6FE] truncate">
                <span className="text-[#7A7988] dark:text-[#9695A6] font-normal">
                  {prefix}
                </span>
                {text}
              </div>
            );
          })()}
          {summary && (
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[#626170] dark:text-[#9C9BAD] whitespace-nowrap">
                Power{' '}
                <strong className="font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                  {summary.baseStatTotal}
                </strong>
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenMoves) onOpenMoves(entry.id);
                  else onSelect(entry.id);
                }}
                className="font-mono tabular-nums font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline whitespace-nowrap cursor-pointer"
              >
                {summary.tmCount}TM·{summary.hmCount}HM
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const GimmickGroupList: React.FC<GimmickGroupListProps> = ({
  groups,
  artworkStyle,
  favorites,
  compareIds,
  onSelectPokemon,
  onOpenMoves,
  onToggleFavorite,
  onToggleCompare,
  pageSize = 14,
}) => {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [summaries, setSummaries] = useState<Map<number, PokemonSummary>>(new Map());
  const summariesRef = useRef(summaries);
  summariesRef.current = summaries;
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const signature = useMemo(() => {
    const first = groups[0]?.base.id ?? 'none';
    const last = groups[groups.length - 1]?.base.id ?? 'none';
    return `${groups.length}-${first}-${last}`;
  }, [groups]);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [signature, pageSize]);

  const visibleGroups = useMemo(
    () => groups.slice(0, visibleCount),
    [groups, visibleCount]
  );

  useEffect(() => {
    let cancelled = false;
    const ids: number[] = [];
    for (const g of visibleGroups) {
      if (!summariesRef.current.has(g.base.id)) ids.push(g.base.id);
      for (const f of g.forms) {
        if (!summariesRef.current.has(f.id)) ids.push(f.id);
      }
    }
    if (ids.length === 0) return;

    getPokemonSummariesBatch(ids, 8).then((batch) => {
      if (cancelled || batch.size === 0) return;
      setSummaries((prev) => {
        const next = new Map(prev);
        batch.forEach((v, k) => next.set(k, v));
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [visibleGroups]);

  const hasMore = visibleCount < groups.length;
  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (obs) => {
        if (obs[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + pageSize, groups.length));
        }
      },
      { rootMargin: '320px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, groups.length, pageSize]);

  const favSet = new Set(favorites);
  const cmpSet = new Set(compareIds);

  return (
    <div className="space-y-4">
      {visibleGroups.map(({ base, forms }) => {
        const baseColor = summaries.get(base.id)?.types?.[0]
          ? TYPE_CONFIG[summaries.get(base.id)!.types[0]].color
          : '#7C3AED';

        return (
          <section
            key={base.id}
            className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07]"
          >
            {/* Group Header */}
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-medium tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                  {formatPokedexNumber(base.id)}
                </span>
                <span className="text-[#C7C6D4] dark:text-[#454454]" aria-hidden="true">·</span>
                <h3 className="font-display text-base font-bold text-[#111116] dark:text-white truncate">
                  {base.displayName}
                </h3>
              </div>
              <span
                className="text-xs font-medium whitespace-nowrap shrink-0"
                style={{ color: baseColor }}
              >
                {forms.length} {forms.length === 1 ? 'form' : 'forms'}
              </span>
            </div>

            {/* Paired Base -> Gimmick Forms Layout */}
            <div className="flex flex-col md:flex-row md:items-stretch gap-3">
              {/* Base Pokémon */}
              <div className="w-full md:w-[204px] shrink-0">
                <MiniFormTile
                  entry={base}
                  summary={summaries.get(base.id)}
                  artworkStyle={artworkStyle}
                  isFavorite={favSet.has(base.id)}
                  isCompared={cmpSet.has(base.id)}
                  isBase
                  baseStones={Array.from(
                    new Set(
                      forms
                        .map((f) => f.megaStone)
                        .filter((s): s is string => Boolean(s))
                    )
                  )}
                  onSelect={onSelectPokemon}
                  onOpenMoves={onOpenMoves}
                  onToggleFavorite={onToggleFavorite}
                  onToggleCompare={onToggleCompare}
                />
              </div>

              {/* Arrow Divider */}
              <div className="flex md:flex-col items-center justify-center shrink-0 text-[#8A8998] dark:text-[#7A798C]">
                <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" aria-hidden="true" />
              </div>

              {/* Mega / Primal / G-Max Forms */}
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {forms.map((form) => (
                  <MiniFormTile
                    key={form.id}
                    entry={form}
                    summary={summaries.get(form.id)}
                    artworkStyle={artworkStyle}
                    isFavorite={favSet.has(form.id)}
                    isCompared={cmpSet.has(form.id)}
                    onSelect={onSelectPokemon}
                    onOpenMoves={onOpenMoves}
                    onToggleFavorite={onToggleFavorite}
                    onToggleCompare={onToggleCompare}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {hasMore && (
        <div ref={sentinelRef} className="mt-6 flex items-center justify-center py-4">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => Math.min(prev + pageSize, groups.length))}
            className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white hover:border-[#7C3AED]/50 transition-colors cursor-pointer"
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#7C3AED] dark:text-[#A78BFA]" />
            <span>Load more ({groups.length - visibleCount} remaining)</span>
          </button>
        </div>
      )}
    </div>
  );
};
