import React, { useEffect, useState } from 'react';
import { getTrainerPortraits, isPixelSprite } from '../data/trainerPortraits';

interface TrainerPortraitProps {
  id: string;
  name: string;
  accentColor?: string;
  fallbackIcon: React.ReactNode;
}

const SingleSprite: React.FC<{
  src: string;
  alt: string;
  accentColor: string;
  fallbackIcon: React.ReactNode;
  compact?: boolean;
}> = ({ src, alt, accentColor, fallbackIcon, compact = false }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const sizeCls = compact ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-16 h-16 sm:w-20 sm:h-20';

  if (failed) {
    return (
      <span
        className={`${sizeCls} rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xs`}
        style={{ backgroundColor: accentColor }}
      >
        {fallbackIcon}
      </span>
    );
  }

  const pixel = isPixelSprite(src);

  return (
    <span
      className={`${sizeCls} rounded-2xl flex ${pixel ? 'items-end' : 'items-center'} justify-center overflow-hidden shrink-0 border`}
      style={{
        backgroundColor: `${accentColor}16`,
        borderColor: `${accentColor}38`,
      }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={
          pixel
            ? 'w-full h-full object-contain object-bottom p-1'
            : 'w-full h-full object-cover object-top'
        }
        style={pixel ? { imageRendering: 'pixelated' } : undefined}
      />
    </span>
  );
};

export const TrainerPortrait: React.FC<TrainerPortraitProps> = ({
  id,
  name,
  accentColor = '#7C3AED',
  fallbackIcon,
}) => {
  const urls = getTrainerPortraits(id);

  if (urls.length === 0) {
    return (
      <span
        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xs"
        style={{ backgroundColor: accentColor }}
      >
        {fallbackIcon}
      </span>
    );
  }

  if (urls.length === 1) {
    return (
      <SingleSprite
        src={urls[0]}
        alt={`${name} portrait`}
        accentColor={accentColor}
        fallbackIcon={fallbackIcon}
      />
    );
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap shrink-0 max-w-[164px] sm:max-w-none">
      {urls.map((url, idx) => (
        <SingleSprite
          key={url}
          src={url}
          alt={`${name} portrait ${idx + 1}`}
          accentColor={accentColor}
          fallbackIcon={fallbackIcon}
          compact
        />
      ))}
    </div>
  );
};
