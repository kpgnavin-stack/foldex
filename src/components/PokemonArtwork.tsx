import React, { useEffect, useState } from 'react';
import { getArtworkUrl, getFallbackArtworkUrl } from '../data/pokemonConstants';
import { ArtworkStyle } from '../types/pokemon';

interface PokemonArtworkProps {
  id: number;
  name: string;
  style?: ArtworkStyle;
  shiny?: boolean;
  className?: string;
  eager?: boolean;
}

export const PokemonArtwork: React.FC<PokemonArtworkProps> = ({
  id,
  name,
  style = 'official',
  shiny = false,
  className = 'w-full h-full object-contain',
  eager = false,
}) => {
  const primarySrc = getArtworkUrl(id, style, shiny);
  const fallbackSrc = getFallbackArtworkUrl(id);
  const [src, setSrc] = useState(primarySrc);
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>('primary');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSrc(primarySrc);
    setStage('primary');
    setLoaded(false);
  }, [primarySrc]);

  if (stage === 'empty') {
    return (
      <div
        className={`flex items-center justify-center ${className}`}
        aria-label={`${name} artwork unavailable`}
      >
        <svg
          viewBox="0 0 80 80"
          className="w-1/2 h-1/2 text-[#7C3AED]/30 dark:text-[#A78BFA]/30"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="4" />
          <line x1="8" y1="40" x2="72" y2="40" stroke="currentColor" strokeWidth="4" />
          <circle
            cx="40"
            cy="40"
            r="10"
            className="fill-[#F8F7FB] dark:fill-[#14141B]"
            stroke="currentColor"
            strokeWidth="4"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (stage === 'primary' && src !== fallbackSrc) {
          setStage('fallback');
          setSrc(fallbackSrc);
        } else {
          setStage('empty');
        }
      }}
      className={`${className} transition-opacity duration-200 select-none ${
        loaded ? 'opacity-100' : 'opacity-0'
      }`}
      draggable={false}
    />
  );
};
