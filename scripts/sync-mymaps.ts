import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import type {
  GeoPoint,
  ParsedPlaceAttributes,
  PlaceCategory,
  SeedDataset,
  SeedFolderSummary,
  SeedPlaceRecord,
} from '../types/place';

const DEFAULT_MID = '1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4';
const SEED_OUTPUT_PATH = path.resolve(
  process.cwd(),
  'data',
  'sources',
  'google-mymaps.seed.json',
);

interface KmlPoint {
  coordinates?: string;
}

interface KmlPlacemark {
  name?: string;
  description?: string;
  Point?: KmlPoint;
}

interface KmlFolder {
  name?: string;
  Placemark?: KmlPlacemark[];
}

interface KmlDocument {
  name?: string;
  description?: string;
  Folder?: KmlFolder[];
}

interface KmlRoot {
  kml?: {
    Document?: KmlDocument;
  };
}

function mapFolderToCategory(folderName: string): PlaceCategory {
  const normalized = folderName.trim().toLowerCase();
  if (normalized === 'gym') return 'gym';
  if (normalized === 'boxing') return 'boxing';
  if (normalized === 'sauna') return 'sauna';
  if (normalized === 'badminton') return 'badminton';
  return 'other';
}

function normalizeWhitespace(input: string): string {
  return input
    .replace(/\u00a0/g, ' ')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitBilingualName(rawName: string): {
  cleanedRaw: string;
  nameEn: string;
  nameKo?: string;
} {
  const cleanedRaw = normalizeWhitespace(rawName);
  const underscoreIndex = cleanedRaw.indexOf('_');
  if (underscoreIndex > 0) {
    const enPart = cleanedRaw.slice(0, underscoreIndex).trim();
    const koPart = cleanedRaw.slice(underscoreIndex + 1).trim();
    return {
      cleanedRaw,
      nameEn: enPart.length > 0 ? enPart : cleanedRaw,
      nameKo: koPart.length > 0 ? koPart : undefined,
    };
  }

  const hangulIndex = cleanedRaw.search(/[가-힣]/);
  if (hangulIndex === -1) {
    return {
      cleanedRaw,
      nameEn: cleanedRaw.replace(/_+$/, '').trim(),
    };
  }

  const enPart = cleanedRaw
    .slice(0, hangulIndex)
    .replace(/[_\s]+$/, '')
    .trim();
  const koPart = cleanedRaw.slice(hangulIndex).trim();

  return {
    cleanedRaw,
    nameEn: enPart.length > 0 ? enPart : cleanedRaw,
    nameKo: koPart.length > 0 ? koPart : undefined,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseKoreaCoordinates(rawCoord: string | undefined, placeName: string): GeoPoint {
  if (!rawCoord) {
    throw new Error(`Missing Point coordinates for placemark "${placeName}"`);
  }
  const parts = rawCoord.trim().split(',').map((segment) => Number(segment.trim()));
  const lng = parts[0];
  const lat = parts[1];

  if (
    lng === undefined ||
    lat === undefined ||
    !Number.isFinite(lng) ||
    !Number.isFinite(lat)
  ) {
    throw new Error(`Invalid coordinates "${rawCoord}" for "${placeName}"`);
  }

  // Assert South Korea lat/lng bounds to catch swapped coordinates immediately
  if (lat < 33 || lat > 39 || lng < 124 || lng > 132) {
    throw new Error(
      `Coordinates out of Korea bounds for "${placeName}": lat=${lat}, lng=${lng} (raw: "${rawCoord}")`,
    );
  }

  return { lat, lng };
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function cleanLine(raw: string): string {
  return decodeHtmlEntities(raw)
    .replace(/<[^>]*>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/:\s*:/g, ':')
    .replace(/\s+/g, ' ')
    .trim();
}

type ActiveSection = 'prices' | 'hours' | 'facilities' | null;

function parseDescription(rawHtml: string | undefined): {
  parsedAttributes: ParsedPlaceAttributes;
  rawDescriptionLines: string[];
  naverMapUrl?: string;
} {
  const source = rawHtml ?? '';
  const naverMatch = source.match(
    /https?:\/\/(?:map\.naver\.com|naver\.me)\/[^\s"'<>]+/i,
  );
  const naverMapUrl = naverMatch
    ? decodeHtmlEntities(naverMatch[0]).replace(/\u00a0/g, '').trim()
    : undefined;

  const lines = source
    .split(/<br\s*\/?>/gi)
    .map(cleanLine)
    .filter((line) => line.length > 0);

  const parsedAttributes: ParsedPlaceAttributes = {
    priceLines: [],
    extraNotes: [],
  };

  let activeSection: ActiveSection = null;
  const openingHoursBuffer: string[] = [];
  const facilityChunks: string[] = [];

  for (const rawLine of lines) {
    // Skip Naver Map labels and standalone Naver URLs already extracted
    if (
      /^navermap|^naver\s*map/i.test(rawLine) ||
      /^https?:\/\/(?:map\.naver\.com|naver\.me)\//i.test(rawLine)
    ) {
      activeSection = null;
      continue;
    }

    const withoutBullet = rawLine.replace(/^-\s*/, '').trim();

    // Standalone floor bullet like "- 2F.", "- B1.", or "- B2."
    if (/^(?:B\d+|\d+F)\.?$/i.test(withoutBullet)) {
      if (!parsedAttributes.locationText) {
        parsedAttributes.locationText = withoutBullet.replace(/\.$/, '');
      }
      activeSection = null;
      continue;
    }

    const instagramMatch = withoutBullet.match(/^Instagram:\s*(.+)$/i);
    if (instagramMatch?.[1]) {
      parsedAttributes.instagramHandle = instagramMatch[1].trim();
      activeSection = null;
      continue;
    }

    const ratingMatch = withoutBullet.match(/^Rating\s*:\s*(.+)$/i);
    if (ratingMatch?.[1]) {
      parsedAttributes.ratingText = ratingMatch[1].trim();
      activeSection = null;
      continue;
    }

    const locationMatch = withoutBullet.match(/^Location\s*:\s*(.+)$/i);
    if (locationMatch?.[1]) {
      parsedAttributes.locationText = locationMatch[1].trim();
      activeSection = null;
      continue;
    }

    const openingDaysMatch = withoutBullet.match(/^Opening Days\s*:\s*(.+)$/i);
    if (openingDaysMatch?.[1]) {
      parsedAttributes.openingDays = openingDaysMatch[1].trim();
      activeSection = null;
      continue;
    }

    const priceHeaderMatch = withoutBullet.match(
      /^(Monthly Membership|3-Month Membership|6-Month Membership|Membership|Day Pass|Entry Fee|Daytime Entry|Nighttime Entry|Jjimjilbang Uniform)\s*:\s*(.*)$/i,
    );
    if (priceHeaderMatch) {
      const label = priceHeaderMatch[1]?.trim() ?? '';
      const value = priceHeaderMatch[2]?.trim() ?? '';
      if (value.length > 0) {
        parsedAttributes.priceLines.push(`${label}: ${value}`);
        activeSection = null;
      } else {
        activeSection = 'prices';
      }
      continue;
    }

    const hoursHeaderMatch = withoutBullet.match(
      /^(Opening Hours|Break|Class Schedule)\s*:\s*(.*)$/i,
    );
    if (hoursHeaderMatch) {
      const label = hoursHeaderMatch[1]?.trim() ?? '';
      const value = hoursHeaderMatch[2]?.trim() ?? '';
      if (value.length > 0) {
        openingHoursBuffer.push(
          label.toLowerCase() === 'opening hours' ? value : `${label}: ${value}`,
        );
        activeSection = label.toLowerCase() === 'opening hours' ? 'hours' : null;
      } else {
        if (label.toLowerCase() !== 'opening hours') {
          openingHoursBuffer.push(`${label}:`);
        }
        activeSection = 'hours';
      }
      continue;
    }

    const facilitiesMatch = withoutBullet.match(/^Facilities\s*:\s*(.*)$/i);
    if (facilitiesMatch) {
      const value = facilitiesMatch[1]?.trim() ?? '';
      if (value.length > 0) {
        facilityChunks.push(value);
      }
      activeSection = 'facilities';
      continue;
    }

    const tipMatch = withoutBullet.match(/^Tip\s*:\s*(.+)$/i);
    if (tipMatch?.[1]) {
      parsedAttributes.extraNotes.push(`Tip: ${tipMatch[1].trim()}`);
      activeSection = null;
      continue;
    }

    // Continuation lines based on active section
    if (activeSection === 'prices') {
      parsedAttributes.priceLines.push(withoutBullet);
      continue;
    }

    if (activeSection === 'hours') {
      openingHoursBuffer.push(withoutBullet);
      continue;
    }

    if (activeSection === 'facilities' && !rawLine.startsWith('- ')) {
      // Handle trailing "Tip:" embedded at end of facilities paragraph
      const inlineTipIdx = withoutBullet.indexOf('Tip:');
      if (inlineTipIdx > 0) {
        facilityChunks.push(withoutBullet.slice(0, inlineTipIdx).trim());
        parsedAttributes.extraNotes.push(withoutBullet.slice(inlineTipIdx).trim());
      } else {
        facilityChunks.push(withoutBullet);
      }
      continue;
    }

    // Fallback extra note (e.g. "- This gym is a branch of...")
    parsedAttributes.extraNotes.push(withoutBullet);
    activeSection = null;
  }

  if (openingHoursBuffer.length > 0) {
    parsedAttributes.openingHours = openingHoursBuffer;
  }

  if (facilityChunks.length > 0) {
    const joined = facilityChunks.join(' ').trim();
    const inlineTipIdx = joined.indexOf('Tip:');
    if (inlineTipIdx > 0) {
      parsedAttributes.facilitiesSummary = joined.slice(0, inlineTipIdx).trim();
      parsedAttributes.extraNotes.push(joined.slice(inlineTipIdx).trim());
    } else {
      parsedAttributes.facilitiesSummary = joined;
    }
  }

  return {
    parsedAttributes,
    rawDescriptionLines: lines,
    naverMapUrl,
  };
}

async function main(): Promise<void> {
  const mid = process.env.GOOGLE_MYMAPS_MID?.trim() || DEFAULT_MID;
  const kmlUrl = `https://www.google.com/maps/d/kml?mid=${encodeURIComponent(mid)}&forcekml=1`;

  console.log(`Fetching KML from ${kmlUrl}`);
  const response = await fetch(kmlUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch Google My Maps KML: HTTP ${response.status}`);
  }
  const xmlText = await response.text();

  const parser = new XMLParser({
    ignoreAttributes: false,
    trimValues: false,
    isArray: (tagName) => tagName === 'Folder' || tagName === 'Placemark',
  });

  const parsed = parser.parse(xmlText) as KmlRoot;
  const document = parsed.kml?.Document;
  if (!document) {
    throw new Error('Invalid KML: <Document> node not found');
  }

  const folders = document.Folder ?? [];
  const folderSummaries: SeedFolderSummary[] = [];
  const places: SeedPlaceRecord[] = [];
  const usedIds = new Set<string>();
  const importedAt = new Date().toISOString();

  for (const folder of folders) {
    const folderName = normalizeWhitespace(folder.name ?? 'Other');
    const category = mapFolderToCategory(folderName);
    const placemarks = folder.Placemark ?? [];

    folderSummaries.push({
      name: folderName,
      category,
      count: placemarks.length,
    });

    for (const placemark of placemarks) {
      const rawTitle = placemark.name ?? '';
      const { cleanedRaw, nameEn, nameKo } = splitBilingualName(rawTitle);
      const coordinates = parseKoreaCoordinates(
        placemark.Point?.coordinates,
        cleanedRaw,
      );

      let baseId = `${category}-${slugify(nameEn)}`;
      if (baseId.endsWith('-')) {
        baseId = `${category}-spot`;
      }
      let finalId = baseId;
      let suffix = 2;
      while (usedIds.has(finalId)) {
        finalId = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(finalId);

      const { parsedAttributes, rawDescriptionLines, naverMapUrl } = parseDescription(
        placemark.description,
      );

      const searchQuery = encodeURIComponent(
        nameKo ? `${nameEn} ${nameKo}` : nameEn,
      );

      places.push({
        id: finalId,
        source: 'google-mymaps',
        sourceMapId: mid,
        folderName,
        category,
        rawName: cleanedRaw,
        nameEn,
        nameKo,
        coordinates,
        parsedAttributes,
        rawDescriptionLines,
        naverMapUrl,
        googleMapsSearchUrl: `https://www.google.com/maps/search/?api=1&query=${searchQuery}`,
        importedAt,
      });
    }
  }

  const dataset: SeedDataset = {
    mapName: normalizeWhitespace(document.name ?? 'Shotshot Map'),
    mapDescription: decodeHtmlEntities(document.description ?? '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .trim(),
    sourceMapId: mid,
    exportedAt: importedAt,
    folders: folderSummaries,
    places,
  };

  await mkdir(path.dirname(SEED_OUTPUT_PATH), { recursive: true });
  await writeFile(
    SEED_OUTPUT_PATH,
    `${JSON.stringify(dataset, null, 2)}\n`,
    'utf-8',
  );

  console.log(
    `Synced ${places.length} places across ${folderSummaries.length} folders to ${SEED_OUTPUT_PATH}`,
  );
  for (const folder of folderSummaries) {
    console.log(`  - ${folder.name} (${folder.category}): ${folder.count}`);
  }
}

main().catch((error: unknown) => {
  console.error('sync-mymaps failed:', error);
  process.exit(1);
});
