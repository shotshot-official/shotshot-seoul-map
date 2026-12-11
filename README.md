# Shotshot Map (샷샷 맵)

> 한국을 방문하거나 한국에서 생활하는 외국인이 로컬의 취미·여가 활동과 사진 스팟을 발견하고, 지도에서 찾은 경험을 유료 활동 예약이나 스냅 촬영으로 이어갈 수 있게 하는 무료 지도 기반 웹 서비스 MVP.

---

## 프로젝트 개요

- **무료 진입점 (Free Map)**: 로컬 취미·운동 장소와 사진 스팟, 사진 스팟 도보 경로를 무료 지도 위에서 탐색합니다.
- **부가 서비스 수익화 (Paid Add-ons)**: 활동 예약 연결 및 샷샷 팀이 직접 제공하는 유료 스냅 촬영 등 선택형 부가 서비스로 전환합니다.
- **초기 데이터 출발점**: 공유 Google My Maps(`My favorite sports in Seoul`, 4개 폴더 / 19개 장소)를 KML로 수집하고, 샷샷의 큐레이션 설명·사진·메타데이터를 별도 오버레이 계층으로 결합합니다.

---

## 권장 $0 MVP 기술 스택

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript 5 (Strict Mode)
- **Styling**: Tailwind CSS v4 (`@import "tailwindcss";`) + Lucide React
- **Map Engine (유료 API 미사용)**: `maplibre-gl` + `react-map-gl/maplibre` + 무료 OpenStreetMap 벡터 스타일 (`OpenFreeMap` 기본 + `CARTO Voyager` 폴백)
- **Data Ingestion & Curation**: CLI KML 파서 (`fast-xml-parser`) → `data/sources/google-mymaps.seed.json` + `data/curated/places.override.json` 및 `data/curated/routes.json` → 타입 안전 저장소 (`lib/places.ts`)
- **Hosting**: Vercel Hobby / Cloudflare Free ($0)

---

## 문서 네비게이션

| 구분 | 문서 | 설명 |
| :--- | :--- | :--- |
| **마스터 헌장** | [AGENTS.md](./AGENTS.md) | AI 코딩 에이전트 절대 금지·필수 규칙, 스택, 폴더 구조, 자율 워크플로우 |
| **제품 정의** | [PRODUCT.md](./PRODUCT.md) | 타겟 사용자, 해결 문제, 제품 기둥, 브랜드 톤, 보유 근거와 공백 |
| **요구사항 정의서** | [docs/01-prd-mvp.md](./docs/01-prd-mvp.md) | 배경, 사용자 흐름, P0/P1/P2 기능 명세, 비기능 요건, 수용 기준 |
| **결정/미정 레지스터** | [docs/02-decisions-and-open-questions.md](./docs/02-decisions-and-open-questions.md) | 합의 방향, 기술 선택, 검증 가설, 미정 사항 및 후속 과제 분리 관리 |
| **Google 지도 실측 분석** | [docs/03-google-mymaps-audit.md](./docs/03-google-mymaps-audit.md) | 공유 My Maps 19개 장소 전수 조사, KML 파싱 예외, 연동 제약 분석 |
| **하네스 인덱스** | [harness/README.md](./harness/README.md) | AI 에이전트 무환각 개발을 위한 하네스 엔지니어링 규격 모음 |
| **아키텍처** | [harness/01-architecture-and-stack.md](./harness/01-architecture-and-stack.md) | 무료 타일 설정, SSR/CSR 경계, 환경 변수 계약 |
| **스키마/수집** | [harness/02-data-schema-and-ingestion.md](./harness/02-data-schema-and-ingestion.md) | TypeScript 인터페이스 계약, 2계층 병합 규칙, KML 파서 스펙 |
| **모바일 맵 UX** | [harness/03-mobile-map-ux-spec.md](./harness/03-mobile-map-ux-spec.md) | 모바일 바텀시트, 데스크톱 분할 뷰, 사진 없음 Fallback, 로컬 한국어 헬퍼 |
| **단계별 프롬프트** | [harness/04-step-prompts.md](./harness/04-step-prompts.md) | 스캐폴딩부터 QA·인수인계 보고까지의 단계별 실행 지침 |
| **QA 및 DoD** | [harness/05-qa-and-dod.md](./harness/05-qa-and-dod.md) | 빌드·좌표·접근성·데이터 무결성 검증 및 완료 기준 |

---

## 멀티레포 Git 안전 수칙

이 저장소는 상위 `shotshot-team/` 워크스페이스 안의 **독립 Git 저장소**입니다. 상위 루트(`shotshot-team/`)에서 `git` 명령을 실행하지 말고 반드시 `-C shotshot-map` 또는 본 폴더 내부에서 실행하십시오.

```powershell
# 상태 확인
git -C shotshot-map status

# 추후 GitHub 원격 저장소 연결 시 예시
git -C shotshot-map remote add origin https://github.com/shotshot-official/shotshot-map.git
```

---

## Phase 1 구현 로드맵 (예정)

1. Next.js 15 + Tailwind CSS v4 + MapLibre GL JS 초기 스캐폴딩
2. `scripts/sync-mymaps.ts` 작성 및 공유 Google My Maps 19개 장소 시드 추출
3. 2계층 데이터 모델(`Seed` + `Curation Override` + `Routes` 확장 슬롯) 및 `lib/places.ts` 구현
4. 무료 벡터 지도, 카테고리 필터 칩, 커스텀 핀, 모바일 바텀시트 / 데스크톱 상세 패널 구현
5. 타입 체크(`npx tsc --noEmit`), 프로덕션 빌드(`npm run build`), 19개 핀 전수 검증 후 배포
