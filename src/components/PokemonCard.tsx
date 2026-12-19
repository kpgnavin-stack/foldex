import React from 'react';
import { Heart, Scale } from 'lucide-react';
import {
  TYPE_CONFIG,
  formatPokedexNumber,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  PokemonIndexEntry,
  PokemonSummary,
} from '../types/pokemon';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeLabel } from './TypeLabel';

interface PokemonCardProps {
  entry: PokemonIndexEntry;
  summary?: PokemonSummary;
  artworkStyle: ArtworkStyle;
  isFavorite: boolean;
  isCompared: boolean;
  onSelect: (id: number) => void;
  onOpenMoves?: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onToggleCompare: (id: number) => void;
  variant?: 'grid' | 'list';
  gimmickSummary?: string;
  baseMegaStones?: string[];
}

export const PokemonCard: React.FC<PokemonCardProps> = ({
  entry,
  summary,
  artworkStyle,
  isFavorite,
  isCompared,
  onSelect,
  onOpenMoves,
  onToggleFavorite,
  onToggleCompare,
  variant = 'grid',
  gimmickSummary,
  baseMegaStones,
}) => {
  const primaryType = summary?.types?.[0];
  const typeColor = primaryType ? TYPE_CONFIG[primaryType].color : '#7C3AED';
  const displayName = summary?.displayName || entry.displayName;
  const formattedId = formatPokedexNumber(entry.id, entry.baseSpeciesId);
  const stoneLabel =
    entry.megaStone ||
    (baseMegaStones && baseMegaStones.length > 0 ? baseMegaStones.join(' · ') : undefined);

  if (variant === 'list') {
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
        className={`group flex items-center gap-3 sm:gap-4 px-3 sm:px-4 py-2.5 rounded-2xl bg-white dark:bg-[#13131A] border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
          isCompared
            ? 'border-[#7C3AED] dark:border-[#A78BFA]'
            : 'border-black/[0.06] dark:border-white/[0.07] hover:border-[#7C3AED]/40 dark:hover:border-[#A78BFA]/40'
        }`}
      >
        <div
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 60%, ${typeColor}22 0%, transparent 72%)`,
          }}
        >
          <PokemonArtwork
            id={entry.id}
            name={displayName}
            style={artworkStyle}
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain transition-transform duration-200 group-hover:scale-105"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
              {formattedId}
            </span>
            {entry.regionalTag && (
              <>
                <span className="text-[#B5B4C2] dark:text-[#4F4E5E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#6E6D7A] dark:text-[#9695A6] truncate">
                  {entry.regionalTag}
                </span>
              </>
            )}
            {(entry.isMega || entry.isGmax) && (
              <>
                <span className="text-[#B5B4C2] dark:text-[#4F4E5E]" aria-hidden="true">·</span>
                <span className="text-xs text-[#7C3AED] dark:text-[#C4B5FD]">
                  {entry.isPrimal ? 'Primal' : entry.isGmax ? 'G-Max' : 'Mega'}
                </span>
              </>
            )}
            {!entry.isMega && !entry.isGmax && gimmickSummary && (
              <>
                <span className="text-[#B5B4C2] dark:text-[#4F4E5E]" aria-hidden="true">·</span>
                <span className="text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD] truncate">
                  {gimmickSummary}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-display text-base font-semibold text-[#111116] dark:text-white truncate">
              {displayName}
            </h3>
            {entry.baseSpeciesId && entry.baseDisplayName && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(entry.baseSpeciesId!);
                }}
                className="text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                From {entry.baseDisplayName}
              </button>
            )}
          </div>
          <div className="mt-1 flex items-center gap-x-2.5 gap-y-1 flex-wrap text-xs text-[#626170] dark:text-[#9C9BAD]">
            {summary?.types?.length ? (
              <span className="inline-flex items-center gap-2">
                {summary.types.map((t, idx) => (
                  <React.Fragment key={t}>
                    {idx > 0 && (
                      <span className="text-[#C7C6D4] dark:text-[#454454]" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <TypeLabel type={t} size="sm" />
                  </React.Fragment>
                ))}
              </span>
            ) : (
              <span className="h-3.5 w-20 rounded skeleton-shimmer inline-block" />
            )}

            {stoneLabel && (
              <>
                <span className="text-[#C7C6D4] dark:text-[#454454]" aria-hidden="true">·</span>
                <span className="font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
                  {stoneLabel === 'Blue Orb' || stoneLabel === 'Red Orb'
                    ? 'Orb: '
                    : stoneLabel === 'Dragon Ascent (move)'
                    ? 'Req: '
                    : 'Stone: '}
                  {stoneLabel}
                </span>
              </>
            )}

            {summary && (
              <>
                <span className="text-[#C7C6D4] dark:text-[#454454]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onOpenMoves) onOpenMoves(entry.id);
                    else onSelect(entry.id);
                  }}
                  className="font-mono tabular-nums text-[#5A5966] dark:text-[#B4B2C4] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] hover:underline cursor-pointer"
                >
                  {summary.tmCount} TM · {summary.hmCount} HM
                </button>
              </>
            )}
          </div>
        </div>

        {summary && (
          <div className="hidden sm:flex flex-col items-end shrink-0 mr-1">
            <span className="text-[11px] text-[#7A7988] dark:text-[#8E8D9E]">Total power</span>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#111116] dark:text-white">
              {summary.baseStatTotal}
            </span>
          </div>
        )}

        <div className="flex items-center shrink-0">
          <button
            type="button"
            aria-label={isCompared ? `Remove ${displayName} from compare` : `Compare ${displayName}`}
            aria-pressed={isCompared}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(entry.id);
            }}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              isCompared
                ? 'text-[#7C3AED] bg-[#EDE9FE] dark:text-[#DDD6FE] dark:bg-[#7C3AED]/30'
                : 'text-[#868594] dark:text-[#7E7D8F] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            <Scale className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={isFavorite ? `Remove ${displayName} from favorites` : `Add ${displayName} to favorites`}
            aria-pressed={isFavorite}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(entry.id);
            }}
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              isFavorite
                ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                : 'text-[#868594] dark:text-[#7E7D8F] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            <Heart className={`w-[18px] h-[18px] ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(entry.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(entry.id);
        }
      }}
      className={`group relative flex flex-col p-4 rounded-3xl bg-white dark:bg-[#13131A] border transition-all duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
        isCompared
          ? 'border-[#7C3AED] dark:border-[#A78BFA] ring-1 ring-[#7C3AED]/30'
          : 'border-black/[0.06] dark:border-white/[0.07] hover:border-[#7C3AED]/35 dark:hover:border-[#A78BFA]/35 hover:-translate-y-0.5'
      }`}
    >
      {/* Top row: Pokédex number + quiet action icons */}
      <div className="flex items-center justify-between gap-2 min-h-[32px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-mono text-xs font-medium tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
            {formattedId}
          </span>
          {(entry.isMega || entry.isGmax) && (
            <>
              <span className="text-[#C7C6D4] dark:text-[#454454] text-xs" aria-hidden="true">·</span>
              <span className="text-[11px] font-medium text-[#7C3AED] dark:text-[#C4B5FD] whitespace-nowrap">
                {entry.isPrimal ? 'Primal' : entry.isGmax ? 'G-Max' : 'Mega'}
              </span>
            </>
          )}
          {!entry.isMega && !entry.isGmax && gimmickSummary && (
            <>
              <span className="text-[#C7C6D4] dark:text-[#454454] text-xs" aria-hidden="true">·</span>
              <span className="text-[11px] font-medium text-[#7C3AED] dark:text-[#C4B5FD] truncate">
                {gimmickSummary}
              </span>
            </>
          )}
          {entry.regionalTag && !entry.isMega && !entry.isGmax && !gimmickSummary && (
            <>
              <span className="text-[#C7C6D4] dark:text-[#454454] text-xs" aria-hidden="true">·</span>
              <span className="text-[11px] font-medium text-[#6E6D7A] dark:text-[#9695A6] truncate">
                {entry.regionalTag}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center -mr-2 -my-1.5 shrink-0">
          <button
            type="button"
            aria-label={isCompared ? `Remove ${displayName} from compare` : `Compare ${displayName}`}
            aria-pressed={isCompared}
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(entry.id);
            }}
            className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              isCompared
                ? 'text-[#7C3AED] bg-[#EDE9FE] dark:text-[#DDD6FE] dark:bg-[#7C3AED]/30'
                : 'text-[#9695A6] dark:text-[#6D6C7D] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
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
            className={`min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              isFavorite
                ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                : 'text-[#9695A6] dark:text-[#6D6C7D] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Artwork frame with soft radial primary-type wash */}
      <div
        className="relative my-2 aspect-[4/3] w-full rounded-2xl flex items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 62%, ${typeColor}1F 0%, ${typeColor}08 46%, transparent 75%)`,
        }}
      >
        <PokemonArtwork
          id={entry.id}
          name={displayName}
          style={artworkStyle}
          className="w-[78%] h-[78%] object-contain transition-transform duration-200 ease-out group-hover:scale-105"
        />
      </div>

      {/* Bottom info */}
      <div className="mt-1 flex flex-col gap-1">
        <h3 className="font-display text-[15px] sm:text-base font-semibold tracking-tight text-[#111116] dark:text-white truncate">
          {displayName}
        </h3>
        {entry.baseSpeciesId && entry.baseDisplayName && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(entry.baseSpeciesId!);
            }}
            className="self-start text-[11px] font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline truncate max-w-full cursor-pointer"
          >
            From {entry.baseDisplayName}
          </button>
        )}
        <div className="flex items-center justify-between gap-2 min-h-[20px]">
          <div className="flex items-center gap-2 min-w-0">
            {summary?.types?.length ? (
              summary.types.map((t, idx) => (
                <React.Fragment key={t}>
                  {idx > 0 && (
                    <span className="text-[#C7C6D4] dark:text-[#454454] text-xs" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <TypeLabel type={t} size="sm" />
                </React.Fragment>
              ))
            ) : (
              <span className="h-3.5 w-20 rounded skeleton-shimmer inline-block" />
            )}
          </div>
        </div>

        {/* Mega Stone / Orb + Total Power + TM/HM Moves */}
        <div className="mt-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.07] space-y-1 text-[11px]">
          {stoneLabel && (
            <div className="text-[#5B21B6] dark:text-[#DDD6FE] font-medium truncate">
              <span className="text-[#7A7988] dark:text-[#9695A6] font-normal">
                {stoneLabel === 'Blue Orb' || stoneLabel === 'Red Orb'
                  ? 'Orb: '
                  : stoneLabel === 'Dragon Ascent (move)'
                  ? 'Req: '
                  : 'Stone: '}
              </span>
              {stoneLabel}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            {summary ? (
              <>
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
                  {summary.tmCount} TM · {summary.hmCount} HM
                </button>
              </>
            ) : (
              <span className="h-3.5 w-full rounded skeleton-shimmer inline-block" />
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

export const PokemonCardSkeleton: React.FC<{ variant?: 'grid' | 'list' }> = ({
  variant = 'grid',
}) => {
  if (variant === 'list') {
    return (
      <div className="flex items-center gap-4 px-4 py-3 rounded-2xl bg-white dark:bg-[#13131A] border border-black/[0.05] dark:border-white/[0.06]">
        <div className="w-14 h-14 rounded-xl skeleton-shimmer shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-12 rounded skeleton-shimmer" />
          <div className="h-4 w-32 rounded skeleton-shimmer" />
          <div className="h-3 w-20 rounded skeleton-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-4 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.05] dark:border-white/[0.06]">
      <div className="h-5 w-14 rounded skeleton-shimmer" />
      <div className="my-3 aspect-[4/3] w-full rounded-2xl skeleton-shimmer" />
      <div className="h-4 w-28 rounded skeleton-shimmer mb-2" />
      <div className="h-3.5 w-20 rounded skeleton-shimmer" />
    </div>
  );
};
