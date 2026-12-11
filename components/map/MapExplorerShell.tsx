'use client';

import { useMemo, useRef, useState } from 'react';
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
      {/* Architectural 3-Zone Header Band + Double Rule */}
      <header className="bg-[#e2dacb] px-[3.5%] pt-3 md:px-[2.5%] md:pt-4">
        <div className="flex flex-wrap items-center justify-between gap-y-2 gap-x-3 pb-2.5 md:pb-3.5">
          {/* Left on Mobile/Tablet Portrait (< lg): Studio link; Left on lg+: Full Nav */}
          <a
            href={STUDIO_HUB_URL}
            className="wayfinding-focus font-grotesque order-1 inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] opacity-70 transition-opacity hover:opacity-100 lg:hidden"
          >
            <span>← {lang === 'kr' ? '스튜디오' : 'STUDIO'}</span>
          </a>

          <nav
            aria-label="Primary map modes"
            className="order-4 flex items-center gap-2.5 whitespace-nowrap lg:order-1 lg:flex-1 lg:gap-3"
          >
            <a
              href={STUDIO_HUB_URL}
              className="wayfinding-focus font-grotesque hidden items-center gap-1 whitespace-nowrap text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] opacity-65 transition-opacity hover:opacity-100 lg:inline-flex"
            >
              <span>← {lang === 'kr' ? '스튜디오' : 'STUDIO'}</span>
            </a>

            <span
              aria-hidden="true"
              className="hidden h-3.5 w-[1px] bg-[#2c2824]/35 lg:inline-block"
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

          {/* Center: Chiseled Serif Brand Wordmark */}
          <h1 className="font-serif-display order-2 text-center text-[22px] font-normal leading-[1.05] tracking-[0.02em] text-[#2c2824] md:text-[32px] lg:order-2">
            SHOTSHOT MAP
          </h1>

          {/* Mobile/Tablet View Switcher Pill (< lg) */}
          <div
            className="order-5 inline-flex shrink-0 items-center rounded-full border border-[#2c2824]/50 bg-[#faf7f2] p-0.5 lg:hidden"
            role="group"
            aria-label="Layout view mode"
          >
            {(
              [
                { id: 'split', en: 'Split', kr: '함께' },
                { id: 'map', en: 'Map', kr: '지도' },
                { id: 'list', en: 'List', kr: '목록' },
              ] as const
            ).map((option) => {
              const active = mobileView === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMobileView(option.id)}
                  aria-pressed={active}
                  className={`wayfinding-focus font-grotesque cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] transition-colors ${
                    active
                      ? 'bg-[#a89474] text-[#2c2824]'
                      : 'bg-transparent text-[#3b352f] hover:text-[#2c2824]'
                  }`}
                >
                  {lang === 'kr' ? option.kr : option.en}
                </button>
              );
            })}
          </div>

          {/* Right: EN / KR Toggle + Categories Quick Pill */}
          <div className="order-3 flex items-center justify-end gap-2 lg:flex-1 lg:gap-3">
            <div
              className="font-grotesque flex items-center gap-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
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
              <span aria-hidden="true">/</span>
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
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-serif-display text-[18px] leading-[1.3] text-[#2c2824]">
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
                    className="wayfinding-focus font-grotesque shutter-pill cursor-pointer rounded-full border border-[#2c2824] bg-[#a89474] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                  >
                    {lang === 'kr' ? '상세 보기' : 'VIEW DETAILS'}
                  </button>
                  {selectedPlace.naverMapUrl ? (
                    <a
                      href={selectedPlace.naverMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wayfinding-focus font-grotesque inline-flex items-center gap-1 rounded-full border border-[#2c2824]/55 bg-[#faf7f2] px-3.5 py-1 text-[11px] font-semibold tracking-[0.04em] text-[#2c2824]"
                    >
                      <span>Naver Map</span>
                      <span aria-hidden="true">↗</span>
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

      {/* Warm Alabaster Pilot Service Dialog */}
      {pilotModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c2824]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pilot service information"
        >
          <div className="w-full max-w-md border-2 border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-6 text-[#2c2824]">
            <div className="flex items-center justify-between gap-2 border-b border-[#2c2824]/20 pb-3">
              <span className="rounded-full border border-[#2c2824] bg-[#a89474] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]">
                PILOT STAGE
              </span>
              <button
                type="button"
                onClick={() => setPilotModal(null)}
                className="wayfinding-focus font-grotesque shutter-pill cursor-pointer rounded-full border border-[#2c2824] bg-[#e2dacb] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
              >
                CLOSE
              </button>
            </div>

            <h3 className="font-serif-display mt-4 text-[22px] font-normal leading-[1.25] text-[#2c2824]">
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
        </div>
      ) : null}
    </div>
  );
}
