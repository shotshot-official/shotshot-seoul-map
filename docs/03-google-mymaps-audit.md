# 03. 공유 Google 지도 실측 분석 및 연동 검토서

> **분석 일시**: 2026-11-28  
> **대상 공유 지도**: `https://www.google.com/maps/d/viewer?mid=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4&ll=37.58322510100867%2C127.02224588793946&z=12`

---

## 1. 수집 가능성 및 기술 방식 검증 결과

Google My Maps의 지도 ID(`mid=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4`)에 대해 공식 KML 내보내기 엔드포인트를 직접 요청해 응답을 검증했습니다.

- **KML Endpoint**: `https://www.google.com/maps/d/kml?mid=1H3qUwgWYA-9AWfMBXpSXYqZ2wdxDhj4&forcekml=1`
- **검증 결과**: `HTTP 200 OK`, UTF-8 XML (`20,702 bytes`), API 키 및 OAuth 인증 불필요 ($0)
- **문서 제목 (`<Document><name>`)**: `My favorite sports in Seoul`
- **문서 설명**: 서울에서 스포츠를 즐기거나 배우려는 사람들을 위해 직접 조사·방문한 헬스장, 배드민턴장, 복싱장, 찜질방(Sauna) 정보를 공유한다는 영문 안내문 포함.

---

## 2. 초기 장소 목록 전수 조사 (4개 폴더 · 총 19개 Placemark)

| 폴더 (`<Folder>`) | 항목 수 | 포함된 장소 목록 (`<Placemark><name>`) | 좌표 (`lng,lat`) 확인 |
| :--- | :---: | :--- | :---: |
| **Gym** | 5 | 1. `Roma Gym 로마짐` (`126.9154179, 37.5500492`)<br>2. `Royal Gym 2 로얄짐 2호점` (`126.9179552, 37.5477623`)<br>3. `SpoAny (City hall) 스포애니 서울시청역점` (`126.9751845, 37.5631474`)<br>4. `SpoAny (Gwanghwamun) 스포애니 광화문역점` (`126.9739006, 37.5697844`)<br>5. `Gymbox Fitness (Hongdae) 짐박스피트니스 홍대점` (`126.9223276, 37.5553473`) | Point 5/5 정상 |
| **Badminton** | **0** | *(현재 비어 있는 폴더 — 코드에서 빈 폴더 예외 처리 필수)* | 0건 |
| **Boxing** | 10 | 1. `P.S Boxing Gym_풍산권투체육관` (`126.9675056, 37.5671711`)<br>2. `Big Bear Boxing Club_빅베어복싱클럽` (`126.9373399, 37.5529075`)<br>3. `Great Boxing Gym_그레이트 복싱짐` (`126.9329172, 37.5471102`)<br>4. `Team Posse MMA&Boxing_팀파시` (`126.9430983, 37.5570717`)<br>5. `Hong Soo-hwan JR Boxing Gym_\n홍수환 JR복싱 체육관` (`126.9514874, 37.5574502`)<br>6. `Soonyeon Boxing_수년복싱` (`126.9474998, 37.5565983`)<br>7. `Daesung Boxing Gym Hapjeong_대성권투체육관` (`126.9210588, 37.5537298`)<br>8. `WS Boxing Club Hapjeong_WS복싱클럽` (`126.8951641, 37.5763168`)<br>9. `Shin Jong-hun National Team Boxing Center 2nd Branch_신종훈 국가대표 복싱센터 2호점` (`126.9237743, 37.558631`)<br>10. `Extreme S Hongdae_익스트림에스` (`126.8932139, 37.5762868`) | Point 10/10 정상 |
| **Sauna** | 4 | 1. `Soopsok Hanbang Land 숲속한방랜드` (`126.9457016, 37.5702503`)<br>2. `Sparex Good Morning City 스파렉스 굿모닝시티` (`127.0072811, 37.5668728`)<br>3. `Hwanggeum Spa 황금스파` (`127.0203349, 37.5711359`)<br>4. `The Park Spa Land 더파크 스파랜드` (`126.8928727, 37.5265234`) | Point 4/4 정상 |
| **합계** | **19** | **Gym (5) + Badminton (0) + Boxing (10) + Sauna (4)** | **19/19 Point** |

---

## 3. 실측 데이터 특이사항 (파서 설계 시 필수 반영)

실제 KML 원문을 확인한 결과, 단순 XML 매핑 시 버그를 유발할 수 있는 6가지 데이터 패턴이 발견되었습니다.

1. **좌표 순서 (`lng,lat,alt`)**:
   - KML은 `126.9154179,37.5500492,0`처럼 **경도(longitude)가 앞, 위도(latitude)가 뒤**입니다. 도메인 객체 변환 시 반드시 `{ lat, lng }`로 매핑하고 한국 위경도(`lat: 33~39`, `lng: 124~132`) 어설션으로 뒤바뀜을 차단해야 합니다.
2. **영문/한글 혼합 제목 및 개행 문자**:
   - `Gym`/`Sauna`는 공백 구분(`Roma Gym 로마짐`), `Boxing`은 밑줄(`_`) 구분(`P.S Boxing Gym_풍산권투체육관`)을 사용합니다.
   - `Hong Soo-hwan JR Boxing Gym_\n홍수환 JR복싱 체육관\u00a0`처럼 제목 내부에 줄바꿈(`\n`)과 비분리 공백(`NBSP`)이 포함되어 있어 정규화 트림(Trim/Normalize)이 필요합니다.
3. **비정형 HTML `<description>` 및 마크다운 잔여물**:
   - `<br>` 태그로 줄이 나뉘며, `Roma Gym`처럼 `- Monthly Membership:** KRW 330,000` 형태로 짝이 맞지 않는 `**` 문자나 불릿(`- `)이 섞여 있습니다.
4. **불균일한 속성 키(Key) 명칭**:
   - 요금 키가 `Monthly Membership`, `3-Month Membership`, `Day Pass`, `Entry Fee` 등으로 폴더·장소마다 다릅니다.
   - 주소가 `Location:`에 있거나(`P.S Boxing Gym`), 층수만(`- 2F.`) 적혀 있는 경우(`Roma Gym`)도 있습니다.
   - 따라서 파서는 알려진 키를 추출하되, 인식되지 않은 줄이나 원문도 `rawAttributes` / `rawDescriptionLines`로 손실 없이 보존해야 합니다.
5. **네이버 지도 URL 형식 혼재**:
   - `Naver map (link): https://map.naver.com/p/search/...`와 `Naver Map: https://naver.me/...`가 혼재합니다. 라벨이 달라도 첫 번째 `naver.com` 또는 `naver.me` URL을 정규식으로 안전하게 추출해야 합니다.
6. **내장 사진 데이터 부재 (`gx_media_links` 0건)**:
   - 현재 19개 Placemark **모두** `ExtendedData`의 사진 링크(`gx_media_links`)가 없습니다.
   - 따라서 MVP의 사진 표시는 반드시 샷샷이 직접 관리하는 **큐레이션 오버레이(`data/curated/places.override.json`)** 및 **사진 없음 Fallback 카드**에 의존해야 합니다.

---

## 4. Google 지도 연동 기능별 실현 가능성 및 단계 구분

| 기능 | 구현 가능 여부 & 기술 제약 | MVP / 후속 단계 결정 |
| :--- | :--- | :--- |
| **1. 공유 Google 지도 목록 가져오기 (Import)** | 공개 My Maps KML 엔드포인트(`forcekml=1`)로 무료·무인증 XML 추출 가능. 단, 비공개 전환 시 접근 불가하므로 로컬 시드 JSON 커밋으로 오프라인/빌드 안정성 확보. | **MVP (P0)** — CLI 스크립트(`scripts/sync-mymaps.ts`)로 수집 후 시드 JSON 저장 |
| **2. 단건 장소를 사용자 Google 지도에 추가** | Google은 서드파티 웹앱이 사용자의 개인 Google Maps '저장된 장소(Saved)' 리스트에 직접 항목을 추가하는 공개 API를 제공하지 않음. 대신 Google Maps Universal Search URL(`https://www.google.com/maps/search/?api=1&query=<lat>,<lng>`)로 해당 장소 핀을 열어 사용자가 Google Maps 내에서 '저장'을 누르도록 유도 가능. | **P0 아웃바운드 링크 제공**, 추가 저장 UX 가이드는 **후속 단계(P2)** |
| **3. 전체 목록을 사용자 Google 지도에 추가/가져가기** | 공유 My Maps 뷰어 링크 열기(Google My Maps 레이어 보기/팔로우) 또는 전체 `.kml` 파일 다운로드 제공 가능. 사용자의 기본 Google Maps 저장 목록에 일괄 병합하는 자동 API는 없음. | **후속 단계(P2)** |
| **4. 공유 Google 지도 ↔ 샷샷 맵 자동 동기화** | GitHub Actions 스케줄(예: 1일 1회 KML fetch → 변경 시 PR 생성) 또는 Next.js ISR/Cron으로 가능하나, Google 측 KML 캐시 지연과 비정형 텍스트 파싱 리스크(누가 My Maps 설명을 임의로 수정할 때 파싱 깨짐)가 있음. | **후속 단계(P2)** — MVP에서는 수동 CLI 동기화 + PR 검수로 안전성 확보 |
