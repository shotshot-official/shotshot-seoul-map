import seedJson from '@/data/sources/google-mymaps.seed.json';
import overrideJson from '@/data/curated/places.override.json';
import routesJson from '@/data/curated/routes.json';
import { CATEGORY_META } from '@/lib/map-config';
import type {
  CategorySummary,
  PlaceCategory,
  PlaceCurationOverride,
  SeedDataset,
  SeedPlaceRecord,
  ShotshotPlace,
} from '@/types/place';
import type { PhotoSpotRoute, RoutesDataset } from '@/types/route';

interface CuratedOverrideFile {
  places: PlaceCurationOverride[];
}

function buildFallbackSummary(seed: SeedPlaceRecord): string {
  const facilities = seed.parsedAttributes.facilitiesSummary?.trim();
  if (facilities && facilities.length > 0) {
    return facilities.length > 155 ? `${facilities.slice(0, 152).trim()}...` : facilities;
  }
  const firstNote = seed.parsedAttributes.extraNotes[0];
  if (firstNote) {
    return firstNote;
  }
  return `Local ${CATEGORY_META[seed.category].label.toLowerCase()} spot in Seoul from Shotshot's verified list.`;
}

function mergeSeedAndOverride(
  seed: SeedPlaceRecord,
  override: PlaceCurationOverride | undefined,
): ShotshotPlace {
  const category = override?.customCategory ?? seed.category;
  const priceSummary =
    override?.priceSummary ?? seed.parsedAttributes.priceLines[0];
  const hoursSummary =
    override?.hoursSummary ??
    seed.parsedAttributes.openingHours?.[0] ??
    seed.parsedAttributes.openingDays;

  return {
    id: seed.id,
    category,
    folderName: seed.folderName,
    areaEn: override?.areaEn,
    nameEn: override?.nameEnOverride ?? seed.nameEn,
    nameKo: override?.nameKoOverride ?? seed.nameKo,
    coordinates: seed.coordinates,
    summaryEn: override?.summaryEn ?? buildFallbackSummary(seed),
    editorialBodyEn: override?.editorialBodyEn,
    photos: override?.photos ?? [],
    attributes: seed.parsedAttributes,
    priceSummary,
    hoursSummary,
    beginnerFriendly: override?.beginnerFriendly,
    foreignLanguageNote: override?.foreignLanguageNote,
    howToJoin: override?.howToJoin,
    tags: override?.tags ?? [],
    naverMapUrl: seed.naverMapUrl,
    googleMapsSearchUrl: seed.googleMapsSearchUrl,
    relatedRouteIds: override?.relatedRouteIds ?? [],
    serviceCta: override?.serviceCta,
    hasCuration: Boolean(override),
  };
}

export function getSeedMetadata(): Pick<
  SeedDataset,
  'mapName' | 'mapDescription' | 'sourceMapId' | 'exportedAt' | 'folders'
> {
  const dataset = seedJson as SeedDataset;
  return {
    mapName: dataset.mapName,
    mapDescription: dataset.mapDescription,
    sourceMapId: dataset.sourceMapId,
    exportedAt: dataset.exportedAt,
    folders: dataset.folders,
  };
}

export function getAllPlaces(): ShotshotPlace[] {
  const dataset = seedJson as SeedDataset;
  const overridesFile = overrideJson as CuratedOverrideFile;
  const overrideMap = new Map<string, PlaceCurationOverride>(
    overridesFile.places.map((item) => [item.id, item]),
  );

  const merged: ShotshotPlace[] = [];
  for (const seed of dataset.places) {
    const override = overrideMap.get(seed.id);
    if (override?.isPublished === false) {
      continue;
    }
    merged.push(mergeSeedAndOverride(seed, override));
  }

  return merged;
}

export function getCategorySummaries(places: ShotshotPlace[]): CategorySummary[] {
  const dataset = seedJson as SeedDataset;
  const counts = new Map<PlaceCategory, number>();

  for (const folder of dataset.folders) {
    counts.set(folder.category, 0);
  }
  for (const place of places) {
    counts.set(place.category, (counts.get(place.category) ?? 0) + 1);
  }

  const orderedCategories: PlaceCategory[] = Array.from(counts.keys());
  return orderedCategories
    .map((category) => ({
      category,
      label: CATEGORY_META[category].shortLabel,
      count: counts.get(category) ?? 0,
    }))
    .sort((a, b) => {
      if (a.count === 0 && b.count > 0) return 1;
      if (b.count === 0 && a.count > 0) return -1;
      return b.count - a.count;
    });
}

export function getPlaceById(id: string): ShotshotPlace | undefined {
  return getAllPlaces().find((place) => place.id === id);
}

export function getPublishedRoutes(): PhotoSpotRoute[] {
  const dataset = routesJson as RoutesDataset;
  return dataset.routes.filter((route) => route.isPublished);
}
