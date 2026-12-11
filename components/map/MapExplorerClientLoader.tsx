'use client';

import dynamic from 'next/dynamic';
import type { CategorySummary, ShotshotPlace } from '@/types/place';
import type { PhotoSpotRoute } from '@/types/route';

const MapExplorerShell = dynamic(
  () => import('./MapExplorerShell').then((mod) => mod.MapExplorerShell),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[#f3eee5] px-4 text-[#2c2824]">
        <p className="font-serif-display text-[22px] font-normal tracking-[0.02em]">
          SHOTSHOT MAP
        </p>
        <p className="font-grotesque mt-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#6e6256]">
          LOADING SEOUL ATLAS…
        </p>
      </div>
    ),
  },
);

interface MapExplorerClientLoaderProps {
  places: ShotshotPlace[];
  categories: CategorySummary[];
  routes: PhotoSpotRoute[];
  mapName: string;
}

export function MapExplorerClientLoader(props: MapExplorerClientLoaderProps) {
  return <MapExplorerShell {...props} />;
}
