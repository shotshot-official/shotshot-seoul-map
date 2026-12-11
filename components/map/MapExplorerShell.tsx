'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CATEGORY_META,
  ENABLE_PHOTO_ROUTES,
  STUDIO_HUB_URL,
} from '@/lib/map-config';
import type {
  CategorySummary,
  GeoPoint,
  PlaceCategory,
  ServiceCtaConfig,
  ShotshotPlace,
} from '@/types/place';
import type { PhotoSpotRoute, RouteTheme } from '@/types/route';
import { CategoryFilterBar } from './CategoryFilterBar';
import { CategoryStampIcon } from './CategoryStampIcon';
import { MapCanvas } from './MapCanvas';
import { PlaceDetailView } from '../place/PlaceDetailView';
import { PlaceListPanel } from '../place/PlaceListPanel';
import { RouteDetailView } from '../place/RouteDetailView';

export type ExplorerMode = 'places' | 'routes';
export type UiLanguage = 'en' | 'kr';
export type MobileLayoutView = 'split' | 'map' | 'list';

interface MapExplorerShellProps {
  places: ShotshotPlace[];
  categories: CategorySummary[];
  routes: PhotoSpotRoute[];
  mapName: string;
}

export function MapExplorerShell({
  places,
  categories,
  routes,
  mapName,
}: MapExplorerShellProps) {
  const [mode, setMode] = useState<ExplorerMode>('places');
  const [lang, setLang] = useState<UiLanguage>('en');
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory | 'all'>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);
  const [selectedStopOrder, setSelectedStopOrder] = useState<number | null>(null);
  const [selectedRouteTheme, setSelectedRouteTheme] = useState<RouteTheme | 'all'>('all');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id ?? '');
  const [mobileView, setMobileView] = useState<MobileLayoutView>('split');
  const detailAnchorRef = useRef<HTMLDivElement | null>(null);
  const [focusSeq, setFocusSeq] = useState(0);
  const [focusCoords, setFocusCoords] = useState<{
    coordinates: GeoPoint;
    zoom?: number;
  } | null>(null);
  const [pilotModal, setPilotModal] = useState<{
    cta: ServiceCtaConfig;
    contextName: string;
  } | null>(null);

  useEffect(() => {
    if (!pilotModal) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPilotModal(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pilotModal]);

  const filteredPlaces = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return places.filter((place) => {
      if (selectedCategory !== 'all' && place.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        place.nameEn,
        place.nameKo ?? '',
        place.areaEn ?? '',
        place.summaryEn,
        place.attributes.locationText ?? '',
        place.attributes.facilitiesSummary ?? '',
        ...place.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [places, searchQuery, selectedCategory]);

  const selectedIndex = useMemo(
    () => filteredPlaces.findIndex((p) => p.id === selectedPlaceId),
    [filteredPlaces, selectedPlaceId],
  );

  const selectedPlace = useMemo(
    () => places.find((p) => p.id === selectedPlaceId) ?? null,
    [places, selectedPlaceId],
  );

  const filteredRoutes = useMemo(() => {
    if (selectedRouteTheme === 'all') {
      return routes;
    }
    return routes.filter((route) => route.theme === selectedRouteTheme);
  }, [routes, selectedRouteTheme]);

  const activeRoute = useMemo(
    () =>
      filteredRoutes.find((route) => route.id === selectedRouteId) ??
      filteredRoutes[0] ??
      routes[0] ??
      null,
    [filteredRoutes, routes, selectedRouteId],
  );

  const triggerFocus = (coordinates: GeoPoint, zoom?: number) => {
    setFocusCoords({ coordinates, zoom });
    setFocusSeq((prev) => prev + 1);
  };

  const handleSelectPlace = (place: ShotshotPlace) => {
    setMode('places');
    setSelectedPlaceId(place.id);
    triggerFocus(place.coordinates, 14.8);
    if (
      typeof window !== 'undefined' &&
      window.innerWidth < 1024 &&
      mobileView !== 'map'
    ) {
      window.requestAnimationFrame(() => {
        detailAnchorRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      });
    }
  };

  const handleStepPlace = (delta: number) => {
    if (filteredPlaces.length === 0) return;
    const currentIdx = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIdx =
      (currentIdx + delta + filteredPlaces.length) % filteredPlaces.length;
    const target = filteredPlaces[nextIdx];
    if (target) {
      handleSelectPlace(target);
    }
  };

  const handleModeChange = (nextMode: ExplorerMode) => {
    setMode(nextMode);
    if (nextMode === 'routes' && activeRoute) {
      setSelectedPlaceId(null);
      setHoveredPlaceId(null);
      setDrawerOpen(false);
      setSelectedStopOrder(1);
      setFocusCoords(null);
    } else {
      setSelectedStopOrder(null);
    }
  };

  const handleSelectStop = (order: number, coordinates: GeoPoint) => {
    setSelectedStopOrder(order);
    triggerFocus(coordinates, 15.2);
  };

  const handleSelectTheme = (theme: RouteTheme | 'all') => {
    setSelectedRouteTheme(theme);
    const matching =
      theme === 'all' ? routes : routes.filter((route) => route.theme === theme);
    const nextRoute = matching.find((r) => r.id === selectedRouteId) ?? matching[0] ?? null;
    if (nextRoute) {
      setSelectedRouteId(nextRoute.id);
      setSelectedStopOrder(1);
      setFocusCoords(null);
    }
  };

  const handleSelectRoute = (route: PhotoSpotRoute) => {
    setSelectedRouteId(route.id);
    setSelectedStopOrder(1);
    setFocusCoords(null);
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const focusTarget = focusCoords ? { ...focusCoords, seq: focusSeq } : null;
  const pageGroundClass =
    mode === 'routes' ? 'bg-[#ece5d8]' : 'bg-[#f3eee5]';

  const nextMobileView: MobileLayoutView =
    mobileView === 'split' ? 'map' : mobileView === 'map' ? 'list' : 'split';
  const mobileViewLabel =
    lang === 'kr'
      ? nextMobileView === 'map'
        ? '지도 크게 보기로 전환'
        : nextMobileView === 'list'
          ? '목록 보기로 전환'
          : '함께 보기로 전환'
      : nextMobileView === 'map'
        ? 'Switch to Map view'
        : nextMobileView === 'list'
          ? 'Switch to List view'
          : 'Switch to Split view';

  const selectedIndexFormatted =
    selectedIndex >= 0
      ? String(selectedIndex + 1).padStart(2, '0')
      : String(
          Math.max(
            1,
            places.findIndex((p) => p.id === selectedPlaceId) + 1,
          ),
        ).padStart(2, '0');

  return (
    <div
      className={`flex min-h-[100dvh] w-full flex-col text-[#2c2824] transition-colors duration-200 ${pageGroundClass}`}
    >
      {/* Architectural Single-Row Symmetrical 3-Zone Header + Double Rule */}
      <header className="bg-[#e2dacb] px-[3%] pt-2.5 md:px-[2.5%] md:pt-4">
        <div className="flex items-center justify-between gap-1.5 pb-2.5 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-3 md:pb-3.5">
          {/* Left Zone: Icon-only compact switcher on mobile (<md); full Studio + SPOTS/ROUTES on tablet/desktop (md+) */}
          <div className="flex shrink-0 items-center justify-start gap-1 md:min-w-0 md:gap-3">
            <a
              href={STUDIO_HUB_URL}
              aria-label={lang === 'kr' ? '스튜디오 허브로 이동' : 'Back to Shotshot Studio'}
              title={lang === 'kr' ? '스튜디오 허브' : 'Shotshot Studio'}
              className="wayfinding-focus inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#2c2824]/55 bg-[#faf7f2] text-[#2c2824] transition-colors hover:bg-[#e2dacb] md:hidden"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10.5 3.5 6 8l4.5 4.5" />
                <path d="M6.5 8h6.5" />
              </svg>
            </a>

            <nav
              aria-label="Primary map modes"
              className="inline-flex h-7 shrink-0 items-center rounded-full border border-[#2c2824]/55 bg-[#faf7f2] p-0.5 md:hidden"
            >
              <button
                type="button"
                onClick={() => handleModeChange('places')}
                aria-pressed={mode === 'places'}
                aria-label={lang === 'kr' ? `장소 ${places.length}` : `Spots (${places.length})`}
                title={lang === 'kr' ? `장소 ${places.length}` : `Spots ${places.length}`}
                className={`wayfinding-focus inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-colors ${
                  mode === 'places'
                    ? 'bg-[#a89474] text-[#2c2824]'
                    : 'bg-transparent text-[#3b352f] hover:text-[#2c2824]'
                }`}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 1.8a4.3 4.3 0 0 0-4.3 4.3c0 3 4.3 7.9 4.3 7.9s4.3-4.9 4.3-7.9A4.3 4.3 0 0 0 8 1.8Z" />
                  <circle cx="8" cy="6.1" r="1.4" />
                </svg>
              </button>

              {ENABLE_PHOTO_ROUTES && routes.length > 0 ? (
                <button
                  type="button"
                  onClick={() => handleModeChange('routes')}
                  aria-pressed={mode === 'routes'}
                  aria-label={lang === 'kr' ? `추천코스 ${routes.length}` : `Routes (${routes.length})`}
                  title={lang === 'kr' ? `추천코스 ${routes.length}` : `Routes ${routes.length}`}
                  className={`wayfinding-focus inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    mode === 'routes'
                      ? 'bg-[#a89474] text-[#2c2824]'
                      : 'bg-transparent text-[#3b352f] hover:text-[#2c2824]'
                  }`}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="3.5" cy="11.5" r="1.7" />
                    <circle cx="12.5" cy="4.5" r="1.7" />
                    <path d="M5.2 11.2c2.8 0 2.2-6.4 5.6-6.6" />
                  </svg>
                </button>
              ) : null}
            </nav>

            <nav
              aria-label="Primary map modes"
              className="hidden items-center gap-2.5 whitespace-nowrap md:flex lg:gap-3"
            >
              <a
                href={STUDIO_HUB_URL}
                className="wayfinding-focus font-grotesque inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] opacity-65 transition-opacity hover:opacity-100"
              >
                <span>← {lang === 'kr' ? '스튜디오' : 'STUDIO'}</span>
              </a>

              <span
                aria-hidden="true"
                className="h-3.5 w-[1px] bg-[#2c2824]/35"
              />

              <button
                type="button"
                onClick={() => handleModeChange('places')}
                aria-pressed={mode === 'places'}
                className={`wayfinding-focus font-grotesque inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] ${
                  mode === 'places' ? 'underline decoration-2 underline-offset-4' : 'opacity-65 hover:opacity-100'
                }`}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  aria-hidden="true"
                  className={`transition-transform duration-300 ${
                    mode === 'places' ? 'rotate-0' : 'rotate-90 opacity-40'
                  }`}
                >
                  <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6L6 0Z" />
                </svg>
                <span>
                  {lang === 'kr' ? `장소 ${places.length}` : `SPOTS ${places.length}`}
                </span>
              </button>

              {ENABLE_PHOTO_ROUTES && routes.length > 0 ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-[1px] bg-[#2c2824]/35"
                  />
                  <button
                    type="button"
                    onClick={() => handleModeChange('routes')}
                    aria-pressed={mode === 'routes'}
                    className={`wayfinding-focus font-grotesque inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] ${
                      mode === 'routes' ? 'underline decoration-2 underline-offset-4' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                      className={`transition-transform duration-300 ${
                        mode === 'routes' ? 'rotate-0' : 'rotate-90 opacity-40'
                      }`}
                    >
                      <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6L6 0Z" />
                    </svg>
                    <span className="tabular-nums">
                      {lang === 'kr'
                        ? `추천코스 ${routes.length}`
                        : `ROUTES ${routes.length}`}
                    </span>
                  </button>
                </>
              ) : null}
            </nav>
          </div>

          {/* Center: Chiseled Serif Brand Wordmark */}
          <h1 className="font-serif-display min-w-0 truncate whitespace-nowrap text-center text-[18px] font-normal leading-[1.05] tracking-[0.02em] text-[#2c2824] sm:text-[22px] lg:text-[32px]">
            SHOTSHOT MAP
          </h1>

          {/* Right Zone: Single Language Button (<md) / EN|KR (md+) + Next-View Icon (<lg) + Categories (lg+) */}
          <div className="flex shrink-0 items-center justify-end gap-1 md:min-w-0 md:gap-2.5 lg:gap-3">
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'kr' : 'en'))}
              aria-label={lang === 'en' ? 'Switch language to Korean' : 'Switch language to English'}
              title={lang === 'en' ? '한국어로 전환' : 'Switch to English'}
              className="wayfinding-focus font-grotesque inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/55 bg-[#faf7f2] text-[11px] font-semibold tracking-[0.04em] text-[#2c2824] transition-colors hover:bg-[#e2dacb] md:hidden"
            >
              {lang === 'en' ? 'KR' : 'EN'}
            </button>

            <div
              className="font-grotesque hidden items-center gap-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] md:flex"
              role="group"
              aria-label="Language toggle"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`wayfinding-focus cursor-pointer border-0 bg-transparent p-1 transition-opacity ${
                  lang === 'en'
                    ? 'underline decoration-2 underline-offset-4'
                    : 'opacity-50 hover:opacity-100'
                }`}
              >
                EN
              </button>
              <span aria-hidden="true" className="opacity-50">
                /
              </span>
              <button
                type="button"
                onClick={() => setLang('kr')}
                aria-pressed={lang === 'kr'}
                className={`wayfinding-focus cursor-pointer border-0 bg-transparent p-1 transition-opacity ${
                  lang === 'kr'
                    ? 'underline decoration-2 underline-offset-4'
                    : 'opacity-50 hover:opacity-100'
                }`}
              >
                KR
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileView(nextMobileView)}
              aria-label={mobileViewLabel}
              title={mobileViewLabel}
              className="wayfinding-focus inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/60 bg-[#faf7f2] text-[#2c2824] transition-colors hover:bg-[#a89474] md:h-8 md:w-8 lg:hidden"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {nextMobileView === 'split' && (
                  <>
                    <rect
                      x="2"
                      y="2"
                      width="12"
                      height="5.5"
                      rx="1"
                      fill="#a89474"
                      fillOpacity="0.4"
                    />
                    <path d="M2.5 10.5h11M2.5 13.5h8" />
                  </>
                )}
                {nextMobileView === 'map' && (
                  <>
                    <path
                      d="M2 3.5 6 2l4 1.5L14 2v10.5L10 14l-4-1.5L2 14V3.5Z"
                      fill="#a89474"
                      fillOpacity="0.35"
                    />
                    <path d="M6 2v10.5M10 3.5V14" />
                  </>
                )}
                {nextMobileView === 'list' && (
                  <>
                    <circle cx="3" cy="4" r="0.9" fill="currentColor" stroke="none" />
                    <circle cx="3" cy="8" r="0.9" fill="currentColor" stroke="none" />
                    <circle cx="3" cy="12" r="0.9" fill="currentColor" stroke="none" />
                    <path d="M5.5 4h8M5.5 8h8M5.5 12h6" />
                  </>
                )}
              </svg>
            </button>

            {mode === 'places' ? (
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                className={`wayfinding-focus font-grotesque shutter-pill hidden cursor-pointer items-center gap-1.5 rounded-full border border-[#2c2824] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] lg:inline-flex ${
                  drawerOpen ? 'bg-[#a89474]' : 'bg-[#faf7f2]'
                }`}
              >
                <span>{lang === 'kr' ? '카테고리' : 'CATEGORIES'}</span>
                <span aria-hidden="true">{drawerOpen ? '−' : '+'}</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Paired 2px + 1px Double Architectural Rule */}
        <div className="arch-divider w-full" aria-hidden="true" />
      </header>

      {/* Main Content Split: Adaptive 4-Tier Map Plate + Editorial Workspace */}
      <main className="mt-3.5 flex-1 px-[3.5%] pb-12 md:mt-5 md:px-[2.5%]">
        <div className="flex flex-col gap-4 md:gap-5 lg:flex-row lg:items-start lg:gap-6">
          {/* Adaptive Map Plate: Hidden in mobile/tablet 'list' view; wide panoramic in 'split'; expanded in 'map'; sticky on lg+ */}
          <div
            className={
              mobileView === 'list'
                ? 'hidden lg:sticky lg:top-5 lg:z-20 lg:block lg:h-[calc(100dvh-128px)] lg:max-h-[780px] lg:w-[42%] lg:shrink-0 xl:w-[44%]'
                : mobileView === 'map'
                  ? 'relative z-10 h-[58dvh] min-h-[360px] w-full md:h-[520px] lg:sticky lg:top-5 lg:z-20 lg:h-[calc(100dvh-128px)] lg:max-h-[780px] lg:w-[42%] lg:shrink-0 xl:w-[44%]'
                  : 'relative z-10 h-[228px] w-full md:h-[340px] lg:sticky lg:top-5 lg:z-20 lg:h-[calc(100dvh-128px)] lg:max-h-[780px] lg:w-[42%] lg:shrink-0 xl:w-[44%]'
            }
          >
            <MapCanvas
              mode={mode}
              lang={lang}
              places={filteredPlaces}
              selectedPlaceId={selectedPlaceId}
              hoveredPlaceId={hoveredPlaceId}
              onSelectPlace={handleSelectPlace}
              activeRoute={activeRoute}
              selectedStopOrder={selectedStopOrder}
              onSelectStop={handleSelectStop}
              focusTarget={focusTarget}
              layoutKey={mobileView}
            />
          </div>

          {/* Right Workspace Stream */}
          <div className="min-w-0 flex-1 space-y-4 md:space-y-6">
            {/* Compact Selected-Pin Preview Bar when browsing Full Map on Mobile/Tablet */}
            {mobileView === 'map' && mode === 'places' && selectedPlace ? (
              <div className="border-[1.5px] border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-3.5 lg:hidden">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-grotesque tabular-nums inline-flex min-w-0 items-center gap-1.5 truncate rounded-full border border-[#2c2824]/45 bg-[#ece5d8] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]">
                    <CategoryStampIcon category={selectedPlace.category} size={13} />
                    <span className="truncate">
                      {selectedIndexFormatted} ·{' '}
                      {lang === 'kr'
                        ? CATEGORY_META[selectedPlace.category].labelKo
                        : CATEGORY_META[selectedPlace.category].shortLabel.toUpperCase()}
                    </span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepPlace(-1)}
                      aria-label="Previous spot"
                      className="wayfinding-focus flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/45 bg-[#faf7f2] text-[13px] text-[#2c2824]"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepPlace(1)}
                      aria-label="Next spot"
                      className="wayfinding-focus flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/45 bg-[#faf7f2] text-[13px] text-[#2c2824]"
                    >
                      →
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-start gap-3">
                  {selectedPlace.photos[0] ? (
                    <div className="h-16 w-16 shrink-0 overflow-hidden border border-[#2c2824]/35 bg-[#ece5d8]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedPlace.photos[0].url}
                        alt={selectedPlace.photos[0].alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-grotesque text-balance text-[18px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#2c2824]">
                      {lang === 'kr' && selectedPlace.nameKo
                        ? selectedPlace.nameKo
                        : selectedPlace.nameEn}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[13px] text-[#3b352f]">
                      {selectedPlace.summaryEn}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileView('split')}
                    className="wayfinding-focus font-grotesque shutter-pill-sand inline-flex min-h-[30px] cursor-pointer items-center rounded-full border border-[#2c2824] bg-[#a89474] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                  >
                    {lang === 'kr' ? '상세 보기' : 'VIEW DETAILS'}
                  </button>
                  {selectedPlace.naverMapUrl ? (
                    <a
                      href={selectedPlace.naverMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wayfinding-focus font-grotesque shutter-pill inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#2c2824] bg-[#faf7f2] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                    >
                      <span>{lang === 'kr' ? '네이버 지도' : 'NAVER MAP'}</span>
                      <span className="shutter-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}

            {mode === 'places' ? (
              <CategoryFilterBar
                lang={lang}
                totalPlacesCount={places.length}
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  setSelectedPlaceId(null);
                  setHoveredPlaceId(null);
                }}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                drawerOpen={drawerOpen}
                onToggleDrawer={() => setDrawerOpen((prev) => !prev)}
                onCloseDrawer={() => setDrawerOpen(false)}
              />
            ) : null}

            {mode === 'routes' && activeRoute ? (
              <RouteDetailView
                allRoutes={routes}
                filteredRoutes={filteredRoutes}
                activeRoute={activeRoute}
                selectedTheme={selectedRouteTheme}
                onSelectTheme={handleSelectTheme}
                onSelectRoute={handleSelectRoute}
                lang={lang}
                selectedStopOrder={selectedStopOrder}
                onSelectStop={handleSelectStop}
                onOpenPilotModal={(cta, contextName) =>
                  setPilotModal({ cta, contextName })
                }
              />
            ) : (
              <>
                <div ref={detailAnchorRef} />
                {selectedPlace ? (
                  <PlaceDetailView
                    place={selectedPlace}
                    indexNumber={selectedIndexFormatted}
                    totalCount={filteredPlaces.length}
                    lang={lang}
                    onPrevPlace={() => handleStepPlace(-1)}
                    onNextPlace={() => handleStepPlace(1)}
                    onClose={() => setSelectedPlaceId(null)}
                    onOpenPilotModal={(cta, placeName) =>
                      setPilotModal({ cta, contextName: placeName })
                    }
                  />
                ) : null}

                <PlaceListPanel
                  places={filteredPlaces}
                  lang={lang}
                  selectedPlaceId={selectedPlaceId}
                  filterKey={`${selectedCategory}-${lang}`}
                  onSelectPlace={handleSelectPlace}
                  onHoverPlace={setHoveredPlaceId}
                  onResetFilters={handleResetFilters}
                />
              </>
            )}
          </div>
        </div>
      </main>

      {/* Architectural Hairline Footer */}
      <footer className="flex h-8 items-center justify-between border-t-2 border-[#2c2824] bg-[#e2dacb] px-[3%] text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] md:px-[2.5%]">
        <span className="hidden sm:inline">{mapName.toUpperCase()}</span>
        <span className="ml-auto">
          © 2026{' '}
          <a
            href={STUDIO_HUB_URL}
            className="wayfinding-focus hover:underline underline-offset-4"
          >
            SHOTSHOT STUDIO
          </a>{' '}
          · FREE MAP MVP · DATA © OPENSTREETMAP
        </span>
      </footer>

      {/* Warm Alabaster Pilot Service Dialog (portaled to body) */}
      {pilotModal && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-[#2c2824]/45 p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Pilot service information"
              onClick={() => setPilotModal(null)}
            >
              <div
                className="w-full max-w-md border-2 border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-6 text-[#2c2824]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#2c2824]/20 pb-3">
                  <span className="font-grotesque rounded-full border border-[#2c2824] bg-[#a89474] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]">
                    {lang === 'kr' ? '파일럿 단계' : 'PILOT STAGE'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPilotModal(null)}
                    className="wayfinding-focus font-grotesque shutter-pill cursor-pointer rounded-full border border-[#2c2824] bg-[#e2dacb] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                  >
                    {lang === 'kr' ? '닫기' : 'CLOSE'}
                  </button>
                </div>

                <h3 className="font-serif-display mt-4 text-balance text-[22px] font-normal leading-[1.25] text-[#2c2824]">
                  {pilotModal.cta.headline}
                </h3>
                <p className="mt-1 text-[13px] font-medium text-[#6e6256]">
                  at {pilotModal.contextName}
                </p>
                <p className="mt-3 text-[15px] leading-[1.6] text-[#2c2824]">
                  {pilotModal.cta.description}
                </p>
                <p className="mt-3 border-t border-[#2c2824]/20 pt-3 text-[13px] leading-[1.5] text-[#3b352f]">
                  Booking procedures, session pricing, and photo delivery options are currently being finalized by the Shotshot team. Exploring the map and walking routes remains free.
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
