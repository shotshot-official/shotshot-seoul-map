import type { GeoPoint, PlaceCategory, ServiceCtaConfig } from './place';

export type RouteTheme =
  | 'photo'
  | 'sport-recovery'
  | 'neighborhood'
  | 'culture'
  | 'food'
  | 'other';

export interface PhotoSpotStop {
  order: number;
  placeId?: string;
  category?: PlaceCategory;
  titleEn: string;
  titleKo?: string;
  coordinates: GeoPoint;
  spotHighlight: string;
  recommendedTimeOfDay?: string;
  tipLabelEn?: string;
  tipLabelKo?: string;
  tipText?: string;
  samplePhotoUrl?: string;
}

export interface PhotoSpotRoute {
  id: string;
  theme: RouteTheme;
  themeLabelEn: string;
  themeLabelKo?: string;
  status: 'pilot-draft' | 'published';
  titleEn: string;
  titleKo?: string;
  areaEn: string;
  summaryEn: string;
  estimatedMinutes: number;
  distanceMeters: number;
  stops: PhotoSpotStop[];
  pathCoordinates: GeoPoint[];
  serviceCta?: ServiceCtaConfig;
  snapServiceCta?: ServiceCtaConfig;
  isPublished: boolean;
}

export interface RoutesDataset {
  routes: PhotoSpotRoute[];
}
