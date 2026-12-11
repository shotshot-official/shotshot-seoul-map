import { MapExplorerClientLoader } from '@/components/map/MapExplorerClientLoader';
import {
  getAllPlaces,
  getCategorySummaries,
  getPublishedRoutes,
  getSeedMetadata,
} from '@/lib/places';

export default function HomePage() {
  const places = getAllPlaces();
  const categories = getCategorySummaries(places);
  const routes = getPublishedRoutes();
  const metadata = getSeedMetadata();

  return (
    <MapExplorerClientLoader
      places={places}
      categories={categories}
      routes={routes}
      mapName={metadata.mapName}
    />
  );
}
