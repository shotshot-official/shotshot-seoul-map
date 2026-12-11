'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl, {
  type GeoJSONSource,
  type Map as MapLibreMap,
  type Marker,
} from 'maplibre-gl';
import {
  CARTO_FALLBACK_STYLE,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  PRIMARY_MAP_STYLE_URL,
} from '@/lib/map-config';
import type { GeoPoint, ShotshotPlace } from '@/types/place';
import type { PhotoSpotRoute } from '@/types/route';
import {
  CATEGORY_ACCENT_COLOR,
  getCategoryPinSvgMarkup,
} from './CategoryStampIcon';
import type { ExplorerMode, UiLanguage } from './MapExplorerShell';

interface MapCanvasProps {
  mode: ExplorerMode;
  lang: UiLanguage;
  places: ShotshotPlace[];
  selectedPlaceId: string | null;
  hoveredPlaceId: string | null;
  onSelectPlace: (place: ShotshotPlace) => void;
  activeRoute: PhotoSpotRoute | null;
  selectedStopOrder: number | null;
  onSelectStop: (order: number, coordinates: GeoPoint) => void;
  focusTarget: {
    coordinates: GeoPoint;
    zoom?: number;
    seq: number;
  } | null;
  layoutKey?: string;
}

function formatPinNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function applyPinState(
  button: HTMLButtonElement,
  isSelected: boolean,
  isHovered: boolean,
): void {
  const circle = button.querySelector<HTMLSpanElement>('[data-pin-circle]');
  const label = button.querySelector<HTMLSpanElement>('[data-pin-label]');
  const accent = button.dataset.pinAccent ?? '#a89474';

  button.style.zIndex = isSelected ? '35' : isHovered ? '28' : '10';
  button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

  if (circle) {
    if (isSelected) {
      circle.style.backgroundColor = '#ece5d8';
      circle.style.color = '#2c2824';
      circle.style.borderColor = '#2c2824';
      circle.style.outline = `2.5px solid ${accent}`;
      circle.style.outlineOffset = '3px';
      circle.style.transform = 'scale(1.16)';
    } else if (isHovered) {
      circle.style.backgroundColor = '#faf7f2';
      circle.style.color = '#2c2824';
      circle.style.borderColor = '#2c2824';
      circle.style.outline = `2px solid ${accent}`;
      circle.style.outlineOffset = '2px';
      circle.style.transform = 'scale(1.12)';
    } else {
      circle.style.backgroundColor = '#faf7f2';
      circle.style.color = '#2c2824';
      circle.style.borderColor = '#2c2824';
      circle.style.outline = 'none';
      circle.style.outlineOffset = '0px';
      circle.style.transform = 'scale(1)';
    }
  }

  if (label) {
    const showLabel = isSelected || isHovered;
    label.style.opacity = showLabel ? '1' : '0';
    label.style.pointerEvents = showLabel ? 'auto' : 'none';
  }
}

export function MapCanvas({
  mode,
  lang,
  places,
  selectedPlaceId,
  hoveredPlaceId,
  onSelectPlace,
  activeRoute,
  selectedStopOrder,
  onSelectStop,
  focusTarget,
  layoutKey,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const placeMarkersRef = useRef<
    Map<string, { marker: Marker; button: HTMLButtonElement }>
  >(new Map());
  const stopMarkersRef = useRef<Marker[]>([]);
  const fallbackAppliedRef = useRef(false);
  const onSelectPlaceRef = useRef(onSelectPlace);
  const onSelectStopRef = useRef(onSelectStop);

  const [usingFallbackTiles, setUsingFallbackTiles] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [telemetry, setTelemetry] = useState<{
    lat: number;
    lng: number;
    zoom: number;
  }>({
    lat: DEFAULT_MAP_CENTER.lat,
    lng: DEFAULT_MAP_CENTER.lng,
    zoom: DEFAULT_MAP_ZOOM,
  });

  onSelectPlaceRef.current = onSelectPlace;
  onSelectStopRef.current = onSelectStop;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) {
      return;
    }

    const map = new maplibregl.Map({
      container,
      style: PRIMARY_MAP_STYLE_URL,
      center: [DEFAULT_MAP_CENTER.lng, DEFAULT_MAP_CENTER.lat],
      zoom: DEFAULT_MAP_ZOOM,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');

    const handleLoad = () => {
      setMapReady(true);
    };

    const handleMove = () => {
      const center = map.getCenter();
      setTelemetry({
        lat: center.lat,
        lng: center.lng,
        zoom: map.getZoom(),
      });
    };

    const handleError = () => {
      if (!fallbackAppliedRef.current) {
        fallbackAppliedRef.current = true;
        setUsingFallbackTiles(true);
        map.setStyle(CARTO_FALLBACK_STYLE);
      }
    };

    map.on('load', handleLoad);
    map.on('move', handleMove);
    map.on('error', handleError);
    mapRef.current = map;

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.resize();
          })
        : null;
    observer?.observe(container);

    return () => {
      observer?.disconnect();
      for (const entry of placeMarkersRef.current.values()) {
        entry.marker.remove();
      }
      placeMarkersRef.current.clear();
      for (const marker of stopMarkersRef.current) {
        marker.remove();
      }
      stopMarkersRef.current = [];
      map.off('load', handleLoad);
      map.off('move', handleMove);
      map.off('error', handleError);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync MapLibre canvas dimensions when mobile/tablet view toggle changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !layoutKey) return;
    const raf = window.requestAnimationFrame(() => {
      map.resize();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [layoutKey]);

  // Render numbered editorial index markers (01..19)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const entry of placeMarkersRef.current.values()) {
      entry.marker.remove();
    }
    placeMarkersRef.current.clear();

    if (mode !== 'places') {
      return;
    }

    places.forEach((place, idx) => {
      const numLabel = formatPinNumber(idx);
      const displayName =
        lang === 'kr' && place.nameKo ? place.nameKo : place.nameEn;

      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.pinAccent = CATEGORY_ACCENT_COLOR[place.category] ?? '#a89474';
      button.className =
        'wayfinding-focus group relative flex h-11 w-11 cursor-pointer items-center justify-center border-0 bg-transparent p-0';
      button.setAttribute('aria-label', `${numLabel} ${displayName}`);

      const circle = document.createElement('span');
      circle.setAttribute('data-pin-circle', 'true');
      circle.className =
        'relative flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#2c2824] bg-[#faf7f2] text-[#2c2824] transition-[transform,background-color,border-color] duration-150 group-hover:bg-[#a89474]';
      circle.innerHTML = getCategoryPinSvgMarkup(place.category, 20);

      const label = document.createElement('span');
      label.setAttribute('data-pin-label', 'true');
      label.className =
        'font-grotesque absolute bottom-full mb-2 max-w-[210px] truncate whitespace-nowrap rounded-full border-[1.5px] border-[#2c2824] bg-[#faf7f2] px-3 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#2c2824] transition-opacity duration-150 sm:max-w-[280px]';
      label.textContent = `${numLabel} · ${displayName}`;

      button.appendChild(label);
      button.appendChild(circle);
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        onSelectPlaceRef.current(place);
      });

      applyPinState(
        button,
        place.id === selectedPlaceId,
        place.id === hoveredPlaceId,
      );

      // MapLibre expects [lng, lat]
      const marker = new maplibregl.Marker({ element: button, anchor: 'center' })
        .setLngLat([place.coordinates.lng, place.coordinates.lat])
        .addTo(map);

      placeMarkersRef.current.set(place.id, { marker, button });
    });
  }, [hoveredPlaceId, lang, mode, places, selectedPlaceId]);

  useEffect(() => {
    for (const [id, entry] of placeMarkersRef.current.entries()) {
      applyPinState(
        entry.button,
        id === selectedPlaceId,
        id === hoveredPlaceId,
      );
    }
  }, [hoveredPlaceId, selectedPlaceId]);

  // Render Route line & side-by-side [icon + 01] stop capsules
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const marker of stopMarkersRef.current) {
      marker.remove();
    }
    stopMarkersRef.current = [];

    if (mode === 'routes' && activeRoute) {
      for (const stop of activeRoute.stops) {
        const isSelected = stop.order === selectedStopOrder;
        const stopNum = String(stop.order).padStart(2, '0');
        const stopLabel = lang === 'kr' && stop.titleKo ? stop.titleKo : stop.titleEn;

        const btn = document.createElement('button');
        btn.type = 'button';
        const stopCat = stop.category ?? 'photo-spot';
        btn.dataset.pinAccent = CATEGORY_ACCENT_COLOR[stopCat] ?? '#8c7298';
        btn.className =
          'wayfinding-focus group relative flex h-11 cursor-pointer items-center justify-center border-0 bg-transparent px-1';
        btn.setAttribute('aria-label', `${stopNum} ${stopLabel}`);

        const label = document.createElement('span');
        label.setAttribute('data-pin-label', 'true');
        label.className =
          'font-grotesque absolute bottom-full mb-2 max-w-[210px] truncate whitespace-nowrap rounded-full border-[1.5px] border-[#2c2824] bg-[#faf7f2] px-3 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#2c2824] transition-opacity duration-150 sm:max-w-[280px]';
        label.textContent = `${stopNum} · ${stopLabel}`;

        const capsule = document.createElement('span');
        capsule.setAttribute('data-pin-circle', 'true');
        capsule.className =
          'font-grotesque tabular-nums inline-flex h-8 items-center gap-1 rounded-full border-[1.5px] border-[#2c2824] px-2.5 text-[11px] font-semibold leading-none transition-[transform,background-color,border-color] duration-150';
        capsule.innerHTML = `${getCategoryPinSvgMarkup(stop.category ?? 'photo-spot', 15)}<span>${stopNum}</span>`;

        btn.appendChild(label);
        btn.appendChild(capsule);
        applyPinState(btn, isSelected, false);

        btn.addEventListener('click', (event) => {
          event.stopPropagation();
          onSelectStopRef.current(stop.order, stop.coordinates);
        });

        const marker = new maplibregl.Marker({ element: btn, anchor: 'center' })
          .setLngLat([stop.coordinates.lng, stop.coordinates.lat])
          .addTo(map);
        stopMarkersRef.current.push(marker);
      }
    }

    const sourceId = 'shotshot-route-source';
    const layerId = 'shotshot-route-line';

    const syncRouteLine = () => {
      try {
        const existingLayer = map.getLayer(layerId);
        const existingSource = map.getSource(sourceId) as GeoJSONSource | undefined;

        if (mode !== 'routes' || !activeRoute) {
          if (existingLayer) map.removeLayer(layerId);
          if (existingSource) map.removeSource(sourceId);
          return;
        }

        const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: activeRoute.pathCoordinates.map((pt) => [pt.lng, pt.lat]),
          },
        };

        if (existingSource) {
          existingSource.setData(geojson);
        } else {
          map.addSource(sourceId, { type: 'geojson', data: geojson });
          map.addLayer({
            id: layerId,
            type: 'line',
            source: sourceId,
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: {
              'line-color': '#2c2824',
              'line-width': 2.5,
              'line-dasharray': [2, 2],
            },
          });
        }
      } catch {
        // Style still initializing; retried on next idle event
      }
    };

    if (map.isStyleLoaded()) {
      syncRouteLine();
    } else {
      map.once('idle', syncRouteLine);
    }

    return () => {
      map.off('idle', syncRouteLine);
    };
  }, [activeRoute, lang, mapReady, mode, selectedStopOrder]);

  // Fit bounds when switching routes in Routes mode
  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !mapReady ||
      mode !== 'routes' ||
      !activeRoute ||
      activeRoute.pathCoordinates.length === 0
    ) {
      return;
    }

    const bounds = new maplibregl.LngLatBounds();
    for (const pt of activeRoute.pathCoordinates) {
      bounds.extend([pt.lng, pt.lat]);
    }
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    map.fitBounds(bounds, {
      padding: { top: 76, right: 76, bottom: 76, left: 112 },
      maxZoom: 14.6,
      duration: prefersReducedMotion ? 0 : 620,
    });
  }, [activeRoute?.id, mapReady, mode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusTarget) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const options = {
      center: [focusTarget.coordinates.lng, focusTarget.coordinates.lat] as [
        number,
        number,
      ],
      zoom: focusTarget.zoom ?? 14.5,
      padding: { top: 24, right: 24, bottom: 24, left: 24 },
    };

    if (prefersReducedMotion) {
      map.jumpTo(options);
    } else {
      map.flyTo({ ...options, duration: 680, essential: true });
    }
  }, [focusTarget]);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;

    if (mode === 'routes' && activeRoute && activeRoute.pathCoordinates.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      for (const pt of activeRoute.pathCoordinates) {
        bounds.extend([pt.lng, pt.lat]);
      }
      map.fitBounds(bounds, { padding: 48, maxZoom: 15.2, duration: 650 });
      return;
    }

    if (places.length > 0) {
      const bounds = new maplibregl.LngLatBounds();
      for (const place of places) {
        bounds.extend([place.coordinates.lng, place.coordinates.lat]);
      }
      map.fitBounds(bounds, { padding: 48, maxZoom: 14, duration: 650 });
      return;
    }

    map.flyTo({
      center: [DEFAULT_MAP_CENTER.lng, DEFAULT_MAP_CENTER.lat],
      zoom: DEFAULT_MAP_ZOOM,
      duration: 650,
    });
  };

  return (
    <div className="editorial-map relative h-full w-full overflow-hidden rounded-none border-2 border-[#2c2824] bg-[#ece5d8]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Interactive Seoul map"
      />

      {/* Brief Optical Focus-Lock Reticle Pulse on Pin Selection */}
      {focusTarget ? (
        <div
          key={focusTarget.seq}
          aria-hidden="true"
          className="viewfinder-reticle pointer-events-none absolute left-1/2 top-1/2 z-20"
        >
          <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
            <circle
              cx="23"
              cy="23"
              r="17"
              stroke="#2c2824"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle cx="23" cy="23" r="4" stroke="#a89474" strokeWidth="1.5" />
          </svg>
        </div>
      ) : null}

      {/* Bottom-Left Live Coordinate Telemetry Pill (hidden at tight 1024px split so attribution stays clear) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 hidden items-center gap-2 rounded-full border border-[#2c2824]/40 bg-[#faf7f2] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#3b352f] sm:inline-flex lg:hidden xl:inline-flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#a89474]" />
        <span className="font-grotesque tabular-nums">
          {telemetry.lat.toFixed(4)}°N · {telemetry.lng.toFixed(4)}°E · Z
          {telemetry.zoom.toFixed(1)}
        </span>
      </div>

      {/* Bottom-Right Custom Map Attribution Pill */}
      <div
        aria-label="Map data attribution"
        className="font-grotesque pointer-events-auto absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-[#2c2824]/40 bg-[#faf7f2] px-2.5 py-1 text-[11px] font-medium leading-none text-[#3b352f]"
      >
        {usingFallbackTiles ? (
          <a
            href="https://carto.com/attributions"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            © CARTO
          </a>
        ) : (
          <a
            href="https://openfreemap.org"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            © OpenFreeMap
          </a>
        )}
        <span aria-hidden="true">·</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          <span className="sm:hidden">© OSM</span>
          <span className="hidden sm:inline">© OpenStreetMap</span>
        </a>
      </div>

      {/* Top-Right Reset Action */}
      <div className="pointer-events-none absolute right-3 top-3 z-10 flex flex-col items-end gap-1.5">
        <button
          type="button"
          onClick={handleResetView}
          className="wayfinding-focus font-grotesque shutter-pill pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-[#2c2824] bg-[#faf7f2] px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-[#2c2824]"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            aria-hidden="true"
          >
            <circle cx="6" cy="6" r="3.6" />
            <path d="M6 0.6v1.8M6 9.6v1.8M0.6 6h1.8M9.6 6h1.8" />
          </svg>
          <span>
            {mode === 'routes'
              ? lang === 'kr'
                ? '코스 한눈에'
                : 'Full route'
              : lang === 'kr'
                ? '지도 초기화'
                : 'Reset map'}
          </span>
        </button>

        {usingFallbackTiles ? (
          <span className="rounded-full border border-[#2c2824]/45 bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#3b352f]">
            CARTO map
          </span>
        ) : null}
      </div>
    </div>
  );
}
