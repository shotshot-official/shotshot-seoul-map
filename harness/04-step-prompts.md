# 04. 단계별 무환각 개발 프롬프트 (Step-by-Step Agent Prompts)

이 문서는 에이전트가 `shotshot-map/` 코드를 수정하거나 확장할 때 따라야 할 단계별 작업 지침입니다.

---

## Step 1. 프로젝트 스캐폴딩 (Next.js 15 + Tailwind v4 + MapLibre)

1. 반드시 `shotshot-map/` 내부에서만 작업합니다(루트 `shotshot-team/` 오염 금지).
2. `app/layout.tsx`에 `Marcellus`, `Libre_Franklin`, `Noto_Sans_KR`을 로드하고, `app/globals.css`에 `DESIGN.md` 토큰(`#d8cebe`, `#e7e0d3`, `#a89474`, `#cabba2`, `#2c2824`, `#4e4740`, `#efeae1`, `#c2b299`) 및 `.arch-divider`, `.shutter-pill*`, `.entry-rule-sweep`을 정의합니다.

## Step 2. KML 수집기 및 데이터 병합 (`scripts/sync-mymaps.ts`, `lib/places.ts`)

1. `types/place.ts` 및 `types/route.ts`를 유지하고, `sync:mymaps` 실행 시 19개 장소와 한국 좌표를 검증합니다.
2. `places.override.json`은 합성 SVG 이미지 없이 실제 에디토리얼 설명과 메타데이터만 보존합니다.

## Step 3. 3-존 헤더, `0px` 지도 창, 확장형 카테고리 드로어 (`components/map/`)

1. `MapExplorerShell.tsx`: 좌측 고정 2-모드 전환(`SPOTS 19` | `PHOTO ROUTES 1`, `✦` 회전 마커) / 중앙 `SHOTSHOT MAP` / 우측 `EN / KR` + `CATEGORIES +` 버튼 + 하단 `.arch-divider` 이중 구분선.
2. `MapCanvas.tsx`: 코너 브라켓이 없는 `0px` 사각 창, 원형 `+`/`−` 컨트롤, 샌드스톤 지도 톤 필터, 동심원 타깃 락 번호 핀, `#2c2824` 실시간 좌표 HUD.
3. `CategoryFilterBar.tsx`: `ALL 19` + 상위 3개 퀵 칩 + `+`/`−` 아코디언 `#e7e0d3` 라임스톤 드로어.

## Step 4. 비박스형 2열 인덱스 & `.theme_on-dark` 상세 패널 (`components/place/`)

1. `PlaceListPanel.tsx`: `#d8cebe` 위에 놓인 비박스형 목록, `Marcellus` 인덱스 번호 + 아웃라인 카테고리 태그, 상단 룰 스윕.
2. `PlaceDetailView.tsx`: `#2c2824` 다크 반전 패널(`.theme_on-dark`), `01 / 19` 원형 `←` `→` 스태퍼, `#a89474` `NAVER MAP ↗` 셔터 필, 한국어 택시 카드.

## Step 5. 검증 및 보고

`verify:mvp`, `typecheck`, `build`, `impeccable detect --json app components`, 브라우저 확인 후 결과를 보고합니다.
