import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Compass,
  Eye,
  EyeOff,
  Grid2x2,
  Map as MapIcon,
  MapPin,
  Route as RouteIcon,
  Search,
  Square,
  Shield,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { REGION_MAPS, MapLandmark, RegionMapConfig } from '../data/regionMapsData';
import { REGION_MAP_IMAGES } from '../data/regionMapImages';
import { ALL_REGION_ROUTES, MAP_ROUTE_LABELS } from '../data/regionRoutesData';
import { getTrainerPortraits, isPixelSprite } from '../data/trainerPortraits';
import { TYPE_CONFIG } from '../data/pokemonConstants';
import { RegionApiData } from '../types/pokemon';
import { getRegionData } from '../services/pokeapi';
import { TrainerPortrait } from './TrainerPortrait';
import { TypeSymbol } from './TypeSymbol';

const KIND_STYLE: Record<
  MapLandmark['kind'],
  { fill: string; label: string; radius: number }
> = {
  town: { fill: '#10B981', label: 'Town / Start', radius: 6.5 },
  gym: { fill: '#7C3AED', label: 'Gym / Trial', radius: 14.5 },
  league: { fill: '#F59E0B', label: 'League / Summit', radius: 15.5 },
  landmark: { fill: '#0EA5E9', label: 'Landmark', radius: 6.5 },
};

type MapLayoutMode = 'dual' | 'all-grid' | 'single';

function getLabelAnchor(
  pos: MapLandmark['labelPos'],
  r: number
): { x: number; y: number; anchor: 'start' | 'middle' | 'end' } {
  switch (pos) {
    case 'bottom':
      return { x: 0, y: r + 12, anchor: 'middle' };
    case 'left':
      return { x: -(r + 5), y: 3.5, anchor: 'end' };
    case 'right':
      return { x: r + 5, y: 3.5, anchor: 'start' };
    case 'top':
    default:
      return { x: 0, y: -(r + 5), anchor: 'middle' };
  }
}

interface RegionMapCardProps {
  region: RegionMapConfig;
  badgeLabel?: string;
  allowRegionChange?: boolean;
  onChangeRegion?: (slug: string) => void;
  compact?: boolean;
}

const RegionMapCard: React.FC<RegionMapCardProps> = ({
  region,
  badgeLabel,
  allowRegionChange = false,
  onChangeRegion,
  compact = false,
}) => {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const defaultGym =
    region.landmarks.find((l) => l.kind === 'gym') || region.landmarks[0];
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string | null>(
    defaultGym?.id || null
  );
  const [showPins, setShowPins] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);
  const [cardTab, setCardTab] = useState<'gyms' | 'routes'>('gyms');
  const mapImageUrl = REGION_MAP_IMAGES[region.slug];
  const allRegionRoutes = ALL_REGION_ROUTES[region.slug] || [];

  useEffect(() => {
    const firstGym =
      region.landmarks.find((l) => l.kind === 'gym') || region.landmarks[0];
    setSelectedLandmarkId(firstGym?.id || null);
  }, [region.slug, region.landmarks]);

  const landmarkById = useMemo(
    () => new Map(region.landmarks.map((l) => [l.id, l])),
    [region]
  );

  const selectedLandmark = useMemo(() => {
    if (!selectedLandmarkId) return region.landmarks[0];
    return (
      region.landmarks.find((l) => l.id === selectedLandmarkId) ||
      region.landmarks[0]
    );
  }, [region, selectedLandmarkId]);

  const gymAndLeagueLandmarks = useMemo(
    () => region.landmarks.filter((l) => l.kind === 'gym' || l.kind === 'league'),
    [region]
  );

  const selectedTypeColor = selectedLandmark?.specialtyType
    ? TYPE_CONFIG[selectedLandmark.specialtyType].color
    : selectedLandmark
    ? KIND_STYLE[selectedLandmark.kind].fill
    : region.accent;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] overflow-hidden flex flex-col">
      {/* Card Header */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F8F7FB] dark:bg-[#161621]">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#626170] dark:text-[#9C9BAD]">
            {badgeLabel && (
              <span
                className="px-1.5 py-0.5 rounded-md text-[10px] font-bold text-white shrink-0"
                style={{ backgroundColor: region.accent }}
              >
                {badgeLabel}
              </span>
            )}
            <span className="truncate">
              {region.generation} · {region.inspiration}
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-[#111116] dark:text-white truncate">
            {region.name} Region Map
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {allowRegionChange && onChangeRegion && (
            <select
              aria-label={`Select region for ${badgeLabel || 'map'}`}
              value={region.slug}
              onChange={(e) => onChangeRegion(e.target.value)}
              className="h-9 pl-3 pr-7 rounded-xl bg-white dark:bg-[#1F1F2E] border border-black/[0.1] dark:border-white/[0.12] text-xs font-semibold text-[#111116] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40 cursor-pointer"
            >
              {REGION_MAPS.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name} ({r.generation.replace('Generation ', 'Gen ')})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            title={showRoutes ? 'Hide route lines & numbers' : 'Show all route lines & numbers'}
            aria-label={showRoutes ? 'Hide routes' : 'Show routes'}
            className={`h-9 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              showRoutes
                ? 'bg-[#EDE9FE] dark:bg-[#7C3AED]/25 border-[#7C3AED]/50 text-[#5B21B6] dark:text-[#DDD6FE]'
                : 'bg-white dark:bg-[#1F1F2E] border-black/[0.1] dark:border-white/[0.12] text-[#3F3E4D] dark:text-[#D5D3E2]'
            }`}
          >
            <RouteIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Routes</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPins((v) => !v)}
            title={showPins ? 'Hide pins to view clean 2D map' : 'Show gym & city pins'}
            aria-label={showPins ? 'Hide map pins' : 'Show map pins'}
            className="h-9 px-2.5 rounded-xl bg-white dark:bg-[#1F1F2E] border border-black/[0.1] dark:border-white/[0.12] hover:border-[#7C3AED]/50 text-xs font-semibold text-[#3F3E4D] dark:text-[#D5D3E2] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {showPins ? <Eye className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{showPins ? 'Pins' : 'Clean'}</span>
          </button>
          <Compass className="w-5 h-5 text-[#7C3AED] dark:text-[#C4B5FD] hidden sm:block" />
        </div>
      </div>

      {/* Illustrated 2D Region Map Image + Interactive Gym Portrait Pins Overlay */}
      <div className="relative aspect-[16/9] w-full bg-[#DCEEFB] dark:bg-[#101829] overflow-hidden">
        {mapImageUrl && (
          <img
            src={mapImageUrl}
            alt={`2D illustrated map of the ${region.name} region`}
            className="absolute inset-0 w-full h-full object-cover select-none"
            loading="lazy"
          />
        )}

        {/* Subtle edge vignette so pins & labels remain crystal clear */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 55%, rgba(15, 23, 42, 0.22) 100%)',
          }}
        />

        {showPins && (
        <svg
          viewBox="0 0 640 380"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full select-none"
          role="img"
          aria-label={`Interactive map of the ${region.name} region with gym leader portraits`}
        >
          <defs>
            {/* Unique circular clipPaths for every Gym / League leader portrait pin */}
            {region.landmarks.map((lm) => {
              if (lm.kind !== 'gym' && lm.kind !== 'league') return null;
              const isSelected = selectedLandmark?.id === lm.id;
              const r =
                lm.kind === 'league'
                  ? isSelected
                    ? 17.5
                    : 15.5
                  : isSelected
                  ? 16.5
                  : 14.5;
              return (
                <clipPath key={`clip-${lm.id}`} id={`clip-${uid}-${lm.id}`}>
                  <circle cx="0" cy="0" r={r - 1.5} />
                </clipPath>
              );
            })}
          </defs>

          {/* Connecting route lines & official route labels over the 2D map */}
          {showRoutes &&
            region.routes.map((rt, idx) => {
              const a = landmarkById.get(rt.from);
              const b = landmarkById.get(rt.to);
              if (!a || !b) return null;
              const isConnected =
                selectedLandmark?.id === rt.from || selectedLandmark?.id === rt.to;
              const midX = (a.x + b.x) / 2;
              const midY = (a.y + b.y) / 2;
              const label =
                MAP_ROUTE_LABELS[`${region.slug}:${rt.from}-${rt.to}`] ||
                MAP_ROUTE_LABELS[`${region.slug}:${rt.to}-${rt.from}`];
              const badgeW = label ? Math.max(24, label.length * 5.6 + 8) : 0;

              return (
                <g key={idx}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={
                      isConnected
                        ? '#FACC15'
                        : rt.sea
                        ? '#38BDF8'
                        : '#FFFFFF'
                    }
                    strokeOpacity={isConnected ? 0.96 : rt.sea ? 0.8 : 0.72}
                    strokeWidth={isConnected ? 3.4 : 2.3}
                    strokeDasharray={rt.sea ? '6 4' : isConnected ? undefined : '4 4'}
                    strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 1px 2px rgba(15,23,42,0.75))' }}
                  />
                  {label && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-badgeW / 2}
                        y={-7.5}
                        width={badgeW}
                        height={14}
                        rx="4"
                        fill={
                          isConnected
                            ? '#7C3AED'
                            : rt.sea
                            ? 'rgba(2, 132, 199, 0.92)'
                            : 'rgba(15, 23, 42, 0.82)'
                        }
                        stroke="rgba(255,255,255,0.65)"
                        strokeWidth="0.9"
                      />
                      <text
                        y="2.8"
                        textAnchor="middle"
                        fontSize="7.5"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        {label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

          {/* Render regular towns/landmarks first so Gym leader portraits sit cleanly on top */}
          {region.landmarks
            .filter((lm) => lm.kind === 'town' || lm.kind === 'landmark')
            .map((lm) => {
              const st = KIND_STYLE[lm.kind];
              const active = selectedLandmark?.id === lm.id;
              const r = active ? st.radius + 1.5 : st.radius;
              const lbl = getLabelAnchor(lm.labelPos, r);
              return (
                <g
                  key={lm.id}
                  transform={`translate(${lm.x}, ${lm.y})`}
                  onClick={() => setSelectedLandmarkId(lm.id)}
                  className="cursor-pointer"
                >
                  {active && (
                    <circle r={r + 6} fill={st.fill} fillOpacity="0.28" />
                  )}
                  <circle
                    r={r}
                    fill={st.fill}
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                  />
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor={lbl.anchor}
                    fontSize="10"
                    fontWeight="700"
                    fill="#FFFFFF"
                    stroke="rgba(15,23,42,0.9)"
                    style={{
                      paintOrder: 'stroke',
                      strokeWidth: 3.4,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {lm.name}
                  </text>
                </g>
              );
            })}

          {/* Render Gym & League pins with properly clipped trainer portraits */}
          {region.landmarks
            .filter((lm) => lm.kind === 'gym' || lm.kind === 'league')
            .sort((a, b) =>
              a.id === selectedLandmark?.id ? 1 : b.id === selectedLandmark?.id ? -1 : 0
            )
            .map((lm) => {
              const active = selectedLandmark?.id === lm.id;
              const baseR = lm.kind === 'league' ? 15.5 : 14.5;
              const r = active ? baseR + 2 : baseR;
              const typeColor = lm.specialtyType
                ? TYPE_CONFIG[lm.specialtyType].color
                : KIND_STYLE[lm.kind].fill;
              const spriteUrls = (lm.leaderIds || []).flatMap((lid) =>
                getTrainerPortraits(lid)
              );
              const primarySprite = spriteUrls[0];
              const extraCount = spriteUrls.length > 1 ? spriteUrls.length - 1 : 0;
              const lbl = getLabelAnchor(lm.labelPos, r);

              return (
                <g
                  key={lm.id}
                  transform={`translate(${lm.x}, ${lm.y})`}
                  onClick={() => setSelectedLandmarkId(lm.id)}
                  className="cursor-pointer"
                >
                  {/* Soft drop shadow */}
                  <circle cy="2" r={r + 1} fill="rgba(15,23,42,0.28)" />

                  {/* Active glow halo */}
                  {active && (
                    <circle
                      r={r + 6}
                      fill={typeColor}
                      fillOpacity="0.32"
                    />
                  )}

                  {/* Outer border ring colored by Gym specialty type */}
                  <circle
                    r={r}
                    fill={typeColor}
                    stroke="#FFFFFF"
                    strokeWidth={active ? 2.8 : 2.2}
                  />

                  {/* Crisp light backdrop inside portrait frame */}
                  <circle
                    r={r - 2}
                    className="fill-white/95 dark:fill-[#1D1D2B]"
                  />

                  {/* Official Gym Leader / Champion Portrait (with crisp initials badge fallback) */}
                  {primarySprite ? (
                    <image
                      href={primarySprite}
                      x={isPixelSprite(primarySprite) ? -(r + 2) : -r}
                      y={isPixelSprite(primarySprite) ? -(r - 0.5) : -r}
                      width={isPixelSprite(primarySprite) ? (r + 2) * 2 : r * 2}
                      height={isPixelSprite(primarySprite) ? (r + 2) * 2 : r * 2}
                      preserveAspectRatio="xMidYMin slice"
                      clipPath={`url(#clip-${uid}-${lm.id})`}
                      style={
                        isPixelSprite(primarySprite)
                          ? { imageRendering: 'pixelated' }
                          : undefined
                      }
                    />
                  ) : (
                    <>
                      <circle r={r - 2.2} fill={typeColor} />
                      <text
                        y="3.8"
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        {(lm.leaderName || lm.name)
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </text>
                    </>
                  )}

                  {/* Multi-leader count badge (e.g. Viridian, Fuchsia, Tate & Liza, Striaton) */}
                  {extraCount > 0 && (
                    <g transform={`translate(${r - 2}, ${-r + 2})`}>
                      <circle
                        r="7"
                        fill="#111116"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        y="3"
                        textAnchor="middle"
                        fontSize="7.5"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        +{extraCount}
                      </text>
                    </g>
                  )}

                  {/* League crown star pip OR Gym type pip */}
                  <g transform={`translate(${r - 2}, ${r - 3})`}>
                    <circle
                      r="5.5"
                      fill={lm.kind === 'league' ? '#F59E0B' : typeColor}
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                    />
                    {lm.kind === 'league' && (
                      <text
                        y="2.7"
                        textAnchor="middle"
                        fontSize="6.5"
                        fontWeight="900"
                        fill="#FFFFFF"
                      >
                        ★
                      </text>
                    )}
                  </g>

                  {/* City label */}
                  <text
                    x={lbl.x}
                    y={lbl.y}
                    textAnchor={lbl.anchor}
                    fontSize="10.5"
                    fontWeight={active ? '800' : '700'}
                    fill="#FFFFFF"
                    stroke="rgba(15,23,42,0.92)"
                    style={{
                      paintOrder: 'stroke',
                      strokeWidth: 3.6,
                      strokeLinejoin: 'round',
                    }}
                  >
                    {lm.name}
                  </text>
                </g>
              );
            })}
        </svg>
        )}
      </div>

      {/* Selected Pin Info Panel (with full Gym Leader portraits) */}
      {selectedLandmark && (
        <div className="p-4 sm:p-5 border-t border-black/[0.06] dark:border-white/[0.08] space-y-4 flex-1 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F6F5FA] dark:bg-[#1B1B26]">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#626170] dark:text-[#A1A0B0]">
                  <MapPin
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: selectedTypeColor }}
                  />
                  {KIND_STYLE[selectedLandmark.kind].label}
                </span>
                {selectedLandmark.specialtyType && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold text-white"
                    style={{ backgroundColor: selectedTypeColor }}
                  >
                    <TypeSymbol
                      type={selectedLandmark.specialtyType}
                      className="w-2.5 h-2.5"
                    />
                    {TYPE_CONFIG[selectedLandmark.specialtyType].label}
                  </span>
                )}
                {selectedLandmark.badge && (
                  <span className="text-[11px] font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
                    {selectedLandmark.badge}
                  </span>
                )}
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111116] dark:text-white leading-tight">
                {selectedLandmark.name}
                {selectedLandmark.leaderName ? (
                  <span className="font-normal text-sm text-[#5A5966] dark:text-[#A1A0B0]">
                    {' '}
                    · {selectedLandmark.leaderName}
                  </span>
                ) : null}
              </h3>
              <p className="text-xs sm:text-sm text-[#3F3E4D] dark:text-[#D5D3E2] leading-relaxed">
                {selectedLandmark.detail}
              </p>
            </div>

            {/* Full Portrait(s) for selected Gym / League Leader */}
            {selectedLandmark.leaderIds && selectedLandmark.leaderIds.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                {selectedLandmark.leaderIds.map((lid) => (
                  <TrainerPortrait
                    key={lid}
                    id={lid}
                    name={selectedLandmark.leaderName || selectedLandmark.name}
                    accentColor={selectedTypeColor}
                    fallbackIcon={<Shield className="w-6 h-6" />}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Gyms & League / All Routes Tab Switcher */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCardTab('gyms')}
                className={`min-h-[32px] px-3 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  cardTab === 'gyms'
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#B9B7C9] hover:text-[#111116] dark:hover:text-white'
                }`}
              >
                Gyms & League ({gymAndLeagueLandmarks.length})
              </button>
              <button
                type="button"
                onClick={() => setCardTab('routes')}
                className={`min-h-[32px] px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  cardTab === 'routes'
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[#F4F3F8] dark:bg-[#1B1B26] text-[#5A5966] dark:text-[#B9B7C9] hover:text-[#111116] dark:hover:text-white'
                }`}
              >
                <RouteIcon className="w-3 h-3" />
                <span>All Routes ({allRegionRoutes.length})</span>
              </button>
            </div>

            {cardTab === 'gyms' ? (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {gymAndLeagueLandmarks.map((lm) => {
                  const isSelected = selectedLandmark.id === lm.id;
                  const tColor = lm.specialtyType
                    ? TYPE_CONFIG[lm.specialtyType].color
                    : KIND_STYLE[lm.kind].fill;
                  const primaryUrl = (lm.leaderIds || []).flatMap((lid) =>
                    getTrainerPortraits(lid)
                  )[0];

                  return (
                    <button
                      key={lm.id}
                      type="button"
                      onClick={() => setSelectedLandmarkId(lm.id)}
                      className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border text-left transition-colors shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#EDE9FE]/70 dark:bg-[#7C3AED]/20 border-[#7C3AED] dark:border-[#A78BFA]'
                          : 'bg-[#F8F7FB] dark:bg-[#191924] border-black/[0.06] dark:border-white/[0.08] hover:border-[#7C3AED]/50'
                      }`}
                    >
                      <span
                        className="w-9 h-9 rounded-lg flex items-end justify-center overflow-hidden shrink-0 border"
                        style={{
                          backgroundColor: `${tColor}1E`,
                          borderColor: `${tColor}55`,
                        }}
                      >
                        {primaryUrl ? (
                          <img
                            src={primaryUrl}
                            alt={lm.leaderName || lm.name}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className={
                              isPixelSprite(primaryUrl)
                                ? 'w-full h-full object-contain object-bottom p-0.5'
                                : 'w-full h-full object-cover object-top'
                            }
                            style={
                              isPixelSprite(primaryUrl)
                                ? { imageRendering: 'pixelated' }
                                : undefined
                            }
                          />
                        ) : (
                          <Shield className="w-4 h-4 m-auto" style={{ color: tColor }} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#111116] dark:text-white leading-tight whitespace-nowrap">
                          {lm.leaderName || lm.name}
                        </div>
                        <div className="text-[10px] text-[#6E6D7A] dark:text-[#9695A6] whitespace-nowrap">
                          {lm.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {allRegionRoutes.map((rt) => (
                  <div
                    key={rt.name}
                    className="flex items-start gap-2 px-2.5 py-2 rounded-xl bg-[#F8F7FB] dark:bg-[#191924] border border-black/[0.05] dark:border-white/[0.07]"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        rt.kind === 'sea'
                          ? 'bg-[#0284C7]/15 text-[#0284C7] dark:text-[#7DD3FC]'
                          : rt.kind === 'wild'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-[#7C3AED]/15 text-[#6D28D9] dark:text-[#C4B5FD]'
                      }`}
                    >
                      {rt.kind === 'sea' ? (
                        <Waves className="w-3.5 h-3.5" />
                      ) : rt.kind === 'wild' ? (
                        <Trees className="w-3.5 h-3.5" />
                      ) : (
                        <RouteIcon className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111116] dark:text-white leading-tight">
                        {rt.name}
                      </div>
                      <div className="text-[10.5px] text-[#6E6D7A] dark:text-[#9695A6] leading-snug">
                        {rt.connects}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Map Legend */}
          <div className="pt-2 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] font-medium text-[#5A5966] dark:text-[#A9A8B8]">
            {(
              Object.entries(KIND_STYLE) as Array<
                [MapLandmark['kind'], { fill: string; label: string }]
              >
            ).map(([k, info]) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: info.fill }}
                />
                {info.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const RegionMapsView: React.FC = () => {
  const [layoutMode, setLayoutMode] = useState<MapLayoutMode>('dual');
  const [mapOneSlug, setMapOneSlug] = useState<string>('kanto');
  const [mapTwoSlug, setMapTwoSlug] = useState<string>('johto');
  const [apiTabSlug, setApiTabSlug] = useState<string>('kanto');
  const [apiData, setApiData] = useState<RegionApiData | null>(null);
  const [loadingApi, setLoadingApi] = useState(false);
  const [locQuery, setLocQuery] = useState('');

  const regionOne = useMemo(
    () => REGION_MAPS.find((r) => r.slug === mapOneSlug) || REGION_MAPS[0],
    [mapOneSlug]
  );
  const regionTwo = useMemo(
    () => REGION_MAPS.find((r) => r.slug === mapTwoSlug) || REGION_MAPS[1],
    [mapTwoSlug]
  );
  const apiRegion = useMemo(
    () => REGION_MAPS.find((r) => r.slug === apiTabSlug) || regionOne,
    [apiTabSlug, regionOne]
  );

  useEffect(() => {
    if (layoutMode === 'single') {
      setApiTabSlug(mapOneSlug);
    }
  }, [layoutMode, mapOneSlug]);

  useEffect(() => {
    setLocQuery('');
    if (apiRegion.slug === 'orange-islands') {
      setLoadingApi(false);
      setApiData({
        slug: 'orange-islands',
        mainGeneration: 'Generation I (Anime)',
        locations: [
          { name: 'Valencia Island (Prof. Ivy Lab)', slug: 'valencia-island' },
          { name: 'Tangelo Island', slug: 'tangelo-island' },
          { name: 'Mikan Island (Cissy’s Gym)', slug: 'mikan-island' },
          { name: 'Sunburst Island (Crystal Onix)', slug: 'sunburst-island' },
          { name: 'Pinkan Island Reserve', slug: 'pinkan-island' },
          { name: 'Navel Island (Danny’s Gym)', slug: 'navel-island' },
          { name: 'Grapefruit Islands', slug: 'grapefruit-islands' },
          { name: 'Mandarin Island North', slug: 'mandarin-north' },
          { name: 'Mandarin Island South', slug: 'mandarin-south' },
          { name: 'Trovita Island (Rudy’s Gym)', slug: 'trovita-island' },
          { name: 'Shamouti Island (Shrines)', slug: 'shamouti-island' },
          { name: 'Kumquat Island (Luana’s Gym)', slug: 'kumquat-island' },
          { name: 'Rind Island', slug: 'rind-island' },
          { name: 'Pummelo Island (Drake’s Stadium)', slug: 'pummelo-island' },
          { name: 'Hamlin Island', slug: 'hamlin-island' },
          { name: 'Tarroco Island', slug: 'tarroco-island' },
        ],
      });
      return;
    }

    let cancelled = false;
    setLoadingApi(true);
    getRegionData(apiRegion.slug)
      .then((data) => {
        if (!cancelled) setApiData(data);
      })
      .catch(() => {
        if (!cancelled) setApiData(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingApi(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiRegion.slug]);

  const filteredLocations = useMemo(() => {
    if (!apiData) return [];
    const q = locQuery.trim().toLowerCase();
    if (!q) return apiData.locations;
    return apiData.locations.filter((l) => l.name.toLowerCase().includes(q));
  }, [apiData, locQuery]);

  const handleSwapMaps = () => {
    setMapOneSlug(mapTwoSlug);
    setMapTwoSlug(mapOneSlug);
  };

  return (
    <div className="space-y-6 animate-fade-slide-up">
      {/* Header + Layout Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
            <MapIcon className="w-4 h-4" />
            <span>World Atlas · Gen I–IX · Gym Leader Portraits</span>
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111116] dark:text-white">
            All Generations Maps
          </h1>
          <p className="mt-1.5 text-sm text-[#5A5966] dark:text-[#A1A0B0] max-w-2xl">
            View 2 region maps side-by-side or browse every generation in a 2-column grid. Every Gym, Kahuna, and League pin features its trainer portrait directly on the map.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1]">
            <button
              type="button"
              onClick={() => setLayoutMode('dual')}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                layoutMode === 'dual'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5A5966] dark:text-[#B9B7C9]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>2 Maps</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('all-grid')}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                layoutMode === 'all-grid'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5A5966] dark:text-[#B9B7C9]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>All (2-Col)</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('single')}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                layoutMode === 'single'
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#5A5966] dark:text-[#B9B7C9]'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>1 Map</span>
            </button>
          </div>

          {layoutMode === 'dual' && (
            <button
              type="button"
              onClick={handleSwapMaps}
              className="min-h-[44px] px-3.5 rounded-2xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] hover:border-[#7C3AED]/50 text-xs font-semibold text-[#111116] dark:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" />
              <span>Swap</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Region Strip (Single mode picks Map 1; Dual mode assigns Map 1 / highlights active pair) */}
      {layoutMode === 'single' && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {REGION_MAPS.map((r) => {
            const active = r.slug === regionOne.slug;
            return (
              <button
                key={r.slug}
                type="button"
                onClick={() => setMapOneSlug(r.slug)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-white dark:bg-[#13131B] text-[#4E4D5C] dark:text-[#C5C3D4] border border-black/[0.07] dark:border-white/[0.08] hover:border-[#7C3AED]/45'
                }`}
                style={active ? { backgroundColor: r.accent } : undefined}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Map Grid Views */}
      {layoutMode === 'dual' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
          <RegionMapCard
            region={regionOne}
            badgeLabel="Map 1"
            allowRegionChange
            onChangeRegion={(slug) => {
              setMapOneSlug(slug);
              setApiTabSlug(slug);
            }}
            compact
          />
          <RegionMapCard
            region={regionTwo}
            badgeLabel="Map 2"
            allowRegionChange
            onChangeRegion={(slug) => {
              setMapTwoSlug(slug);
              setApiTabSlug(slug);
            }}
            compact
          />
        </div>
      )}

      {layoutMode === 'all-grid' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
          {REGION_MAPS.map((r, i) => (
            <RegionMapCard
              key={r.slug}
              region={r}
              badgeLabel={`#${i + 1}`}
              compact
            />
          ))}
        </div>
      )}

      {layoutMode === 'single' && (
        <RegionMapCard
          region={regionOne}
          badgeLabel={regionOne.generation.replace('Generation ', 'Gen ')}
        />
      )}

      {/* Live PokéAPI Location Directory */}
      <div className="rounded-3xl bg-white dark:bg-[#13131B] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111116] dark:text-white">
              {apiRegion.name} Locations Directory
            </h2>
            <p className="text-xs text-[#6E6D7A] dark:text-[#9695A6]">
              {apiData
                ? `${apiData.locations.length} recorded routes, towns, caves & landmarks from PokéAPI`
                : 'Fetching official location list from PokéAPI...'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {layoutMode !== 'single' && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] overflow-x-auto max-w-full no-scrollbar">
                {(layoutMode === 'dual' ? [regionOne, regionTwo] : REGION_MAPS).map((r) => (
                  <button
                    key={r.slug}
                    type="button"
                    onClick={() => setApiTabSlug(r.slug)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      apiRegion.slug === r.slug
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-[#5A5966] dark:text-[#B9B7C9]'
                    }`}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
            )}

            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7988]" />
              <input
                type="text"
                value={locQuery}
                onChange={(e) => setLocQuery(e.target.value)}
                placeholder="Filter locations..."
                className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#F4F3F8] dark:bg-[#1B1B26] text-xs text-[#111116] dark:text-white placeholder:text-[#848394] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/40"
              />
              {locQuery && (
                <button
                  type="button"
                  onClick={() => setLocQuery('')}
                  aria-label="Clear location search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A7988] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {loadingApi ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-9 rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : filteredLocations.length === 0 ? (
          <p className="text-sm text-[#6E6D7A] dark:text-[#9695A6] py-4">
            No matching locations found.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-80 overflow-y-auto pr-1">
            {filteredLocations.map((loc) => (
              <div
                key={loc.slug}
                className="px-3 py-2 rounded-xl bg-[#F8F7FB] dark:bg-[#191924] text-xs font-medium text-[#2D2C38] dark:text-[#DDDBE8] truncate"
              >
                {loc.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
