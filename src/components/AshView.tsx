import React, { useMemo, useState } from 'react';
import { Award, RotateCcw, Search, X, Zap } from 'lucide-react';
import { ASH_GENERATIONS_DATA } from '../data/ashData';
import { ArtworkStyle, AshPokemonSlot } from '../types/pokemon';
import { PokemonArtwork } from './PokemonArtwork';
import { TrainerPortrait } from './TrainerPortrait';

interface AshViewProps {
  artworkStyle: ArtworkStyle;
  onSelectPokemon: (id: number) => void;
}

const AshSlotCard: React.FC<{
  slot: AshPokemonSlot;
  artworkStyle: ArtworkStyle;
  onSelect: (id: number) => void;
  variant: 'owned' | 'used';
}> = ({ slot, artworkStyle, onSelect, variant }) => (
  <button
    type="button"
    onClick={() => onSelect(slot.id)}
    className={`group flex flex-col items-center p-3 rounded-2xl border text-center transition-all cursor-pointer ${
      variant === 'owned'
        ? 'bg-[#F8F7FB] dark:bg-[#191924] border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED]/60 hover:bg-[#EDE9FE]/55 dark:hover:bg-[#7C3AED]/15'
        : 'bg-[#F3F2F8]/80 dark:bg-[#161620] border-dashed border-[#7C3AED]/28 dark:border-[#A78BFA]/28 hover:border-[#7C3AED]/65'
    }`}
  >
    <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] flex items-center justify-center">
      <PokemonArtwork
        id={slot.id}
        name={slot.name}
        style={artworkStyle}
        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-150"
      />
    </div>
    <span className="mt-1.5 text-xs font-semibold text-[#111116] dark:text-white leading-tight line-clamp-2">
      {slot.name}
    </span>
    {slot.note && (
      <span className="mt-0.5 text-[10px] font-medium text-[#5A5966] dark:text-[#A9A8B8] leading-tight line-clamp-1">
        {slot.note}
      </span>
    )}
    {slot.status && (
      <span className="mt-0.5 text-[10px] font-semibold text-[#7C3AED] dark:text-[#C4B5FD] leading-tight line-clamp-1">
        {slot.status}
      </span>
    )}
  </button>
);

export const AshView: React.FC<AshViewProps> = ({
  artworkStyle,
  onSelectPokemon,
}) => {
  const [selectedEraId, setSelectedEraId] = useState<string>('all');
  const [query, setQuery] = useState('');

  const filteredEras = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASH_GENERATIONS_DATA.filter((era) => {
      if (selectedEraId !== 'all' && era.id !== selectedEraId) return false;
      if (!q) return true;
      return (
        era.eraTitle.toLowerCase().includes(q) ||
        era.region.toLowerCase().includes(q) ||
        era.generation.toLowerCase().includes(q) ||
        era.ownedInGen.some((p) => p.name.toLowerCase().includes(q)) ||
        era.usedFromEarlier.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [selectedEraId, query]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
          <Zap className="w-4 h-4" />
          <span>World Champion Chronology</span>
        </div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
          Ash’s Pokémon Across Generations
        </h1>
        <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
          Every Pokémon Ash Ketchum caught or owned in each generation — plus every returning partner brought back and used during that generation’s battles and Leagues.
        </p>
      </div>

      {/* Search + Era Tabs */}
      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search era, region, or Pokémon (e.g. Charizard, Greninja, Lucario)..."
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
            onClick={() => setSelectedEraId('all')}
            className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedEraId === 'all'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-white dark:bg-[#13131B] text-[#5A5966] dark:text-[#A1A0B0] border border-black/[0.07] dark:border-white/[0.08]'
            }`}
          >
            All Eras
          </button>
          {ASH_GENERATIONS_DATA.map((era) => {
            const active = selectedEraId === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => setSelectedEraId(era.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white dark:bg-[#13131B] text-[#5A5966] dark:text-[#A1A0B0] border border-black/[0.07] dark:border-white/[0.08]'
                }`}
              >
                {era.region.split(' ')[0]} · {era.generation.replace('Generation ', 'Gen ')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Era Sections */}
      {filteredEras.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#6E6D7A] dark:text-[#9695A6]">
          No eras or Pokémon match your search.
        </div>
      ) : (
        <div className="space-y-6">
          {filteredEras.map((era) => (
            <section
              key={era.id}
              className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center items-start gap-3.5 sm:gap-4">
                  <TrainerPortrait
                    id={era.id}
                    name={`Ash (${era.region})`}
                    accentColor="#7C3AED"
                    fallbackIcon={<Zap className="w-7 h-7" />}
                  />
                  <div>
                    <div className="text-xs font-semibold text-[#7C3AED] dark:text-[#C4B5FD]">
                      {era.generation} · {era.region} · {era.seasons}
                    </div>
                    <h2 className="mt-0.5 font-display text-2xl font-bold text-[#111116] dark:text-white">
                      {era.eraTitle}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#4E4D5C] dark:text-[#C5C3D4] max-w-3xl leading-relaxed">
                      {era.summary}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#6E6D7A] dark:text-[#9695A6]">
                  <Award className="w-4 h-4 text-[#7C3AED] dark:text-[#C4B5FD]" />
                  <span>
                    {era.ownedInGen.length} owned · {era.usedFromEarlier.length} returned
                  </span>
                </div>
              </div>

              {/* Owned / Caught in this Generation */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6]">
                  Caught & owned in {era.region} ({era.ownedInGen.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {era.ownedInGen.map((slot, idx) => (
                    <AshSlotCard
                      key={`${era.id}-own-${slot.id}-${idx}`}
                      slot={slot}
                      artworkStyle={artworkStyle}
                      onSelect={onSelectPokemon}
                      variant="owned"
                    />
                  ))}
                </div>
              </div>

              {/* Returning Pokémon Used in this Generation */}
              {era.usedFromEarlier.length > 0 && (
                <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6]">
                    <RotateCcw className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" />
                    <span>
                      Used in this generation from earlier journeys ({era.usedFromEarlier.length})
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {era.usedFromEarlier.map((slot, idx) => (
                      <AshSlotCard
                        key={`${era.id}-use-${slot.id}-${idx}`}
                        slot={slot}
                        artworkStyle={artworkStyle}
                        onSelect={onSelectPokemon}
                        variant="used"
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
