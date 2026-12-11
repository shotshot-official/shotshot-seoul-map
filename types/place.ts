export type PlaceCategory =
  | 'gym'
  | 'boxing'
  | 'sauna'
  | 'badminton'
  | 'martial-arts'
  | 'pilates'
  | 'dance'
  | 'photo-spot'
  | 'other';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface PlacePhoto {
  url: string;
  alt: string;
  caption?: string;
  credit?: string;
  isPlaceholder?: boolean;
}

export interface ParsedPlaceAttributes {
  locationText?: string;
  ratingText?: string;
  priceLines: string[];
  openingDays?: string;
  openingHours?: string[];
  facilitiesSummary?: string;
  instagramHandle?: string;
  extraNotes: string[];
}

/**
 * Layer 1: Raw normalized record extracted from Google My Maps KML.
 * Re-running `scripts/sync-mymaps.ts` overwrites ONLY this seed layer.
 */
export interface SeedPlaceRecord {
  id: string;
  source: 'google-mymaps';
  sourceMapId: string;
  folderName: string;
  category: PlaceCategory;
  rawName: string;
  nameEn: string;
  nameKo?: string;
  coordinates: GeoPoint;
  parsedAttributes: ParsedPlaceAttributes;
  rawDescriptionLines: string[];
  naverMapUrl?: string;
  googleMapsSearchUrl: string;
  importedAt: string;
}

export interface ServiceCtaConfig {
  type: 'activity-booking' | 'snap-photography';
  enabled: boolean;
  headline: string;
  description: string;
  ctaLabel: string;
  actionUrl?: string;
}

/**
 * Layer 2: Shotshot team curation overlay.
 * NEVER overwritten by automated KML sync scripts.
 */
export interface PlaceCurationOverride {
  id: string;
  isPublished?: boolean;
  customCategory?: PlaceCategory;
  areaEn?: string;
  nameEnOverride?: string;
  nameKoOverride?: string;
  summaryEn?: string;
  editorialBodyEn?: string;
  photos?: PlacePhoto[];
  beginnerFriendly?: boolean;
  foreignLanguageNote?: string;
  howToJoin?: string;
  priceSummary?: string;
  hoursSummary?: string;
  tags?: string[];
  relatedRouteIds?: string[];
  serviceCta?: ServiceCtaConfig;
  updatedAt?: string;
}

/**
 * Canonical merged model consumed by UI components.
 */
export interface ShotshotPlace {
  id: string;
  category: PlaceCategory;
  folderName: string;
  areaEn?: string;
  nameEn: string;
  nameKo?: string;
  coordinates: GeoPoint;
  summaryEn: string;
  editorialBodyEn?: string;
  photos: PlacePhoto[];
  attributes: ParsedPlaceAttributes;
  priceSummary?: string;
  hoursSummary?: string;
  beginnerFriendly?: boolean;
  foreignLanguageNote?: string;
  howToJoin?: string;
  tags: string[];
  naverMapUrl?: string;
  googleMapsSearchUrl: string;
  relatedRouteIds: string[];
  serviceCta?: ServiceCtaConfig;
  hasCuration: boolean;
}

export interface SeedFolderSummary {
  name: string;
  category: PlaceCategory;
  count: number;
}

export interface SeedDataset {
  mapName: string;
  mapDescription: string;
  sourceMapId: string;
  exportedAt: string;
  folders: SeedFolderSummary[];
  places: SeedPlaceRecord[];
}

export interface CategorySummary {
  category: PlaceCategory;
  label: string;
  count: number;
}
