# Implementation roadmap v0.3 — 2026-12-13
Original planning baseline. See implementation status below. Source registry in README and DATA-HUB PR #2. Prior research is candidate discovery, not exhaustive or runtime verified.
## Deliverables and gates
P0-A: inventory COMMONS and DATA-HUB; inspect five upstream repositories in README at pinned SHA; record license, dependencies, security, maintenance, API compatibility, reusable paths, rejection reasons. Discover official Onbid search/code APIs and latest specs, court permitted access, official data portal and local government sources. Produce source registry with URL, endpoint, auth, quota, terms, schema, freshness, test status. No installation until license/security checks.
P0-B: DATA-HUB collector interfaces, Onbid list/detail/notice/results/stats, court manual CSV/JSON import and permitted collector only, fixtures, pagination, bounded retry, dedupe, checkpoints, incremental collection, raw restricted storage. API keys server-only. Live smoke test requires credentials.
P0-C: normalized DB migrations: sources, collection_jobs, raw_refs, properties, listings, auction_rounds, documents, redevelopment_projects, stage_events, parcel_links, price_history, risk_flags, watchlists. Unique source+native ID+round; integer KRW, area m², timezone Asia/Seoul; null unknown. Source URL/date/hash on every record. Geo boundary and parcel match separately; no inferred entitlement. REST read API versioned; optional MCP read-only.
P0-D: responsive search UI: dashboard, listings, map, redevelopment, source management, watchlist, settings. Multi-select region (official administrative codes nationwide), stage S00–S13/SX/SU, property type, sale type, price, land share, date, failed count; default S00–05 and max 100M KRW editable. S00 requires evidence of no known project, otherwise SU. Compact cards/table/map, detail drawer with original links, collection status, empty/error/loading, filters persist. Individual/all collect, schedule default OFF, no fabricated data.
P0-E: redevelopment evidence: national/local official notices, Seoul cleanup portal, council minutes, plans, resident meeting notices, cancellation. Separate actual statutory stage per scheme from normalized stage; distinguish confirmed/candidate/unverified; evidence date, boundary, opposition, rights date, stage history. Never equate nearby with included.
P1: MOLIT transactions/building register, cadastral and land use (EUM/VWorld), official transport plans, commercial/population (DATA-HUB), compare comps and land share. Risk checks title/occupancy/tenant/deposit/priority/illegal construction/flood/noise/height; unavailable records require manual review. Calculate total acquisition cost, financing, deposit liabilities, taxes, repair, holding, scenarios over 10–15 years; no guaranteed return or automatic entitlement.
P2: watchlist, price/stage alerts, read-only MCP, evidence-linked AI reports, export CSV/JSON. No automatic bidding.
## Verification matrix
Unit: normalization, stage mapping, price math, unknown handling, dedupe. Integration: fixtures, pagination, cancel/update, retries, API contract, migrations, authorization. UI: mobile/desktop filters, source links, empty/error states, accessibility. Security: secrets, SSRF, dependency/license scan, private documents, access logs. Live smoke test only authorized credentials; mark blocked otherwise. Independent reviewer checks diffs and test evidence before merge; deploy only after approval.
## Artifacts
Source registry, requirements, architecture/ERD/API schema, UI wireframes and responsive prototype, collector adapters, migrations, tests/fixtures, security checklist, deployment/runbook, changelog, handoff. Keep one authoritative artifact per topic; extend this file until splitting is justified.
## Execution
Parallel lanes A source audit, B DATA-HUB contract/fixtures, C auction UI mock data clearly labeled, D redevelopment source discovery. Integrate B/C after contract agreement. Prefer existing stack; if absent propose Python/FastAPI + PostgreSQL/PostGIS and responsive web UI; choose after audit. No paid infrastructure without approval. Report PRs, tests, pending credentials and next action.
## P0-F — existing website artifacts before new UI
Canonical repository https://github.com/similefor/web-studio (formerly Rea). Main SHA adac07946f65f9d981036f252e6099f0bf64da6b and six other branch path inventories inspected; no clearly named auction clone found. Inspect HTML contents, history, local worktrees, biz-agent and llm-wiki with authorized access. Record exact path/SHA, screenshots, license and feature gaps; reuse authorized components only. Compare court auction, Onbid, 지지옥션, 굿옥션, 경매마당, 탱크옥션, 부동산플래닛, 밸류맵, 디스코, 네이버 부동산. No paid content copying or access bypass. UI lane must complete artifact audit before implementation; other lanes proceed independently. Produce feature matrix, responsive wireframes, reuse decision and test evidence. If artifact absent, report search scope and build original UI.
## Codex entry
Select auction as primary workspace; authorize web-studio, DATA-HUB, COMMONS, biz-agent, llm-wiki as needed. Fetch main and open PRs #1 (auction) and #2 (DATA-HUB); independently review before merge. Continue fixture-based development if API keys unavailable. Report actual test and merge status.

## v0.3 구현 및 운영 기록 · 2026-12-13 KST

COMMONS main d3821b9에는 제목만 있어 관리 d83a889, UX 1315ebb, OSS 70b85d4도 검토했다. auction #1과 DATA-HUB #2의 문서 변경을 독립 대조하고 각각 30de762, 349d19b로 병합했다. [기존 자산](REUSE.md) 확인 후 독자 시안을 [실행 화면](../index.html)으로 구현했다. Python 표준 라이브러리·SQLite와 기본 브라우저 API로 로컬 실행한다. 별도 유료 서비스나 설치된 외부 MCP가 없다.

|요구|구현과 조작|검증 한계|
|---|---|---|
|P0-A/F|[후보 및 공식 명세](sources.md), [지역별 확인 경로](planning.md), 사이트 비교표|일부 공개 페이지와 후보만 검토. 전수 조사 및 인증 실호출 보류|
|P0-B/C|[DATA-HUB 계약·ERD와 수집 명령](https://github.com/similefor/DATA-HUB#readme). listings 1:N observations. 프로세스 간 GET /v1/listings 및 /v1/listings/{id}/history JSON 배열|원문 미보관. 온비드 모의 요청과 DB 입력은 분리. 로컬 소규모 전용, 화면 응답당 8 MB 이내 사용|
|P0-D|PC 좌측 조건·우측 결과, 모바일 접힌 필터와 단일 열, 하단 전체 조회. 지도·카드·표에서 상세 모달로 진입. 지역 코드와 유형은 현재 자료에서 생성. 그룹 내 OR, 그룹 간 AND, 빈 선택은 전체. 가격은 만원 입력, 원 단위 비교|법정동 코드 전수 검증과 주소 변환 없음. 지분·가격 등이 없는 경우 해당 조건에서 제외. 상태는 별도 확인|
|P0-E|단계 근거 링크와 공식 단계, 시간순 변경 이력. S00~05 기본, SU 별도|근거의 내용 및 필지 편입은 수동 검수. 인접성으로 판단 금지|
|P1|상세에서 위험 8항목과 10·12·15년 가정 손익. 동일 물건·회차·해시·확인일의 [지역 보고서](https://github.com/similefor/DATA-HUB/blob/main/docs/context.md) JSON을 2 MB까지 브라우저에서 열기|금리 고정, 만기 상환, 연 보유비 일정, 임대수익 제외. 현장·등기·대장·조례 대조 필수. 파일 출처와 비교 범위는 운영자가 검증|
|P2|관심 목록, 조회 사이 신규·변경 건수, 읽기 전용 MCP stdio|서버 알림, 원격 GPT 커넥터, 실제 Claude·Codex 연결 검증 미완료|

### 운영과 보안

- 실자료는 데모를 종료하고 DATA-HUB에서 비식별 파일을 가져온 뒤 hub.py를 일반 모드로 실행한다. 별도 프로세스의 `python3 hub.py --inbox ~/private/exports --watch 300`은 허용된 폴더만 감시한다. Ctrl+C로 중단한다. 개별 수집은 --id를 사용한다. 화면 자동 조회는 열린 탭의 DB 재조회만 수행하며 새로 열면 OFF다. 외부 API 호출은 없다.
- 상세는 열 때의 스냅샷이다. 개별 조회로 변경을 반영하면 투자 입력이 초기화된다. 조건·관심 ID·보기 방식은 현재 브라우저에 저장한다. 공유 기기에서는 사용 후 사이트 데이터를 지운다. 주소 검색어와 보고서 파일은 저장하지 않는다.
- 두 서비스는 단일 사용자 루프백 전용이다. 공개 포트 전달을 금한다. Host 및 경로 제한, 고정 연결 대상, CSP, 텍스트 렌더링, HTTPS 근거 링크를 사용한다. 원문은 수동으로만 연다. 저장소 밖의 DB는 수집 중지 후 별도 보호된 위치에 백업한다. 장애 시 두 프로세스를 멈추고 마지막 검증된 DB와 호환 코드로 복원한다.
- MCP 지원 로컬 클라이언트에는 명령 python3, 인수 ["/절대경로/app.py","--mcp"]를 등록한다. listings 도구의 max_price는 원 단위이며 기본 1억원이다. 단계 필터 없이 총 건수와 최대 50개 요약을 제공한다. 주소와 원문은 제외한다. 외부 모델 전송 전 데이터 이용권을 확인한다.
- 지도는 [Natural Earth 1:50m](https://github.com/nvkelso/natural-earth-vector/blob/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_50m_admin_0_countries.geojson) KOR 외곽 좌표를 소수점 4자리로 반올림했다. 고정 SHA와 원본 일치 및 [공개 사용 조건](https://www.naturalearthdata.com/about/terms-of-use/)을 확인했다. 단순화된 개략도이며 작은 섬·중첩 지점은 목록으로 확인한다.

### 회귀 시험

- `python3 -B -m unittest discover -s tests -v` 3건. 경로 제한, MCP 도구·버전, 가격 및 필드 제한.
- `node --test tests/investment.test.js` 3건. 대출과 인수 비용, 복리·하락, 입력 검증.
- 위 데모 서버 두 개와 Python Playwright, Chromium에서 `python3 tests/browser_test.py`. 390×844, 1366×844 모두 초기 3건, 상세 한 번 클릭, 이력·손익·개별 조회, 관심 등록·복구, 지도·표·카드 전환, 빈 결과, 조건 유지·초기화, 가로 넘침 검사 통과. 실기기·스크린리더 및 장시간 부하 시험은 남아 있다.
- 독립 검수에서 CSV/JSON 중복 충돌, URL 포트, 비교 거래 ID 공백, 페이지 상한, DB 교체 시 이력 혼합과 브라우저 저장 실패를 점검해 수정했다. DATA-HUB의 14건은 별도 저장소에서 실행했다.
