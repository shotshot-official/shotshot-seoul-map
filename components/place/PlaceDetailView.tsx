'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATEGORY_META, ENABLE_SERVICE_CTA } from '@/lib/map-config';
import type { ServiceCtaConfig, ShotshotPlace } from '@/types/place';
import { CategoryStampIcon } from '../map/CategoryStampIcon';
import type { UiLanguage } from '../map/MapExplorerShell';

interface PlaceDetailViewProps {
  place: ShotshotPlace;
  indexNumber: string;
  totalCount: number;
  lang: UiLanguage;
  onPrevPlace: () => void;
  onNextPlace: () => void;
  onClose: () => void;
  onOpenPilotModal: (cta: ServiceCtaConfig, placeName: string) => void;
}

export function PlaceDetailView({
  place,
  indexNumber,
  totalCount,
  lang,
  onPrevPlace,
  onNextPlace,
  onClose,
  onOpenPilotModal,
}: PlaceDetailViewProps) {
  const meta = CATEGORY_META[place.category];
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showPhotoLightbox, setShowPhotoLightbox] = useState(false);
  const [copiedKorean, setCopiedKorean] = useState(false);
  const [showLargeKoreanCard, setShowLargeKoreanCard] = useState(false);

  useEffect(() => {
    setPhotoIndex(0);
    setShowPhotoLightbox(false);
  }, [place.id]);

  useEffect(() => {
    if (!showPhotoLightbox && !showLargeKoreanCard) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showPhotoLightbox) {
          setShowPhotoLightbox(false);
        } else if (showLargeKoreanCard) {
          setShowLargeKoreanCard(false);
        }
        return;
      }

      if (showPhotoLightbox && place.photos.length > 1) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          setPhotoIndex(
            (prev) => (prev - 1 + place.photos.length) % place.photos.length,
          );
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          setPhotoIndex((prev) => (prev + 1) % place.photos.length);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [place.photos.length, showLargeKoreanCard, showPhotoLightbox]);

  const safePhotoIndex =
    place.photos.length > 0 ? photoIndex % place.photos.length : 0;
  const activePhoto = place.photos[safePhotoIndex];
  const totalFormatted = String(totalCount).padStart(2, '0');

  const handleCopyKorean = async () => {
    const textToCopy = place.nameKo
      ? `${place.nameKo}${place.attributes.locationText ? ` (${place.attributes.locationText})` : ''}`
      : place.nameEn;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedKorean(true);
      window.setTimeout(() => setCopiedKorean(false), 2000);
    } catch {
      setCopiedKorean(false);
    }
  };

  return (
    <section
      aria-label="Selected venue details"
      className="spot-stagger rounded-none border-[1.5px] border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-4 text-[#2c2824] sm:p-5 md:p-6"
    >
      {/* Single-Row Responsive Toolbar: Category Stamp + Circular 01/19 Stepper + Close */}
      <div className="flex items-center justify-between gap-2 border-b border-[#2c2824]/20 pb-3">
        <span className="font-grotesque tabular-nums inline-flex min-w-0 items-center gap-1.5 truncate rounded-full border border-[#2c2824]/45 bg-[#ece5d8] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] sm:px-3">
          <CategoryStampIcon category={place.category} size={14} />
          <span className="truncate">
            {lang === 'kr'
              ? `${indexNumber} · ${meta.labelKo}`
              : `${indexNumber} · ${meta.shortLabel.toUpperCase()}`}
            {place.areaEn ? (
              <span className="hidden sm:inline"> · {place.areaEn}</span>
            ) : null}
          </span>
        </span>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {totalCount > 1 ? (
            <div className="flex items-center gap-1 sm:gap-1.5" aria-label="Step between spots">
              <button
                type="button"
                onClick={onPrevPlace}
                aria-label="Previous spot"
                className="wayfinding-focus flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/45 bg-[#faf7f2] text-[13px] text-[#2c2824] transition-colors hover:border-[#2c2824] hover:bg-[#e2dacb] sm:h-8 sm:w-8"
              >
                ←
              </button>
              <span className="font-grotesque tabular-nums px-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#6e6256] sm:px-1">
                {indexNumber} / {totalFormatted}
              </span>
              <button
                type="button"
                onClick={onNextPlace}
                aria-label="Next spot"
                className="wayfinding-focus flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2c2824]/45 bg-[#faf7f2] text-[13px] text-[#2c2824] transition-colors hover:border-[#2c2824] hover:bg-[#e2dacb] sm:h-8 sm:w-8"
              >
                →
              </button>
            </div>
          ) : null}

          <button
            type="button"
            onClick={onClose}
            className="wayfinding-focus font-grotesque shutter-pill inline-flex cursor-pointer items-center rounded-full border border-[#2c2824] bg-[#e2dacb] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] sm:px-3.5"
          >
            {lang === 'kr' ? '닫기' : 'CLOSE'}
          </button>
        </div>
      </div>

      {/* Real Google Maps Photo Gallery (shown on venue selection, uncropped object-contain) */}
      {activePhoto ? (
        <div className="mt-4 border-b border-[#2c2824]/20 pb-4">
          <button
            type="button"
            onClick={() => setShowPhotoLightbox(true)}
            aria-label="Enlarge venue photo"
            className="wayfinding-focus relative flex max-h-[380px] min-h-[220px] w-full cursor-zoom-in items-center justify-center overflow-hidden border border-[#2c2824]/40 bg-[#ece5d8] p-0 sm:max-h-[430px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.url}
              alt={activePhoto.alt}
              decoding="async"
              className="max-h-[380px] w-full object-contain sm:max-h-[430px]"
            />
          </button>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
            <span className="tabular-nums">
              {String(safePhotoIndex + 1).padStart(2, '0')} /{' '}
              {String(place.photos.length).padStart(2, '0')}
              {activePhoto.credit ? ` · ${activePhoto.credit}` : ''}
            </span>
            {place.photos.length > 1 ? (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIndex(
                      (safePhotoIndex - 1 + place.photos.length) %
                        place.photos.length,
                    )
                  }
                  className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#2c2824]/45 bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#e2dacb]"
                >
                  {lang === 'kr' ? '이전' : 'PREV'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIndex((safePhotoIndex + 1) % place.photos.length)
                  }
                  className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#2c2824]/45 bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#e2dacb]"
                >
                  {lang === 'kr' ? '다음' : 'NEXT'}
                </button>
              </div>
            ) : null}
          </div>

          {place.photos.length > 1 ? (
            <div
              className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5"
              role="group"
              aria-label="Venue photo thumbnails"
            >
              {place.photos.map((photo, idx) => {
                const isActiveThumb = idx === safePhotoIndex;
                return (
                  <button
                    key={photo.url}
                    type="button"
                    onClick={() => setPhotoIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${place.photos.length}`}
                    aria-pressed={isActiveThumb}
                    className={`wayfinding-focus relative h-16 w-24 shrink-0 cursor-pointer overflow-hidden border bg-[#ece5d8] p-0 transition-opacity sm:h-[72px] sm:w-28 ${
                      isActiveThumb
                        ? 'border-2 border-[#2c2824] opacity-100'
                        : 'border-[#2c2824]/30 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Title & Editorial Copy */}
      <div className="mt-4">
        <h2 className="font-serif-display text-balance text-[22px] font-normal leading-[1.25] text-[#2c2824]">
          {lang === 'kr' && place.nameKo ? place.nameKo : place.nameEn}
        </h2>
        {place.nameKo ? (
          <p className="mt-1 text-[15px] font-medium leading-[1.45] text-[#3b352f]">
            {lang === 'kr' ? place.nameEn : place.nameKo}
          </p>
        ) : null}

        <p className="mt-3 max-w-[68ch] text-[15px] font-normal leading-[1.65] text-[#2c2824]">
          {place.editorialBodyEn ?? place.summaryEn}
        </p>

        {place.tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {place.tags.map((tag) => (
              <span
                key={tag}
                className="font-grotesque rounded-full border border-[#2c2824]/30 bg-[#f3eee5] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#3b352f]"
              >
                {tag.toUpperCase()}
              </span>
            ))}
            {place.beginnerFriendly ? (
              <span className="font-grotesque rounded-full border border-[#2c2824]/50 bg-[#ece5d8] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-[#2c2824]">
                BEGINNER FRIENDLY
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Compact 2-Column Architectural Specification Table across Mobile & Desktop */}
      <div className="tabular-nums mt-3.5 divide-y divide-[#2c2824]/15 border-y border-[#2c2824]/25 text-[15px] leading-[1.55] text-[#2c2824] sm:mt-4 sm:leading-[1.6]">
        {place.attributes.priceLines.length > 0 ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              PRICING
            </p>
            <ul className="min-w-0 space-y-0.5">
              {place.attributes.priceLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {place.attributes.openingDays || place.attributes.openingHours ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              SCHEDULE
            </p>
            <div className="min-w-0">
              {place.attributes.openingDays ? (
                <p className="font-medium">{place.attributes.openingDays}</p>
              ) : null}
              {place.attributes.openingHours ? (
                <ul className="mt-0.5 space-y-0.5">
                  {place.attributes.openingHours.map((hour) => (
                    <li key={hour}>
                      {hour.replace(/(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})/g, '$1–$2')}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        {place.attributes.facilitiesSummary ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              FACILITIES
            </p>
            <p className="min-w-0 max-w-[68ch]">{place.attributes.facilitiesSummary}</p>
          </div>
        ) : null}

        {place.foreignLanguageNote || place.howToJoin ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              VISITOR NOTES
            </p>
            <div className="min-w-0 max-w-[68ch] space-y-1">
              {place.foreignLanguageNote ? <p>{place.foreignLanguageNote}</p> : null}
              {place.howToJoin ? <p>{place.howToJoin}</p> : null}
            </div>
          </div>
        ) : null}

        {place.attributes.extraNotes.length > 0 ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              LOCAL NOTES
            </p>
            <ul className="min-w-0 space-y-0.5">
              {place.attributes.extraNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {place.attributes.instagramHandle ? (
          <div className="grid grid-cols-[88px_1fr] items-baseline gap-3 py-2.5 sm:grid-cols-[120px_1fr] sm:gap-4 sm:py-3">
            <span className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
              INSTAGRAM
            </span>
            <span className="min-w-0 truncate text-[15px] font-medium text-[#2c2824]">
              {place.attributes.instagramHandle}
            </span>
          </div>
        ) : null}
      </div>

      {/* Korean Door / Taxi Pass Block */}
      <div className="mt-4 border border-[#a89474] bg-[#ece5d8] p-4 text-[#2c2824]">
        <p className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
          KOREAN DOOR / TAXI PASS
        </p>
        <p
          lang={place.nameKo ? 'ko' : undefined}
          className="mt-1 text-[22px] font-bold leading-[1.3] text-[#2c2824]"
        >
          {place.nameKo ?? place.nameEn}
        </p>
        {place.attributes.locationText ? (
          <p className="mt-1 text-[13px] font-medium leading-[1.5] text-[#3b352f]">
            at {place.attributes.locationText}
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyKorean}
            className="wayfinding-focus font-grotesque shutter-pill inline-flex cursor-pointer items-center rounded-full border border-[#2c2824]/60 bg-[#faf7f2] px-4 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
          >
            {copiedKorean ? 'COPIED KOREAN' : 'COPY KOREAN'}
          </button>
          <button
            type="button"
            onClick={() => setShowLargeKoreanCard(true)}
            className="wayfinding-focus font-grotesque shutter-pill inline-flex cursor-pointer items-center rounded-full border border-[#2c2824]/60 bg-[#faf7f2] px-4 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
          >
            LARGE CARD
          </button>
        </div>
      </div>

      {/* Single-node Shutter Wipe Outbound Map Links */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {place.naverMapUrl ? (
          <a
            href={place.naverMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="wayfinding-focus font-grotesque shutter-pill-sand inline-flex items-center gap-1.5 rounded-full border border-[#2c2824] bg-[#a89474] px-5 py-2 text-[13px] font-semibold leading-none tracking-[0.02em] text-[#2c2824]"
          >
            <span>Naver Map</span>
            <span className="shutter-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        ) : null}
        <a
          href={place.googleMapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="wayfinding-focus font-grotesque shutter-pill inline-flex items-center gap-1.5 rounded-full border border-[#2c2824]/60 bg-[#faf7f2] px-5 py-2 text-[13px] font-semibold leading-none tracking-[0.02em] text-[#2c2824]"
        >
          <span>Google Maps</span>
          <span className="shutter-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      </div>

      {/* Optional Pilot CTA */}
      {ENABLE_SERVICE_CTA && place.serviceCta?.enabled ? (
        <div className="mt-5 border-t border-[#2c2824]/20 pt-4">
          <h3 className="font-grotesque text-balance text-[18px] font-semibold leading-[1.35] text-[#2c2824]">
            {place.serviceCta.headline}
          </h3>
          <p className="mt-1.5 max-w-[65ch] text-[15px] leading-[1.6] text-[#3b352f]">
            {place.serviceCta.description}
          </p>
          <button
            type="button"
            onClick={() =>
              place.serviceCta &&
              onOpenPilotModal(place.serviceCta, place.nameEn)
            }
            className="wayfinding-focus font-grotesque shutter-pill mt-3.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2c2824] bg-[#faf7f2] px-5 py-2 text-[13px] font-semibold leading-none tracking-[0.02em] text-[#2c2824]"
          >
            <span>{place.serviceCta.ctaLabel}</span>
            <span className="shutter-arrow" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      ) : null}

      {/* Fullscreen Uncropped Photo Lightbox (portaled to body to escape spot-stagger transform) */}
      {showPhotoLightbox && activePhoto && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex flex-col items-center justify-center overscroll-contain bg-[#2c2824]/85 p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Expanded venue photo"
              onClick={() => setShowPhotoLightbox(false)}
            >
              <div
                className="mb-3 flex w-full max-w-4xl items-center justify-between gap-2 text-[#faf7f2]"
                onClick={(event) => event.stopPropagation()}
              >
                <span className="font-grotesque tabular-nums text-[11px] font-semibold tracking-[0.06em]">
                  {String(safePhotoIndex + 1).padStart(2, '0')} /{' '}
                  {String(place.photos.length).padStart(2, '0')} ·{' '}
                  {lang === 'kr' && place.nameKo ? place.nameKo : place.nameEn}
                </span>
                <div className="flex items-center gap-2">
                  {place.photos.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoIndex(
                            (safePhotoIndex - 1 + place.photos.length) %
                              place.photos.length,
                          )
                        }
                        className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#faf7f2]/50 bg-[#faf7f2] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#e2dacb]"
                      >
                        {lang === 'kr' ? '이전' : 'PREV'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoIndex((safePhotoIndex + 1) % place.photos.length)
                        }
                        className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#faf7f2]/50 bg-[#faf7f2] px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#e2dacb]"
                      >
                        {lang === 'kr' ? '다음' : 'NEXT'}
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setShowPhotoLightbox(false)}
                    className="wayfinding-focus font-grotesque shutter-pill cursor-pointer rounded-full border border-[#2c2824] bg-[#e2dacb] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                  >
                    {lang === 'kr' ? '닫기' : 'CLOSE'}
                  </button>
                </div>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.url}
                alt={activePhoto.alt}
                onClick={(event) => event.stopPropagation()}
                className="max-h-[82dvh] max-w-full border border-[#faf7f2]/40 object-contain"
              />
            </div>,
            document.body,
          )
        : null}

      {/* Fullscreen Korean Display Modal (portaled to body) */}
      {showLargeKoreanCard && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-[#2c2824]/45 p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Large Korean wayfinding card"
              onClick={() => setShowLargeKoreanCard(false)}
            >
              <div
                className="w-full max-w-md border-2 border-[#2c2824] border-t-4 border-t-[#a89474] bg-[#faf7f2] p-6 text-[#2c2824]"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#2c2824]/30 pb-3">
                  <span className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
                    {lang === 'kr'
                      ? '택시 · 입구 제시용 화면'
                      : 'SHOW TO TAXI / ENTRANCE DESK'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLargeKoreanCard(false)}
                    className="wayfinding-focus font-grotesque shutter-pill cursor-pointer rounded-full border border-[#2c2824] bg-[#e2dacb] px-3.5 py-1 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]"
                  >
                    {lang === 'kr' ? '닫기' : 'CLOSE'}
                  </button>
                </div>

                <p
                  lang={place.nameKo ? 'ko' : undefined}
                  className="mt-6 text-[32px] font-bold leading-[1.2] text-[#2c2824]"
                >
                  {place.nameKo ?? place.nameEn}
                </p>
                <p className="mt-2 text-[15px] font-medium leading-[1.45] text-[#3b352f]">
                  {place.nameEn}
                </p>
                {place.attributes.locationText ? (
                  <p className="mt-4 border-t border-[#2c2824]/40 pt-3 text-[15px] leading-[1.6]">
                    at {place.attributes.locationText}
                  </p>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
