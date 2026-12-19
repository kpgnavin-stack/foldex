import React from 'react';
import { TYPE_CONFIG } from '../data/pokemonConstants';
import { PokemonTypeName } from '../types/pokemon';

interface TypeLabelProps {
  type: PokemonTypeName;
  size?: 'sm' | 'md';
}

/**
 * Clean, minimal Material 3 static type label with a subtle color dot
 * and legible unboxed text—avoiding cluttered pill sandwiches.
 */
export const TypeLabel: React.FC<TypeLabelProps> = ({ type, size = 'sm' }) => {
  const cfg = TYPE_CONFIG[type];
  if (!cfg) return null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap shrink-0 ${
        size === 'md' ? 'text-[13px]' : 'text-xs'
      } text-[#2D2C38] dark:text-[#E2E0EC]`}
    >
      <span
        className={`rounded-full shrink-0 ${size === 'md' ? 'w-2 h-2' : 'w-1.5 h-1.5'}`}
        style={{ backgroundColor: cfg.color }}
        aria-hidden="true"
      />
      {cfg.label}
    </span>
  );
};
