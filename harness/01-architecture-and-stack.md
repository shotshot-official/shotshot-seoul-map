# 01. 아키텍처 및 무료 지도 스택 규격 (Architecture & Zero-Cost Stack)

---

## 1. 시스템 아키텍처 다이어그램

```text
[Build / CLI Ingestion]
  Google My Maps KML (mid=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4)
        │  (scripts/sync-mymaps.ts — 수동/필요 시 실행)
        ▼
  data/sources/google-mymaps.seed.json   (원본 19개 장소 시드)
        │
        ├──────────────────────────────┐
        ▼                              ▼
  data/curated/places.override.json    data/curated/routes.json
  (샷샷 설명·사진·외국인 팁·CTA)        (P1 사진 스팟 도보 경로 확장 슬롯)
        │                              │
        └──────────────┬───────────────┘
                       ▼
[Next.js 15 Server Layer — lib/places.ts]
  - 타입 안전 병합 (Seed + Curation Override)
  - 카테고리별 집계 (0건 빈 폴더 보존/표시 제어)
                       │  (Props 전달)
                       ▼
[Client Interactive Map Shell — 'use client' + dynamic({ ssr: false })]
  ├─ CategoryFilterBar (카테고리 칩 & 검색)
  ├─ MapCanvas (maplibre-gl + OpenFreeMap / CARTO 무료 타일)
  └─ PlaceDetailView (모바일 Bottom Sheet / 데스크톱 Left Panel)
```

---

## 2. 무료 지도 엔진 및 타일 공급자 설정 ($0, No API Key)

### 2.1 지도 라이브러리 선택
- **`maplibre-gl`** + **`react-map-gl/maplibre`** (또는 직접 `maplibre-gl` 래퍼 훅)
- **선택 이유**: Apache/BSD 계열 오픈소스 웹GL 지도 엔진으로 API 키가 필요 없으며, 커스텀 HTML/CSS 핀 마커, 부드러운 `flyTo`, P1 단계의 GeoJSON 도보 경로(`LineString`) 렌더링을 $0 비용으로 완벽 지원합니다.

### 2.2 무료 타일 스타일 설정 (`lib/map-config.ts`)
외부 타일 서버 장애에 대비해 기본 스타일과 폴백 스타일을 상수로 격리합니다.

```typescript
export const DEFAULT_MAP_CENTER = {
  lat: 37.5665,
  lng: 126.955,
} as const;

export const DEFAULT_MAP_ZOOM = 11.8;

export const MAP_STYLE_URLS = {
  /** Primary: OpenFreeMap Liberty vector style ($0, no API key) */
  primary:
    process.env.NEXT_PUBLIC_MAP_STYLE_URL ??
    'https://tiles.openfreemap.org/styles/liberty',
  /** Fallback: CARTO Voyager raster style spec ($0, no API key) */
  fallbackRaster: {
    version: 8 as const,
    sources: {
      carto: {
        type: 'raster' as const,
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
        type: 'raster' as const,
        source: 'carto',
      },
    ],
  },
};
```

> [!IMPORTANT]
> - `MapCanvas`의 `onError` 핸들러에서 `primary` 벡터 스타일 로드 실패 시 자동으로 `fallbackRaster`로 전환하는 방어 로직을 구현하십시오.
> - OpenStreetMap 기반 저작권 표기(`AttributionControl` 또는 커스텀 하단 크레딧)는 절대 숨기지 마십시오.

---

## 3. Server / Client Component 경계 규칙

1. `app/page.tsx`는 **Async 또는 정적 Server Component**로 유지하고, `lib/places.ts`에서 병합 완료된 `ShotshotPlace[]`와 카테고리 요약을 읽어 클라이언트 셸에 직렬화 가능한 Props로 전달합니다.
2. `maplibre-gl`은 브라우저 `window`와 WebGL 컨텍스트에 의존하므로, 지도 렌더링 컴포넌트는 반드시 `'use client'` 파일로 분리하고 `next/dynamic(() => import('@/components/map/MapShell'), { ssr: false })` 또는 `MapCanvas` 내부의 마운트 후 초기화(`useEffect`)로 SSR 오류를 방지합니다.
3. Next.js `next.config.ts`에서 외부 큐레이션 이미지(예: Cloudinary, Unsplash, GitHub Raw 등)를 사용할 경우 `images.remotePatterns`를 명시하거나, 초기 MVP에서는 로컬 `public/images/places/...` 정적 자산을 권장합니다.

---

## 4. 환경 변수 계약 (`.env.example`)

MVP 앱은 시드 JSON과 큐레이션 JSON이 저장소에 커밋되므로 **`.env.local`이 전혀 없어도 즉시 실행 및 빌드되어야 합니다.**

```dotenv
# Optional: Source Google My Maps ID used by scripts/sync-mymaps.ts
GOOGLE_MYMAPS_MID=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4

# Optional: Override free vector tile style URL (defaults to OpenFreeMap Liberty)
NEXT_PUBLIC_MAP_STYLE_URL=https://tiles.openfreemap.org/styles/liberty

# Optional: Feature flags for P1 extension slots (default: false until ops ready)
NEXT_PUBLIC_ENABLE_PHOTO_ROUTES=false
NEXT_PUBLIC_ENABLE_SERVICE_CTA=false
```
