import React, { useEffect, useState } from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  Crown,
  Disc,
  Heart,
  Home,
  Layers,
  Map as MapIcon,
  Menu,
  Settings,
  Shield,
  Shuffle,
  Skull,
  Sparkles,
  Swords,
  Users,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { NavTab } from '../types/pokemon';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface AppShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  favoritesCount: number;
  onRandomPokemon: () => void;
  children: React.ReactNode;
}

const PRIMARY_NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'pokedex', label: 'Pokédex', icon: BookOpen },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const DRAWER_SECTIONS: Array<{
  heading: string;
  items: Array<{
    id: NavTab;
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }>;
}> = [
  {
    heading: 'Builder & Gear',
    items: [
      { id: 'team-builder', label: 'Team Builder', subtitle: 'Unlimited 6-Pokémon custom teams', icon: Layers },
      { id: 'tm', label: 'TM', subtitle: 'Technical Machines (TM01–TM229)', icon: Disc },
      { id: 'hm', label: 'HM', subtitle: 'Hidden Machines & field moves', icon: Compass },
      { id: 'items', label: 'Items', subtitle: 'Balls, held items, stones & berries', icon: Backpack },
    ],
  },
  {
    heading: 'World',
    items: [
      { id: 'maps', label: 'All Generations Maps', subtitle: 'Kanto through Paldea & Hisui', icon: MapIcon },
    ],
  },
  {
    heading: 'Trainers & Teams',
    items: [
      { id: 'gym-leaders', label: 'Gym Leaders', subtitle: 'Teams & other Pokémon owned', icon: Shield },
      { id: 'champions', label: 'Champions', subtitle: 'League champions across regions', icon: Crown },
      { id: 'villains', label: 'Villains', subtitle: 'Evil team bosses & admins', icon: Skull },
      { id: 'rivals', label: 'Rivals', subtitle: 'Main & DLC rival rosters', icon: Swords },
      { id: 'companions', label: 'Companions', subtitle: 'Anime traveling partners', icon: Users },
      { id: 'ash', label: "Ash's Pokémon", subtitle: 'All generations owned & used', icon: Zap },
    ],
  },
  {
    heading: 'Core',
    items: [
      { id: 'home', label: 'Home', subtitle: 'Browse & featured forms', icon: Home },
      { id: 'pokedex', label: 'Pokédex', subtitle: 'All 1,351 entries & filters', icon: BookOpen },
      { id: 'favorites', label: 'Favorites', subtitle: 'Saved Pokémon collection', icon: Heart },
      { id: 'settings', label: 'Settings', subtitle: 'Theme, units & offline cache', icon: Settings },
    ],
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  favoritesCount,
  onRandomPokemon,
  children,
}) => {
  const isOnline = useOnlineStatus();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const handleDrawerSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  const isPrimaryTab = PRIMARY_NAV_ITEMS.some((i) => i.id === activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FB] text-[#111116] dark:bg-[#09090D] dark:text-[#F4F3F8] transition-colors duration-200">
      {/* Top Bar: 3-line menu button + wordmark on left, primary nav center, Random CTA right */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#F8F7FB]/88 dark:bg-[#09090D]/88 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: 3-line menu button + single-element brand wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#111116] dark:text-white hover:bg-black/[0.06] dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className="font-display text-lg font-bold tracking-tight text-[#111116] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-md cursor-pointer"
            >
              Goldex Pokédex
            </button>
          </div>

          {/* Zone 2: 4 clean single-line text nav links (Desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] rounded-md ${
                    isActive
                      ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                      : 'text-[#5A5966] dark:text-[#A1A0B0] hover:text-[#111116] dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'favorites' && favoritesCount > 0 && (
                    <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[#7C3AED] dark:text-[#A78BFA]">
                      {favoritesCount}
                    </span>
                  )}
                  <span
                    className={`absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#7C3AED] dark:bg-[#A78BFA] transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onRandomPokemon}
              aria-label="Open random Pokémon"
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 sm:px-4 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] active:scale-[0.98] text-white text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F7FB] dark:focus-visible:ring-offset-[#09090D]"
            >
              <Shuffle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Random</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Left Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Goldex navigation menu"
        >
          {/* Backdrop Scrim */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 w-[86vw] max-w-[332px] h-full flex flex-col bg-white dark:bg-[#101017] border-r border-black/[0.08] dark:border-white/[0.1] shadow-2xl animate-drawer-in pt-safe pb-safe">
            <div className="shrink-0 flex items-center justify-between px-5 h-16 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="font-display text-base font-bold tracking-tight text-[#111116] dark:text-white">
                  Goldex Guide
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5A5966] dark:text-[#A1A0B0] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
              {DRAWER_SECTIONS.map((section) => (
                <div key={section.heading}>
                  <div className="px-3 mb-2 text-xs font-semibold text-[#6E6D7A] dark:text-[#9695A6]">
                    {section.heading}
                  </div>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleDrawerSelect(item.id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                            isActive
                              ? 'bg-[#EDE9FE] dark:bg-[#7C3AED]/22 text-[#5B21B6] dark:text-[#DDD6FE]'
                              : 'text-[#1D1C26] dark:text-[#EAE8F3] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? 'bg-[#7C3AED] text-white'
                                : 'bg-[#F3F2F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#A7A5B8]'
                            }`}
                          >
                            <Icon className="w-[18px] h-[18px]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold truncate">
                                {item.label}
                              </span>
                              {item.id === 'favorites' && favoritesCount > 0 && (
                                <span className="font-mono text-[11px] tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                                  {favoritesCount}
                                </span>
                              )}
                            </div>
                            <div
                              className={`text-xs truncate ${
                                isActive
                                  ? 'text-[#6D28D9]/80 dark:text-[#C4B5FD]/80'
                                  : 'text-[#6E6D7A] dark:text-[#8E8D9E]'
                              }`}
                            >
                              {item.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 md:pb-12">
        {!isOnline && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-[#EDE9FE] dark:bg-[#2E1065]/50 text-[#5B21B6] dark:text-[#DDD6FE] text-sm font-medium"
          >
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Offline mode — showing cached Pokémon data.</span>
          </div>
        )}
        {children}
      </main>

      {/* Desktop footer */}
      <footer className="hidden md:block border-t border-black/[0.06] dark:border-white/[0.08] py-6">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between text-xs text-[#6B6A78] dark:text-[#8E8D9E]">
          <span>Goldex Pokédex · Material 3 edition</span>
          <span>Data & official artwork powered by PokéAPI</span>
        </div>
      </footer>

      {/* Mobile Material 3 Bottom Navigation Bar (64px) */}
      <nav
        aria-label="Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 dark:bg-[#111118]/92 backdrop-blur-lg border-t border-black/[0.07] dark:border-white/[0.08] pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-16 px-2">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = isPrimaryTab && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className="min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`relative flex items-center justify-center w-14 h-7 rounded-full transition-colors duration-200 ${
                    isActive
                      ? 'bg-[#EDE9FE] dark:bg-[#7C3AED]/25 text-[#6D28D9] dark:text-[#DDD6FE]'
                      : 'text-[#5A5966] dark:text-[#9A99AA]'
                  }`}
                >
                  <Icon
                    className={`w-[19px] h-[19px] ${
                      isActive && item.id === 'favorites' ? 'fill-current' : ''
                    }`}
                  />
                  {item.id === 'favorites' && favoritesCount > 0 && (
                    <span className="absolute -top-0.5 right-2.5 text-[9px] font-mono font-semibold tabular-nums text-[#7C3AED] dark:text-[#C4B5FD]">
                      {favoritesCount > 99 ? '99+' : favoritesCount}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[11px] font-medium leading-none tracking-tight ${
                    isActive
                      ? 'text-[#6D28D9] dark:text-[#DDD6FE]'
                      : 'text-[#5A5966] dark:text-[#9A99AA]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

