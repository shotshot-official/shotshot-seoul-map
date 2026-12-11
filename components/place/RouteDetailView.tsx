'use client';

import type { CSSProperties } from 'react';
import { ENABLE_SERVICE_CTA } from '@/lib/map-config';
import type { GeoPoint, ServiceCtaConfig } from '@/types/place';
import type { PhotoSpotRoute, RouteTheme } from '@/types/route';
import { CategoryStampIcon } from '../map/CategoryStampIcon';
import type { UiLanguage } from '../map/MapExplorerShell';

interface RouteDetailViewProps {
  allRoutes: PhotoSpotRoute[];
  filteredRoutes: PhotoSpotRoute[];
  activeRoute: PhotoSpotRoute;
  selectedTheme: RouteTheme | 'all';
  onSelectTheme: (theme: RouteTheme | 'all') => void;
  onSelectRoute: (route: PhotoSpotRoute) => void;
  lang: UiLanguage;
  selectedStopOrder: number | null;
  onSelectStop: (order: number, coordinates: GeoPoint) => void;
  onOpenPilotModal: (cta: ServiceCtaConfig, contextName: string) => void;
}

export function RouteDetailView({
  allRoutes,
  filteredRoutes,
  activeRoute,
  selectedTheme,
  onSelectTheme,
  onSelectRoute,
  lang,
  selectedStopOrder,
  onSelectStop,
  onOpenPilotModal,
}: RouteDetailViewProps) {
  const distanceKm = (activeRoute.distanceMeters / 1000).toFixed(1);
  const routeCta = activeRoute.serviceCta ?? activeRoute.snapServiceCta;

  const themeSummaries = Array.from(
    allRoutes.reduce<
      Map<RouteTheme, { theme: RouteTheme; labelEn: string; labelKo: string; count: number }>
    >((acc, route) => {
      const existing = acc.get(route.theme);
      if (existing) {
        existing.count += 1;
      } else {
        acc.set(route.theme, {
          theme: route.theme,
          labelEn: route.themeLabelEn,
          labelKo: route.themeLabelKo ?? route.themeLabelEn,
          count: 1,
        });
      }
      return acc;
    }, new Map()),
  ).map(([, value]) => value);

  const activeThemeTag =
    lang === 'kr'
      ? activeRoute.themeLabelKo ?? activeRoute.themeLabelEn
      : activeRoute.themeLabelEn.toUpperCase();

  return (
    <div className="space-y-6">
      {/* Extensible Route Theme Filter + Route Selector Strip */}
      <div className="space-y-3">
        <div
          className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 py-0.5"
          role="group"
          aria-label="Route themes"
        >
          <button
            type="button"
            onClick={() => onSelectTheme('all')}
            aria-pressed={selectedTheme === 'all'}
            className={`wayfinding-focus font-grotesque tabular-nums inline-flex min-h-[34px] shrink-0 cursor-pointer items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
              selectedTheme === 'all'
                ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#e2dacb]'
            }`}
          >
            {lang === 'kr' ? `전체 코스 ${allRoutes.length}` : `ALL ROUTES ${allRoutes.length}`}
          </button>

          {themeSummaries.map((item) => {
            const isSelected = selectedTheme === item.theme;
            return (
              <button
                key={item.theme}
                type="button"
                onClick={() => onSelectTheme(item.theme)}
                aria-pressed={isSelected}
                className={`wayfinding-focus font-grotesque tabular-nums inline-flex min-h-[34px] shrink-0 cursor-pointer items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
                  isSelected
                    ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                    : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#e2dacb]'
                }`}
              >
                {lang === 'kr'
                  ? `${item.labelKo} ${item.count}`
                  : `${item.labelEn.toUpperCase()} ${item.count}`}
              </button>
            );
          })}
        </div>

        {filteredRoutes.length > 1 ? (
          <div
            className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
            aria-label="Choose a route"
          >
            {filteredRoutes.map((route, idx) => {
              const isSelected = route.id === activeRoute.id;
              const routeKm = (route.distanceMeters / 1000).toFixed(1);
              const numLabel = String(idx + 1).padStart(2, '0');
              const themeTag =
                lang === 'kr'
                  ? route.themeLabelKo ?? route.themeLabelEn
                  : route.themeLabelEn.toUpperCase();

              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => onSelectRoute(route)}
                  aria-pressed={isSelected}
                  className={`wayfinding-focus grid cursor-pointer grid-cols-[32px_1fr] gap-x-2 p-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-2 border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] text-[#2c2824]'
                      : 'border border-[#2c2824]/35 bg-[#f3eee5] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#faf7f2]'
                  }`}
                >
                  <span className="font-serif-display tabular-nums text-[18px] font-normal leading-[1.2] text-[#2c2824]">
                    {numLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-grotesque min-w-0 text-balance text-[15px] font-semibold leading-[1.35]">
                        {lang === 'kr' && route.titleKo ? route.titleKo : route.titleEn}
                      </span>
                      <span
                        className={`font-grotesque shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-[0.04em] ${
                          isSelected
                            ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                            : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824]'
                        }`}
                      >
                        {themeTag}
                      </span>
                    </div>
                    <p className="tabular-nums mt-1.5 text-[13px] font-medium text-[#3b352f]">
                      ~{route.estimatedMinutes} min · {routeKm} km · {route.stops.length} stops
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Active Route Header */}
      <div className="border-t border-[#2c2824]/40 pt-4">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <h2 className="font-serif-display min-w-0 text-balance text-[22px] font-normal leading-[1.25] text-[#2c2824]">
            {lang === 'kr' && activeRoute.titleKo
              ? activeRoute.titleKo
              : activeRoute.titleEn}
          </h2>
          <span className="font-grotesque shrink-0 rounded-full border border-[#2c2824] bg-[#a89474] px-3 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]">
            {activeThemeTag}
          </span>
        </div>

        <p className="mt-2 max-w-[68ch] text-[15px] leading-[1.6] text-[#2c2824]">
          {activeRoute.summaryEn}
        </p>

        <div className="tabular-nums mt-3 flex items-baseline justify-between gap-4 border-t border-[#2c2824]/25 pt-2.5 text-[13px] font-medium text-[#3b352f]">
          <span>
            ~{activeRoute.estimatedMinutes} min · {distanceKm} km · {activeRoute.stops.length}{' '}
            stops
          </span>
          <span className="shrink-0 text-right font-semibold text-[#2c2824]">
            at {activeRoute.areaEn}
          </span>
        </div>
      </div>

      {/* Route Stops with 32px Architectural Hang-Line & Top-Right Category Stamp Pill */}
      <ol
        className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 xl:gap-x-7"
        aria-label="Curated route stops"
      >
        {activeRoute.stops.map((stop, idx) => {
          const isSelected = stop.order === selectedStopOrder;
          const stopNum = String(stop.order).padStart(2, '0');
          const stopCategory = stop.category ?? 'photo-spot';
          const mainTitle =
            lang === 'kr' && stop.titleKo ? stop.titleKo : stop.titleEn;
          const secondaryTitle =
            lang === 'kr' && stop.titleKo ? stop.titleEn : stop.titleKo;
          const tipHeading =
            lang === 'kr'
              ? stop.tipLabelKo ?? '추천 포인트'
              : stop.tipLabelEn ?? (stop.recommendedTimeOfDay ? 'Best light' : 'Tip');
          const tipBody = stop.tipText ?? stop.recommendedTimeOfDay;

          return (
            <li
              key={`${activeRoute.id}-${stop.order}`}
              style={{ '--stagger': Math.min(idx, 8) } as CSSProperties}
              className="entry-rule-sweep spot-stagger border-t border-[#2c2824]/35 pt-3.5"
            >
              <button
                type="button"
                onClick={() => onSelectStop(stop.order, stop.coordinates)}
                aria-current={isSelected ? 'step' : undefined}
                className="wayfinding-focus group grid w-full cursor-pointer grid-cols-[32px_1fr] gap-x-2 border-0 bg-transparent p-0 text-left"
              >
                <span className="font-serif-display tabular-nums pt-0.5 text-[18px] font-normal leading-[1.35] text-[#3b352f] transition-colors group-hover:text-[#2c2824]">
                  {stopNum}
                </span>

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2.5">
                    <h3
                      className={`font-grotesque min-w-0 text-balance text-[18px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#2c2824] ${
                        isSelected ? 'underline decoration-2 underline-offset-4' : ''
                      }`}
                    >
                      {mainTitle}
                    </h3>

                    <span
                      className={`font-grotesque mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
                        isSelected
                          ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                          : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] group-hover:border-[#2c2824] group-hover:bg-[#a89474]'
                      }`}
                    >
                      <CategoryStampIcon category={stopCategory} size={13} />
                      <span>{lang === 'kr' ? '코스' : 'STOP'}</span>
                    </span>
                  </div>

                  {secondaryTitle ? (
                    <p className="mt-1 text-[15px] font-medium leading-[1.45] text-[#3b352f]">
                      {secondaryTitle}
                    </p>
                  ) : null}
                </div>
              </button>

              <div className="pl-10">
                <p className="mt-2 text-[15px] leading-[1.6] text-[#2c2824]">
                  {stop.spotHighlight}
                </p>

                {tipBody ? (
                  <p className="tabular-nums mt-2 border-t border-[#2c2824]/15 pt-2 text-[13px] font-medium text-[#3b352f]">
                    {tipHeading}: {tipBody}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      {ENABLE_SERVICE_CTA && routeCta?.enabled ? (
        <div className="border-[1.5px] border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-5 text-[#2c2824]">
          <h3 className="font-grotesque text-balance text-[18px] font-semibold leading-[1.35] text-[#2c2824]">
            {routeCta.headline}
          </h3>
          <p className="mt-1.5 max-w-[65ch] text-[15px] leading-[1.6] text-[#3b352f]">
            {routeCta.description}
          </p>
          <button
            type="button"
            onClick={() => routeCta && onOpenPilotModal(routeCta, activeRoute.titleEn)}
            className="wayfinding-focus font-grotesque shutter-pill-sand mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2c2824] bg-[#a89474] px-5 py-2 text-[13px] font-semibold leading-none tracking-[0.02em] text-[#2c2824]"
          >
            <span>{routeCta.ctaLabel}</span>
            <span className="shutter-arrow" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
