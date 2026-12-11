'use client';

import { CATEGORY_META } from '@/lib/map-config';
import type { CategorySummary, PlaceCategory } from '@/types/place';
import { CategoryStampIcon } from './CategoryStampIcon';
import type { UiLanguage } from './MapExplorerShell';

interface CategoryFilterBarProps {
  lang: UiLanguage;
  totalPlacesCount: number;
  categories: CategorySummary[];
  selectedCategory: PlaceCategory | 'all';
  onSelectCategory: (category: PlaceCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  onCloseDrawer: () => void;
}

const MAX_QUICK_CATEGORIES = 3;

export function CategoryFilterBar({
  lang,
  totalPlacesCount,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  drawerOpen,
  onToggleDrawer,
  onCloseDrawer,
}: CategoryFilterBarProps) {
  const populated = categories.filter((c) => c.count > 0);
  const topQuick = populated.slice(0, MAX_QUICK_CATEGORIES);

  const selectedOverflow =
    selectedCategory !== 'all' &&
    !topQuick.some((c) => c.category === selectedCategory)
      ? categories.find((c) => c.category === selectedCategory) ?? null
      : null;

  const quickChips = selectedOverflow ? [...topQuick, selectedOverflow] : topQuick;

  const getLabel = (item: CategorySummary) => {
    const meta = CATEGORY_META[item.category];
    return lang === 'kr'
      ? `${meta.labelKo} ${item.count}`
      : `${meta.shortLabel.toUpperCase()} ${item.count}`;
  };

  return (
    <section aria-label="Category filters and search" className="space-y-2.5 md:space-y-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4 lg:flex-col lg:items-stretch lg:gap-2 xl:flex-row xl:items-center xl:gap-4">
        {/* Single-Row Scrollable Quick Chips + Mobile/Tablet Drawer Toggle */}
        <div className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`wayfinding-focus font-grotesque tabular-nums inline-flex min-h-[34px] shrink-0 cursor-pointer items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
              selectedCategory === 'all'
                ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#e2dacb]'
            }`}
          >
            {lang === 'kr' ? `전체 ${totalPlacesCount}` : `ALL ${totalPlacesCount}`}
          </button>

          {quickChips.map((item) => {
            const isActive = selectedCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onSelectCategory(item.category)}
                aria-pressed={isActive}
                className={`wayfinding-focus font-grotesque tabular-nums inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.06em] transition-colors ${
                  isActive
                    ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                    : 'border-[#2c2824]/45 bg-[#faf7f2] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#e2dacb]'
                }`}
              >
                <CategoryStampIcon category={item.category} size={13} />
                <span>{getLabel(item)}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleDrawer}
            aria-expanded={drawerOpen}
            aria-controls="shotshot-category-drawer"
            className={`wayfinding-focus font-grotesque tabular-nums inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.06em] transition-colors lg:hidden ${
              drawerOpen
                ? 'border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                : 'border-[#2c2824] bg-[#e2dacb] text-[#2c2824] hover:bg-[#a89474]'
            }`}
          >
            <span>
              {lang === 'kr'
                ? `카테고리 ${categories.length}`
                : `CATEGORIES ${categories.length}`}
            </span>
            <span aria-hidden="true">{drawerOpen ? '−' : '+'}</span>
          </button>
        </div>

        {/* Minimalist Bottom-Rule Search Field */}
        <div className="relative w-full shrink-0 md:w-[205px] lg:w-full xl:w-[225px]">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={
              lang === 'kr'
                ? '장소명, 홍대, 복싱...'
                : 'Search venue, area, 로마짐'
            }
            aria-label="Search Seoul places"
            className="wayfinding-focus w-full rounded-none border-0 border-b-[1.5px] border-[#2c2824]/50 bg-transparent py-1 pr-14 text-[15px] text-[#2c2824] placeholder:text-[#3b352f] focus:border-[#2c2824] focus:outline-none md:py-1.5"
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="wayfinding-focus font-grotesque absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-[#2c2824] bg-[#e2dacb] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#a89474]"
            >
              CLEAR
            </button>
          ) : null}
        </div>
      </div>

      {/* Expandable Multi-Column Stone Category Index Drawer */}
      <div
        id="shotshot-category-drawer"
        className="drawer-grid"
        data-open={drawerOpen ? 'true' : 'false'}
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-inner">
          <div className="rounded-none border-y-2 border-[#2c2824] bg-[#e2dacb] p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#2c2824]/30 pb-2.5">
              <span className="font-grotesque text-[11px] font-semibold tracking-[0.06em] text-[#2c2824]">
                {lang === 'kr'
                  ? `전체 카테고리 색인 (${categories.length}개 레이어)`
                  : `CATEGORY INDEX (${categories.length} LAYERS)`}
              </span>

              <div className="flex items-center gap-2">
                {selectedCategory !== 'all' ? (
                  <button
                    type="button"
                    tabIndex={drawerOpen ? 0 : -1}
                    onClick={() => onSelectCategory('all')}
                    className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#2c2824] bg-transparent px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#f3eee5]"
                  >
                    {lang === 'kr' ? '전체 보기' : 'SHOW ALL'}
                  </button>
                ) : null}
                <button
                  type="button"
                  tabIndex={drawerOpen ? 0 : -1}
                  onClick={onCloseDrawer}
                  className="wayfinding-focus font-grotesque cursor-pointer rounded-full border border-[#2c2824] bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-[#2c2824] hover:bg-[#a89474]"
                >
                  {lang === 'kr' ? '접기' : 'CLOSE'}
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-3">
              {categories.map((item) => {
                const meta = CATEGORY_META[item.category];
                const isSelected = selectedCategory === item.category;
                const isEmpty = item.count === 0;

                return (
                  <button
                    key={item.category}
                    type="button"
                    tabIndex={drawerOpen ? 0 : -1}
                    disabled={isEmpty}
                    onClick={() => {
                      onSelectCategory(item.category);
                      onCloseDrawer();
                    }}
                    className={`wayfinding-focus font-grotesque tabular-nums flex items-center justify-between gap-2 rounded-full border px-3.5 py-1.5 text-left text-[11px] font-semibold tracking-[0.06em] transition-colors ${
                      isEmpty
                        ? 'cursor-not-allowed border-[#2c2824]/25 bg-transparent text-[#3b352f]/60'
                        : isSelected
                          ? 'cursor-pointer border-[#2c2824] bg-[#a89474] text-[#2c2824]'
                          : 'cursor-pointer border-[#2c2824]/50 bg-[#faf7f2] text-[#2c2824] hover:border-[#2c2824] hover:bg-[#a89474]'
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <CategoryStampIcon category={item.category} size={13} />
                      <span className="truncate">
                        {lang === 'kr'
                          ? meta.labelKo
                          : meta.shortLabel.toUpperCase()}
                      </span>
                    </span>
                    <span className="shrink-0">{item.count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
