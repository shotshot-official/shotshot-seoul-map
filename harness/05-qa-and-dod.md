# 05. QA 검증 프로토콜 및 완료 기준 (QA & Definition of Done)

- [ ] **1. 멀티레포 격리**: 루트 `.git` 없음, `shotshot/` 무변경.
- [ ] **2. $0 무료 지도**: 유료 Google Maps API 의존성 0건.
- [ ] **3. Type Check & Build**: `tsc --noEmit` 및 `next build` 오류 0건.
- [ ] **4. 19개 장소 & 한국 좌표**: `Gym` 5 + `Boxing` 10 + `Sauna` 4 = 19개 및 `Badminton` 0건 방어.
- [ ] **5. `DESIGN.md` 준수 & 정적 검사**: `#d8cebe` / `#a89474` / `#2c2824` 조화, 코너 브라켓 0건, 중복 텍스트 클론 0건, `impeccable detect --json app components` `[]`.
- [ ] **6. 모바일(`390×844`) & 접근성**: 가로 스크롤·헤더 겹침 0건, `44×44px` 핀 터치 영역, `focus-visible` 준수.
