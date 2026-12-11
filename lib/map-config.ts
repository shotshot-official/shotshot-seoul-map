import type { StyleSpecification } from 'maplibre-gl';
import type { PlaceCategory } from '@/types/place';

export const DEFAULT_MAP_CENTER = {
  lat: 37.5585,
  lng: 126.952,
} as const;

export const DEFAULT_MAP_ZOOM = 12.1;

export const CARTO_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    carto: {
      type: 'raster',
      tiles: [
        'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
        'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors © CARTO',
    },
  },
  layers: [
    {
      id: 'carto-voyager',
      type: 'raster',
      source: 'carto',
    },
  ],
};

export const PRIMARY_MAP_STYLE_URL =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL?.trim() ||
  'https://tiles.openfreemap.org/styles/liberty';

export interface CategoryMeta {
  label: string;
  shortLabel: string;
  labelKo: string;
}

export const CATEGORY_META: Record<PlaceCategory, CategoryMeta> = {
  boxing: {
    label: 'Boxing',
    shortLabel: 'Boxing',
    labelKo: '복싱',
  },
  gym: {
    label: 'Gym & Fitness',
    shortLabel: 'Gym',
    labelKo: '헬스장',
  },
  sauna: {
    label: 'Korean Sauna',
    shortLabel: 'Sauna',
    labelKo: '찜질방',
  },
  badminton: {
    label: 'Badminton',
    shortLabel: 'Badminton',
    labelKo: '배드민턴',
  },
  'martial-arts': {
    label: 'Martial Arts',
    shortLabel: 'Martial Arts',
    labelKo: '무술',
  },
  pilates: {
    label: 'Pilates',
    shortLabel: 'Pilates',
    labelKo: '필라테스',
  },
  dance: {
    label: 'Dance',
    shortLabel: 'Dance',
    labelKo: '댄스',
  },
  'photo-spot': {
    label: 'Photo Spot',
    shortLabel: 'Photo Spot',
    labelKo: '사진 스팟',
  },
  other: {
    label: 'Other',
    shortLabel: 'Other',
    labelKo: '기타',
  },
};

export const ENABLE_PHOTO_ROUTES =
  process.env.NEXT_PUBLIC_ENABLE_PHOTO_ROUTES !== 'false';

export const ENABLE_SERVICE_CTA =
  process.env.NEXT_PUBLIC_ENABLE_SERVICE_CTA !== 'false';

export const STUDIO_HUB_URL =
  process.env.NEXT_PUBLIC_STUDIO_HUB_URL?.trim() ||
  'https://shotshot-studio-hub.vercel.app';
