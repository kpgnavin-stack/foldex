import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Scale,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import {
  TYPE_CONFIG,
  computeTypeEffectiveness,
  formatHeight,
  formatPokedexNumber,
  formatWeight,
  getMegaStoneName,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  EvolutionStage,
  PokemonDetail,
  PokemonTypeName,
  UnitSystem,
} from '../types/pokemon';
import { getMoveTypeMap, getPokemonDetail } from '../services/pokeapi';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeLabel } from './TypeLabel';
import { TypeSymbol } from './TypeSymbol';

export type DetailTab = 'about' | 'stats' | 'evolution' | 'moves';

interface PokemonDetailModalProps {
  pokemonId: number | null;
  initialTab?: DetailTab;
  onClose: () => void;
  onNavigate: (id: number) => void;
  prevId: number | null;
  nextId: number | null;
  isFavorite: boolean;
  onToggleFavorite: (id: number) => void;
  isCompared: boolean;
  onToggleCompare: (id: number) => void;
  units: UnitSystem;
  artworkStyle: ArtworkStyle;
}

const EvolutionBranch: React.FC<{
  node: EvolutionStage;
  currentPokemonId: number;
  artworkStyle: ArtworkStyle;
  onSelect: (id: number) => void;
}> = ({ node, currentPokemonId, artworkStyle, onSelect }) => {
  const isCurrent = node.id === currentPokemonId;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
      <button
        type="button"
        onClick={() => onSelect(node.id)}
        className={`group flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer min-w-[116px] ${
          isCurrent
            ? 'bg-[#EDE9FE]/70 dark:bg-[#7C3AED]/20 border-[#7C3AED] dark:border-[#A78BFA]'
            : 'bg-[#F8F7FB] dark:bg-[#191923] border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED]/50'
        }`}
      >
        <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] flex items-center justify-center">
          <PokemonArtwork
            id={node.id}
            name={node.displayName}
            style={artworkStyle}
            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
          />
        </div>
        <span className="mt-1 font-mono text-[11px] tabular-nums text-[#727180] dark:text-[#9695A6]">
          {formatPokedexNumber(node.id)}
          {node.formKind && (
            <span className="ml-1 font-sans font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
              · {node.formKind === 'gmax' ? 'G-Max' : node.formKind === 'primal' ? 'Primal' : 'Mega'}
            </span>
          )}
        </span>
        <span className="text-xs font-semibold text-[#111116] dark:text-white text-center leading-tight max-w-[116px]">
          {node.displayName}
        </span>
      </button>

      {node.evolvesTo.length > 0 && (
        <div className="flex flex-col gap-3">
          {node.evolvesTo.map((child) => (
            <div
              key={child.id}
              className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3"
            >
              <div className="flex sm:flex-col items-center gap-1 text-[#7A7988] dark:text-[#9493A5] min-w-[74px]">
                <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0 shrink-0" />
                {child.triggerLabel && (
                  <span className="text-[11px] font-medium text-center leading-tight max-w-[96px]">
                    {child.triggerLabel}
                  </span>
                )}
              </div>
              <EvolutionBranch
                node={child}
                currentPokemonId={currentPokemonId}
                artworkStyle={artworkStyle}
                onSelect={onSelect}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const PokemonDetailModal: React.FC<PokemonDetailModalProps> = ({
  pokemonId,
  initialTab = 'about',
  onClose,
  onNavigate,
  prevId,
  nextId,
  isFavorite,
  onToggleFavorite,
  isCompared,
  onToggleCompare,
  units,
  artworkStyle,
}) => {
  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shiny, setShiny] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
  const [moveQuery, setMoveQuery] = useState('');
  const [moveFilter, setMoveFilter] = useState<'all' | 'HM' | 'TM'>('all');
  const [moveTypeMap, setMoveTypeMap] = useState<Record<string, PokemonTypeName>>({});

  useEffect(() => {
    if (pokemonId === null) return;
    let cancelled = false;
    getMoveTypeMap()
      .then((map) => {
        if (!cancelled) setMoveTypeMap(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  useEffect(() => {
    if (pokemonId !== null) {
      setActiveTab(initialTab);
    }
  }, [pokemonId, initialTab]);

  useEffect(() => {
    setMoveQuery('');
    setMoveFilter('all');
  }, [pokemonId]);

  useEffect(() => {
    if (pokemonId === null) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setShiny(false);

    getPokemonDetail(pokemonId)
      .then((data) => {
        if (!cancelled) {
          setDetail(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load details for this Pokémon. Please check your connection and retry.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pokemonId]);

  // Prevent background scroll and support keyboard navigation
  useEffect(() => {
    if (pokemonId === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && prevId !== null) onNavigate(prevId);
      else if (e.key === 'ArrowRight' && nextId !== null) onNavigate(nextId);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [pokemonId, onClose, onNavigate, prevId, nextId]);

  const effectiveness = useMemo(() => {
    if (!detail?.types?.length) return null;
    return computeTypeEffectiveness(detail.types);
  }, [detail]);

  const megaStoneInfo = useMemo(() => {
    if (!detail) return null;
    const ownStone = getMegaStoneName(detail.name);
    if (ownStone) {
      return {
        label: detail.name.endsWith('-primal')
          ? 'Primal Orb'
          : detail.name === 'rayquaza-mega'
          ? 'Mega Requirement'
          : 'Mega Stone',
        value: ownStone,
      };
    }
    const relatedStones = Array.from(
      new Set(
        detail.varieties
          .map((v) => getMegaStoneName(v.name))
          .filter((s): s is string => Boolean(s))
      )
    );
    if (relatedStones.length > 0) {
      return {
        label: relatedStones.length > 1 ? 'Mega Stones' : 'Mega Stone / Orb',
        value: relatedStones.join(' · '),
      };
    }
    return null;
  }, [detail]);

  const filteredMoves = useMemo(() => {
    if (!detail) return [];
    const q = moveQuery.trim().toLowerCase();
    return detail.machineMoves.filter((m) => {
      if (moveFilter !== 'all' && m.category !== moveFilter) return false;
      const moveType = moveTypeMap[m.slug];
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !(m.hmCode || '').toLowerCase().includes(q) &&
        !(moveType || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [detail, moveQuery, moveFilter, moveTypeMap]);

  if (pokemonId === null) return null;

  const primaryType = detail?.types?.[0];
  const accentColor = primaryType ? TYPE_CONFIG[primaryType].color : '#7C3AED';

  const handlePlayCry = () => {
    if (!detail?.cryUrl) return;
    try {
      const audio = new Audio(detail.cryUrl);
      audio.volume = 0.45;
      audio.play().catch(() => {});
    } catch {
      // Ignore audio playback errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={detail ? `${detail.displayName} details` : 'Pokémon details'}
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-3xl max-h-[94dvh] sm:max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Controls */}
        <div
          className="relative shrink-0 px-4 sm:px-6 pt-3 sm:pt-5 pb-4"
          style={{
            background: `linear-gradient(180deg, ${accentColor}1E 0%, transparent 100%)`,
          }}
        >
          {/* Mobile sheet grab handle */}
          <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/75 dark:bg-[#1D1D28]/80 text-[#111116] dark:text-white hover:bg-white dark:hover:bg-[#272736] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="ml-2 font-mono text-sm font-semibold tabular-nums text-[#4E4D5C] dark:text-[#C5C3D4]">
                {formatPokedexNumber(pokemonId)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {detail?.cryUrl && (
                <button
                  type="button"
                  onClick={handlePlayCry}
                  aria-label={`Play ${detail.displayName} cry`}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white/75 dark:bg-[#1D1D28]/80 text-[#111116] dark:text-white hover:bg-white dark:hover:bg-[#272736] transition-colors cursor-pointer"
                >
                  <Volume2 className="w-[18px] h-[18px]" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleCompare(pokemonId)}
                aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
                aria-pressed={isCompared}
                className={`min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  isCompared
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white/75 dark:bg-[#1D1D28]/80 text-[#111116] dark:text-white hover:bg-white dark:hover:bg-[#272736]'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span className="hidden sm:inline">{isCompared ? 'Comparing' : 'Compare'}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleFavorite(pokemonId)}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                aria-pressed={isFavorite}
                className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                  isFavorite
                    ? 'bg-[#EDE9FE] dark:bg-[#7C3AED]/30 text-[#6D28D9] dark:text-[#DDD6FE]'
                    : 'bg-white/75 dark:bg-[#1D1D28]/80 text-[#111116] dark:text-white hover:bg-white dark:hover:bg-[#272736]'
                }`}
              >
                <Heart className={`w-[18px] h-[18px] ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Hero Artwork & Header */}
          <div className="mt-3 flex flex-col sm:flex-row items-center gap-4 sm:gap-7">
            <div className="relative w-40 h-40 sm:w-48 sm:h-48 shrink-0 flex items-center justify-center">
              <PokemonArtwork
                id={pokemonId}
                name={detail?.displayName || `Pokémon ${pokemonId}`}
                style={artworkStyle}
                shiny={shiny}
                eager
                className="w-full h-full object-contain drop-shadow-md"
              />
              <button
                type="button"
                onClick={() => setShiny((s) => !s)}
                aria-pressed={shiny}
                className={`absolute bottom-0 right-0 min-h-[32px] px-2.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  shiny
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-white/90 dark:bg-[#1C1C26]/90 text-[#3F3E4D] dark:text-[#D5D3E2] border-black/[0.08] dark:border-white/[0.12] hover:border-[#7C3AED]/60'
                }`}
              >
                {shiny ? 'Shiny' : 'Normal'}
              </button>
            </div>

            <div className="flex-1 text-center sm:text-left min-w-0">
              {loading && !detail ? (
                <div className="space-y-3 flex flex-col items-center sm:items-start">
                  <div className="h-8 w-44 rounded-lg skeleton-shimmer" />
                  <div className="h-4 w-28 rounded skeleton-shimmer" />
                  <div className="h-4 w-36 rounded skeleton-shimmer" />
                </div>
              ) : detail ? (
                <>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111116] dark:text-white">
                    {detail.displayName}
                  </h2>
                  <p className="mt-0.5 text-sm text-[#626170] dark:text-[#A1A0B0]">
                    {detail.genus}
                    {detail.generation ? ` · ${detail.generation}` : ''}
                    {detail.isLegendary ? ' · Legendary' : ''}
                    {detail.isMythical ? ' · Mythical' : ''}
                  </p>

                  <div className="mt-3 flex items-center justify-center sm:justify-start gap-3">
                    {detail.types.map((t, idx) => (
                      <React.Fragment key={t}>
                        {idx > 0 && (
                          <span className="text-[#C7C6D4] dark:text-[#454454]" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <TypeLabel type={t} size="md" />
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Base / Previous Pokémon link for Mega, Primal & Gigantamax forms */}
                  {detail.id !== detail.speciesId &&
                    (detail.name.includes('-mega') ||
                      detail.name.endsWith('-primal') ||
                      detail.name.endsWith('-gmax')) && (
                      <div className="mt-2 flex items-center justify-center sm:justify-start">
                        <button
                          type="button"
                          onClick={() => onNavigate(detail.speciesId)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>
                            From{' '}
                            {detail.varieties.find((v) => v.isDefault)?.displayName ||
                              formatPokedexNumber(detail.speciesId)}
                          </span>
                        </button>
                      </div>
                    )}

                  {/* Alternate / Mega / G-Max / Regional Forms Switcher */}
                  {detail.varieties.length > 1 && (
                    <div className="mt-4 flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                      {detail.varieties
                        .filter(
                          (v) =>
                            v.isDefault ||
                            v.name.includes('-mega') ||
                            v.name.endsWith('-primal') ||
                            v.name.endsWith('-gmax') ||
                            v.name.includes('-alola') ||
                            v.name.includes('-galar') ||
                            v.name.includes('-hisui') ||
                            v.name.includes('-paldea') ||
                            v.id === detail.id
                        )
                        .map((v) => {
                          const active = v.id === detail.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => onNavigate(v.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#111116] text-white dark:bg-[#7C3AED] dark:text-white'
                                  : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#4E4D5C] dark:text-[#C5C3D4] hover:bg-black/[0.09] dark:hover:bg-white/[0.14]'
                              }`}
                            >
                              {v.displayName}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>

          {/* Detail Tabs */}
          <div
            role="tablist"
            aria-label="Pokémon detail sections"
            className="mt-5 flex items-center gap-1 p-1 rounded-2xl bg-[#F2F1F7] dark:bg-[#1B1B25]"
          >
            {(
              [
                { id: 'about', label: 'About' },
                { id: 'stats', label: 'Stats' },
                { id: 'evolution', label: 'Evolution' },
                {
                  id: 'moves',
                  label: detail ? `TM/HM (${detail.machineMoves.length})` : 'TM/HM',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-h-[38px] px-1 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                    : 'text-[#626170] dark:text-[#9C9BAD] hover:text-[#111116] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 pb-6 pt-2">
          {error ? (
            <div className="py-10 flex flex-col items-center text-center">
              <AlertCircle className="w-8 h-8 text-[#7C3AED] mb-2" />
              <p className="text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-sm">
                {error}
              </p>
            </div>
          ) : loading && !detail ? (
            <div className="space-y-4 py-4">
              <div className="h-16 w-full rounded-2xl skeleton-shimmer" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-2xl skeleton-shimmer" />
                ))}
              </div>
              <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
            </div>
          ) : detail ? (
            <>
              {activeTab === 'about' && (
                <div className="space-y-6 py-2">
                  <p className="text-[15px] leading-relaxed text-[#2D2C38] dark:text-[#DDDBE8]">
                    {detail.description}
                  </p>

                  {/* Physical Measurements + Total Power */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Total power</div>
                      <div className="mt-1 font-mono text-base font-bold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                        {detail.baseStatTotal}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Height</div>
                      <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
                        {formatHeight(detail.height, units)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Weight</div>
                      <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
                        {formatWeight(detail.weight, units)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">TM / HM</div>
                      <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
                        {detail.tmCount} / {detail.hmCount}
                      </div>
                    </div>
                  </div>

                  {megaStoneInfo && (
                    <div className="p-4 rounded-2xl bg-[#EDE9FE]/55 dark:bg-[#7C3AED]/15 border border-[#7C3AED]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <span className="text-xs font-medium text-[#5B21B6] dark:text-[#C4B5FD]">
                        {megaStoneInfo.label}
                      </span>
                      <span className="font-display text-sm font-bold text-[#111116] dark:text-white">
                        {megaStoneInfo.value}
                      </span>
                    </div>
                  )}

                  {/* Abilities */}
                  <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-5">
                    <h3 className="font-display text-sm font-semibold text-[#111116] dark:text-white mb-3">
                      Abilities
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {detail.abilities.map((ability) => (
                        <div
                          key={`${ability.name}-${ability.isHidden}`}
                          className="px-3.5 py-2 rounded-xl bg-[#F8F7FB] dark:bg-[#191923] text-sm font-medium text-[#111116] dark:text-white"
                        >
                          {ability.name}
                          {ability.isHidden && (
                            <span className="ml-2 text-xs font-normal text-[#7C3AED] dark:text-[#C4B5FD]">
                              Hidden
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Breeding & Habitat */}
                  {(detail.habitat || detail.eggGroups.length > 0) && (
                    <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-5 grid grid-cols-2 gap-4 text-sm">
                      {detail.habitat && (
                        <div>
                          <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Habitat</div>
                          <div className="mt-1 font-medium text-[#111116] dark:text-white">
                            {detail.habitat}
                          </div>
                        </div>
                      )}
                      {detail.eggGroups.length > 0 && (
                        <div>
                          <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Egg groups</div>
                          <div className="mt-1 font-medium text-[#111116] dark:text-white">
                            {detail.eggGroups.join(' · ')}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Type Matchups */}
                  {effectiveness && (
                    <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-5 space-y-3">
                      <h3 className="font-display text-sm font-semibold text-[#111116] dark:text-white">
                        Type defenses
                      </h3>
                      {(effectiveness.quadWeak.length > 0 || effectiveness.weak.length > 0) && (
                        <div>
                          <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mb-1.5">
                            Weak to (2× / 4×)
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                            {effectiveness.quadWeak.map((t) => (
                              <span key={t} className="inline-flex items-center gap-1">
                                <TypeLabel type={t} size="sm" />
                                <span className="font-mono text-[11px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                                  4×
                                </span>
                              </span>
                            ))}
                            {effectiveness.weak.map((t) => (
                              <span key={t} className="inline-flex items-center gap-1">
                                <TypeLabel type={t} size="sm" />
                                <span className="font-mono text-[11px] text-[#C2410C] dark:text-[#FDBA74]">
                                  2×
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {(effectiveness.resistant.length > 0 ||
                        effectiveness.quadResistant.length > 0 ||
                        effectiveness.immune.length > 0) && (
                        <div>
                          <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mb-1.5">
                            Resistant & immune
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                            {effectiveness.resistant.map((t) => (
                              <span key={t} className="inline-flex items-center gap-1">
                                <TypeLabel type={t} size="sm" />
                                <span className="font-mono text-[11px] text-[#15803D] dark:text-[#86EFAC]">
                                  ½×
                                </span>
                              </span>
                            ))}
                            {effectiveness.quadResistant.map((t) => (
                              <span key={t} className="inline-flex items-center gap-1">
                                <TypeLabel type={t} size="sm" />
                                <span className="font-mono text-[11px] text-[#15803D] dark:text-[#86EFAC]">
                                  ¼×
                                </span>
                              </span>
                            ))}
                            {effectiveness.immune.map((t) => (
                              <span key={t} className="inline-flex items-center gap-1">
                                <TypeLabel type={t} size="sm" />
                                <span className="font-mono text-[11px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                                  0×
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-4 py-2">
                  {detail.stats.map((stat) => {
                    const pct = Math.min(100, (stat.value / 180) * 100);
                    return (
                      <div key={stat.key} className="grid grid-cols-[72px_42px_1fr] items-center gap-3">
                        <span className="text-sm font-medium text-[#5A5966] dark:text-[#A9A8B8]">
                          {stat.label}
                        </span>
                        <span className="font-mono text-sm font-semibold tabular-nums text-right text-[#111116] dark:text-white">
                          {stat.value}
                        </span>
                        <div className="h-2.5 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: accentColor,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-4 mt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between">
                    <span className="text-sm font-medium text-[#5A5966] dark:text-[#A9A8B8]">
                      Total power
                    </span>
                    <span className="font-mono text-xl font-bold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                      {detail.baseStatTotal}
                    </span>
                  </div>
                </div>
              )}

              {activeTab === 'evolution' && (
                <div className="py-4">
                  {detail.evolutionChain ? (
                    <div className="overflow-x-auto pb-2">
                      <div className="inline-flex min-w-full justify-center">
                        <EvolutionBranch
                          node={detail.evolutionChain}
                          currentPokemonId={detail.id}
                          artworkStyle={artworkStyle}
                          onSelect={onNavigate}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-sm text-[#6E6D7A] dark:text-[#9695A6] py-8">
                      No evolution chain is recorded for this Pokémon.
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'moves' && (
                <div className="space-y-4 py-2">
                  {/* Search + TM/HM filter bar */}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
                      <input
                        type="text"
                        value={moveQuery}
                        onChange={(e) => setMoveQuery(e.target.value)}
                        placeholder="Search TM or HM move..."
                        className="w-full h-10 pl-10 pr-8 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
                      />
                      {moveQuery && (
                        <button
                          type="button"
                          onClick={() => setMoveQuery('')}
                          aria-label="Clear move search"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7A7988] hover:text-[#111116] dark:hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="inline-flex p-1 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] self-start sm:self-auto shrink-0">
                      {(
                        [
                          { id: 'all', label: `All (${detail.machineMoves.length})` },
                          { id: 'HM', label: `HM (${detail.hmCount})` },
                          { id: 'TM', label: `TM (${detail.tmCount})` },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setMoveFilter(f.id)}
                          className={`min-h-[32px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            moveFilter === f.id
                              ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                              : 'text-[#626170] dark:text-[#9C9BAD]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredMoves.length === 0 ? (
                    <p className="text-center text-sm text-[#6E6D7A] dark:text-[#9695A6] py-8">
                      No matching TM or HM moves found.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {filteredMoves.map((move) => {
                        const mappedType = moveTypeMap[move.slug];
                        const hasMoveTypes = Object.keys(moveTypeMap).length > 0;
                        const moveType: PokemonTypeName = mappedType || 'normal';
                        const typeCfg = TYPE_CONFIG[moveType];
                        const showType = Boolean(mappedType) || hasMoveTypes;
                        const tileStyle = showType
                          ? ({
                              '--tm-tint-light': typeCfg.tintLight,
                              '--tm-tint-dark': typeCfg.tintDark,
                              '--tm-text-light': typeCfg.textLight,
                              '--tm-text-dark': typeCfg.textDark,
                              borderColor: `${typeCfg.color}40`,
                            } as React.CSSProperties)
                          : undefined;

                        return (
                          <div
                            key={move.slug}
                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border transition-colors ${
                              showType
                                ? 'bg-[var(--tm-tint-light)] dark:bg-[var(--tm-tint-dark)]'
                                : 'bg-[#F8F7FB] dark:bg-[#191923] border-black/[0.06] dark:border-white/[0.08]'
                            }`}
                            style={tileStyle}
                          >
                            <span
                              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs ${
                                showType ? '' : 'bg-[#8E8E82]/60'
                              }`}
                              style={showType ? { backgroundColor: typeCfg.color } : undefined}
                              title={showType ? typeCfg.label : undefined}
                            >
                              {showType ? (
                                <TypeSymbol type={moveType} className="w-4 h-4" />
                              ) : (
                                <span className="w-2 h-2 rounded-full bg-white/70" />
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-semibold text-[#111116] dark:text-white truncate leading-tight">
                                {move.name}
                              </div>
                              <div
                                className={`mt-0.5 text-[11px] font-medium flex items-center gap-1.5 ${
                                  showType
                                    ? 'text-[var(--tm-text-light)] dark:text-[var(--tm-text-dark)]'
                                    : 'text-[#6E6D7A] dark:text-[#9695A6]'
                                }`}
                              >
                                {showType && (
                                  <>
                                    <span>{typeCfg.label}</span>
                                    <span aria-hidden="true">·</span>
                                  </>
                                )}
                                <span className="font-mono font-semibold tabular-nums">
                                  {move.hmCode || 'TM'}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Sticky Previous / Next Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#F8F7FB] dark:bg-[#0E0E14] border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            type="button"
            disabled={prevId === null}
            onClick={() => prevId !== null && onNavigate(prevId)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full text-sm font-medium text-[#111116] dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="font-mono text-xs tabular-nums">
              {prevId !== null ? formatPokedexNumber(prevId) : 'Prev'}
            </span>
          </button>

          <button
            type="button"
            disabled={nextId === null}
            onClick={() => nextId !== null && onNavigate(nextId)}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full text-sm font-medium text-[#111116] dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span className="font-mono text-xs tabular-nums">
              {nextId !== null ? formatPokedexNumber(nextId) : 'Next'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
