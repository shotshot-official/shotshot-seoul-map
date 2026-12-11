# 02. 데이터 스키마 계약 및 KML 수집 파이프라인 명세

> **원칙 (Type First)**: 컴포넌트나 스크립트를 작성하기 전에 아래 TypeScript 인터페이스를 `types/place.ts`와 `types/route.ts`에 먼저 선언하고, 모든 데이터 흐름을 이 계약에 맞춥니다.

---

## 1. TypeScript 도메인 모델 (`types/place.ts`)

```typescript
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
}

export interface ParsedPlaceAttributes {
  locationText?: string;
  ratingText?: string;
  priceLines: string[];
  openingDays?: string;
  openingHours?: string[];
  facilitiesSummary?: string;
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

export interface SeedDataset {
  mapName: string;
  mapDescription: string;
  sourceMapId: string;
  exportedAt: string;
  folders: Array<{
    name: string;
    category: PlaceCategory;
    count: number;
  }>;
  places: SeedPlaceRecord[];
}
```

---

## 2. 확장 도메인 모델 (`types/route.ts` — P1 사진 스팟 경로용)

```typescript
import type { GeoPoint, ServiceCtaConfig } from './place';

export interface PhotoSpotStop {
  order: number;
  placeId?: string;
  titleEn: string;
  titleKo?: string;
  coordinates: GeoPoint;
  spotHighlight: string;
  recommendedTimeOfDay?: string;
  samplePhotoUrl?: string;
}

export interface PhotoSpotRoute {
  id: string;
  titleEn: string;
  areaEn: string;
  summaryEn: string;
  estimatedMinutes: number;
  distanceMeters: number;
  stops: PhotoSpotStop[];
  pathCoordinates: GeoPoint[];
  snapServiceCta?: ServiceCtaConfig;
  isPublished: boolean;
}
```

---

## 3. KML 파서 명세 (`scripts/sync-mymaps.ts`)

`docs/03-google-mymaps-audit.md`에서 확인된 실측 데이터 특이사항을 반영해 아래 규칙을 반드시 구현합니다.

1. **가져오기 URL**:
   - `https://www.google.com/maps/d/kml?mid=${mid}&forcekml=1`
2. **XML 파싱 (`fast-xml-parser`)**:
   - 단일 `<Folder>` 또는 단일 `<Placemark>`도 배열로 정규화(`isArray` 옵션 활용)해 `Badminton`(0건)이나 1건 폴더에서 크래시 나지 않도록 구현합니다.
3. **좌표 파싱 및 방어 어설션**:
   - KML `<Point><coordinates>` 문자열 `"126.9154179,37.5500492,0"`을 쉼표로 분리 → `[lng, lat]`.
   - 검증: `Number.isFinite(lat) && Number.isFinite(lng)` 및 한국 영역(`lat >= 33 && lat <= 39`, `lng >= 124 && lng <= 132`) 어설션. 실패 시 즉시 `throw new Error(...)`.
4. **이중 언어 제목 분리 (`rawName` → `nameEn`, `nameKo`)**:
   - `\u00a0`를 일반 공백으로 치환하고 개행(`\r?\n`)과 연속 공백을 단일 공백으로 정규화합니다.
   - 첫 번째 한글 음절(`[가-힣]`)이 시작되는 지점을 기준으로 앞쪽(끝의 `_` 제거)을 `nameEn`, 뒤쪽을 `nameKo`로 분리합니다. 한글이 없으면 전체를 `nameEn`으로 둡니다.
5. **결정적(Deterministic) ID 슬러그 생성**:
   - `category` + `nameEn` 소문자 영숫자 슬러그 (예: `gym-roma-gym`, `boxing-p-s-boxing-gym`)로 생성해 KML 순서가 바뀌어도 `places.override.json`의 `id` 매핑이 깨지지 않게 합니다. 중복 슬러그 방어 접미사(`-2`)도 처리합니다.
6. **HTML `<description>` 파싱**:
   - `<br>` / `<br/>` 기준으로 줄 분리 → HTML 태그 제거 → NBSP/앞뒤 공백 정리 → 잔여 마크다운 `**` 및 선행 `- ` 제거.
   - `naver.com` 또는 `naver.me` URL은 정규식으로 추출해 `naverMapUrl`에 저장.
   - 알려진 접두어(`Location:`, `Rating`, `Monthly Membership`, `3-Month Membership`, `6-Month Membership`, `Day Pass`, `Entry Fee`, `Opening Days`, `Opening Hours`, `Facilities`)를 `ParsedPlaceAttributes` 필드에 매핑하고, 나머지 줄은 `extraNotes`에 보존.
7. **Google 지도 검색 링크 자동 생성**:
   - `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` (또는 `${encodeURIComponent(rawName)}`)를 생성해 P0 단건 길찾기·수동 저장을 지원.

---

## 4. 2계층 병합 규칙 (`lib/places.ts`)

- `SeedDataset.places`를 순회하며 `places.override.json`에서 동일 `id`를 조회합니다.
- `override?.isPublished === false`인 경우에만 노출 목록에서 제외합니다(기본값 `true`).
- `override`에 `summaryEn`이나 `editorialBodyEn`이 없으면, `parsedAttributes.facilitiesSummary` 또는 정제된 `rawDescriptionLines`를 요약 텍스트로 폴백 생성해 **모든 19개 장소가 빈 화면 없이 즉시 읽히는 카드**가 되도록 보장합니다.
- `override?.photos`가 없거나 빈 배열이면 `photos: []`로 반환하며 UI가 카테고리 Fallback 배너를 렌더링합니다.
