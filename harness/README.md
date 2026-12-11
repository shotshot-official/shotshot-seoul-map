# Shotshot Map — 하네스 엔지니어링 문서 체계 (Harness Suite)

본 디렉토리는 `shotshot-map/` 개발에 투입되는 AI 코딩 에이전트가 기획 의도에서 벗어나지 않고(Zero Drift), 환각 없이 타입 안전하며 모바일에 최적화된 무료 지도 서비스를 구현할 수 있도록 설계된 **하네스 엔지니어링(Harness Engineering)** 세부 규격서입니다.

---

## 📂 문서 네비게이션

| 문서 | 핵심 역할 | 참조 시점 |
| :--- | :--- | :--- |
| **[AGENTS.md](../AGENTS.md)** | 최상위 마스터 헌장, 금지/필수 사항, 스택, 디렉토리 구조 | 모든 작업 시작 전 |
| **[01-architecture-and-stack.md](./01-architecture-and-stack.md)** | $0 무료 지도 아키텍처, 타일 스타일, SSR/CSR 경계, 환경 변수 | 스캐폴딩·인프라 구성 시 |
| **[02-data-schema-and-ingestion.md](./02-data-schema-and-ingestion.md)** | TypeScript 계약(`types/`), 2계층 데이터 병합, KML 파서 규격 | 데이터 계층·동기화 스크립트 작성 시 |
| **[03-mobile-map-ux-spec.md](./03-mobile-map-ux-spec.md)** | 모바일 바텀시트, 데스크톱 분할 뷰, 사진 없음 Fallback, 로컬 헬퍼 | 지도·핀·상세 UI 컴포넌트 구현 시 |
| **[04-step-prompts.md](./04-step-prompts.md)** | Step 1~6 순차 실행 프롬프트 및 완료 보고 양식 | 에이전트 순차 구현 진행 시 |
| **[05-qa-and-dod.md](./05-qa-and-dod.md)** | 타입·빌드·좌표·19개 핀·모바일 QA 및 완료 기준(DoD) | 기능 구현 후 검증 및 보고 전 |

---

## 🛠 하네스 4대 불변 원칙

1. **Zero Paid-API Drift**: 유료 Google Maps API 키나 유료 DB 없이 완전 $0 스택으로 동작해야 합니다.
2. **Curation-Safe Merge**: Google My Maps 시드 재수집(`sync-mymaps`)이 샷샷의 사진·설명·태그 큐레이션(`places.override.json`)을 덮어쓰지 않아야 합니다.
3. **Coordinate Safety**: KML의 `[lng, lat]` 순서를 도메인 모델 `{ lat, lng }`로 변환할 때 한국 좌표 범위 검증을 통과해야 합니다.
4. **Honest Scope**: 미정 비즈니스 정책과 미검증 수치를 단정하지 않으며, P0/P1/P2 경계를 코드와 보고서에서 명확히 유지합니다.
