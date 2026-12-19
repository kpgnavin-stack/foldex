import React, { useEffect, useMemo, useState } from 'react';
import { Backpack, Package, Search, X } from 'lucide-react';
import { ItemDetail, ItemIndexEntry } from '../types/pokemon';
import {
  getAllItemsIndex,
  getItemCategoryIndex,
  getItemDetail,
} from '../services/pokeapi';

interface ItemCategoryTab {
  id: string;
  label: string;
  slugs: string[];
}

const ITEM_CATEGORY_TABS: ItemCategoryTab[] = [
  { id: 'all', label: 'All Items', slugs: [] },
  {
    id: 'balls',
    label: 'Poké Balls',
    slugs: ['standard-balls', 'special-balls', 'apricorn-balls'],
  },
  {
    id: 'healing',
    label: 'Healing & Medicine',
    slugs: ['healing', 'medicine', 'revival', 'status-cures', 'pp-recovery', 'vitamins'],
  },
  {
    id: 'held',
    label: 'Held Items',
    slugs: ['held-items', 'choice', 'type-enhancement', 'bad-held-items', 'type-protection'],
  },
  { id: 'evolution', label: 'Evolution', slugs: ['evolution'] },
  { id: 'mega-stones', label: 'Mega Stones', slugs: ['mega-stones'] },
  {
    id: 'gimmick-items',
    label: 'Z-Crystals & Tera',
    slugs: ['z-crystals', 'tera-shard', 'plates', 'memories'],
  },
  { id: 'battle', label: 'Battle Items', slugs: ['stat-boosts', 'nature-mints'] },
  {
    id: 'key',
    label: 'Story & Key',
    slugs: ['plot-advancement', 'event-items', 'gameplay', 'loot'],
  },
];

const PAGE_SIZE = 36;

const ItemSprite: React.FC<{ slug: string; name: string; size?: 'sm' | 'lg' }> = ({
  slug,
  name,
  size = 'sm',
}) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [slug]);

  const cls = size === 'lg' ? 'w-16 h-16' : 'w-10 h-10';
  if (failed) {
    return (
      <span
        className={`${cls} rounded-xl bg-[#EDE9FE] dark:bg-[#7C3AED]/20 text-[#7C3AED] dark:text-[#C4B5FD] flex items-center justify-center shrink-0`}
      >
        <Package className={size === 'lg' ? 'w-7 h-7' : 'w-5 h-5'} />
      </span>
    );
  }

  return (
    <img
      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`}
      alt={name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${cls} object-contain shrink-0`}
      style={{ imageRendering: size === 'sm' ? 'pixelated' : 'auto' }}
    />
  );
};

export const ItemsView: React.FC = () => {
  const [activeCat, setActiveCat] = useState<string>('all');
  const [items, setItems] = useState<ItemIndexEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [detail, setDetail] = useState<ItemDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setVisibleCount(PAGE_SIZE);

    const cat = ITEM_CATEGORY_TABS.find((c) => c.id === activeCat);
    const loader =
      !cat || cat.id === 'all'
        ? getAllItemsIndex()
        : getItemCategoryIndex(cat.id, cat.slugs);

    loader
      .then((list) => {
        if (!cancelled) {
          setItems(list);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeCat]);

  useEffect(() => {
    if (!selectedSlug) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    getItemDetail(selectedSlug)
      .then((d) => {
        if (!cancelled) setDetail(d);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.name.toLowerCase().includes(q) || i.slug.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <div className="space-y-6 animate-fade-slide-up">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
          <Backpack className="w-4 h-4" />
          <span>PokéAPI Item Index</span>
        </div>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
          Items
        </h1>
        <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
          Explore Poké Balls, held items, evolution stones, Mega Stones, healing gear, Z-Crystals, Tera Shards, and key story items.
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search items (e.g. Master Ball, Leftovers, Charizardite)..."
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] text-sm text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear item search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A7988] hover:text-[#111116] dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {ITEM_CATEGORY_TABS.map((tab) => {
            const active = activeCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white dark:bg-[#13131B] text-[#5A5966] dark:text-[#A1A0B0] border border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/40'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-16 rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#6E6D7A] dark:text-[#9695A6]">
          No items match your search.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.slice(0, visibleCount).map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedSlug(item.slug)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/45 transition-colors text-left cursor-pointer"
              >
                <ItemSprite slug={item.slug} name={item.name} />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111116] dark:text-white truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-[#6E6D7A] dark:text-[#9695A6]">
                    Tap for effect & cost
                  </div>
                </div>
              </button>
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="min-h-[44px] px-6 rounded-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Show more ({Math.min(visibleCount, filtered.length)} / {filtered.length})
              </button>
            </div>
          )}
        </>
      )}

      {/* Item Detail Modal */}
      {selectedSlug && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSlug(null)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121219] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl p-6 space-y-5 animate-sheet-up sm:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-[#F4F3F8] dark:bg-[#1B1B26] flex items-center justify-center shrink-0">
                  <ItemSprite slug={selectedSlug} name={detail?.name || selectedSlug} size="lg" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
                    {detail?.category || 'Item'}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#111116] dark:text-white truncate">
                    {detail?.name || selectedSlug}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlug(null)}
                aria-label="Close item details"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-black/[0.06] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetail ? (
              <div className="h-20 rounded-2xl skeleton-shimmer" />
            ) : detail ? (
              <>
                <p className="text-sm leading-relaxed text-[#2D2C38] dark:text-[#DDDBE8]">
                  {detail.effect}
                </p>
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between text-sm">
                  <span className="text-[#6E6D7A] dark:text-[#9695A6]">Shop price</span>
                  <span className="font-mono font-semibold tabular-nums text-[#111116] dark:text-white">
                    {detail.cost > 0 ? `₽ ${detail.cost.toLocaleString()}` : 'Not for sale'}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#6E6D7A] dark:text-[#9695A6]">
                Could not load item details.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
