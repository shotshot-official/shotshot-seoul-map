# AGENTS.md — Shotshot Map AI 에이전트 마스터 헌장 (Project Harness)

> **프로젝트**: 샷샷 맵 (Shotshot Map) — 외국인 방문객·체류자를 위한 한국 로컬 취미·여가 및 사진 스팟 무료 지도 + 예약·스냅 촬영 연결 MVP  
> **규칙 격리 원칙**: 본 문서는 `shotshot-map/` 전용 헌장입니다. 형제 프로젝트인 스튜디오 허브(`shotshot/`)의 단일 뷰, Notion 전용, 다크 모노크롬 벤토 규칙을 이 프로젝트에 임의로 적용하지 마십시오.  
> **적용 대상**: Antigravity, Cursor, Windsurf, Claude Code 등 `shotshot-map/`에 투입되는 모든 AI 코딩 에이전트

---

## 1. 에이전트 핵심 행동 헌장 (Core Negative & Positive Constraints)

모든 AI 에이전트는 `shotshot-map/`에서 코드를 설계, 생성, 수정할 때 아래 원칙을 최우선으로 준수해야 합니다.

### ⛔ 금지 사항 (Strict Negative Constraints)
1. **유료 Google Maps API 의존 금지 (MVP)**: Google Maps JavaScript API, Places API, Directions API 등 결제(Billing)와 유료 API 키를 요구하는 지도 SDK를 MVP에 도입하지 마십시오.
2. **멀티레포 경계 침범 금지**: 상위 루트(`shotshot-team/`)에 `.git`이나 앱 파일을 생성하지 마십시오. 모든 Git 명령은 `-C shotshot-map`으로 격리하거나 `shotshot-map/` 내부에서만 실행하십시오.
3. **`any` 타입 및 비검증 XML 파싱 금지**: TypeScript `any` 사용을 금지합니다. KML 파싱 결과와 외부 JSON 데이터는 반드시 명시적 타입과 좌표 범위 검증(한국 위·경도 범위)을 거쳐야 합니다.
4. **WebGL/브라우저 전용 지도 라이브러리 SSR 직접 임포트 금지**: `maplibre-gl` 등 `window`/`WebGL`에 의존하는 모듈을 서버 컴포넌트(`app/page.tsx`)에서 직접 임포트하지 마십시오. 반드시 `'use client'` 경계와 `next/dynamic(..., { ssr: false })`를 사용하십시오.
5. **KML 재수집 시 샷샷 큐레이션 덮어쓰기 금지**: Google My Maps KML 동기화 스크립트는 원본 시드 파일(`data/sources/google-mymaps.seed.json`)만 갱신해야 합니다. 샷샷이 작성한 설명, 사진, 태그, 서비스 CTA가 담긴 큐레이션 오버레이(`data/curated/places.override.json`)를 덮어쓰지 마십시오.
6. **미정 비즈니스 정책 및 미검증 수치 단정 금지**: 아직 확정되지 않은 예약 수수료, 스냅 촬영 가격, 결제·취소 규정, 타겟 국가·언어 범위를 확정 사실처럼 하드코딩하지 마십시오. 또한 이전 참고 메모에 있던 **2026년 외국인 관광객 규모 관련 가정 수치**를 사실 데이터로 인용하거나 UI에 노출하지 마십시오.
7. **지도 저작권(Attribution) 누락 금지**: OpenStreetMap 및 무료 타일 제공자의 필수 저작권 표기(`© OpenStreetMap contributors` 등)를 지도 UI에서 제거하거나 숨기지 마십시오.
8. **AI/SaaS 카드 남용 및 장식 아이콘 금지 (`DESIGN.md` 준수)**: 흰색 SaaS 카드 박스(`#ffffff` 리스트 컨테이너), `box-shadow`, 회색 보조 텍스트(`#57534E` 등), `lucide-react` 아이콘 배지, 헤딩 위 독립 키커/아이브로우 라벨, 그리고 사진 0장일 때의 합성 도식 SVG/알림 배너를 절대 사용하지 마십시오. 모든 시각 토큰은 `DESIGN.md` 및 `.impeccable/design.json`을 따릅니다.

### ✅ 필수 준수 사항 (Mandatory Invariants)
1. **좌표 순서 명시적 변환**: KML `<coordinates>`는 `longitude,latitude,altitude` 순서입니다. 도메인 모델은 `{ lat: number; lng: number }`로 정규화하고, MapLibre API 전달 시에만 `[lng, lat]` 튜플로 변환하십시오.
2. **초기 Google 지도 19개 장소 100% 보존 및 빈 폴더 방어**: 공유 Google My Maps의 4개 폴더(`Gym` 5, `Badminton` 0, `Boxing` 10, `Sauna` 4 = 총 19개 장소)가 누락 없이 표시되어야 하며, `Badminton`처럼 장소가 0개인 빈 폴더도 오류 없이 처리해야 합니다.
3. **웜 알라바스터 & 샌드스톤 아키텍처 아틀라스 시스템 (`DESIGN.md` — `sondaven.com/en` 색감·모티프 재해석)**: Alabaster(`#faf7f2`) / Parchment(`#f3eee5`) / Travertine(`#ece5d8`) / Stone Band(`#e2dacb`) / Sandstone(`#a89474`) / Charred Timber(`#2c2824`) + 5종 미네랄 카테고리 포인트 컬러로 구성된 13색 토큰 팔레트, 3-존 대칭 헤더 + `2px+1px` 이중 구분선(`.arch-divider`), `Marcellus` + `Libre Franklin` + `Noto Sans KR` 6단계 타입 램프(`32/22/18/15/13/11px`), 코너 브라켓이 없는 깔끔한 `0px` 사각 지도 창, 미네랄 포인트 링 핀, 단일 텍스트 노드 `.shutter-pill`을 준수하십시오.
4. **외국인 우선 영어/한국어 전환 + 현지 한국어 길찾기 + 무크롭 실사진 갤러리**: 헤더 우측 `EN / KR` 토글을 제공하되, `#faf7f2` 알라바스터 상세 시트 내부에서는 택시·입구 안내를 위한 한국어 장소명 복사 및 큰 화면 카드를 함께 제공하십시오. 구글 지도에서 수집한 실사진은 `object-contain` + `#ece5d8` 매트로 비율 크롭 없이 표시하고 포털 라이트박스로 확대하며, 사진이 0장일 때는 합성 대체 이미지를 넣지 않고 깔끔하게 생략하십시오. 지도 모서리 꺽쇠 오버레이나 어두운 다크 카드 반전 패널을 사용하지 마십시오.

---

## 2. 권장 $0 MVP 기술 스택 (Recommended Architecture)

| 계층 | 채택 기술 | 사양 및 선택 이유 |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router) | React 19, 서버 컴포넌트 기반 정적 데이터 주입 + 클라이언트 지도 인터랙션 분리 |
| **Language** | TypeScript 5.x (Strict) | `strict: true`, `noUncheckedIndexedAccess` 권장, No `any` |
| **Styling** | Tailwind CSS v4 (`DESIGN.md`) | `@import "tailwindcss";` CSS-First 설정, 비박스형 에디토리얼 + `#191819` 캡슐 독 + 다이컷 지도 창, 아이콘 배지 미사용 |
| **Map Engine** | `maplibre-gl` + `react-map-gl/maplibre` | WebGL 기반 부드러운 60fps 줌/팬, 커스텀 DOM 마커, 라이선스·API 키 비용 $0 |
| **Free Map Style** | `OpenFreeMap` (`liberty` 스타일) + `CARTO Voyager` 폴백 | API 키 및 과금 없이 사용 가능한 OSM 벡터/래스터 타일 (상세는 `harness/01` 참조) |
| **KML Ingestion** | `fast-xml-parser` (CLI/빌드 타임) | Google My Maps KML 내보내기 URL 파싱 및 정규화 |
| **Data Layer (MVP)** | 2계층 JSON 저장소 + Typed Repository (`lib/places.ts`) | Git 버전 관리 가능, 비용 $0, 추후 DB(Supabase 등) 전환 시 UI 수정 0건 구조 |
| **Deployment** | Vercel Hobby / Cloudflare Free | $0 정적/서버리스 배포 |

---

## 3. 목표 디렉토리 구조 (Implementation Blueprint)

아래 구조는 향후 코드 스캐폴딩 시 준수할 표준 레이아웃입니다(현재 단계에서는 문서/하네스 폴더만 존재합니다).

```text
shotshot-map/
├── AGENTS.md                           # [본 문서] AI 에이전트 마스터 헌장
├── PRODUCT.md                          # 제품 목적, 타겟, 브랜드·카피 원칙
├── README.md                           # 프로젝트 개요 및 문서 인덱스
├── .cursorrules                        # Cursor IDE 에이전트 진입 규칙
├── .windsurfrules                      # Windsurf IDE 에이전트 진입 규칙
├── .gitignore
├── .env.example                        # GOOGLE_MYMAPS_MID, 타일 스타일 오버라이드 등
├── docs/                               # 기획·요구사항·실측 조사 문서
│   ├── 01-prd-mvp.md                   # MVP 요구사항 정의서 (PRD)
│   ├── 02-decisions-and-open-questions.md # 합의 방향·기술 선택·가설·미정 과제
│   └── 03-google-mymaps-audit.md       # 공유 Google 지도 실측 분석 및 연동 검토
├── harness/                            # AI 에이전트 실행 규격서
│   ├── README.md                       # 하네스 네비게이션
│   ├── 01-architecture-and-stack.md    # 아키텍처, 무료 타일, SSR/CSR 경계
│   ├── 02-data-schema-and-ingestion.md # TS 스키마 계약 및 KML 파서 규격
│   ├── 03-mobile-map-ux-spec.md        # 모바일 바텀시트 & 데스크톱 분할 UI 규격
│   ├── 04-step-prompts.md              # 단계별 무환각 구현 프롬프트
│   └── 05-qa-and-dod.md                # 검증 절차 및 완료 기준 (DoD)
├── types/                              # [구현 예정] place.ts, route.ts
├── data/                               # [구현 예정]
│   ├── sources/google-mymaps.seed.json # KML 수집 원본 시드 (자동 덮어쓰기 대상)
│   └── curated/                        # places.override.json, routes.json (수동 큐레이션 보존)
├── scripts/                            # [구현 예정] sync-mymaps.ts
├── lib/                                # [구현 예정] places.ts, map-config.ts
├── components/                         # [구현 예정] map/*, place/*
└── app/                                # [구현 예정] layout.tsx, globals.css, page.tsx
```

---

## 4. 에이전트 자율 개발 워크플로우

새로운 구현 태스크를 시작할 때 에이전트는 다음 순서를 따릅니다:

1. **문서 선행 확인**: `PRODUCT.md`, `docs/01-prd-mvp.md`, `docs/02-decisions-and-open-questions.md`, 그리고 `harness/` 규격서를 먼저 읽습니다.
2. **타입 및 스키마 우선 선언**: `harness/02-data-schema-and-ingestion.md`에 따라 `types/place.ts`와 `types/route.ts`를 먼저 확정합니다.
3. **데이터 수집 및 19개 핀 무결성 검증**: `scripts/sync-mymaps.ts`를 실행해 19개 장소가 한국 좌표 범위 내에서 정확히 파싱되는지 검증합니다.
4. **무료 지도 및 상세 UX 구현**: `harness/01`과 `harness/03`의 경계·모바일 규격에 따라 지도와 상세 시트/패널을 구현합니다.
5. **빌드·QA 검증 및 투명한 보고**: `npx tsc --noEmit`과 `npm run build`를 실행해 에러 0건을 확인하고, **구현한 기능 / 선택한 지도 방식 / Google 지도 수집 방법 / 검증 필요 가정 / 남은 제약 및 후속 과제**를 구분해 보고합니다.
