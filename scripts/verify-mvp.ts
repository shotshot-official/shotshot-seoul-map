import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import {
  getAllPlaces,
  getCategorySummaries,
  getPublishedRoutes,
} from '../lib/places';
import type { SeedDataset } from '../types/place';

async function main(): Promise<void> {
  const seedPath = path.resolve(
    process.cwd(),
    'data',
    'sources',
    'google-mymaps.seed.json',
  );
  const rawSeed = await readFile(seedPath, 'utf-8');
  const seed = JSON.parse(rawSeed) as SeedDataset;

  assert.equal(seed.places.length, 19, 'Seed dataset must contain all 19 places');

  const folderCounts = new Map(seed.folders.map((f) => [f.category, f.count]));
  assert.equal(folderCounts.get('gym'), 5, 'Gym folder must have 5 places');
  assert.equal(folderCounts.get('boxing'), 10, 'Boxing folder must have 10 places');
  assert.equal(folderCounts.get('sauna'), 4, 'Sauna folder must have 4 places');
  assert.equal(
    folderCounts.get('badminton'),
    0,
    'Badminton folder must gracefully record 0 places',
  );

  for (const place of seed.places) {
    assert.ok(
      place.coordinates.lat >= 33 && place.coordinates.lat <= 39,
      `Latitude out of Korea range for ${place.id}: ${place.coordinates.lat}`,
    );
    assert.ok(
      place.coordinates.lng >= 124 && place.coordinates.lng <= 132,
      `Longitude out of Korea range for ${place.id}: ${place.coordinates.lng}`,
    );
    assert.ok(place.nameEn.trim().length > 0, `Missing nameEn for ${place.id}`);
    assert.ok(
      place.googleMapsSearchUrl.startsWith('https://www.google.com/maps/search/'),
      `Missing Google Maps search URL for ${place.id}`,
    );
    assert.ok(
      place.naverMapUrl &&
        /^https?:\/\/(?:map\.naver\.com|naver\.me)\//i.test(place.naverMapUrl),
      `Missing or invalid Naver Map URL for ${place.id}`,
    );
  }

  const hong = seed.places.find(
    (p) => p.id === 'boxing-hong-soo-hwan-jr-boxing-gym',
  );
  assert.ok(hong, 'Hong Soo-hwan JR Boxing Gym must exist');
  assert.ok(!hong.nameEn.includes('\n'), 'nameEn must not contain raw newline');
  assert.ok(
    !hong.nameKo?.includes('\n'),
    'nameKo must not contain raw newline',
  );

  const roma = seed.places.find((p) => p.id === 'gym-roma-gym');
  assert.ok(roma, 'Roma Gym must exist');
  for (const line of roma.parsedAttributes.priceLines) {
    assert.ok(!line.includes('**'), `Stray markdown ** found in priceLine: ${line}`);
  }

  const mergedPlaces = getAllPlaces();
  assert.equal(mergedPlaces.length, 19, 'Merged getAllPlaces() must return 19 items');

  for (const place of mergedPlaces) {
    for (const photo of place.photos) {
      if (photo.url.startsWith('/')) {
        const localPath = path.resolve(
          process.cwd(),
          'public',
          photo.url.replace(/^\/+/, ''),
        );
        const fileStats = await stat(localPath);
        assert.ok(
          fileStats.size > 4000,
          `Local photo ${photo.url} for ${place.id} is too small or corrupt (${fileStats.size} bytes)`,
        );
      }
    }
  }

  const categories = getCategorySummaries(mergedPlaces);
  assert.equal(categories.length, 4, 'Must track all 4 seed categories');

  const routes = getPublishedRoutes();
  assert.ok(routes.length >= 2, 'Must include at least 2 published pilot routes across themes');
  for (const route of routes) {
    assert.ok(route.theme && route.themeLabelEn, `Missing route theme metadata on ${route.id}`);
    assert.ok(route.stops.length >= 2, `Route ${route.id} must have at least 2 stops`);
  }

  console.log(
    `verify:mvp passed — 19 places, Korea bounds, clean parsing, ${routes.length} pilot routes.`,
  );
}

main().catch((error: unknown) => {
  console.error('verify:mvp failed:', error);
  process.exit(1);
});
