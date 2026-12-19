import React, { useEffect, useState } from 'react';
import {
  Check,
  Database,
  Download,
  Loader2,
  Monitor,
  Moon,
  Sun,
  Trash2,
} from 'lucide-react';
import { LEGENDARY_IDS, MYTHICAL_IDS, STARTER_IDS } from '../data/pokemonConstants';
import {
  AppSettings,
  ArtworkStyle,
  CacheStats,
  ThemeMode,
  UnitSystem,
} from '../types/pokemon';
import { cacheStore } from '../services/cache';
import { precacheStarterPack } from '../services/pokeapi';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  favoritesCount: number;
  specialFormIds: number[];
  onClearFavorites: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  favoritesCount,
  specialFormIds,
  onClearFavorites,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null);
  const [cachingProgress, setCachingProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [cacheClearedNotice, setCacheClearedNotice] = useState(false);
  const [confirmClearFavs, setConfirmClearFavs] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const refreshStats = () => {
    cacheStore.getStats().then(setCacheStats).catch(() => {});
  };

  useEffect(() => {
    refreshStats();
  }, []);

  const handlePrecacheEssentials = async () => {
    if (cachingProgress) return;
    const essentialIds = Array.from(
      new Set([
        ...Array.from(STARTER_IDS),
        ...Array.from(LEGENDARY_IDS),
        ...Array.from(MYTHICAL_IDS),
        ...specialFormIds,
      ])
    ).sort((a, b) => a - b);

    setCacheClearedNotice(false);
    setCachingProgress({ done: 0, total: essentialIds.length });
    try {
      await precacheStarterPack(essentialIds, (done, total) => {
        setCachingProgress({ done, total });
      });
    } finally {
      setCachingProgress(null);
      refreshStats();
    }
  };

  const handleClearCache = async () => {
    await cacheStore.clearAll();
    setCacheClearedNotice(true);
    refreshStats();
    setTimeout(() => setCacheClearedNotice(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-8 animate-fade-slide-up">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#111116] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-[15px] text-[#5F5E6D] dark:text-[#9D9CAE]">
          Customize appearance, units, artwork style, and offline storage.
        </p>
      </div>

      {/* Appearance */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07] space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-[#111116] dark:text-white">
            Appearance
          </h2>
          <p className="text-sm text-[#626170] dark:text-[#9897A8] mt-0.5">
            Switch between light, dark, or match your device theme.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Theme mode"
          className="grid grid-cols-3 gap-2.5"
        >
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as Array<{ id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }>
          ).map((opt) => {
            const Icon = opt.icon;
            const active = settings.themeMode === opt.id;
            return (
              <button
                key={opt.id}
                role="radio"
                type="button"
                aria-checked={active}
                onClick={() => onUpdateSettings({ themeMode: opt.id })}
                className={`min-h-[56px] flex flex-col sm:flex-row items-center justify-center gap-2 rounded-2xl border text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#EDE9FE] dark:bg-[#7C3AED]/25 border-[#7C3AED] dark:border-[#A78BFA] text-[#5B21B6] dark:text-[#DDD6FE]'
                    : 'bg-[#F8F7FB] dark:bg-[#1A1A24] border-transparent text-[#4E4D5C] dark:text-[#A9A8B8] hover:border-black/[0.12] dark:hover:border-white/[0.14]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Artwork style */}
        <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111116] dark:text-white">
              Artwork style
            </h3>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mt-0.5">
              Choose the Pokémon illustration style used on cards and details.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'official', label: 'Official Art' },
                { id: 'home', label: '3D Home' },
                { id: 'sprite', label: 'Classic Sprite' },
              ] as Array<{ id: ArtworkStyle; label: string }>
            ).map((opt) => {
              const active = settings.artworkStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ artworkStyle: opt.id })}
                  className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111116] text-white dark:bg-[#7C3AED] dark:text-white'
                      : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#4E4D5C] dark:text-[#A9A8B8] hover:text-[#111116] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Measurement Units */}
        <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111116] dark:text-white">
              Measurement units
            </h3>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mt-0.5">
              Display height and weight in metric or imperial units.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] self-start sm:self-auto">
            {(
              [
                { id: 'metric', label: 'Metric (m, kg)' },
                { id: 'imperial', label: 'Imperial (ft, lbs)' },
              ] as Array<{ id: UnitSystem; label: string }>
            ).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onUpdateSettings({ units: u.id })}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  settings.units === u.id
                    ? 'bg-white dark:bg-[#2A2A38] text-[#111116] dark:text-white shadow-xs'
                    : 'text-[#626170] dark:text-[#9C9BAD]'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Install App (PWA) */}
      {!isInstalled && (isInstallable || isIOS) && (
        <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#111116] dark:text-white">
              Install Goldex Pokédex
            </h2>
            <p className="text-sm text-[#626170] dark:text-[#9897A8] mt-0.5">
              Add to your home screen for full-screen Android navigation and faster offline access.
            </p>
          </div>
          {isInstallable ? (
            <button
              type="button"
              onClick={() => install()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Install app
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIOSGuide((v) => !v)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full bg-[#EDE9FE] dark:bg-[#7C3AED]/25 text-[#5B21B6] dark:text-[#DDD6FE] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Install on iOS
            </button>
          )}
        </section>
      )}

      {showIOSGuide && (
        <div className="p-4 rounded-2xl bg-[#EDE9FE]/70 dark:bg-[#2E1065]/40 text-sm text-[#4C1D95] dark:text-[#DDD6FE]">
          Tap the <strong>Share</strong> icon in Safari, then choose{' '}
          <strong>Add to Home Screen</strong> to install Goldex Pokédex.
        </div>
      )}

      {/* Offline Cache & Data */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#111116] dark:text-white">
              Offline caching
            </h2>
            <p className="text-sm text-[#626170] dark:text-[#9897A8] mt-0.5">
              Visited Pokémon and artwork are automatically stored for offline viewing.
            </p>
          </div>
          <Database className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA] shrink-0 mt-0.5" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#1A1A24]">
            <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Index entries</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
              {cacheStats?.indexCount ?? 0}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#1A1A24]">
            <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Cached cards</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
              {cacheStats?.summaryCount ?? 0}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#1A1A24]">
            <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Full profiles</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
              {cacheStats?.detailCount ?? 0}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#F8F7FB] dark:bg-[#1A1A24]">
            <div className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">Est. size</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#111116] dark:text-white">
              {cacheStats ? formatBytes(cacheStats.estimatedBytes) : '—'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={Boolean(cachingProgress)}
            onClick={handlePrecacheEssentials}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#111116] dark:bg-[#7C3AED] hover:opacity-90 disabled:opacity-60 text-white text-sm font-medium transition-opacity cursor-pointer"
          >
            {cachingProgress ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="font-mono text-xs tabular-nums">
                  Caching {cachingProgress.done}/{cachingProgress.total}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Cache starters, legendaries, megas & G-Max
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClearCache}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-full bg-[#F4F3F8] dark:bg-[#1C1C27] text-[#3F3E4D] dark:text-[#D5D3E2] hover:bg-[#E7E5F0] dark:hover:bg-[#252534] text-sm font-medium transition-colors cursor-pointer"
          >
            {cacheClearedNotice ? (
              <>
                <Check className="w-4 h-4 text-[#7C3AED] dark:text-[#A78BFA]" />
                Cache cleared
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Clear cache
              </>
            )}
          </button>
        </div>

        {/* Clear Favorites Row */}
        <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#111116] dark:text-white">
              Saved favorites
            </h3>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6] mt-0.5">
              {favoritesCount} {favoritesCount === 1 ? 'Pokémon' : 'Pokémon'} stored locally on this browser.
            </p>
          </div>
          {favoritesCount > 0 && (
            !confirmClearFavs ? (
              <button
                type="button"
                onClick={() => setConfirmClearFavs(true)}
                className="self-start sm:self-auto min-h-[38px] px-4 rounded-full text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/25 transition-colors cursor-pointer"
              >
                Clear favorites
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearFavorites();
                    setConfirmClearFavs(false);
                  }}
                  className="min-h-[34px] px-3.5 rounded-full bg-[#DC2626] text-white text-xs font-medium cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearFavs(false)}
                  className="min-h-[34px] px-3 rounded-full bg-[#F4F3F8] dark:bg-[#1E1E2A] text-xs font-medium text-[#3F3E4D] dark:text-[#D5D3E2] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )
          )}
        </div>
      </section>

      {/* About */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#13131A] border border-black/[0.06] dark:border-white/[0.07] space-y-2">
        <h2 className="font-display text-base font-semibold text-[#111116] dark:text-white">
          About Goldex Pokédex
        </h2>
        <p className="text-sm text-[#626170] dark:text-[#9897A8] leading-relaxed">
          Goldex Pokédex is a modern Material 3 companion crafted for fast mobile and desktop browsing.
          All species profiles, stats, evolution trees, cries, and official artwork are fetched from PokéAPI and cached locally for instant repeat access.
        </p>
      </section>
    </div>
  );
};
