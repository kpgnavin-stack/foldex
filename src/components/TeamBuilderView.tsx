import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GitCompareArrows,
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Shuffle,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  ALL_TYPES,
  TYPE_CONFIG,
  computeTypeEffectiveness,
  formatPokedexNumber,
} from '../data/pokemonConstants';
import {
  ArtworkStyle,
  CustomTeam,
  PokemonIndexEntry,
  PokemonStat,
  PokemonSummary,
  PokemonTypeName,
} from '../types/pokemon';
import { getPokemonSummariesBatch } from '../services/pokeapi';
import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeSymbol } from './TypeSymbol';
import { TeamComparePanel } from './TeamComparePanel';

interface TeamBuilderViewProps {
  index: PokemonIndexEntry[];
  artworkStyle: ArtworkStyle;
  onSelectPokemon: (id: number) => void;
}

const TEAMS_PAGE_SIZE = 24;
const PICKER_PAGE_SIZE = 48;

const STAT_META: Array<{ key: PokemonStat['key']; label: string; color: string }> = [
  { key: 'hp', label: 'HP', color: '#22C55E' },
  { key: 'attack', label: 'Attack', color: '#EF4444' },
  { key: 'defense', label: 'Defense', color: '#F59E0B' },
  { key: 'special-attack', label: 'Sp. Atk', color: '#3B82F6' },
  { key: 'special-defense', label: 'Sp. Def', color: '#14B8A6' },
  { key: 'speed', label: 'Speed', color: '#8B5CF6' },
];

type PickerFilter = 'all' | 'mega' | 'gmax' | 'regional';

interface TypeCoverageRow {
  type: PokemonTypeName;
  weakCount: number;
  quadWeakCount: number;
  resistCount: number;
  quadResistCount: number;
  immuneCount: number;
  memberMultipliers: Array<number | null>; // length 6 matching active team slots
  isDanger: boolean;
}

function makeTeamId(): string {
  return `team_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptyTeam(nextNumber: number): CustomTeam {
  const now = Date.now();
  return {
    id: makeTeamId(),
    name: `Team ${nextNumber}`,
    pokemonIds: [],
    createdAt: now,
    updatedAt: now,
  };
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

export const TeamBuilderView: React.FC<TeamBuilderViewProps> = ({
  index,
  artworkStyle,
  onSelectPokemon,
}) => {
  const [teams, setTeams] = useLocalStorageState<CustomTeam[]>('goldex_teams_v1', []);
  const [compareSlotIds, setCompareSlotIds] = useLocalStorageState<[string | null, string | null]>(
    'goldex_compare_teams_v1',
    [null, null]
  );
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);
  const [summaries, setSummaries] = useState<Map<number, PokemonSummary>>(new Map());
  const [loadingSummaries, setLoadingSummaries] = useState(false);
  const compareSectionRef = React.useRef<HTMLElement | null>(null);

  // Saved teams list UI
  const [teamQuery, setTeamQuery] = useState('');
  const [visibleTeamsCount, setVisibleTeamsCount] = useState(TEAMS_PAGE_SIZE);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Team naming dialogs / inline edit
  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [renamingTeamId, setRenamingTeamId] = useState<string | null>(null);
  const [renamingDraft, setRenamingDraft] = useState('');

  // Quick team switcher & team-to-team swap state
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [switchQuery, setSwitchQuery] = useState('');
  const [swapSourceTeamId, setSwapSourceTeamId] = useState<string | null>(null);
  const [swapMode, setSwapMode] = useState<'roster' | 'order'>('roster');

  // Analysis view mode
  const [analysisMode, setAnalysisMode] = useState<'summary' | 'matrix'>('summary');

  // Picker modal state
  const [pickerSlotIndex, setPickerSlotIndex] = useState<number | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerFilter, setPickerFilter] = useState<PickerFilter>('all');
  const [pickerLimit, setPickerLimit] = useState(PICKER_PAGE_SIZE);

  // Ensure there is always an active team to build on first visit
  useEffect(() => {
    if (teams.length === 0) {
      const initial = createEmptyTeam(1);
      setTeams([initial]);
      setActiveTeamId(initial.id);
    } else if (!activeTeamId || !teams.some((t) => t.id === activeTeamId)) {
      setActiveTeamId(teams[0].id);
    }
  }, [teams, activeTeamId, setTeams]);

  const activeTeam = useMemo(
    () => teams.find((t) => t.id === activeTeamId) || teams[0] || null,
    [teams, activeTeamId]
  );

  const indexById = useMemo(() => new Map(index.map((e) => [e.id, e])), [index]);

  // Remove deleted team references from comparison slots
  useEffect(() => {
    const validIds = new Set(teams.map((t) => t.id));
    const next0 = compareSlotIds[0] && validIds.has(compareSlotIds[0]) ? compareSlotIds[0] : null;
    const next1 = compareSlotIds[1] && validIds.has(compareSlotIds[1]) ? compareSlotIds[1] : null;
    if (next0 !== compareSlotIds[0] || next1 !== compareSlotIds[1]) {
      setCompareSlotIds([next0, next1]);
    }
  }, [teams, compareSlotIds, setCompareSlotIds]);

  const compareTeams = useMemo(() => {
    const t0 = compareSlotIds[0] ? teams.find((t) => t.id === compareSlotIds[0]) || null : null;
    const t1 = compareSlotIds[1] ? teams.find((t) => t.id === compareSlotIds[1]) || null : null;
    return [t0, t1] as const;
  }, [teams, compareSlotIds]);

  // Fetch summaries for active team and compared teams (kept cached across switches)
  useEffect(() => {
    const needed = new Set<number>();
    if (activeTeam) {
      for (const id of activeTeam.pokemonIds) needed.add(id);
    }
    for (const ct of compareTeams) {
      if (ct) {
        for (const id of ct.pokemonIds) needed.add(id);
      }
    }
    const missing = Array.from(needed).filter((id) => !summaries.has(id));
    if (missing.length === 0) return;

    let cancelled = false;
    setLoadingSummaries(true);
    getPokemonSummariesBatch(missing, 6)
      .then((batch) => {
        if (!cancelled && batch.size > 0) {
          setSummaries((prev) => {
            const next = new Map(prev);
            batch.forEach((val, key) => next.set(key, val));
            return next;
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSummaries(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTeam, compareTeams, summaries]);

  const flashNotice = useCallback((msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => {
      setSavedNotice((curr) => (curr === msg ? null : curr));
    }, 2200);
  }, []);

  const handleSetCompareSlot = useCallback(
    (slot: 0 | 1, teamId: string | null) => {
      setCompareSlotIds((prev) => {
        const next: [string | null, string | null] = [prev[0], prev[1]];
        next[slot] = teamId;
        return next;
      });
      if (teamId) {
        const found = teams.find((t) => t.id === teamId);
        flashNotice(`Added "${found?.name || 'Team'}" to Team ${slot === 0 ? 'A' : 'B'}`);
      }
    },
    [setCompareSlotIds, teams, flashNotice]
  );

  const handleSwapCompareSlots = useCallback(() => {
    setCompareSlotIds((prev) => [prev[1], prev[0]]);
  }, [setCompareSlotIds]);

  const handleClearCompareSlots = useCallback(() => {
    setCompareSlotIds([null, null]);
  }, [setCompareSlotIds]);

  const updateActiveTeam = useCallback(
    (updater: (team: CustomTeam) => CustomTeam) => {
      if (!activeTeam) return;
      setTeams((prev) =>
        prev.map((t) =>
          t.id === activeTeam.id ? { ...updater(t), updatedAt: Date.now() } : t
        )
      );
    },
    [activeTeam, setTeams]
  );

  const handleOpenCreateModal = useCallback(() => {
    setNewTeamName(`Team ${teams.length + 1}`);
    setCreateModalOpen(true);
  }, [teams.length]);

  const handleConfirmCreateTeam = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const trimmed = newTeamName.trim() || `Team ${teams.length + 1}`;
      const now = Date.now();
      const created: CustomTeam = {
        id: makeTeamId(),
        name: trimmed,
        pokemonIds: [],
        createdAt: now,
        updatedAt: now,
      };
      setTeams((prev) => [created, ...prev]);
      setActiveTeamId(created.id);
      setCreateModalOpen(false);
      flashNotice(`Created "${created.name}"`);
    },
    [newTeamName, teams.length, setTeams, flashNotice]
  );

  const handleCommitInlineRename = useCallback(() => {
    if (!renamingTeamId) return;
    const trimmed = renamingDraft.trim();
    if (trimmed) {
      setTeams((prev) =>
        prev.map((t) =>
          t.id === renamingTeamId
            ? { ...t, name: trimmed, updatedAt: Date.now() }
            : t
        )
      );
      flashNotice(`Renamed to "${trimmed}"`);
    }
    setRenamingTeamId(null);
  }, [renamingTeamId, renamingDraft, setTeams, flashNotice]);

  const handleDuplicateTeam = useCallback(
    (team: CustomTeam) => {
      const now = Date.now();
      const copy: CustomTeam = {
        id: makeTeamId(),
        name: `${team.name} Copy`,
        pokemonIds: [...team.pokemonIds],
        createdAt: now,
        updatedAt: now,
      };
      setTeams((prev) => [copy, ...prev]);
      setActiveTeamId(copy.id);
      flashNotice(`Duplicated "${team.name}"`);
    },
    [setTeams, flashNotice]
  );

  const handleSwitchActiveByOffset = useCallback(
    (delta: -1 | 1) => {
      if (teams.length < 2 || !activeTeam) return;
      const idx = teams.findIndex((t) => t.id === activeTeam.id);
      if (idx === -1) return;
      const nextIdx = (idx + delta + teams.length) % teams.length;
      setActiveTeamId(teams[nextIdx].id);
      flashNotice(`Switched to "${teams[nextIdx].name || 'Untitled Team'}"`);
    },
    [teams, activeTeam, flashNotice]
  );

  const handleSwapTeams = useCallback(
    (teamIdA: string, teamIdB: string, mode: 'roster' | 'order') => {
      if (teamIdA === teamIdB) {
        setSwapSourceTeamId(null);
        return;
      }
      const teamA = teams.find((t) => t.id === teamIdA);
      const teamB = teams.find((t) => t.id === teamIdB);
      if (!teamA || !teamB) {
        setSwapSourceTeamId(null);
        return;
      }
      const now = Date.now();
      setTeams((prev) => {
        const idxA = prev.findIndex((t) => t.id === teamIdA);
        const idxB = prev.findIndex((t) => t.id === teamIdB);
        if (idxA === -1 || idxB === -1) return prev;
        const next = [...prev];
        if (mode === 'order') {
          const temp = next[idxA];
          next[idxA] = next[idxB];
          next[idxB] = temp;
        } else {
          const idsA = [...next[idxA].pokemonIds];
          const idsB = [...next[idxB].pokemonIds];
          next[idxA] = { ...next[idxA], pokemonIds: idsB, updatedAt: now };
          next[idxB] = { ...next[idxB], pokemonIds: idsA, updatedAt: now };
        }
        return next;
      });
      setSwapSourceTeamId(null);
      if (mode === 'order') {
        flashNotice(`Swapped position of "${teamA.name}" & "${teamB.name}"`);
      } else {
        flashNotice(`Switched Pokémon between "${teamA.name}" & "${teamB.name}"`);
      }
    },
    [teams, setTeams, flashNotice]
  );

  const handleDeleteTeam = useCallback(
    (teamId: string) => {
      setTeams((prev) => {
        const next = prev.filter((t) => t.id !== teamId);
        if (next.length === 0) {
          const fresh = createEmptyTeam(1);
          setActiveTeamId(fresh.id);
          return [fresh];
        }
        if (activeTeamId === teamId) {
          setActiveTeamId(next[0].id);
        }
        return next;
      });
      if (swapSourceTeamId === teamId) setSwapSourceTeamId(null);
      flashNotice('Team deleted');
    },
    [activeTeamId, swapSourceTeamId, setTeams, flashNotice]
  );

  const handleRandomFill = useCallback(() => {
    const pool = index.filter((e) => e.id <= 1025 || e.isMega || e.isGmax);
    if (pool.length < 6) return;
    const chosen: number[] = [];
    const used = new Set<number>();
    while (chosen.length < 6 && used.size < pool.length) {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!used.has(pick.id)) {
        used.add(pick.id);
        chosen.push(pick.id);
      }
    }
    updateActiveTeam((t) => ({ ...t, pokemonIds: chosen }));
    flashNotice('Filled team with 6 random Pokémon');
  }, [index, updateActiveTeam, flashNotice]);

  const handlePickPokemon = useCallback(
    (pokemonId: number) => {
      if (pickerSlotIndex === null || !activeTeam) return;
      updateActiveTeam((t) => {
        const nextIds = [...t.pokemonIds];
        if (pickerSlotIndex < nextIds.length) {
          nextIds[pickerSlotIndex] = pokemonId;
        } else if (nextIds.length < 6) {
          nextIds.push(pokemonId);
        }
        return { ...t, pokemonIds: nextIds };
      });
      setPickerSlotIndex(null);
      setPickerQuery('');
    },
    [pickerSlotIndex, activeTeam, updateActiveTeam]
  );

  const handleRemoveSlot = useCallback(
    (slotIdx: number) => {
      updateActiveTeam((t) => ({
        ...t,
        pokemonIds: t.pokemonIds.filter((_, i) => i !== slotIdx),
      }));
    },
    [updateActiveTeam]
  );

  // Close pickers / modals / swap mode with Escape
  useEffect(() => {
    if (pickerSlotIndex === null && !switchModalOpen && !swapSourceTeamId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pickerSlotIndex !== null) setPickerSlotIndex(null);
      else if (switchModalOpen) setSwitchModalOpen(false);
      else if (swapSourceTeamId) setSwapSourceTeamId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pickerSlotIndex, switchModalOpen, swapSourceTeamId]);

  // Computed Team Total Power, Stat Sums & Type Resistance/Weakness Analysis
  const teamAnalysis = useMemo(() => {
    const ids = activeTeam?.pokemonIds || [];
    const loadedSummaries = ids
      .map((id) => summaries.get(id))
      .filter((s): s is PokemonSummary => Boolean(s));

    const totalPower = loadedSummaries.reduce((sum, s) => sum + s.baseStatTotal, 0);
    const avgPower = loadedSummaries.length > 0 ? Math.round(totalPower / loadedSummaries.length) : 0;

    const statTotals: Record<PokemonStat['key'], number> = {
      hp: 0,
      attack: 0,
      defense: 0,
      'special-attack': 0,
      'special-defense': 0,
      speed: 0,
    };
    for (const s of loadedSummaries) {
      for (const st of s.stats) {
        statTotals[st.key] += st.value;
      }
    }

    const coverage: TypeCoverageRow[] = ALL_TYPES.map((atkType) => {
      let weakCount = 0;
      let quadWeakCount = 0;
      let resistCount = 0;
      let quadResistCount = 0;
      let immuneCount = 0;
      const memberMultipliers = ids.map((id) => {
        const mult = getMemberMultiplier(summaries.get(id), atkType);
        if (mult === 0) immuneCount += 1;
        else if (mult === 4) {
          weakCount += 1;
          quadWeakCount += 1;
        } else if (mult === 2) weakCount += 1;
        else if (mult === 0.25) {
          resistCount += 1;
          quadResistCount += 1;
        } else if (mult === 0.5) resistCount += 1;
        return mult;
      });

      const isDanger = weakCount >= 2 && resistCount + immuneCount === 0;
      return {
        type: atkType,
        weakCount,
        quadWeakCount,
        resistCount,
        quadResistCount,
        immuneCount,
        memberMultipliers,
        isDanger,
      };
    });

    const weaknesses = [...coverage]
      .filter((r) => r.weakCount > 0)
      .sort((a, b) => b.weakCount - a.weakCount || b.quadWeakCount - a.quadWeakCount);
    const resistances = [...coverage]
      .filter((r) => r.resistCount > 0)
      .sort((a, b) => b.resistCount - a.resistCount || b.quadResistCount - a.quadResistCount);
    const immunities = [...coverage]
      .filter((r) => r.immuneCount > 0)
      .sort((a, b) => b.immuneCount - a.immuneCount);
    const dangers = coverage.filter((r) => r.isDanger);

    return {
      memberCount: ids.length,
      loadedCount: loadedSummaries.length,
      totalPower,
      avgPower,
      statTotals,
      coverage,
      weaknesses,
      resistances,
      immunities,
      dangers,
    };
  }, [activeTeam, summaries]);

  // Filtered Pokémon index for picker modal
  const pickerList = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase().replace(/^#/, '');
    const isNum = /^\d+$/.test(q);
    return index.filter((entry) => {
      if (pickerFilter === 'mega' && !entry.isMega) return false;
      if (pickerFilter === 'gmax' && !entry.isGmax) return false;
      if (pickerFilter === 'regional' && !entry.isRegional) return false;
      if (!q) return entry.id <= 1025 || entry.isMega || entry.isGmax || entry.isRegional;
      if (isNum) {
        const base = entry.baseSpeciesId ?? entry.id;
        return (
          String(base).padStart(4, '0').includes(q) ||
          String(base).includes(q) ||
          String(entry.id).includes(q)
        );
      }
      return (
        entry.displayName.toLowerCase().includes(q) ||
        entry.name.toLowerCase().includes(q)
      );
    });
  }, [index, pickerQuery, pickerFilter]);

  // Filtered saved teams
  const filteredTeams = useMemo(() => {
    const q = teamQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) => {
      if (t.name.toLowerCase().includes(q)) return true;
      return t.pokemonIds.some((id) =>
        (indexById.get(id)?.displayName || '').toLowerCase().includes(q)
      );
    });
  }, [teams, teamQuery, indexById]);

  const maxStatCeiling = Math.max(600, teamAnalysis.memberCount * 130);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
            <Layers className="w-4 h-4" />
            <span>Custom Team Builder · Unlimited · {teams.length.toLocaleString()} saved</span>
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
            Team Builder
          </h1>
          <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
            Build and save unlimited custom 6-Pokémon teams including Mega, Primal, Gigantamax, and Regional forms. View total team power, base stat breakdown, and full 18-type weaknesses and resistances automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => compareSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="min-h-[42px] px-4 rounded-full bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] hover:border-[#7C3AED]/50 text-xs font-semibold text-[#111116] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />
            <span>Compare Teams</span>
          </button>
          <button
            type="button"
            onClick={handleRandomFill}
            className="min-h-[42px] px-4 rounded-full bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] hover:border-[#7C3AED]/50 text-xs font-semibold text-[#111116] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />
            <span>Random 6</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="min-h-[42px] px-4 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Team</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Notice */}
      {savedNotice && (
        <div
          role="status"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-[#5B21B6] dark:text-[#DDD6FE] text-xs font-medium"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Active 6-Pokémon Team Workspace */}
      {activeTeam && (
        <section className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-6">
          {/* Switchable Created Teams Strip */}
          <div className="space-y-2 pb-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6D7A] dark:text-[#9695A6]">
                Switch Created Team ({teams.length.toLocaleString()})
              </span>
              {teams.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setSwitchQuery('');
                    setSwitchModalOpen(true);
                  }}
                  className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Switch / Swap all</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {teams.slice(0, 40).map((team) => {
                const isSelected = team.id === activeTeam.id;
                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      if (!isSelected) {
                        setActiveTeamId(team.id);
                        flashNotice(`Switched to "${team.name || 'Untitled Team'}"`);
                      }
                    }}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#7C3AED] border-[#7C3AED] text-white'
                        : 'bg-[#F4F3F8] dark:bg-[#1B1B26] border-transparent text-[#2D2C38] dark:text-[#DCD9E8] hover:border-[#7C3AED]/50'
                    }`}
                  >
                    <span className="max-w-[140px] truncate">{team.name || 'Untitled Team'}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        isSelected ? 'text-white/80' : 'text-[#6E6D7A] dark:text-[#9695A6]'
                      }`}
                    >
                      {team.pokemonIds.length}/6
                    </span>
                  </button>
                );
              })}
              {teams.length > 40 && (
                <button
                  type="button"
                  onClick={() => {
                    setSwitchQuery('');
                    setSwitchModalOpen(true);
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-xs font-medium text-[#5A5966] dark:text-[#A9A8B8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  +{(teams.length - 40).toLocaleString()} more
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenCreateModal}
                className="min-h-[38px] px-3 rounded-xl border border-dashed border-[#7C3AED]/50 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:bg-[#EDE9FE]/60 dark:hover:bg-[#7C3AED]/15 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>
          </div>

          {/* Team Name & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label htmlFor="active-team-name" className="text-[11px] font-medium text-[#6E6D7A] dark:text-[#9695A6] block mb-1">
                Custom team name
              </label>
              <div className="flex items-center gap-2 max-w-md">
                <input
                  ref={nameInputRef}
                  id="active-team-name"
                  type="text"
                  value={activeTeam.name}
                  maxLength={50}
                  onChange={(e) =>
                    updateActiveTeam((t) => ({ ...t, name: e.target.value }))
                  }
                  placeholder="Enter custom team name..."
                  className="flex-1 min-w-0 font-display text-xl sm:text-2xl font-bold tracking-tight bg-[#F8F7FB] dark:bg-[#191924] text-[#111116] dark:text-white border border-black/[0.08] dark:border-white/[0.12] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25 rounded-xl px-3 py-1.5 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => {
                    nameInputRef.current?.focus();
                    nameInputRef.current?.select();
                  }}
                  aria-label="Edit team name"
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#EDE9FE]/80 dark:bg-[#7C3AED]/20 hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/30 text-[#6D28D9] dark:text-[#C4B5FD] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-1.5 text-xs text-[#6E6D7A] dark:text-[#9695A6] font-mono tabular-nums">
                {activeTeam.pokemonIds.length} / 6 Pokémon · Auto-saved locally
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {teams.length > 1 && (
                <div className="inline-flex items-center rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] p-0.5">
                  <button
                    type="button"
                    onClick={() => handleSwitchActiveByOffset(-1)}
                    aria-label="Previous team"
                    className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-[#252534] text-[#5A5966] dark:text-[#C5C3D4] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSwitchQuery('');
                      setSwitchModalOpen(true);
                    }}
                    className="min-h-[32px] px-2.5 rounded-lg hover:bg-white dark:hover:bg-[#252534] text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    <span>Switch Team</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchActiveByOffset(1)}
                    aria-label="Next team"
                    className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-[#252534] text-[#5A5966] dark:text-[#C5C3D4] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleDuplicateTeam(activeTeam)}
                className="min-h-[38px] px-3 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/20 text-xs font-medium text-[#2D2C38] dark:text-[#E2E0EC] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>
              <button
                type="button"
                onClick={() => updateActiveTeam((t) => ({ ...t, pokemonIds: [] }))}
                disabled={activeTeam.pokemonIds.length === 0}
                className="min-h-[38px] px-3 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] hover:bg-red-500/10 disabled:opacity-40 text-xs font-medium text-[#5A5966] dark:text-[#A9A8B8] hover:text-red-600 dark:hover:text-red-400 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* 6 Pokémon Slots */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, slotIdx) => {
              const pid = activeTeam.pokemonIds[slotIdx];
              const entry = pid ? indexById.get(pid) : undefined;
              const summary = pid ? summaries.get(pid) : undefined;
              const primaryType = summary?.types?.[0];
              const accent = primaryType ? TYPE_CONFIG[primaryType].color : '#7C3AED';

              if (!pid) {
                return (
                  <button
                    key={`empty-${slotIdx}`}
                    type="button"
                    onClick={() => {
                      setPickerSlotIndex(slotIdx);
                      setPickerQuery('');
                      setPickerLimit(PICKER_PAGE_SIZE);
                    }}
                    className="min-h-[178px] rounded-2xl border border-dashed border-black/[0.14] dark:border-white/[0.18] bg-[#F8F7FB]/70 dark:bg-[#191924]/50 hover:border-[#7C3AED] hover:bg-[#EDE9FE]/40 dark:hover:bg-[#7C3AED]/12 flex flex-col items-center justify-center gap-2 p-3 transition-colors cursor-pointer"
                  >
                    <span className="w-10 h-10 rounded-full bg-white dark:bg-[#232330] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#7C3AED] dark:text-[#C4B5FD]">
                      <Plus className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-semibold text-[#5A5966] dark:text-[#A1A0B0]">
                      Slot {slotIdx + 1}
                    </span>
                  </button>
                );
              }

              return (
                <div
                  key={`${pid}-${slotIdx}`}
                  className="relative flex flex-col items-center p-3 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F8F7FB] dark:bg-[#191924]"
                  style={{
                    backgroundImage: `linear-gradient(180deg, ${accent}16 0%, transparent 65%)`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(slotIdx)}
                    aria-label={`Remove ${entry?.displayName || pid}`}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/85 dark:bg-[#12121A]/85 hover:bg-red-500/15 text-[#5A5966] dark:text-[#A9A8B8] hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectPokemon(pid)}
                    className="w-20 h-20 flex items-center justify-center cursor-pointer"
                  >
                    <PokemonArtwork
                      id={pid}
                      name={entry?.displayName || `Pokémon ${pid}`}
                      style={artworkStyle}
                      className="w-full h-full object-contain hover:scale-105 transition-transform"
                    />
                  </button>

                  <span className="font-mono text-[10px] tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                    {formatPokedexNumber(pid, entry?.baseSpeciesId)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectPokemon(pid)}
                    className="mt-0.5 text-xs font-bold text-[#111116] dark:text-white text-center leading-tight line-clamp-1 hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] cursor-pointer"
                  >
                    {entry?.displayName || summary?.displayName || `#${pid}`}
                  </button>

                  {/* Types */}
                  {summary && (
                    <div className="mt-1.5 flex items-center gap-1">
                      {summary.types.map((t) => (
                        <span
                          key={t}
                          title={TYPE_CONFIG[t].label}
                          className="w-5 h-5 rounded-md flex items-center justify-center text-white"
                          style={{ backgroundColor: TYPE_CONFIG[t].color }}
                        >
                          <TypeSymbol type={t} className="w-3 h-3" />
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Individual Total Power + Swap */}
                  <div className="mt-2 w-full pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                      {summary ? `${summary.baseStatTotal} PWR` : '…'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPickerSlotIndex(slotIdx);
                        setPickerQuery('');
                        setPickerLimit(PICKER_PAGE_SIZE);
                      }}
                      className="text-[#5A5966] dark:text-[#A9A8B8] hover:text-[#7C3AED] dark:hover:text-[#C4B5FD] font-medium cursor-pointer"
                    >
                      Swap
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Team Total Power, Stats & Type Weaknesses / Resistances */}
          {activeTeam.pokemonIds.length > 0 && (
            <div className="pt-5 border-t border-black/[0.07] dark:border-white/[0.08] space-y-6">
              {/* Total Power Summary Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-[#EDE9FE]/65 dark:bg-[#7C3AED]/18">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#5B21B6] dark:text-[#C4B5FD]">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Total team power</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#111116] dark:text-white">
                    {loadingSummaries && teamAnalysis.loadedCount === 0
                      ? '…'
                      : teamAnalysis.totalPower.toLocaleString()}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924]">
                  <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                    Average power
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#111116] dark:text-white">
                    {teamAnalysis.avgPower}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924]">
                  <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                    Weak types
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#DC2626] dark:text-[#FCA5A5]">
                    {teamAnalysis.weaknesses.length}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924]">
                  <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                    Resisted / Immune
                  </div>
                  <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#16A34A] dark:text-[#86EFAC]">
                    {new Set([
                      ...teamAnalysis.resistances.map((r) => r.type),
                      ...teamAnalysis.immunities.map((r) => r.type),
                    ]).size}
                  </div>
                </div>
              </div>

              {/* Combined 6-Stat Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
                {STAT_META.map((st) => {
                  const total = teamAnalysis.statTotals[st.key];
                  const pct = Math.min(100, (total / maxStatCeiling) * 100);
                  return (
                    <div
                      key={st.key}
                      className="grid grid-cols-[68px_52px_1fr] items-center gap-3"
                    >
                      <span className="text-xs font-medium text-[#5A5966] dark:text-[#A9A8B8]">
                        {st.label}
                      </span>
                      <span className="font-mono text-xs font-bold tabular-nums text-right text-[#111116] dark:text-white">
                        {total}
                      </span>
                      <div className="h-2.5 rounded-full bg-[#EFEFF5] dark:bg-[#1E1E2A] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: st.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Uncovered Threats Warning */}
              {teamAnalysis.dangers.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-red-500/8 dark:bg-red-500/12 border border-red-500/20 flex flex-wrap items-center gap-2 text-xs text-[#991B1B] dark:text-[#FECACA]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">Uncovered weaknesses (2+ weak, 0 resist):</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {teamAnalysis.dangers.map((d) => (
                      <span
                        key={d.type}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-white font-semibold"
                        style={{ backgroundColor: TYPE_CONFIG[d.type].color }}
                      >
                        <TypeSymbol type={d.type} className="w-3 h-3" />
                        {TYPE_CONFIG[d.type].label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Weaknesses / Resistances Header + Matrix Toggle */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-[#111116] dark:text-white">
                    Team Weaknesses & Resistances
                  </h2>
                  <div className="inline-flex p-1 rounded-xl bg-[#EFEFF5] dark:bg-[#1B1B26]">
                    <button
                      type="button"
                      onClick={() => setAnalysisMode('summary')}
                      className={`min-h-[30px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        analysisMode === 'summary'
                          ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                          : 'text-[#626170] dark:text-[#9C9BAD]'
                      }`}
                    >
                      Summary
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnalysisMode('matrix')}
                      className={`min-h-[30px] px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        analysisMode === 'matrix'
                          ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                          : 'text-[#626170] dark:text-[#9C9BAD]'
                      }`}
                    >
                      18-Type Matrix
                    </button>
                  </div>
                </div>

                {analysisMode === 'summary' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Weaknesses */}
                    <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Weaknesses ({teamAnalysis.weaknesses.length})</span>
                      </div>
                      {teamAnalysis.weaknesses.length === 0 ? (
                        <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                          No type weaknesses recorded.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {teamAnalysis.weaknesses.map((row) => {
                            const cfg = TYPE_CONFIG[row.type];
                            return (
                              <div
                                key={row.type}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs"
                                style={{
                                  backgroundColor: `${cfg.color}16`,
                                  borderColor: `${cfg.color}40`,
                                }}
                              >
                                <span
                                  className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                  style={{ backgroundColor: cfg.color }}
                                >
                                  <TypeSymbol type={row.type} className="w-3 h-3" />
                                </span>
                                <span className="font-semibold text-[#111116] dark:text-white">
                                  {cfg.label}
                                </span>
                                <span className="font-mono font-bold tabular-nums text-[#B91C1C] dark:text-[#FCA5A5]">
                                  ×{row.weakCount}
                                  {row.quadWeakCount > 0 ? ' (4×)' : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Resistances */}
                    <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] dark:text-[#86EFAC]">
                        <Shield className="w-4 h-4" />
                        <span>Resistances ({teamAnalysis.resistances.length})</span>
                      </div>
                      {teamAnalysis.resistances.length === 0 ? (
                        <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                          No resistances yet — add Pokémon to build coverage.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {teamAnalysis.resistances.map((row) => {
                            const cfg = TYPE_CONFIG[row.type];
                            return (
                              <div
                                key={row.type}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs"
                                style={{
                                  backgroundColor: `${cfg.color}16`,
                                  borderColor: `${cfg.color}40`,
                                }}
                              >
                                <span
                                  className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                  style={{ backgroundColor: cfg.color }}
                                >
                                  <TypeSymbol type={row.type} className="w-3 h-3" />
                                </span>
                                <span className="font-semibold text-[#111116] dark:text-white">
                                  {cfg.label}
                                </span>
                                <span className="font-mono font-bold tabular-nums text-[#15803D] dark:text-[#86EFAC]">
                                  ×{row.resistCount}
                                  {row.quadResistCount > 0 ? ' (¼×)' : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Immunities */}
                    <div className="p-4 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                        <Check className="w-4 h-4" />
                        <span>Immunities ({teamAnalysis.immunities.length})</span>
                      </div>
                      {teamAnalysis.immunities.length === 0 ? (
                        <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                          No 0× immunities on this team.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {teamAnalysis.immunities.map((row) => {
                            const cfg = TYPE_CONFIG[row.type];
                            return (
                              <div
                                key={row.type}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs"
                                style={{
                                  backgroundColor: `${cfg.color}16`,
                                  borderColor: `${cfg.color}40`,
                                }}
                              >
                                <span
                                  className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                  style={{ backgroundColor: cfg.color }}
                                >
                                  <TypeSymbol type={row.type} className="w-3 h-3" />
                                </span>
                                <span className="font-semibold text-[#111116] dark:text-white">
                                  {cfg.label}
                                </span>
                                <span className="font-mono font-bold tabular-nums text-[#6D28D9] dark:text-[#C4B5FD]">
                                  0× · {row.immuneCount}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-black/[0.07] dark:border-white/[0.08]">
                    <table className="w-full text-xs border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-[#F4F3F8] dark:bg-[#1B1B26] border-b border-black/[0.06] dark:border-white/[0.08]">
                          <th className="text-left px-3 py-2.5 font-semibold text-[#4E4D5C] dark:text-[#C5C3D4]">
                            Attack Type
                          </th>
                          {activeTeam.pokemonIds.map((pid, idx) => (
                            <th key={`${pid}-h-${idx}`} className="px-2 py-2 text-center">
                              <div className="w-9 h-9 mx-auto flex items-center justify-center">
                                <PokemonArtwork
                                  id={pid}
                                  name={indexById.get(pid)?.displayName || `#${pid}`}
                                  style={artworkStyle}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            </th>
                          ))}
                          <th className="px-2 py-2.5 text-center font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                            Weak
                          </th>
                          <th className="px-2 py-2.5 text-center font-semibold text-[#15803D] dark:text-[#86EFAC]">
                            Resist
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamAnalysis.coverage.map((row) => {
                          const cfg = TYPE_CONFIG[row.type];
                          return (
                            <tr
                              key={row.type}
                              className="border-b border-black/[0.05] dark:border-white/[0.06] last:border-0"
                            >
                              <td className="px-3 py-2">
                                <span className="inline-flex items-center gap-2 font-semibold text-[#111116] dark:text-white">
                                  <span
                                    className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                    style={{ backgroundColor: cfg.color }}
                                  >
                                    <TypeSymbol type={row.type} className="w-3 h-3" />
                                  </span>
                                  {cfg.label}
                                </span>
                              </td>
                              {row.memberMultipliers.map((m, i) => {
                                let label = '—';
                                let cls = 'text-[#9A99AA] dark:text-[#5F5E70]';
                                if (m === 0) {
                                  label = '0×';
                                  cls = 'font-bold text-[#6D28D9] dark:text-[#C4B5FD] bg-[#EDE9FE]/70 dark:bg-[#7C3AED]/20';
                                } else if (m === 4) {
                                  label = '4×';
                                  cls = 'font-bold text-[#991B1B] dark:text-[#FECACA] bg-red-500/20';
                                } else if (m === 2) {
                                  label = '2×';
                                  cls = 'font-semibold text-[#B91C1C] dark:text-[#FCA5A5] bg-red-500/10';
                                } else if (m === 0.25) {
                                  label = '¼×';
                                  cls = 'font-bold text-[#14532D] dark:text-[#BBF7D0] bg-emerald-500/20';
                                } else if (m === 0.5) {
                                  label = '½×';
                                  cls = 'font-semibold text-[#15803D] dark:text-[#86EFAC] bg-emerald-500/10';
                                }
                                return (
                                  <td
                                    key={i}
                                    className={`px-2 py-2 text-center font-mono tabular-nums ${cls}`}
                                  >
                                    {label}
                                  </td>
                                );
                              })}
                              <td className="px-2 py-2 text-center font-mono font-bold tabular-nums text-[#B91C1C] dark:text-[#FCA5A5]">
                                {row.weakCount || '—'}
                              </td>
                              <td className="px-2 py-2 text-center font-mono font-bold tabular-nums text-[#15803D] dark:text-[#86EFAC]">
                                {row.resistCount + row.immuneCount || '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Two-Slot Team Comparison Panel */}
      <TeamComparePanel
        teams={teams}
        compareSlotIds={compareSlotIds}
        onSetSlot={handleSetCompareSlot}
        onSwapSlots={handleSwapCompareSlots}
        onSwapRosters={(idA, idB) => handleSwapTeams(idA, idB, 'roster')}
        onEditTeam={(id) => {
          setActiveTeamId(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onClearSlots={handleClearCompareSlots}
        summaries={summaries}
        indexById={indexById}
        artworkStyle={artworkStyle}
        onSelectPokemon={onSelectPokemon}
        sectionRef={compareSectionRef}
      />

      {/* Saved Custom Teams Library (Unlimited Capacity) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white">
              Saved Teams ({teams.length.toLocaleString()})
            </h2>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
              Unlimited custom 6-Pokémon teams saved offline on your device.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
              <input
                type="text"
                value={teamQuery}
                onChange={(e) => {
                  setTeamQuery(e.target.value);
                  setVisibleTeamsCount(TEAMS_PAGE_SIZE);
                }}
                placeholder="Search saved teams..."
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] text-xs text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
              {teamQuery && (
                <button
                  type="button"
                  onClick={() => setTeamQuery('')}
                  aria-label="Clear saved team search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A7988] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {teams.length > 1 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[40px] px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6] hover:text-red-600 dark:hover:text-red-400 cursor-pointer whitespace-nowrap"
              >
                Clear All
              </button>
            )}
            {confirmClearAll && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const fresh = createEmptyTeam(1);
                    setTeams([fresh]);
                    setActiveTeamId(fresh.id);
                    setConfirmClearAll(false);
                    flashNotice('Cleared all saved teams');
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[40px] px-2.5 rounded-xl bg-[#EFEFF5] dark:bg-[#1B1B26] text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Switch / Swap Team Banner */}
        {swapSourceTeamId && (() => {
          const sourceTeam = teams.find((t) => t.id === swapSourceTeamId);
          if (!sourceTeam) return null;
          return (
            <div className="p-3.5 rounded-2xl bg-[#EDE9FE]/85 dark:bg-[#7C3AED]/20 border border-[#7C3AED]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#4C1D95] dark:text-[#EDE9FE]">
                <ArrowLeftRight className="w-4 h-4 shrink-0" />
                <span>
                  Switching <strong className="font-bold">"{sourceTeam.name || 'Untitled Team'}"</strong> — pick another team card below:
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setSwapMode('roster')}
                  className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    swapMode === 'roster'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white/80 dark:bg-[#13131B] text-[#5A5966] dark:text-[#CFCDE0]'
                  }`}
                >
                  Swap Pokémon
                </button>
                <button
                  type="button"
                  onClick={() => setSwapMode('order')}
                  className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    swapMode === 'order'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-white/80 dark:bg-[#13131B] text-[#5A5966] dark:text-[#CFCDE0]'
                  }`}
                >
                  Swap Order
                </button>
                <button
                  type="button"
                  onClick={() => setSwapSourceTeamId(null)}
                  className="min-h-[30px] px-2.5 rounded-lg bg-white/80 dark:bg-[#13131B] text-[11px] font-medium text-[#5A5966] dark:text-[#A9A8B8] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredTeams.slice(0, visibleTeamsCount).map((team) => {
            const isActive = team.id === activeTeam?.id;
            const isSwapSource = team.id === swapSourceTeamId;
            const cachedPower = team.pokemonIds.reduce(
              (sum, id) => sum + (summaries.get(id)?.baseStatTotal || 0),
              0
            );
            const allCached =
              team.pokemonIds.length > 0 &&
              team.pokemonIds.every((id) => summaries.has(id));

            return (
              <div
                key={team.id}
                className={`p-4 rounded-2xl border transition-colors flex flex-col gap-3 ${
                  isSwapSource
                    ? 'bg-[#EDE9FE]/80 dark:bg-[#7C3AED]/25 border-[#7C3AED] ring-2 ring-[#7C3AED]/35'
                    : isActive
                    ? 'bg-[#EDE9FE]/55 dark:bg-[#7C3AED]/16 border-[#7C3AED] dark:border-[#A78BFA]'
                    : 'bg-white dark:bg-[#13131B] border-black/[0.08] dark:border-white/[0.1] hover:border-[#7C3AED]/45'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  {renamingTeamId === team.id ? (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <input
                        type="text"
                        autoFocus
                        maxLength={50}
                        value={renamingDraft}
                        onChange={(e) => setRenamingDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitInlineRename();
                          if (e.key === 'Escape') setRenamingTeamId(null);
                        }}
                        className="flex-1 min-w-0 h-8 px-2 rounded-lg bg-[#F4F3F8] dark:bg-[#1B1B26] border border-[#7C3AED] text-xs font-semibold text-[#111116] dark:text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleCommitInlineRename}
                        aria-label="Save team name"
                        className="w-8 h-8 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingTeamId(null)}
                        aria-label="Cancel rename"
                        className="w-8 h-8 rounded-lg hover:bg-black/[0.06] dark:hover:bg-white/[0.08] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTeamId(team.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <h3 className="font-display text-sm font-bold text-[#111116] dark:text-white flex items-center gap-1.5 min-w-0">
                          <span className="truncate">{team.name || 'Untitled Team'}</span>
                          {isActive && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#7C3AED] text-white shrink-0">
                              Active
                            </span>
                          )}
                        </h3>
                        <div className="text-[11px] font-mono tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                          {team.pokemonIds.length}/6 Pokémon
                          {allCached ? ` · ${cachedPower.toLocaleString()} PWR` : ''}
                        </div>
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {teams.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (swapSourceTeamId === team.id) {
                                setSwapSourceTeamId(null);
                              } else if (swapSourceTeamId) {
                                handleSwapTeams(swapSourceTeamId, team.id, swapMode);
                              } else {
                                setSwapSourceTeamId(team.id);
                              }
                            }}
                            title={
                              swapSourceTeamId === team.id
                                ? 'Cancel swap'
                                : swapSourceTeamId
                                ? `Swap with selected team (${swapMode === 'roster' ? 'Pokémon' : 'order'})`
                                : 'Switch / swap with another team'
                            }
                            aria-label={`Switch ${team.name} with another team`}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                              swapSourceTeamId === team.id
                                ? 'bg-[#7C3AED] text-white'
                                : 'hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/20 text-[#5A5966] dark:text-[#A9A8B8] hover:text-[#6D28D9] dark:hover:text-[#C4B5FD]'
                            }`}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingTeamId(team.id);
                            setRenamingDraft(team.name);
                          }}
                          aria-label={`Rename ${team.name}`}
                          className="w-8 h-8 rounded-lg hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/20 flex items-center justify-center text-[#5A5966] dark:text-[#A9A8B8] hover:text-[#6D28D9] dark:hover:text-[#C4B5FD] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateTeam(team)}
                          aria-label={`Duplicate ${team.name}`}
                          className="w-8 h-8 rounded-lg hover:bg-black/[0.06] dark:hover:bg-white/[0.08] flex items-center justify-center text-[#5A5966] dark:text-[#A9A8B8] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeam(team.id)}
                          aria-label={`Delete ${team.name}`}
                          className="w-8 h-8 rounded-lg hover:bg-red-500/12 flex items-center justify-center text-[#5A5966] dark:text-[#A9A8B8] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTeamId(team.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="grid grid-cols-6 gap-1.5 cursor-pointer"
                >
                  {Array.from({ length: 6 }).map((_, idx) => {
                    const pid = team.pokemonIds[idx];
                    return (
                      <div
                        key={idx}
                        className="aspect-square rounded-xl bg-black/[0.03] dark:bg-white/[0.05] flex items-center justify-center p-1"
                      >
                        {pid ? (
                          <PokemonArtwork
                            id={pid}
                            name={indexById.get(pid)?.displayName || `#${pid}`}
                            style={artworkStyle}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className="text-[10px] text-[#B4B3C2] dark:text-[#4E4D5C]">
                            —
                          </span>
                        )}
                      </div>
                    );
                  })}
                </button>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
                  {swapSourceTeamId && swapSourceTeamId !== team.id ? (
                    <button
                      type="button"
                      onClick={() => handleSwapTeams(swapSourceTeamId, team.id, swapMode)}
                      className="w-full min-h-[30px] px-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>
                        {swapMode === 'roster' ? 'Swap Pokémon here' : 'Swap position here'}
                      </span>
                    </button>
                  ) : (
                    <>
                      <span className="text-[11px] font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                        Compare:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const isInA = compareSlotIds[0] === team.id;
                            handleSetCompareSlot(0, isInA ? null : team.id);
                          }}
                          className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            compareSlotIds[0] === team.id
                              ? 'bg-[#7C3AED] text-white'
                              : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#B9B7C9] hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/25 hover:text-[#6D28D9] dark:hover:text-[#C4B5FD]'
                          }`}
                        >
                          {compareSlotIds[0] === team.id ? '✓ Team A' : 'Team A'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const isInB = compareSlotIds[1] === team.id;
                            handleSetCompareSlot(1, isInB ? null : team.id);
                          }}
                          className={`min-h-[28px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            compareSlotIds[1] === team.id
                              ? 'bg-[#0284C7] text-white'
                              : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#B9B7C9] hover:bg-[#E0F2FE] dark:hover:bg-[#0284C7]/25 hover:text-[#0369A1] dark:hover:text-[#7DD3FC]'
                          }`}
                        >
                          {compareSlotIds[1] === team.id ? '✓ Team B' : 'Team B'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {visibleTeamsCount < filteredTeams.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleTeamsCount((c) => c + TEAMS_PAGE_SIZE)}
              className="min-h-[44px] px-6 rounded-full bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] hover:border-[#7C3AED] text-sm font-medium text-[#111116] dark:text-white cursor-pointer"
            >
              Show more teams ({Math.min(visibleTeamsCount, filteredTeams.length)} / {filteredTeams.length})
            </button>
          </div>
        )}
      </section>

      {/* Pokémon Picker Modal */}
      {pickerSlotIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Choose Pokémon for team slot"
          onClick={() => setPickerSlotIndex(null)}
        >
          <div
            className="w-full sm:max-w-3xl max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 p-5 border-b border-black/[0.06] dark:border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white">
                  Select Pokémon · Slot {pickerSlotIndex + 1}
                </h2>
                <button
                  type="button"
                  onClick={() => setPickerSlotIndex(null)}
                  aria-label="Close picker"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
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
                  onChange={(e) => {
                    setPickerQuery(e.target.value);
                    setPickerLimit(PICKER_PAGE_SIZE);
                  }}
                  placeholder="Search by name, Dex number, Mega, or Gigantamax..."
                  className="w-full h-11 pl-10 pr-9 rounded-2xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
                />
                {pickerQuery && (
                  <button
                    type="button"
                    onClick={() => setPickerQuery('')}
                    aria-label="Clear picker search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7988] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'all', label: 'All Forms' },
                    { id: 'mega', label: 'Mega & Primal' },
                    { id: 'gmax', label: 'Gigantamax' },
                    { id: 'regional', label: 'Regional' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setPickerFilter(f.id);
                      setPickerLimit(PICKER_PAGE_SIZE);
                    }}
                    className={`min-h-[34px] px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      pickerFilter === f.id
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#A1A0B0]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {pickerList.slice(0, pickerLimit).map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handlePickPokemon(entry.id)}
                    className="group flex flex-col items-center p-2.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#191924] border border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED] hover:bg-[#EDE9FE]/55 dark:hover:bg-[#7C3AED]/16 transition-all cursor-pointer"
                  >
                    <div className="w-14 h-14 flex items-center justify-center">
                      <PokemonArtwork
                        id={entry.id}
                        name={entry.displayName}
                        style={artworkStyle}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="mt-1 font-mono text-[10px] tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                      {formatPokedexNumber(entry.id, entry.baseSpeciesId)}
                    </span>
                    <span className="text-xs font-semibold text-[#111116] dark:text-white text-center leading-tight line-clamp-2">
                      {entry.displayName}
                    </span>
                  </button>
                ))}
              </div>

              {pickerLimit < pickerList.length && (
                <div className="flex justify-center pt-5">
                  <button
                    type="button"
                    onClick={() => setPickerLimit((l) => l + PICKER_PAGE_SIZE)}
                    className="min-h-[42px] px-5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
                  >
                    Show more ({Math.min(pickerLimit, pickerList.length)} / {pickerList.length})
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Create Custom Team Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Create custom team"
          onClick={() => setCreateModalOpen(false)}
        >
          <form
            onSubmit={handleConfirmCreateTeam}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl p-6 space-y-5 animate-sheet-up sm:animate-modal-pop"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white">
                Create Custom Team
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                aria-label="Close"
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.08] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="new-team-name-input"
                className="text-xs font-semibold text-[#5A5966] dark:text-[#A9A8B8]"
              >
                Team name
              </label>
              <input
                id="new-team-name-input"
                type="text"
                autoFocus
                maxLength={50}
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="e.g. Kanto Dream Team"
                className="w-full h-11 px-3.5 rounded-2xl bg-[#F4F3F8] dark:bg-[#1B1B26] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
                Quick presets
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Kanto League',
                  'Mega Squad',
                  'Champion Team',
                  'Competitive',
                  'Gigantamax Crew',
                  'Shiny Hunters',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setNewTeamName(preset)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] hover:bg-[#EDE9FE] dark:hover:bg-[#7C3AED]/25 text-xs font-medium text-[#3F3E4D] dark:text-[#D5D3E2] cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="min-h-[42px] px-4 rounded-full bg-[#F4F3F8] dark:bg-[#1B1B26] text-xs font-semibold text-[#5A5966] dark:text-[#CFCDE0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-semibold cursor-pointer"
              >
                Create Team
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Switch Active Team Modal */}
      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Switch active team"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[82dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl overflow-hidden animate-sheet-up sm:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 p-5 border-b border-black/[0.06] dark:border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#111116] dark:text-white">
                    Switch Active Team
                  </h2>
                  <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
                    Jump straight to editing any team, or swap Pokémon lineups with your current team.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSwitchModalOpen(false)}
                  aria-label="Close switch team dialog"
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
                  value={switchQuery}
                  onChange={(e) => setSwitchQuery(e.target.value)}
                  placeholder="Search team name or Pokémon..."
                  className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
                />
                {switchQuery && (
                  <button
                    type="button"
                    onClick={() => setSwitchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7988] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-[#6E6D7A] dark:text-[#9695A6]">Swap button action:</span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F4F3F8] dark:bg-[#1B1B26]">
                  <button
                    type="button"
                    onClick={() => setSwapMode('roster')}
                    className={`min-h-[28px] px-2.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                      swapMode === 'roster'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[#5A5966] dark:text-[#CFCDE0]'
                    }`}
                  >
                    Swap Pokémon
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwapMode('order')}
                    className={`min-h-[28px] px-2.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                      swapMode === 'order'
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[#5A5966] dark:text-[#CFCDE0]'
                    }`}
                  >
                    Swap Order
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {teams
                .filter((t) => {
                  const q = switchQuery.trim().toLowerCase();
                  if (!q) return true;
                  if (t.name.toLowerCase().includes(q)) return true;
                  return t.pokemonIds.some((id) =>
                    (indexById.get(id)?.displayName || '').toLowerCase().includes(q)
                  );
                })
                .slice(0, 100)
                .map((team) => {
                  const isActive = team.id === activeTeam?.id;
                  const allCached =
                    team.pokemonIds.length > 0 &&
                    team.pokemonIds.every((id) => summaries.has(id));
                  const cachedPwr = team.pokemonIds.reduce(
                    (sum, id) => sum + (summaries.get(id)?.baseStatTotal || 0),
                    0
                  );
                  return (
                    <div
                      key={team.id}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                        isActive
                          ? 'bg-[#EDE9FE]/55 dark:bg-[#7C3AED]/16 border-[#7C3AED] dark:border-[#A78BFA]'
                          : 'bg-[#F8F7FB] dark:bg-[#191924] border-black/[0.05] dark:border-white/[0.08]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTeamId(team.id);
                          setSwitchModalOpen(false);
                          flashNotice(`Switched to "${team.name || 'Untitled Team'}"`);
                        }}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-bold text-[#111116] dark:text-white truncate">
                            {team.name || 'Untitled Team'}
                            {isActive ? ' (Active)' : ''}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                            {team.pokemonIds.length}/6 Pokémon
                            {allCached ? ` · ${cachedPwr.toLocaleString()} PWR` : ''}
                          </div>
                        </div>
                        <div className="hidden sm:flex items-center -space-x-2 shrink-0">
                          {team.pokemonIds.slice(0, 6).map((pid, idx) => (
                            <div
                              key={`${pid}-${idx}`}
                              className="w-7 h-7 rounded-full bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.12] flex items-center justify-center p-0.5"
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

                      {activeTeam && !isActive && (
                        <button
                          type="button"
                          onClick={() => {
                            handleSwapTeams(activeTeam.id, team.id, swapMode);
                            setSwitchModalOpen(false);
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg bg-[#EDE9FE] dark:bg-[#7C3AED]/25 hover:bg-[#DDD6FE] dark:hover:bg-[#7C3AED]/35 text-[#5B21B6] dark:text-[#DDD6FE] text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>{swapMode === 'roster' ? 'Swap Pokémon' : 'Swap Order'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
