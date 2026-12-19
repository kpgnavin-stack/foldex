import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Disc,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import {
  ALL_TYPES,
  TYPE_CONFIG,
  formatAbilityName,
  formatPokedexNumber,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  MachineItemEntry,
  MoveDetail,
  PokemonTypeName,
} from '../types/pokemon';
import {
  TmSlugStub,
  getHmCatalog,
  getMoveDetail,
  getMoveTypeMap,
  getTmItemSlugs,
  getTmItemsBatch,
} from '../services/pokeapi';
import { TypeSymbol } from './TypeSymbol';
import { PokemonArtwork } from './PokemonArtwork';

interface MachinesViewProps {
  mode: 'tm' | 'hm';
  artworkStyle: ArtworkStyle;
  onSelectPokemon: (id: number) => void;
}

const TM_BATCH_SIZE = 18;

const DAMAGE_CLASS_LABEL: Record<string, string> = {
  physical: 'Physical',
  special: 'Special',
  status: 'Status',
};

export const MachinesView: React.FC<MachinesViewProps> = ({
  mode,
  artworkStyle,
  onSelectPokemon,
}) => {
  const isHm = mode === 'hm';

  // HM state
  const [hmEntries, setHmEntries] = useState<MachineItemEntry[]>([]);
  const [loadingHm, setLoadingHm] = useState(false);

  // TM state
  const [tmViewMode, setTmViewMode] = useState<'numbered' | 'all-moves'>('numbered');
  const [tmStubs, setTmStubs] = useState<TmSlugStub[]>([]);
  const [tmMap, setTmMap] = useState<Map<string, MachineItemEntry>>(new Map());
  const [visibleTmCount, setVisibleTmCount] = useState(TM_BATCH_SIZE);
  const [loadingTmBatch, setLoadingTmBatch] = useState(false);

  // All moves by type map (for TM "All Moves by Type" browser)
  const [moveTypeMap, setMoveTypeMap] = useState<Record<string, PokemonTypeName>>({});
  const [loadingMoveTypes, setLoadingMoveTypes] = useState(false);

  // Filters
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonTypeName | 'all'>('all');
  const [error, setError] = useState<string | null>(null);

  // Expanded move detail modal
  const [activeMoveSlug, setActiveMoveSlug] = useState<string | null>(null);
  const [activeMoveCode, setActiveMoveCode] = useState<string | null>(null);
  const [moveDetail, setMoveDetail] = useState<MoveDetail | null>(null);
  const [loadingMoveDetail, setLoadingMoveDetail] = useState(false);

  // Reset filters when switching between TM and HM
  useEffect(() => {
    setQuery('');
    setSelectedType('all');
    setError(null);
    setActiveMoveSlug(null);
  }, [mode]);

  // Load HM catalog
  useEffect(() => {
    if (!isHm) return;
    let cancelled = false;
    setLoadingHm(true);
    setError(null);
    getHmCatalog()
      .then((list) => {
        if (!cancelled) {
          setHmEntries(list);
          setLoadingHm(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load HM moves from PokéAPI. Please retry.');
          setLoadingHm(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isHm]);

  // Load TM slug index
  useEffect(() => {
    if (isHm) return;
    let cancelled = false;
    setError(null);
    getTmItemSlugs()
      .then((stubs) => {
        if (!cancelled) setTmStubs(stubs);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Could not load TM list from PokéAPI. Please retry.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isHm]);

  // Lazy-fetch TM details for visible stubs
  useEffect(() => {
    if (isHm || tmViewMode !== 'numbered' || tmStubs.length === 0) return;
    const q = query.trim().toLowerCase().replace(/\s+/g, '');
    const targetStubs = q
      ? tmStubs.filter(
          (s) =>
            s.code.toLowerCase().includes(q) ||
            s.itemSlug.toLowerCase().includes(q) ||
            (tmMap.get(s.itemSlug)?.moveName.toLowerCase().replace(/\s+/g, '').includes(q) ?? false)
        )
      : tmStubs.slice(0, visibleTmCount);

    const missing = targetStubs.filter((s) => !tmMap.has(s.itemSlug));
    if (missing.length === 0) return;

    let cancelled = false;
    setLoadingTmBatch(true);
    getTmItemsBatch(missing.slice(0, TM_BATCH_SIZE), 6)
      .then((batch) => {
        if (!cancelled && batch.size > 0) {
          setTmMap((prev) => {
            const next = new Map(prev);
            batch.forEach((v, k) => next.set(k, v));
            return next;
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingTmBatch(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isHm, tmViewMode, tmStubs, visibleTmCount, query, tmMap]);

  // Load move type map when switching to "All Moves"
  useEffect(() => {
    if (isHm || tmViewMode !== 'all-moves') return;
    if (Object.keys(moveTypeMap).length > 0) return;
    let cancelled = false;
    setLoadingMoveTypes(true);
    getMoveTypeMap()
      .then((map) => {
        if (!cancelled) setMoveTypeMap(map);
      })
      .finally(() => {
        if (!cancelled) setLoadingMoveTypes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isHm, tmViewMode, moveTypeMap]);

  // Fetch full move detail when modal opens
  useEffect(() => {
    if (!activeMoveSlug) {
      setMoveDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingMoveDetail(true);
    getMoveDetail(activeMoveSlug)
      .then((d) => {
        if (!cancelled) setMoveDetail(d);
      })
      .catch(() => {
        if (!cancelled) setMoveDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingMoveDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeMoveSlug]);

  const filteredHm = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hmEntries.filter((entry) => {
      if (selectedType !== 'all' && entry.type !== selectedType) return false;
      if (
        q &&
        !entry.moveName.toLowerCase().includes(q) &&
        !entry.code.toLowerCase().includes(q) &&
        !entry.type.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [hmEntries, query, selectedType]);

  const filteredTmCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: MachineItemEntry[] = [];
    for (const stub of tmStubs.slice(0, q ? tmStubs.length : visibleTmCount)) {
      const entry = tmMap.get(stub.itemSlug);
      if (!entry) continue;
      if (selectedType !== 'all' && entry.type !== selectedType) continue;
      if (
        q &&
        !entry.moveName.toLowerCase().includes(q) &&
        !entry.code.toLowerCase().includes(q) &&
        !entry.type.toLowerCase().includes(q)
      ) {
        continue;
      }
      list.push(entry);
    }
    return list;
  }, [tmStubs, tmMap, visibleTmCount, query, selectedType]);

  const allMovesList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.entries(moveTypeMap)
      .map(([slug, type]) => ({
        slug,
        name: formatAbilityName(slug),
        type,
      }))
      .filter((m) => {
        if (selectedType !== 'all' && m.type !== selectedType) return false;
        if (q && !m.name.toLowerCase().includes(q) && !m.type.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [moveTypeMap, query, selectedType]);

  const openMove = (slug: string, code?: string) => {
    setActiveMoveSlug(slug);
    setActiveMoveCode(code || null);
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
            {isHm ? <Compass className="w-4 h-4" /> : <Disc className="w-4 h-4" />}
            <span>{isHm ? 'Hidden Machines' : 'Technical Machines'}</span>
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
            {isHm ? 'HM Directory' : 'TM Directory'}
          </h1>
          <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
            {isHm
              ? 'All canonical Hidden Machine moves with official type colors, symbols, battle stats, and Pokémon that can learn each move.'
              : 'Browse official Technical Machines (TM01–TM229) or explore every move by type with live PokéAPI stats and learner lists.'}
          </p>
        </div>

        {!isHm && (
          <div className="inline-flex p-1 rounded-2xl bg-[#EFEFF5] dark:bg-[#191924] self-start shrink-0">
            <button
              type="button"
              onClick={() => setTmViewMode('numbered')}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tmViewMode === 'numbered'
                  ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                  : 'text-[#626170] dark:text-[#9C9BAD]'
              }`}
            >
              TM01–TM{tmStubs.length || 229}
            </button>
            <button
              type="button"
              onClick={() => setTmViewMode('all-moves')}
              className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tmViewMode === 'all-moves'
                  ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                  : 'text-[#626170] dark:text-[#9C9BAD]'
              }`}
            >
              All Moves by Type
            </button>
          </div>
        )}
      </div>

      {/* Search + Type Filter Bar */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isHm
                ? 'Search HM code, move name, or type...'
                : 'Search TM number, move name, or type...'
            }
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7988] hover:text-[#111116] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`min-h-[34px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedType === 'all'
                ? 'bg-[#111116] text-white dark:bg-[#7C3AED] dark:text-white'
                : 'bg-white dark:bg-[#13131B] text-[#5A5966] dark:text-[#A1A0B0] border border-black/[0.07] dark:border-white/[0.08]'
            }`}
          >
            All types
          </button>
          {ALL_TYPES.map((typeName) => {
            const cfg = TYPE_CONFIG[typeName];
            const active = selectedType === typeName;
            return (
              <button
                key={typeName}
                type="button"
                onClick={() => setSelectedType(active ? 'all' : typeName)}
                className={`min-h-[34px] px-2.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-[#13131B] text-[#3F3E4D] dark:text-[#CFCDE0] border border-black/[0.07] dark:border-white/[0.08]'
                }`}
                style={active ? { backgroundColor: cfg.color } : undefined}
              >
                <span
                  className="w-4 h-4 rounded-md flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.22)' : cfg.color,
                    color: '#fff',
                  }}
                >
                  <TypeSymbol type={typeName} className="w-2.5 h-2.5" />
                </span>
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-6 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] flex items-center gap-3 text-sm text-[#5A5966] dark:text-[#A1A0B0]">
          <AlertCircle className="w-5 h-5 text-[#7C3AED] shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* HM Cards */}
      {isHm && (
        <>
          {loadingHm ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-36 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHm.map((entry) => {
                const cfg = TYPE_CONFIG[entry.type];
                const style = {
                  '--mc-tint-light': cfg.tintLight,
                  '--mc-tint-dark': cfg.tintDark,
                  '--mc-text-light': cfg.textLight,
                  '--mc-text-dark': cfg.textDark,
                  borderColor: `${cfg.color}42`,
                } as React.CSSProperties;

                return (
                  <button
                    key={entry.itemSlug}
                    type="button"
                    onClick={() => openMove(entry.moveSlug, entry.code)}
                    style={style}
                    className="text-left p-4 rounded-2xl border bg-[var(--mc-tint-light)] dark:bg-[var(--mc-tint-dark)] hover:scale-[1.01] transition-transform cursor-pointer flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                          style={{ backgroundColor: cfg.color }}
                        >
                          <TypeSymbol type={entry.type} className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-bold tabular-nums text-[var(--mc-text-light)] dark:text-[var(--mc-text-dark)]">
                            {entry.code} · {cfg.label}
                          </div>
                          <h2 className="font-display text-lg font-bold text-[#111116] dark:text-white truncate">
                            {entry.moveName}
                          </h2>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-[#5A5966] dark:text-[#C5C3D4] whitespace-nowrap">
                        {DAMAGE_CLASS_LABEL[entry.damageClass]}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#3F3E4D] dark:text-[#D5D3E2] line-clamp-2">
                      {entry.effect}
                    </p>

                    <div className="mt-auto pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-4 text-xs font-mono tabular-nums text-[#3F3E4D] dark:text-[#D5D3E2]">
                      <span>PWR {entry.power ?? '—'}</span>
                      <span>ACC {entry.accuracy !== null ? `${entry.accuracy}%` : '—'}</span>
                      <span>PP {entry.pp ?? '—'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TM Numbered View */}
      {!isHm && tmViewMode === 'numbered' && (
        <div className="space-y-5">
          {filteredTmCards.length === 0 && loadingTmBatch ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTmCards.map((entry) => {
                const cfg = TYPE_CONFIG[entry.type];
                const style = {
                  '--mc-tint-light': cfg.tintLight,
                  '--mc-tint-dark': cfg.tintDark,
                  '--mc-text-light': cfg.textLight,
                  '--mc-text-dark': cfg.textDark,
                  borderColor: `${cfg.color}42`,
                } as React.CSSProperties;

                return (
                  <button
                    key={entry.itemSlug}
                    type="button"
                    onClick={() => openMove(entry.moveSlug, entry.code)}
                    style={style}
                    className="text-left p-4 rounded-2xl border bg-[var(--mc-tint-light)] dark:bg-[var(--mc-tint-dark)] hover:scale-[1.01] transition-transform cursor-pointer flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                          style={{ backgroundColor: cfg.color }}
                        >
                          <TypeSymbol type={entry.type} className="w-[18px] h-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-bold tabular-nums text-[var(--mc-text-light)] dark:text-[var(--mc-text-dark)]">
                            {entry.code} · {cfg.label}
                          </div>
                          <h2 className="font-display text-base font-bold text-[#111116] dark:text-white truncate">
                            {entry.moveName}
                          </h2>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#5A5966] dark:text-[#C5C3D4] whitespace-nowrap">
                        {DAMAGE_CLASS_LABEL[entry.damageClass]}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#3F3E4D] dark:text-[#D5D3E2] line-clamp-2">
                      {entry.effect}
                    </p>

                    <div className="mt-auto pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[11px] font-mono tabular-nums text-[#3F3E4D] dark:text-[#D5D3E2]">
                      <div className="flex items-center gap-3">
                        <span>PWR {entry.power ?? '—'}</span>
                        <span>ACC {entry.accuracy !== null ? `${entry.accuracy}%` : '—'}</span>
                        <span>PP {entry.pp ?? '—'}</span>
                      </div>
                      <span className="font-sans text-[11px] text-[#6E6D7A] dark:text-[#9C9BAD] truncate max-w-[100px]">
                        {entry.versionGroup}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {visibleTmCount < tmStubs.length && !query.trim() && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <button
                type="button"
                disabled={loadingTmBatch}
                onClick={() => setVisibleTmCount((c) => Math.min(tmStubs.length, c + TM_BATCH_SIZE))}
                className="min-h-[44px] px-6 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {loadingTmBatch && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  Load more TMs ({Math.min(visibleTmCount, tmStubs.length)} / {tmStubs.length})
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* All Moves by Type Browser */}
      {!isHm && tmViewMode === 'all-moves' && (
        <>
          {loadingMoveTypes ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="h-14 rounded-2xl skeleton-shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {allMovesList.slice(0, 240).map((m) => {
                const cfg = TYPE_CONFIG[m.type];
                const style = {
                  '--mc-tint-light': cfg.tintLight,
                  '--mc-tint-dark': cfg.tintDark,
                  '--mc-text-light': cfg.textLight,
                  '--mc-text-dark': cfg.textDark,
                  borderColor: `${cfg.color}38`,
                } as React.CSSProperties;

                return (
                  <button
                    key={m.slug}
                    type="button"
                    onClick={() => openMove(m.slug)}
                    style={style}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border bg-[var(--mc-tint-light)] dark:bg-[var(--mc-tint-dark)] text-left hover:scale-[1.01] transition-transform cursor-pointer"
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: cfg.color }}
                    >
                      <TypeSymbol type={m.type} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#111116] dark:text-white truncate">
                        {m.name}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--mc-text-light)] dark:text-[var(--mc-text-dark)]">
                        {cfg.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Move Detail Modal */}
      {activeMoveSlug && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveMoveSlug(null)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-3 min-w-0">
                {moveDetail && (
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: TYPE_CONFIG[moveDetail.type].color }}
                  >
                    <TypeSymbol type={moveDetail.type} className="w-5 h-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                    {activeMoveCode || moveDetail?.hmCode || 'Move Details'}
                    {moveDetail ? ` · ${TYPE_CONFIG[moveDetail.type].label}` : ''}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white truncate">
                    {moveDetail?.name || formatAbilityName(activeMoveSlug)}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveMoveSlug(null)}
                aria-label="Close move details"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {loadingMoveDetail ? (
                <div className="space-y-3">
                  <div className="h-16 rounded-2xl skeleton-shimmer" />
                  <div className="h-24 rounded-2xl skeleton-shimmer" />
                </div>
              ) : moveDetail ? (
                <>
                  <p className="text-sm leading-relaxed text-[#2D2C38] dark:text-[#DDDBE8]">
                    {moveDetail.effect}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Power</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#111116] dark:text-white">
                        {moveDetail.power ?? '—'}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Accuracy</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#111116] dark:text-white">
                        {moveDetail.accuracy !== null ? `${moveDetail.accuracy}%` : '—'}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">PP</div>
                      <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#111116] dark:text-white">
                        {moveDetail.pp ?? '—'}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F8F7FB] dark:bg-[#191923]">
                      <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Class</div>
                      <div className="mt-0.5 text-sm font-semibold text-[#111116] dark:text-white">
                        {DAMAGE_CLASS_LABEL[moveDetail.damageClass]}
                      </div>
                    </div>
                  </div>

                  {moveDetail.machineGames.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6] mb-1.5">
                        Available as TM/HM in games
                      </div>
                      <p className="text-xs text-[#3F3E4D] dark:text-[#CFCDE0] leading-relaxed">
                        {moveDetail.machineGames.join(' · ')}
                      </p>
                    </div>
                  )}

                  {moveDetail.learnedByIds.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6] mb-2.5">
                        Pokémon that can learn {moveDetail.name} ({moveDetail.learnedByIds.length})
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {moveDetail.learnedByIds.slice(0, 60).map((pid) => (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => {
                              setActiveMoveSlug(null);
                              onSelectPokemon(pid);
                            }}
                            className="flex flex-col items-center p-2 rounded-xl bg-[#F8F7FB] dark:bg-[#191923] hover:bg-[#EDE9FE]/70 dark:hover:bg-[#7C3AED]/20 transition-colors cursor-pointer"
                          >
                            <div className="w-11 h-11 flex items-center justify-center">
                              <PokemonArtwork
                                id={pid}
                                name={`Pokémon ${pid}`}
                                style={artworkStyle}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <span className="mt-0.5 font-mono text-[10px] tabular-nums text-[#6E6D7A] dark:text-[#9C9BAD]">
                              {formatPokedexNumber(pid)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-[#6E6D7A] dark:text-[#9695A6] py-6 text-center">
                  Could not load move details.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
