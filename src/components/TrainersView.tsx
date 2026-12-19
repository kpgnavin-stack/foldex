import React, { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Search,
  Shield,
  Skull,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { TYPE_CONFIG } from '../data/pokemonConstants';
import { GYM_LEADERS_DATA } from '../data/gymLeadersData';
import {
  CHAMPIONS_DATA,
  COMPANIONS_DATA,
  RIVALS_DATA,
  VILLAINS_DATA,
} from '../data/trainersRosterData';
import {
  ArtworkStyle,
  TrainerEntry,
  TrainerPokemonSlot,
  TrainerRoleCategory,
} from '../types/pokemon';
import { PokemonArtwork } from './PokemonArtwork';
import { TypeSymbol } from './TypeSymbol';
import { TrainerPortrait } from './TrainerPortrait';

interface TrainersViewProps {
  category: TrainerRoleCategory;
  artworkStyle: ArtworkStyle;
  onSelectPokemon: (id: number) => void;
}

const CATEGORY_META: Record<
  TrainerRoleCategory,
  {
    title: string;
    eyebrow: string;
    description: string;
    icon: React.FC<{ className?: string }>;
    data: TrainerEntry[];
  }
> = {
  'gym-leaders': {
    title: 'Gym Leaders',
    eyebrow: 'All Regions · Gen I–IX & Orange Islands',
    description:
      'Every major Gym Leader, Island Kahuna, and Orange Crew Leader with their main battle team plus rematch, anime, and other Pokémon they owned.',
    icon: Shield,
    data: GYM_LEADERS_DATA,
  },
  champions: {
    title: 'Champions',
    eyebrow: 'Pokémon League Royalty',
    description:
      'Regional Champions from Red and Blue through Cynthia, Leon, and Geeta — including title-defense, Mega, G-Max, and other Pokémon owned.',
    icon: Crown,
    data: CHAMPIONS_DATA,
  },
  villains: {
    title: 'Villains',
    eyebrow: 'Evil Team Bosses & Icons',
    description:
      'Team Rocket, Magma, Aqua, Galactic, Plasma, Flare, Skull, Aether, Macro Cosmos, Volo, and Area Zero bosses with their full rosters.',
    icon: Skull,
    data: VILLAINS_DATA,
  },
  rivals: {
    title: 'Rivals',
    eyebrow: 'Main & DLC Challengers',
    description:
      'Iconic rivals across every generation showing their primary teams alongside alternate starter, rematch, and anime Pokémon owned.',
    icon: Swords,
    data: RIVALS_DATA,
  },
  companions: {
    title: 'Companions',
    eyebrow: 'Anime Traveling Partners',
    description:
      'Beloved companions from Brock and Misty through Serena, Lillie, Goh, and the Rising Volt Tacklers with their teams and other Pokémon owned.',
    icon: Users,
    data: COMPANIONS_DATA,
  },
};

const PokemonSlotButton: React.FC<{
  slot: TrainerPokemonSlot;
  artworkStyle: ArtworkStyle;
  onSelect: (id: number) => void;
  subtle?: boolean;
}> = ({ slot, artworkStyle, onSelect, subtle = false }) => (
  <button
    type="button"
    onClick={() => onSelect(slot.id)}
    className={`group flex flex-col items-center p-2.5 rounded-2xl border transition-all text-center cursor-pointer ${
      subtle
        ? 'bg-[#F8F7FB]/80 dark:bg-[#191924]/70 border-black/[0.05] dark:border-white/[0.06] hover:border-[#7C3AED]/45'
        : 'bg-[#F8F7FB] dark:bg-[#191924] border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED]/60 hover:bg-[#EDE9FE]/55 dark:hover:bg-[#7C3AED]/15'
    }`}
  >
    <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
      <PokemonArtwork
        id={slot.id}
        name={slot.name}
        style={artworkStyle}
        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-150"
      />
    </div>
    <span className="mt-1 text-xs font-semibold text-[#111116] dark:text-white leading-tight line-clamp-2">
      {slot.name}
    </span>
    {slot.note && (
      <span className="mt-0.5 text-[10px] font-medium text-[#7C3AED] dark:text-[#C4B5FD] leading-tight line-clamp-1">
        {slot.note}
      </span>
    )}
  </button>
);

export const TrainersView: React.FC<TrainersViewProps> = ({
  category,
  artworkStyle,
  onSelectPokemon,
}) => {
  const meta = CATEGORY_META[category];
  const Icon = meta.icon;

  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setSelectedRegion('All');
    setQuery('');
  }, [category]);

  const regions = useMemo(() => {
    const unique = Array.from(new Set(meta.data.map((t) => t.region)));
    return ['All', ...unique];
  }, [meta.data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return meta.data.filter((trainer) => {
      if (selectedRegion !== 'All' && trainer.region !== selectedRegion) return false;
      if (!q) return true;
      const inMeta =
        trainer.name.toLowerCase().includes(q) ||
        trainer.title.toLowerCase().includes(q) ||
        (trainer.organization || '').toLowerCase().includes(q) ||
        (trainer.badgeOrMotif || '').toLowerCase().includes(q) ||
        trainer.region.toLowerCase().includes(q);
      const inPokemon =
        trainer.team.some((p) => p.name.toLowerCase().includes(q)) ||
        trainer.otherOwned.some((p) => p.name.toLowerCase().includes(q));
      return inMeta || inPokemon;
    });
  }, [meta.data, selectedRegion, query]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
          <Icon className="w-4 h-4" />
          <span>{meta.eyebrow}</span>
        </div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
          {meta.title}
        </h1>
        <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
          {meta.description}
        </p>
      </div>

      {/* Search + Region Filter */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${meta.title.toLowerCase()} or Pokémon name...`}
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
          {regions.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white dark:bg-[#13131B] text-[#5A5966] dark:text-[#A1A0B0] border border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/45'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Count */}
      <div className="text-xs font-medium text-[#6E6D7A] dark:text-[#9695A6]">
        Showing {filtered.length} {filtered.length === 1 ? 'trainer' : 'trainers'} · tap any Pokémon for full Pokédex details
      </div>

      {/* Roster Cards */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#6E6D7A] dark:text-[#9695A6]">
          No trainers match your current filter.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((trainer) => {
            const typeCfg =
              trainer.specialtyType && trainer.specialtyType !== 'multi'
                ? TYPE_CONFIG[trainer.specialtyType]
                : null;

            return (
              <article
                key={trainer.id}
                className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-5"
              >
                {/* Trainer Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-center items-start gap-3.5 sm:gap-4">
                    <TrainerPortrait
                      id={trainer.id}
                      name={trainer.name}
                      accentColor={typeCfg ? typeCfg.color : '#7C3AED'}
                      fallbackIcon={
                        typeCfg && trainer.specialtyType && trainer.specialtyType !== 'multi' ? (
                          <TypeSymbol type={trainer.specialtyType} className="w-7 h-7" />
                        ) : (
                          <Icon className="w-7 h-7" />
                        )
                      }
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white leading-tight">
                          {trainer.name}
                        </h2>
                        {typeCfg && trainer.specialtyType && trainer.specialtyType !== 'multi' && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg text-white"
                            style={{ backgroundColor: typeCfg.color }}
                          >
                            <TypeSymbol type={trainer.specialtyType} className="w-3 h-3" />
                            {typeCfg.label}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#5A5966] dark:text-[#A9A8B8]">
                        {trainer.title}
                        {' · '}
                        {trainer.region} ({trainer.generation})
                        {trainer.badgeOrMotif ? ` · ${trainer.badgeOrMotif}` : ''}
                        {trainer.organization ? ` · ${trainer.organization}` : ''}
                      </div>
                      <p className="mt-1.5 text-sm text-[#3F3E4D] dark:text-[#CFCDE0] max-w-2xl">
                        {trainer.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Battle Team */}
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6]">
                    Battle team ({trainer.team.length})
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {trainer.team.map((slot, idx) => (
                      <PokemonSlotButton
                        key={`${trainer.id}-t-${slot.id}-${idx}`}
                        slot={slot}
                        artworkStyle={artworkStyle}
                        onSelect={onSelectPokemon}
                      />
                    ))}
                  </div>
                </div>

                {/* Other Pokémon Owned */}
                {trainer.otherOwned.length > 0 && (
                  <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
                    <div className="text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6]">
                      Other Pokémon owned ({trainer.otherOwned.length})
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2">
                      {trainer.otherOwned.map((slot, idx) => (
                        <PokemonSlotButton
                          key={`${trainer.id}-o-${slot.id}-${idx}`}
                          slot={slot}
                          artworkStyle={artworkStyle}
                          onSelect={onSelectPokemon}
                          subtle
                        />
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
