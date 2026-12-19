import React from 'react';
import { Search, X } from 'lucide-react';
import {
  ALL_TYPES,
  CATEGORY_OPTIONS,
  TYPE_CONFIG,
} from '../data/pokemonConstants';
import { PokemonCategory, PokemonTypeName } from '../types/pokemon';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search Pokémon by name or #number',
  className = '',
}) => {
  return (
    <div className={`relative ${className}`}>
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#7A7988] dark:text-[#8E8D9E] pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search Pokémon"
        className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white dark:bg-[#13131A] border border-black/[0.08] dark:border-white/[0.1] text-[15px] text-[#111116] dark:text-white placeholder:text-[#848394] dark:placeholder:text-[#747385] focus:outline-none focus:border-[#7C3AED] dark:focus:border-[#A78BFA] focus:ring-3 focus:ring-[#7C3AED]/15 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#7A7988] dark:text-[#8E8D9E] hover:text-[#111116] dark:hover:text-white hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

interface CategoryBarProps {
  activeCategory: PokemonCategory;
  onChange: (category: PokemonCategory) => void;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  activeCategory,
  onChange,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Pokémon categories"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
    >
      {CATEGORY_OPTIONS.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(cat.id)}
            className={`min-h-[40px] px-4 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              active
                ? 'bg-[#111116] text-white dark:bg-[#7C3AED] dark:text-white'
                : 'bg-white dark:bg-[#13131A] text-[#4E4D5C] dark:text-[#B1B0C0] border border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/40 dark:hover:border-[#A78BFA]/40 hover:text-[#111116] dark:hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
};

interface TypeFilterStripProps {
  selectedType: PokemonTypeName | 'all';
  onChange: (type: PokemonTypeName | 'all') => void;
}

export const TypeFilterStrip: React.FC<TypeFilterStripProps> = ({
  selectedType,
  onChange,
}) => {
  return (
    <div
      aria-label="Filter by Pokémon type"
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
    >
      <button
        type="button"
        onClick={() => onChange('all')}
        className={`min-h-[36px] px-3.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
          selectedType === 'all'
            ? 'bg-[#EDE9FE] text-[#5B21B6] dark:bg-[#7C3AED]/25 dark:text-[#DDD6FE]'
            : 'text-[#626170] dark:text-[#9897A8] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-[#111116] dark:hover:text-white'
        }`}
      >
        All types
      </button>
      {ALL_TYPES.map((type) => {
        const cfg = TYPE_CONFIG[type];
        const active = selectedType === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => onChange(active ? 'all' : type)}
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
              active
                ? 'text-[#111116] dark:text-white ring-1 ring-inset'
                : 'text-[#5A5966] dark:text-[#9E9DAE] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-[#111116] dark:hover:text-white'
            }`}
            style={
              active
                ? {
                    backgroundColor: `${cfg.color}20`,
                    borderColor: cfg.color,
                    boxShadow: `inset 0 0 0 1px ${cfg.color}88`,
                  }
                : undefined
            }
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: cfg.color }}
              aria-hidden="true"
            />
            {cfg.label}
          </button>
        );
      })}
    </div>
  );
};
