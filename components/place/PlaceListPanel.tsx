import type { CSSProperties } from 'react';
import { CATEGORY_META } from '@/lib/map-config';
import type { ShotshotPlace } from '@/types/place';
import { CategoryStampIcon } from '../map/CategoryStampIcon';
import type { UiLanguage } from '../map/MapExplorerShell';

interface PlaceListPanelProps {
  places: ShotshotPlace[];
  lang: UiLanguage;
  selectedPlaceId: string | null;
  filterKey: string;
  onSelectPlace: (place: ShotshotPlace) => void;
  onHoverPlace: (placeId: string | null) => void;
  onResetFilters: () => void;
}

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function formatHoursForMeta(place: ShotshotPlace): string {
  const firstHour = place.attributes.openingHours?.[0];
  if (firstHour) {
    return firstHour
      .replace(/(\d{2}:\d{2})\s*[-–]\s*(\d{2}:\d{2})/g, '$1–$2')
      .replace(/\s*[-–]\s*/g, '–');
  }
  if (place.priceSummary) {
    return place.priceSummary;
  }
  if (place.attributes.openingDays) {
    return place.attributes.openingDays;
  }
  return 'Seoul local venue';
}

export function PlaceListPanel({
  places,
  lang,
  selectedPlaceId,
  filterKey,
  onSelectPlace,
  onHoverPlace,
  onResetFilters,
}: PlaceListPanelProps) {
  if (places.length === 0) {
    return (
      <div className="border-t border-[#2c2824]/35 pt-5">
        <p className="font-serif-display text-balance text-[22px] font-normal text-[#2c2824]">
          {lang === 'kr'
            ? '조건에 맞는 장소가 없습니다.'
            : 'No venues match the current filter.'}
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="wayfinding-focus font-grotesque shutter-pill mt-4 inline-flex cursor-pointer items-center rounded-full border border-[#2c2824] bg-[#faf7f2] px-5 py-2 text-[13px] font-semibold leading-none tracking-[0.02em] text-[#2c2824]"
        >
          {lang === 'kr' ? '필터 초기화' : 'Reset filters'}
        </button>
      </div>
    );
  }

  return (
    <div
      key={filterKey}
      className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 md:gap-y-7 lg:grid-cols-1 xl:grid-cols-2 xl:gap-x-7"
      role="list"
      aria-label="Seoul sports and sauna index"
    >
      {places.map((place, index) => {
        const meta = CATEGORY_META[place.category];
        const isSelected = place.id === selectedPlaceId;
        const idxLabel = formatIndex(index);
        const categoryTag =
          lang === 'kr' ? meta.labelKo : meta.shortLabel.toUpperCase();

        const mainTitle =
          lang === 'kr' && place.nameKo ? place.nameKo : place.nameEn;
        const secondaryTitle =
          lang === 'kr' && place.nameKo ? place.nameEn : place.nameKo;

        const leftMeta = formatHoursForMeta(place);
        const rightMeta = place.areaEn
          ? `at ${place.areaEn}`
          : place.attributes.locationText
            ? `at ${place.attributes.locationText}`
            : 'at Seoul';

        return (
          <article
            key={place.id}
            role="listitem"
            onMouseEnter={() => onHoverPlace(place.id)}
            onMouseLeave={() => onHoverPlace(null)}
            style={{ '--stagger': Math.min(index, 8) } as CSSProperties}
            className="entry-rule-sweep spot-stagger flex flex-col justify-between border-t border-[#2c2824]/35 pt-3 md:pt-4"
          >
            <div>
              <button
                type="button"
                onClick={() => onSelectPlace(place)}
                onFocus={() => onHoverPlace(place.id)}
                onBlur={() => onHoverPlace(null)}
                aria-current={isSelected ? 'true' : undefined}
                className="wayfinding-focus group grid w-full cursor-pointer grid-cols-[32px_1fr] gap-x-2 border-0 bg-transparent p-0 text-left"
              >
                <span className="font-serif-display tabular-nums pt-0.5 text-[18px] font-normal leading-[1.35] text-[#3b352f] transition-colors group-hover:text-[#2c2824]">
                  {idxLabel}
                </span>

                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2.5">
                    <h2
                      className={`font-grotesque min-w-0 text-balance text-[18px] font-semibold leading-[1.35] tracking-[-0.01em] text-[#2c2824] ${
                        isSelected ? 'underline decoration-2 underline-offset-4' : ''
                      }`}
                    >
                      {mainTitle}
                    </h2>

                    <span
                      className={`font-grotesque mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
                        isSelected
                          ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                          : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] group-hover:border-[#2c2824] group-hover:bg-[#a89474]'
                      }`}
                    >
                      <CategoryStampIcon category={place.category} size={12} />
                      <span>{categoryTag}</span>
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
                <p className="mt-1.5 line-clamp-2 text-[15px] font-normal leading-[1.6] text-[#2c2824] md:mt-2 md:line-clamp-none">
                  {place.summaryEn}
                </p>

                {place.priceSummary &&
                place.attributes.openingHours &&
                place.attributes.openingHours.length > 0 ? (
                  <p className="tabular-nums mt-1 text-[13px] font-medium text-[#3b352f] md:mt-1.5">
                    {place.priceSummary}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="pl-10">
              <div className="tabular-nums mt-2.5 flex items-baseline justify-between gap-2 border-t border-[#2c2824]/15 pt-2 text-[13px] font-medium leading-[1.5] text-[#3b352f] md:mt-3.5 md:pt-2.5">
                <span className="min-w-0 truncate">{leftMeta}</span>
                <div className="flex shrink-0 items-baseline gap-2">
                  {place.photos.length > 0 ? (
                    <span className="font-grotesque text-[11px] font-semibold tracking-[0.04em] text-[#6e6256]">
                      {lang === 'kr'
                        ? `사진 ${place.photos.length}`
                        : `${place.photos.length} PHOTOS`}
                    </span>
                  ) : null}
                  <span className="text-right font-semibold text-[#2c2824]">
                    {rightMeta}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
