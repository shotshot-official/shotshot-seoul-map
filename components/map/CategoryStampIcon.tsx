import type { PlaceCategory } from '@/types/place';

interface CategoryStampIconProps {
  category: PlaceCategory;
  size?: number;
  className?: string;
}

/** Tasteful muted mineral colors for map pins, category chips, and badges. */
export const CATEGORY_ACCENT_COLOR: Record<PlaceCategory, string> = {
  boxing: '#c96a56',
  gym: '#637f91',
  sauna: '#cc8a48',
  badminton: '#6d8f69',
  'photo-spot': '#8c7298',
  'martial-arts': '#c96a56',
  pilates: '#8c7298',
  dance: '#cc8a48',
  other: '#a89474',
};

const PIN_INNER_SVG: Record<PlaceCategory, string> = {
  boxing:
    '<path d="M7.5 10.5a5 5 0 0 1 5-5h1.5a4.5 4.5 0 0 1 4.5 4.5v2.5a3.5 3.5 0 0 1-3.5 3.5H9.5a2 2 0 0 1-2-2v-3.5Z" fill="#c96a56" fill-opacity="0.78"/><path d="M7.5 10.5H6.2a2.2 2.2 0 0 0-2.2 2.2v.6a2.2 2.2 0 0 0 2.2 2.2H10a1.8 1.8 0 0 0 1.8-1.8v-.2a1.8 1.8 0 0 0-1.8-1.8H7.5" fill="#faf7f2"/><rect x="8.5" y="16" width="7.5" height="3.5" rx="1.2" fill="#c96a56" fill-opacity="0.9"/><path d="M11 17.8h2.5"/>',
  gym:
    '<path d="M8.5 12h7"/><rect x="5.5" y="7" width="3" height="10" rx="1.2" fill="#637f91" fill-opacity="0.82"/><rect x="15.5" y="7" width="3" height="10" rx="1.2" fill="#637f91" fill-opacity="0.82"/><rect x="3" y="9" width="2.5" height="6" rx="1" fill="#637f91" fill-opacity="0.52"/><rect x="18.5" y="9" width="2.5" height="6" rx="1" fill="#637f91" fill-opacity="0.52"/>',
  sauna:
    '<path d="M8.5 11c0-1.3 1.2-1.7 1.2-3S8.5 6.3 8.5 5" stroke="#c96a56"/><path d="M12 11c0-1.3 1.2-1.7 1.2-3S12 6.3 12 5" stroke="#c96a56"/><path d="M15.5 11c0-1.3 1.2-1.7 1.2-3s-1.2-1.7-1.2-3" stroke="#c96a56"/><path d="M4.5 13.5h15v1.8a4.2 4.2 0 0 1-4.2 4.2H8.7a4.2 4.2 0 0 1-4.2-4.2v-1.8Z" fill="#cc8a48" fill-opacity="0.78"/><path d="M3.5 13.5h17"/>',
  badminton:
    '<path d="M9.5 17.5a2.5 2.5 0 0 0 5 0Z" fill="#c96a56" fill-opacity="0.76"/><path d="M9.5 17.5 6 7.5l3.5 2L12 7l2.5 2.5L18 7.5l-3.5 10Z" fill="#6d8f69" fill-opacity="0.55"/><path d="M7.8 12.8h8.4"/>',
  'photo-spot':
    '<rect x="3.5" y="7.5" width="17" height="12" rx="2.6" fill="#8c7298" fill-opacity="0.68"/><path d="M8.2 7.5 9.6 5h4.8l1.4 2.5" fill="#8c7298" fill-opacity="0.45"/><circle cx="12" cy="13.5" r="3.2" fill="#faf7f2"/><circle cx="17" cy="10.3" r=".8" fill="currentColor" stroke="none"/>',
  'martial-arts':
    '<path d="M12 4.5 14 10l5.5 2-5.5 2-2 5.5-2-5.5L4.5 12 10 10z" fill="#c96a56" fill-opacity="0.72"/>',
  pilates:
    '<circle cx="12" cy="12" r="6.5" fill="#8c7298" fill-opacity="0.52"/><circle cx="12" cy="12" r="2.2" fill="#faf7f2"/>',
  dance:
    '<circle cx="12" cy="6.5" r="2" fill="#cc8a48" fill-opacity="0.76"/><path d="m7.5 11.5 4.5-1.5 4.5 1.5"/><path d="M12 10v4.8l-2.8 4.2m2.8-4.2 2.8 4.2"/>',
  other:
    '<path d="M12 4.5 14 10l5.5 2-5.5 2-2 5.5-2-5.5L4.5 12 10 10z" fill="#a89474" fill-opacity="0.76"/>',
};

/** Returns inline `<svg>` markup for imperative MapLibre stamp pin elements. */
export function getCategoryPinSvgMarkup(
  category: PlaceCategory,
  size = 18,
): string {
  const inner = PIN_INNER_SVG[category] ?? PIN_INNER_SVG.other;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

/** Recognizable tinted category icon shared across filter chips, list pills, and map pins. */
export function CategoryStampIcon({
  category,
  size = 14,
  className = '',
}: CategoryStampIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`.trim()}
    >
      {category === 'boxing' && (
        <>
          <path
            d="M7.5 10.5a5 5 0 0 1 5-5h1.5a4.5 4.5 0 0 1 4.5 4.5v2.5a3.5 3.5 0 0 1-3.5 3.5H9.5a2 2 0 0 1-2-2v-3.5Z"
            fill="#c96a56"
            fillOpacity={0.78}
          />
          <path
            d="M7.5 10.5H6.2a2.2 2.2 0 0 0-2.2 2.2v.6a2.2 2.2 0 0 0 2.2 2.2H10a1.8 1.8 0 0 0 1.8-1.8v-.2a1.8 1.8 0 0 0-1.8-1.8H7.5"
            fill="#faf7f2"
          />
          <rect
            x="8.5"
            y="16"
            width="7.5"
            height="3.5"
            rx="1.2"
            fill="#c96a56"
            fillOpacity={0.9}
          />
          <path d="M11 17.8h2.5" />
        </>
      )}
      {category === 'gym' && (
        <>
          <path d="M8.5 12h7" />
          <rect
            x="5.5"
            y="7"
            width="3"
            height="10"
            rx="1.2"
            fill="#637f91"
            fillOpacity={0.82}
          />
          <rect
            x="15.5"
            y="7"
            width="3"
            height="10"
            rx="1.2"
            fill="#637f91"
            fillOpacity={0.82}
          />
          <rect
            x="3"
            y="9"
            width="2.5"
            height="6"
            rx="1"
            fill="#637f91"
            fillOpacity={0.52}
          />
          <rect
            x="18.5"
            y="9"
            width="2.5"
            height="6"
            rx="1"
            fill="#637f91"
            fillOpacity={0.52}
          />
        </>
      )}
      {category === 'sauna' && (
        <>
          <path d="M8.5 11c0-1.3 1.2-1.7 1.2-3S8.5 6.3 8.5 5" stroke="#c96a56" />
          <path d="M12 11c0-1.3 1.2-1.7 1.2-3S12 6.3 12 5" stroke="#c96a56" />
          <path d="M15.5 11c0-1.3 1.2-1.7 1.2-3s-1.2-1.7-1.2-3" stroke="#c96a56" />
          <path
            d="M4.5 13.5h15v1.8a4.2 4.2 0 0 1-4.2 4.2H8.7a4.2 4.2 0 0 1-4.2-4.2v-1.8Z"
            fill="#cc8a48"
            fillOpacity={0.78}
          />
          <path d="M3.5 13.5h17" />
        </>
      )}
      {category === 'badminton' && (
        <>
          <path
            d="M9.5 17.5a2.5 2.5 0 0 0 5 0Z"
            fill="#c96a56"
            fillOpacity={0.76}
          />
          <path
            d="M9.5 17.5 6 7.5l3.5 2L12 7l2.5 2.5L18 7.5l-3.5 10Z"
            fill="#6d8f69"
            fillOpacity={0.55}
          />
          <path d="M7.8 12.8h8.4" />
        </>
      )}
      {category === 'photo-spot' && (
        <>
          <rect
            x="3.5"
            y="7.5"
            width="17"
            height="12"
            rx="2.6"
            fill="#8c7298"
            fillOpacity={0.68}
          />
          <path
            d="M8.2 7.5 9.6 5h4.8l1.4 2.5"
            fill="#8c7298"
            fillOpacity={0.45}
          />
          <circle cx="12" cy="13.5" r="3.2" fill="#faf7f2" />
          <circle cx="17" cy="10.3" r="0.8" fill="currentColor" stroke="none" />
        </>
      )}
      {category === 'pilates' && (
        <>
          <circle cx="12" cy="12" r="6.5" fill="#8c7298" fillOpacity={0.52} />
          <circle cx="12" cy="12" r="2.2" fill="#faf7f2" />
        </>
      )}
      {category === 'dance' && (
        <>
          <circle cx="12" cy="6.5" r="2" fill="#cc8a48" fillOpacity={0.76} />
          <path d="m7.5 11.5 4.5-1.5 4.5 1.5" />
          <path d="M12 10v4.8l-2.8 4.2m2.8-4.2 2.8 4.2" />
        </>
      )}
      {(category === 'martial-arts' || category === 'other') && (
        <path
          d="M12 4.5 14 10l5.5 2-5.5 2-2 5.5-2-5.5L4.5 12 10 10z"
          fill="#c96a56"
          fillOpacity={0.72}
        />
      )}
    </svg>
  );
}
