import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  GitCompareArrows,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_TYPES,
  TYPE_CONFIG,
  computeTypeEffectiveness,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  CustomTeam,
  PokemonIndexEntry,
  PokemonStat,
  PokemonSummary,
  PokemonTypeName,
} from '../types/pokemon';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeSymbol } from './TypeSymbol';

interface TeamComparePanelProps {
  teams: CustomTeam[];
  compareSlotIds: [string | null, string | null];
  onSetSlot: (slot: 0 | 1, teamId: string | null) => void;
  onSwapSlots: () => void;
  onSwapRosters: (teamAId: string, teamBId: string) => void;
  onEditTeam: (teamId: string) => void;
  onClearSlots: () => void;
  summaries: Map<number, PokemonSummary>;
  indexById: Map<number, PokemonIndexEntry>;
  artworkStyle: ArtworkStyle;
  onSelectPokemon: (id: number) => void;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

const STAT_META: Array<{ key: PokemonStat['key']; label: string }> = [
  { key: 'hp', label: 'HP' },
  { key: 'attack', label: 'Attack' },
  { key: 'defense', label: 'Defense' },
  { key: 'special-attack', label: 'Sp. Atk' },
  { key: 'special-defense', label: 'Sp. Def' },
  { key: 'speed', label: 'Speed' },
];

const SLOT_COLORS = [
  {
    label: 'Team A',
    hex: '#7C3AED',
    barClass: 'bg-[#7C3AED]',
    textClass: 'text-[#7C3AED] dark:text-[#C4B5FD]',
    borderClass: 'border-[#7C3AED]/50 dark:border-[#A78BFA]/50',
    tintClass: 'bg-[#EDE9FE]/55 dark:bg-[#7C3AED]/14',
    badgeClass: 'bg-[#7C3AED] text-white',
  },
  {
    label: 'Team B',
    hex: '#0284C7',
    barClass: 'bg-[#0284C7] dark:bg-[#38BDF8]',
    textClass: 'text-[#0284C7] dark:text-[#7DD3FC]',
    borderClass: 'border-[#0284C7]/50 dark:border-[#38BDF8]/50',
    tintClass: 'bg-[#E0F2FE]/60 dark:bg-[#0284C7]/16',
    badgeClass: 'bg-[#0284C7] text-white',
  },
] as const;

interface AnalyzedTeam {
  memberCount: number;
  loadedCount: number;
  totalPower: number;
  avgPower: number;
  statTotals: Record<PokemonStat['key'], number>;
  weakTypes: Array<{ type: PokemonTypeName; count: number; quadCount: number }>;
  resistTypes: Array<{ type: PokemonTypeName; count: number; quadCount: number }>;
  immuneTypes: Array<{ type: PokemonTypeName; count: number }>;
  dangerTypes: Array<{ type: PokemonTypeName; count: number }>;
  totalWeakInstances: number;
  totalResistInstances: number;
  totalImmuneInstances: number;
}

function getMemberMultiplier(
  summary: PokemonSummary | undefined,
  attackType: PokemonTypeName
): number | null {
  if (!summary || !summary.types.length) return null;
  const eff = computeTypeEffectiveness(summary.types);
  if (eff.immune.includes(attackType)) return 0;
  if (eff.quadWeak.includes(attackType)) return 4;
  if (eff.weak.includes(attackType)) return 2;
  if (eff.quadResistant.includes(attackType)) return 0.25;
  if (eff.resistant.includes(attackType)) return 0.5;
  return 1;
}

function analyzeTeam(
  team: CustomTeam | null,
  summaries: Map<number, PokemonSummary>
): AnalyzedTeam {
  const ids = team?.pokemonIds || [];
  const loaded = ids
    .map((id) => summaries.get(id))
    .filter((s): s is PokemonSummary => Boolean(s));

  const totalPower = loaded.reduce((sum, s) => sum + s.baseStatTotal, 0);
  const avgPower = loaded.length > 0 ? Math.round(totalPower / loaded.length) : 0;

  const statTotals: Record<PokemonStat['key'], number> = {
    hp: 0,
    attack: 0,
    defense: 0,
    'special-attack': 0,
    'special-defense': 0,
    speed: 0,
  };
  for (const s of loaded) {
    for (const st of s.stats) {
      statTotals[st.key] += st.value;
    }
  }

  const weakTypes: AnalyzedTeam['weakTypes'] = [];
  const resistTypes: AnalyzedTeam['resistTypes'] = [];
  const immuneTypes: AnalyzedTeam['immuneTypes'] = [];
  const dangerTypes: AnalyzedTeam['dangerTypes'] = [];
  let totalWeakInstances = 0;
  let totalResistInstances = 0;
  let totalImmuneInstances = 0;

  for (const atkType of ALL_TYPES) {
    let w = 0;
    let qw = 0;
    let r = 0;
    let qr = 0;
    let im = 0;
    for (const s of loaded) {
      const m = getMemberMultiplier(s, atkType);
      if (m === 0) im += 1;
      else if (m === 4) {
        w += 1;
        qw += 1;
      } else if (m === 2) w += 1;
      else if (m === 0.25) {
        r += 1;
        qr += 1;
      } else if (m === 0.5) r += 1;
    }
    totalWeakInstances += w;
    totalResistInstances += r;
    totalImmuneInstances += im;
    if (w > 0) weakTypes.push({ type: atkType, count: w, quadCount: qw });
    if (r > 0) resistTypes.push({ type: atkType, count: r, quadCount: qr });
    if (im > 0) immuneTypes.push({ type: atkType, count: im });
    if (w >= 2 && r + im === 0) dangerTypes.push({ type: atkType, count: w });
  }

  weakTypes.sort((a, b) => b.count - a.count || b.quadCount - a.quadCount);
  resistTypes.sort((a, b) => b.count - a.count || b.quadCount - a.quadCount);
  immuneTypes.sort((a, b) => b.count - a.count);

  return {
    memberCount: ids.length,
    loadedCount: loaded.length,
    totalPower,
    avgPower,
    statTotals,
    weakTypes,
    resistTypes,
    immuneTypes,
    dangerTypes,
    totalWeakInstances,
    totalResistInstances,
    totalImmuneInstances,
  };
}

export const TeamComparePanel: React.FC<TeamComparePanelProps> = ({
  teams,
  compareSlotIds,
  onSetSlot,
  onSwapSlots,
  onSwapRosters,
  onEditTeam,
  onClearSlots,
  summaries,
  indexById,
  artworkStyle,
  onSelectPokemon,
  sectionRef,
}) => {
  const [pickerSlot, setPickerSlot] = useState<0 | 1 | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');

  useEffect(() => {
    if (pickerSlot === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerSlot(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickerSlot]);

  const teamA = useMemo(
    () => (compareSlotIds[0] ? teams.find((t) => t.id === compareSlotIds[0]) || null : null),
    [teams, compareSlotIds]
  );
  const teamB = useMemo(
    () => (compareSlotIds[1] ? teams.find((t) => t.id === compareSlotIds[1]) || null : null),
    [teams, compareSlotIds]
  );

  const statsA = useMemo(() => analyzeTeam(teamA, summaries), [teamA, summaries]);
  const statsB = useMemo(() => analyzeTeam(teamB, summaries), [teamB, summaries]);

  const hasBothFilled = Boolean(
    teamA && teamB && statsA.loadedCount > 0 && statsB.loadedCount > 0
  );
  const hasAnySlot = Boolean(teamA || teamB);

  const filteredTeams = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) => {
      if (t.name.toLowerCase().includes(q)) return true;
      return t.pokemonIds.some((id) =>
        (indexById.get(id)?.displayName || '').toLowerCase().includes(q)
      );
    });
  }, [teams, pickerQuery, indexById]);

  const powerDiff = statsA.totalPower - statsB.totalPower;
  const powerLeader = powerDiff > 0 ? 0 : powerDiff < 0 ? 1 : -1;

  return (
    <section
      ref={sectionRef}
      id="team-compare-section"
      className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-5 scroll-mt-20"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
            <GitCompareArrows className="w-4 h-4" />
            <span>Head-to-Head Comparison · 2 Slots</span>
          </div>
          <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111116] dark:text-white">
            Compare Teams
          </h2>
          <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
            Pick any two saved teams below (or tap A / B on a saved team card) to compare total power, base stats, weaknesses, and resistances.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {teamA && teamB && (
            <>
              <button
                type="button"
                onClick={onSwapSlots}
                className="min-h-[38px] px-3 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/20 text-xs font-medium text-[#2D2C38] dark:text-[#E2E0EC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Swap A / B</span>
              </button>
              {teamA.id !== teamB.id && (
                <button
                  type="button"
                  onClick={() => onSwapRosters(teamA.id, teamB.id)}
                  className="min-h-[38px] px-3 rounded-xl bg-[#EDE9FE]/85 dark:bg-[#7C3AED]/20 hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/30 text-xs font-semibold text-[#5B21B6] dark:text-[#DDD6FE] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Switch Pokémon</span>
                </button>
              )}
            </>
          )}
          {hasAnySlot && (
            <button
              type="button"
              onClick={onClearSlots}
              className="min-h-[38px] px-3 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] hover:bg-red-500/10 text-xs font-medium text-[#5A5966] dark:text-[#A9A8B8] hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Two Comparison Slots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {([0, 1] as const).map((slot) => {
          const team = slot === 0 ? teamA : teamB;
          const analyzed = slot === 0 ? statsA : statsB;
          const style = SLOT_COLORS[slot];

          if (!team) {
            return (
              <button
                key={slot}
                type="button"
                onClick={() => {
                  setPickerQuery('');
                  setPickerSlot(slot);
                }}
                className="group min-h-[190px] p-5 rounded-2xl border border-dashed border-black/[0.15] dark:border-white/[0.18] bg-[#F8F7FB]/80 dark:bg-[#191924]/60 hover:border-[#7C3AED] dark:hover:border-[#A78BFA] flex flex-col items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide ${style.badgeClass}`}
                >
                  {style.label}
                </span>
                <div className="w-11 h-11 rounded-full bg-white dark:bg-[#232330] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD] group-hover:scale-105 transition-transform">
                  <Search className="w-5 h-5" />
                </div>
                <div className="text-center">
                  <div className="font-display text-sm font-bold text-[#111116] dark:text-white">
                    Choose {style.label}
                  </div>
                  <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mt-0.5">
                    Select any saved custom team to compare
                  </p>
                </div>
              </button>
            );
          }

          const isStillLoading = analyzed.memberCount > 0 && analyzed.loadedCount < analyzed.memberCount;

          return (
            <div
              key={slot}
              className={`p-4 rounded-2xl border transition-colors flex flex-col gap-3.5 ${style.borderClass} ${style.tintClass}`}
            >
              {/* Slot Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide shrink-0 ${style.badgeClass}`}
                    >
                      {style.label}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[#5A5966] dark:text-[#A9A8B8]">
                      {analyzed.memberCount}/6 Pokémon
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#111116] dark:text-white truncate">
                    {team.name || 'Untitled Team'}
                  </h3>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditTeam(team.id)}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/85 dark:bg-[#13131B]/85 hover:bg-white dark:hover:bg-[#1B1B26] border border-black/[0.06] dark:border-white/[0.1] text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPickerQuery('');
                      setPickerSlot(slot);
                    }}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/85 dark:bg-[#13131B]/85 hover:bg-white dark:hover:bg-[#1B1B26] border border-black/[0.06] dark:border-white/[0.1] text-xs font-medium text-[#111116] dark:text-white cursor-pointer"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetSlot(slot, null)}
                    aria-label={`Clear ${style.label}`}
                    className="w-8 h-8 rounded-xl bg-white/85 dark:bg-[#13131B]/85 hover:bg-red-500/15 text-[#5A5966] dark:text-[#A9A8B8] hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 6 Pokémon Mini Grid */}
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const pid = team.pokemonIds[idx];
                  if (!pid) {
                    return (
                      <div
                        key={idx}
                        className="aspect-square rounded-xl bg-white/60 dark:bg-[#121219]/50 border border-dashed border-black/[0.08] dark:border-white/[0.1] flex items-center justify-center text-[10px] text-[#B4B3C2] dark:text-[#4E4D5C]"
                      >
                        —
                      </div>
                    );
                  }
                  const entry = indexById.get(pid);
                  return (
                    <button
                      key={`${pid}-${idx}`}
                      type="button"
                      onClick={() => onSelectPokemon(pid)}
                      title={entry?.displayName || `#${pid}`}
                      className="aspect-square rounded-xl bg-white/85 dark:bg-[#121219]/80 border border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED] p-1 flex items-center justify-center cursor-pointer"
                    >
                      <PokemonArtwork
                        id={pid}
                        name={entry?.displayName || `#${pid}`}
                        style={artworkStyle}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Power Summary Strip */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                <div>
                  <div className="text-[10px] font-medium text-[#6E6D7A] dark:text-[#9695A6] flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    <span>Total PWR</span>
                  </div>
                  <div className={`font-mono text-base font-bold tabular-nums ${style.textClass}`}>
                    {analyzed.memberCount === 0
                      ? '0'
                      : isStillLoading
                      ? '…'
                      : analyzed.totalPower.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                    Avg PWR
                  </div>
                  <div className="font-mono text-base font-bold tabular-nums text-[#111116] dark:text-white">
                    {analyzed.memberCount === 0
                      ? '0'
                      : isStillLoading
                      ? '…'
                      : analyzed.avgPower.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                    Danger Types
                  </div>
                  <div
                    className={`font-mono text-base font-bold tabular-nums ${
                      analyzed.dangerTypes.length > 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {analyzed.memberCount === 0 ? '—' : analyzed.dangerTypes.length}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Head-to-Head Analysis when both teams have loaded Pokémon */}
      {hasBothFilled && teamA && teamB && (
        <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-6">
          {/* Overall Power Winner Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] border border-black/[0.06] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                  Total Power Advantage
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-[#111116] dark:text-white truncate">
                  {powerLeader === 0
                    ? `${teamA.name} leads by +${Math.abs(powerDiff).toLocaleString()} PWR`
                    : powerLeader === 1
                    ? `${teamB.name} leads by +${Math.abs(powerDiff).toLocaleString()} PWR`
                    : 'Even match — identical Total Power'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-sm font-bold tabular-nums shrink-0">
              <span className={SLOT_COLORS[0].textClass}>
                {statsA.totalPower.toLocaleString()}
              </span>
              <span className="text-xs font-sans font-normal text-[#848394]">vs</span>
              <span className={SLOT_COLORS[1].textClass}>
                {statsB.totalPower.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Base Stat Comparison Bars */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className={`truncate max-w-[40%] ${SLOT_COLORS[0].textClass}`}>
                A · {teamA.name}
              </span>
              <span className="text-[#6E6D7A] dark:text-[#9695A6]">Combined Stats</span>
              <span className={`truncate max-w-[40%] text-right ${SLOT_COLORS[1].textClass}`}>
                {teamB.name} · B
              </span>
            </div>

            {STAT_META.map(({ key, label }) => {
              const aVal = statsA.statTotals[key];
              const bVal = statsB.statTotals[key];
              const maxVal = Math.max(aVal, bVal, 400);
              const aPct = (aVal / maxVal) * 100;
              const bPct = (bVal / maxVal) * 100;
              const aWins = aVal > bVal;
              const bWins = bVal > aVal;

              return (
                <div key={key} className="space-y-1">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center text-xs">
                    <span
                      className={`font-mono tabular-nums ${
                        aWins
                          ? 'font-bold text-[#7C3AED] dark:text-[#C4B5FD]'
                          : 'font-medium text-[#5A5966] dark:text-[#A1A0B0]'
                      }`}
                    >
                      {aVal.toLocaleString()}
                    </span>
                    <span className="font-medium text-[#3F3E4D] dark:text-[#D5D3E2] px-3">
                      {label}
                    </span>
                    <span
                      className={`font-mono tabular-nums text-right ${
                        bWins
                          ? 'font-bold text-[#0284C7] dark:text-[#7DD3FC]'
                          : 'font-medium text-[#5A5966] dark:text-[#A1A0B0]'
                      }`}
                    >
                      {bVal.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-2 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden flex justify-end">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          aWins ? SLOT_COLORS[0].barClass : 'bg-[#B4B3C2] dark:bg-[#494858]'
                        }`}
                        style={{ width: `${aPct}%` }}
                      />
                    </div>
                    <div className="h-2 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          bWins ? SLOT_COLORS[1].barClass : 'bg-[#B4B3C2] dark:bg-[#494858]'
                        }`}
                        style={{ width: `${bPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Defensive Profile Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {([0, 1] as const).map((slot) => {
              const team = slot === 0 ? teamA : teamB;
              const analyzed = slot === 0 ? statsA : statsB;
              const style = SLOT_COLORS[slot];

              return (
                <div
                  key={slot}
                  className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] border border-black/[0.06] dark:border-white/[0.08] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${style.badgeClass}`}
                      >
                        {style.label}
                      </span>
                      <span className="font-display text-sm font-bold text-[#111116] dark:text-white truncate">
                        {team.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums shrink-0">
                      <span className="text-red-600 dark:text-red-400">
                        {analyzed.totalWeakInstances}W
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {analyzed.totalResistInstances}R
                      </span>
                      <span className="text-[#7C3AED] dark:text-[#C4B5FD]">
                        {analyzed.totalImmuneInstances}I
                      </span>
                    </div>
                  </div>

                  {/* Uncovered Weaknesses */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Uncovered Weaknesses ({analyzed.dangerTypes.length})</span>
                    </div>
                    {analyzed.dangerTypes.length === 0 ? (
                      <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                        None — every shared weakness has a resistance or immunity.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {analyzed.dangerTypes.map((row) => (
                          <span
                            key={row.type}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/25 text-xs font-medium text-[#111116] dark:text-white"
                          >
                            <span
                              className="w-4 h-4 rounded flex items-center justify-center text-white"
                              style={{ backgroundColor: TYPE_CONFIG[row.type].color }}
                            >
                              <TypeSymbol type={row.type} className="w-2.5 h-2.5" />
                            </span>
                            <span>{TYPE_CONFIG[row.type].label}</span>
                            <span className="font-mono text-[10px] font-bold text-red-600 dark:text-red-400">
                              {row.count}×
                            </span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Top Weaknesses */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Most Exposed ({analyzed.weakTypes.length} types)</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {analyzed.weakTypes.slice(0, 6).map((row) => (
                        <span
                          key={row.type}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-[#13131B] border border-black/[0.06] dark:border-white/[0.08] text-[11px] font-medium text-[#111116] dark:text-white"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded flex items-center justify-center text-white"
                            style={{ backgroundColor: TYPE_CONFIG[row.type].color }}
                          >
                            <TypeSymbol type={row.type} className="w-2.5 h-2.5" />
                          </span>
                          <span>{TYPE_CONFIG[row.type].label}</span>
                          <span className="font-mono text-[10px] text-[#6E6D7A] dark:text-[#9695A6]">
                            {row.count}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Top Resistances & Immunities */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <Shield className="w-3.5 h-3.5" />
                      <span>
                        Strongest Resistances ({analyzed.resistTypes.length}) · Immunities ({analyzed.immuneTypes.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {analyzed.immuneTypes.map((row) => (
                        <span
                          key={`im-${row.type}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EDE9FE]/80 dark:bg-[#7C3AED]/20 border border-[#7C3AED]/25 text-[11px] font-medium text-[#111116] dark:text-white"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded flex items-center justify-center text-white"
                            style={{ backgroundColor: TYPE_CONFIG[row.type].color }}
                          >
                            <TypeSymbol type={row.type} className="w-2.5 h-2.5" />
                          </span>
                          <span>{TYPE_CONFIG[row.type].label}</span>
                          <span className="font-mono text-[10px] font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
                            0×
                          </span>
                        </span>
                      ))}
                      {analyzed.resistTypes.slice(0, 6).map((row) => (
                        <span
                          key={row.type}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white dark:bg-[#13131B] border border-black/[0.06] dark:border-white/[0.08] text-[11px] font-medium text-[#111116] dark:text-white"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded flex items-center justify-center text-white"
                            style={{ backgroundColor: TYPE_CONFIG[row.type].color }}
                          >
                            <TypeSymbol type={row.type} className="w-2.5 h-2.5" />
                          </span>
                          <span>{TYPE_CONFIG[row.type].label}</span>
                          <span className="font-mono text-[10px] text-[#6E6D7A] dark:text-[#9695A6]">
                            {row.count}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Prompt when slots need Pokémon */}
      {(teamA || teamB) && !hasBothFilled && (
        <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] text-xs text-[#6E6D7A] dark:text-[#9695A6] text-center">
          {!teamA || !teamB
            ? `Select ${!teamA ? 'Team A' : 'Team B'} to see the head-to-head power, stat, and type matchup comparison.`
            : 'Add at least 1 Pokémon to both Team A and Team B to calculate their comparison.'}
        </div>
      )}

      {/* Team Picker Modal for Slot A / Slot B */}
      {pickerSlot !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Select saved team for ${SLOT_COLORS[pickerSlot].label}`}
          onClick={() => setPickerSlot(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 p-5 border-b border-black/[0.06] dark:border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${SLOT_COLORS[pickerSlot].badgeClass}`}
                  >
                    {SLOT_COLORS[pickerSlot].label}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#111116] dark:text-white">
                    Choose Saved Team
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerSlot(null)}
                  aria-label="Close team picker"
                  className="min-w-[38px] min-h-[38px] rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.08] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
                <input
                  type="text"
                  autoFocus
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search team name or Pokémon..."
                  className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
                />
                {pickerQuery && (
                  <button
                    type="button"
                    onClick={() => setPickerQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7988] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filteredTeams.slice(0, 100).map((team) => {
                const isSelectedInThisSlot = compareSlotIds[pickerSlot] === team.id;
                const isSelectedInOtherSlot = compareSlotIds[pickerSlot === 0 ? 1 : 0] === team.id;
                const allCached =
                  team.pokemonIds.length > 0 &&
                  team.pokemonIds.every((id) => summaries.has(id));
                const cachedPwr = team.pokemonIds.reduce(
                  (sum, id) => sum + (summaries.get(id)?.baseStatTotal || 0),
                  0
                );

                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      onSetSlot(pickerSlot, team.id);
                      setPickerSlot(null);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelectedInThisSlot
                        ? `${SLOT_COLORS[pickerSlot].borderClass} ${SLOT_COLORS[pickerSlot].tintClass}`
                        : 'bg-[#F8F7FB] dark:bg-[#191924] border-black/[0.05] dark:border-white/[0.08] hover:border-[#7C3AED]/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#111116] dark:text-white truncate">
                          {team.name || 'Untitled Team'}
                        </span>
                        {isSelectedInOtherSlot && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-white/[0.1] text-[#5A5966] dark:text-[#C5C3D4]">
                            In {SLOT_COLORS[pickerSlot === 0 ? 1 : 0].label}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                        {team.pokemonIds.length}/6 Pokémon
                        {allCached ? ` · ${cachedPwr.toLocaleString()} PWR` : ''}
                      </div>
                    </div>

                    <div className="flex items-center -space-x-2 shrink-0">
                      {team.pokemonIds.slice(0, 6).map((pid, idx) => (
                        <div
                          key={`${pid}-${idx}`}
                          className="w-8 h-8 rounded-full bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.12] flex items-center justify-center p-0.5"
                        >
                          <PokemonArtwork
                            id={pid}
                            name={indexById.get(pid)?.displayName || `#${pid}`}
                            style={artworkStyle}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}

              {filteredTeams.length === 0 && (
                <p className="text-center text-sm text-[#6E6D7A] dark:text-[#9695A6] py-10">
                  No saved teams match your search.
                </p>
              )}
              {filteredTeams.length > 100 && (
                <p className="text-center text-[11px] text-[#6E6D7A] dark:text-[#9695A6] py-2">
                  Showing first 100 of {filteredTeams.length.toLocaleString()} teams. Refine search to find others.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
