import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Search, Trash2, X } from 'lucide-react';
import {
  TYPE_CONFIG,
  formatHeight,
  formatPokedexNumber,
  formatWeight,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  PokemonIndexEntry,
  PokemonSummary,
  UnitSystem,
} from '../types/pokemon';
import { getPokemonSummary } from '../services/pokeapi';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeLabel } from './TypeLabel';

interface CompareModalProps {
  open: boolean;
  onClose: () => void;
  compareIds: number[];
  onSetCompareIds: (ids: number[]) => void;
  index: PokemonIndexEntry[];
  units: UnitSystem;
  artworkStyle: ArtworkStyle;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  onClose,
  compareIds,
  onSetCompareIds,
  index,
  units,
  artworkStyle,
}) => {
  const [summaries, setSummaries] = useState<[PokemonSummary | null, PokemonSummary | null]>([
    null,
    null,
  ]);
  const [loading, setLoading] = useState<[boolean, boolean]>([false, false]);
  const [pickerSlot, setPickerSlot] = useState<0 | 1 | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickerSlot !== null) setPickerSlot(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, pickerSlot]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const loadSlot = async (slot: 0 | 1, id?: number) => {
      if (!id) {
        setSummaries((prev) => {
          const next: [PokemonSummary | null, PokemonSummary | null] = [...prev];
          next[slot] = null;
          return next;
        });
        return;
      }
      setLoading((prev) => {
        const next: [boolean, boolean] = [...prev];
        next[slot] = true;
        return next;
      });
      try {
        const data = await getPokemonSummary(id);
        if (!cancelled) {
          setSummaries((prev) => {
            const next: [PokemonSummary | null, PokemonSummary | null] = [...prev];
            next[slot] = data;
            return next;
          });
        }
      } catch {
        // Leave null if unavailable
      } finally {
        if (!cancelled) {
          setLoading((prev) => {
            const next: [boolean, boolean] = [...prev];
            next[slot] = false;
            return next;
          });
        }
      }
    };

    loadSlot(0, compareIds[0]);
    loadSlot(1, compareIds[1]);

    return () => {
      cancelled = true;
    };
  }, [open, compareIds]);

  const filteredOptions = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase().replace(/^#/, '');
    if (!q) return index.slice(0, 40);
    return index
      .filter(
        (item) =>
          item.displayName.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          String(item.id).includes(q)
      )
      .slice(0, 40);
  }, [index, pickerQuery]);

  if (!open) return null;

  const [left, right] = summaries;
  const leftColor = left?.types?.[0] ? TYPE_CONFIG[left.types[0]].color : '#7C3AED';
  const rightColor = right?.types?.[0] ? TYPE_CONFIG[right.types[0]].color : '#111116';

  const handleSelectForSlot = (slot: 0 | 1, id: number) => {
    const next = [...compareIds];
    next[slot] = id;
    onSetCompareIds(next.filter((x): x is number => typeof x === 'number'));
    setPickerSlot(null);
    setPickerQuery('');
  };

  const handleSwap = () => {
    if (compareIds.length === 2) {
      onSetCompareIds([compareIds[1], compareIds[0]]);
    }
  };

  const statRows = left && right
    ? left.stats.map((ls, i) => ({
        label: ls.label,
        leftVal: ls.value,
        rightVal: right.stats[i]?.value ?? 0,
      }))
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Compare Pokémon"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-3xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white">
              Compare Pokémon
            </h2>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
              Side-by-side base stats, types, and physical traits
            </p>
          </div>
          <div className="flex items-center gap-1">
            {compareIds.length === 2 && (
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap Pokémon positions"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5A5966] dark:text-[#A9A8B8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            )}
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => onSetCompareIds([])}
                aria-label="Clear comparison"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5A5966] dark:text-[#A9A8B8] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#111116] dark:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Two Slot Selector Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {([0, 1] as const).map((slot) => {
              const data = slot === 0 ? left : right;
              const isLoadingSlot = loading[slot];
              const color = slot === 0 ? leftColor : rightColor;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setPickerSlot(slot)}
                  className="group flex flex-col items-center justify-center p-4 rounded-3xl border border-dashed border-black/[0.14] dark:border-white/[0.16] hover:border-[#7C3AED] dark:hover:border-[#A78BFA] bg-[#F8F7FB] dark:bg-[#181822] transition-colors cursor-pointer min-h-[210px]"
                  style={
                    data
                      ? {
                          borderStyle: 'solid',
                          borderColor: `${color}55`,
                          background: `radial-gradient(circle at 50% 42%, ${color}18 0%, transparent 72%)`,
                        }
                      : undefined
                  }
                >
                  {isLoadingSlot ? (
                    <div className="w-24 h-24 rounded-2xl skeleton-shimmer" />
                  ) : data ? (
                    <>
                      <span className="font-mono text-xs tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                        {formatPokedexNumber(data.id)}
                      </span>
                      <div className="w-24 h-24 sm:w-28 sm:h-28 my-1">
                        <PokemonArtwork
                          id={data.id}
                          name={data.displayName}
                          style={artworkStyle}
                          eager
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#111116] dark:text-white text-center">
                        {data.displayName}
                      </h3>
                      <div className="mt-1 flex items-center gap-2">
                        {data.types.map((t, idx) => (
                          <React.Fragment key={t}>
                            {idx > 0 && <span className="text-[#C7C6D4] dark:text-[#454454] text-xs">·</span>}
                            <TypeLabel type={t} size="sm" />
                          </React.Fragment>
                        ))}
                      </div>
                      <span className="mt-2 text-[11px] font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
                        Tap to change
                      </span>
                    </>
                  ) : (
                    <div className="text-center space-y-1.5">
                      <div className="w-11 h-11 mx-auto rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/20 flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                        <Search className="w-5 h-5" />
                      </div>
                      <div className="font-display text-sm font-semibold text-[#111116] dark:text-white">
                        Choose Pokémon {slot + 1}
                      </div>
                      <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                        Search by name or #
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Side-by-Side Comparison Metrics */}
          {left && right && (
            <div className="space-y-6">
              {/* Physical Metrics */}
              <div className="grid grid-cols-3 items-center text-center py-3 px-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#181822] text-sm">
                <div className="font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                  {formatHeight(left.height, units)}
                </div>
                <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Height</div>
                <div className="font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                  {formatHeight(right.height, units)}
                </div>

                <div className="mt-2 font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                  {formatWeight(left.weight, units)}
                </div>
                <div className="mt-2 text-xs text-[#6E6D7A] dark:text-[#9695A6]">Weight</div>
                <div className="mt-2 font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                  {formatWeight(right.weight, units)}
                </div>
              </div>

              {/* Base Stat Comparison Bars */}
              <div className="space-y-3.5">
                {statRows.map((row) => {
                  const maxVal = Math.max(row.leftVal, row.rightVal, 150);
                  const leftPct = (row.leftVal / maxVal) * 100;
                  const rightPct = (row.rightVal / maxVal) * 100;
                  const leftWins = row.leftVal > row.rightVal;
                  const rightWins = row.rightVal > row.leftVal;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center text-xs">
                        <span
                          className={`font-mono tabular-nums ${
                            leftWins
                              ? 'font-bold text-[#7C3AED] dark:text-[#C4B5FD]'
                              : 'font-medium text-[#5A5966] dark:text-[#A1A0B0]'
                          }`}
                        >
                          {row.leftVal}
                        </span>
                        <span className="font-medium text-[#3F3E4D] dark:text-[#D5D3E2] px-3">
                          {row.label}
                        </span>
                        <span
                          className={`font-mono tabular-nums text-right ${
                            rightWins
                              ? 'font-bold text-[#7C3AED] dark:text-[#C4B5FD]'
                              : 'font-medium text-[#5A5966] dark:text-[#A1A0B0]'
                          }`}
                        >
                          {row.rightVal}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="h-2 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden flex justify-end">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${leftPct}%`,
                              backgroundColor: leftWins ? '#7C3AED' : '#A9A8B8',
                            }}
                          />
                        </div>
                        <div className="h-2 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${rightPct}%`,
                              backgroundColor: rightWins ? '#7C3AED' : '#A9A8B8',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="pt-4 mt-2 border-t border-black/[0.06] dark:border-white/[0.08] grid grid-cols-[1fr_auto_1fr] items-center">
                  <span
                    className={`font-mono text-lg font-bold tabular-nums ${
                      left.baseStatTotal > right.baseStatTotal
                        ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'text-[#111116] dark:text-white'
                    }`}
                  >
                    {left.baseStatTotal}
                  </span>
                  <span className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6] px-3">
                    Base stat total
                  </span>
                  <span
                    className={`font-mono text-lg font-bold tabular-nums text-right ${
                      right.baseStatTotal > left.baseStatTotal
                        ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                        : 'text-[#111116] dark:text-white'
                    }`}
                  >
                    {right.baseStatTotal}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Overlay Picker inside Compare Modal */}
        {pickerSlot !== null && (
          <div className="absolute inset-0 z-10 flex flex-col bg-white dark:bg-[#121219] animate-fade-slide-up">
            <div className="flex items-center gap-2 px-4 sm:px-5 py-3.5 border-b border-black/[0.06] dark:border-white/[0.08]">
              <Search className="w-4 h-4 text-[#7A7988] shrink-0" />
              <input
                type="text"
                autoFocus
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder={`Search Pokémon for slot ${pickerSlot + 1}...`}
                className="flex-1 bg-transparent text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setPickerSlot(null);
                  setPickerQuery('');
                }}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
                aria-label="Close picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {filteredOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectForSlot(pickerSlot, item.id)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-2xl hover:bg-[#F4F3F8] dark:hover:bg-[#1C1C27] transition-colors cursor-pointer text-left"
                >
                  <div className="w-10 h-10 shrink-0">
                    <PokemonArtwork
                      id={item.id}
                      name={item.displayName}
                      style={artworkStyle}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#6E6D7A] dark:text-[#9695A6] w-12">
                    {formatPokedexNumber(item.id)}
                  </span>
                  <span className="font-display text-sm font-semibold text-[#111116] dark:text-white truncate">
                    {item.displayName}
                  </span>
                </button>
              ))}
              {filteredOptions.length === 0 && (
                <p className="text-center text-sm text-[#6E6D7A] dark:text-[#9695A6] py-10">
                  No matching Pokémon found.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
