# 외부 데이터 및 오픈소스 검수 기록

2026-12-12 UTC 기준. 조사와 실행을 구분한다. 운영 수집은 DATA-HUB 소관이며 비밀키는 서버에만 두고 URL 로그에서 제거한다.

## 한국자산관리공사

공공데이터포털 상세 페이지 8개에서 Swagger 경로 10개와 필수 파라미터를 확인했다. 아래 경로 앞에 `https://apis.data.go.kr/B010003/`을 붙인다. 공통 필수값은 `serviceKey, pageNo, numOfRows, resultType`이다. 포털 표기는 각 서비스 무료, 이용허락범위 제한 없음, 개발계정 트래픽 1,000, 자동승인이다. 실제 계정별 한도와 초기화 시점은 승인 후 확인한다. 업데이트는 통계 월간, 코드·주소 일간, 나머지 매시간이다. 인증 호출과 실응답 검증은 하지 않았다.

|공식 명세|경로|추가 필수값|
|---|---|---|
|[15157207](https://www.data.go.kr/data/15157207/openapi.do)|`OnbidRlstListSrvc2/getRlstCltrList2`|prptDivCd, pvctTrgtYn|
|[15157218](https://www.data.go.kr/data/15157218/openapi.do)|`OnbidPbancDtlnfSrvc2/getPbancDtlInf2`|pbancMngNo|
|[15157220](https://www.data.go.kr/data/15157220/openapi.do)|`OnbidPbancCltrDtlSrvc2/getPbancCltrInf2`|pbancMngNo|
|[15157247](https://www.data.go.kr/data/15157247/openapi.do)|`OnbidRlstDtlSrvc2/getRlstDtlInf2`|cltrMngNo|
|[15157252](https://www.data.go.kr/data/15157252/openapi.do)|`OnbidCltrBidRsltListSrvc2/getCltrBidRsltList2`|cltrTypeCd, prptDivCd, opbdDtStart, opbdDtEnd|
|[15157254](https://www.data.go.kr/data/15157254/openapi.do)|`OnbidCltrBidRsltDtlSrvc2/getCltrBidRsltDtl2`|cltrMngNo|
|[15157757](https://www.data.go.kr/data/15157757/openapi.do)|`OnbidUsgBidStatsSrvc/getKamcoCltrUsgStats`|statsTypeCd, inqPerd|
|[15157757](https://www.data.go.kr/data/15157757/openapi.do)|`OnbidUsgBidStatsSrvc/getOrgCltrUsgStats`|inqPerd|
|[15157768](https://www.data.go.kr/data/15157768/openapi.do)|`OnbidCodeSrvc/getOnbidUsgCodeInfo`|없음|
|[15157768](https://www.data.go.kr/data/15157768/openapi.do)|`OnbidCodeSrvc/getOnbidDtlAddrInfo`|없음|

목록 수정일 필터는 `mdfcnYmdStart/End`, 소재지는 `lctnSdnm`, `lctnSggnm`, `lctnEmdNm`을 사용한다. 상세의 `pbctCdtnNo`는 선택값이다. 회차가 누락된 경우 기존 회차와 임의로 합치지 않는다.

## GitHub

GitHub REST 저장소 검색 10개 질의(경매, 온비드, 부동산, 재개발, 부동산 mcp, 부동산 agent, 부동산 skill, courtauction, onbid, 실거래가)별 상위 최대 15건, 134건 중 저장소 ID 기준 125개다. 무관한 결과도 포함한다. README 지정 5개는 기본 브랜치 HEAD를 shallow clone 후 체크아웃 없이 LICENSE, manifest와 관련 경로를 정적 검토했다. 날짜는 해당 커밋의 작성자 시간대 기준 커미터 날짜다.

|고정 커밋 · 저장소 ID · 날짜|검토 범위 및 판단|
|---|---|
|[Jaemnani/auction 89ed441e7](https://github.com/Jaemnani/auction/tree/89ed441e7dce2fc0db48575aa6a021ff71fbdde9) · 1226984119 · 2026-09-28|MIT. Next 16·React 19·Supabase. Python 표준 라이브러리 기반 crawler/src/courtauction/risk_flags.py 검토. 키워드 부정문 오탐과 빈 결과의 미확인 구분 필요. 별도 수집기와 배포 스크립트 제외.|
|[BYM117/court-auction-crawler cf1c4d053](https://github.com/BYM117/court-auction-crawler/tree/cf1c4d053b9933e9ec58382b6e854f68c946e527) · 1286828113 · 2026-12-07|루트 라이선스 미확인. Playwright·openpyxl·certifi 하한만 지정. tests/test_web_api.py 경로 참고. 세션·표본·launchd 작업을 반입하지 않는다.|
|[XamTE/onbid_mcp 06d6de23e](https://github.com/XamTE/onbid_mcp/tree/06d6de23e6eb356a0827b3d3a48b2d72ca9be0ab) · 1347137567 · 2026-08-26|MIT. Node ≥20, Next, MCP SDK. src/provider.ts 목록·상세·결과 경로가 공식 명세와 일치. 잠금 파일 감사 실패로 설치 제외.|
|[NomaDamas/k-skill 4e3bb066c](https://github.com/NomaDamas/k-skill/tree/4e3bb066c8bce18d88e414d8606b8b24077e172d) · 1190815318 · 2026-12-02|MIT. packages/court-auction-notice-search 0.3.3, Node ≥18, k-skill-browser-runtime, 선택 Playwright. 비공식 통신과 브라우저 대체 경로 사용 불허.|
|[uincity/onbidapi 6df0791a4](https://github.com/uincity/onbidapi/tree/6df0791a44ad55dc99f1ef3cb7108a02bcda0f30) · 1037795094 · 2025-08-14|루트 라이선스 미확인. requests·pandas·tqdm·python-dotenv. env_loader.py 기본 HTTP 구형 서비스와 차세대 주소 불일치. 제외.|

Node 24.22.3, npm 11.19.1 환경에서 XamTE 고정 커밋의 package.json과 package-lock.json만 추출해 `npm audit --ignore-scripts --json` 실행. critical 1(next), high 4([MCP server](https://github.com/advisories/GHSA-jm63-cq47-j5jp), sharp, source-map-js, zod). 배포 환경의 실제 영향은 미검증이다. 다른 후보의 전체 공급망, 전이 의존성, 실행 권한 및 취약점 검사는 미완료다. 이 조사에서 설치·실행한 후보는 없다. 외부 코드 도입 전 고정 버전 재감사, 라이선스 고지, 격리 테스트와 롤백 검증이 필요하다.

추가 발견 목록은 설명 기반으로만 분류했다. [법원 CLI/MCP](https://github.com/eehwan/courtAuctionCrawler), [공매 MCP](https://github.com/daehyub71/onbid-mcp), [실거래 공공데이터 MCP](https://github.com/SongT-50/korean-public-data-mcp), [부동산 에이전트용 CLI](https://github.com/Rukkakka/jibsa), [Agent Skills](https://github.com/BigValue-Agent/data-marketplace-agent-skills), [재개발 지도](https://github.com/jaehyunlee1221/Redev-map), [재개발 계산기](https://github.com/FlutterNeverDie/redev-calc). 권리와 비용, 연결 방식, 정확성 검증 전 사용 보류.

## 수집 경계

- [법원경매](https://www.courtauction.go.kr/) 공식 외부 API 및 자동화 허용 범위는 미확인이다. 적법하게 확보하고 개인정보를 제거한 자료만 수동 반입한다. 일반매매 매물은 이용권한이 있는 제공자 피드로 한정하고 실거래 기록과 구분한다.
- [네이버 지역 검색](https://developers.naver.com/docs/serviceapi/search/local/local.md) 문서상 앱 등록 후 ID·시크릿 헤더로 `GET https://openapi.naver.com/v1/search/local.json`, 검색 API 일 25,000회. 지역 업체 조회에만 검토한다. 네이버 부동산 매물 수집이나 데이터 재배포 근거로 사용하지 않는다.
- [Google Places 정책](https://developers.google.com/maps/documentation/places/web-service/policies)에 따라 예외 없는 사전 수집·저장 금지, place ID는 저장 가능하다. 지도 표시에는 Google 지도와 출처 표시 요건을 적용한다. 비용 승인 전 호출하지 않는다.
- [한국은행 ECOS](https://ecos.bok.or.kr/api/) 공식 API 페이지 확인. 금리 통계는 통계표·항목 코드, 기간 단위와 개정일 확인 후 연동한다. [금융감독원 금융상품 한눈에](https://finlife.fss.or.kr/) 페이지 조회 실패로 상품별 사용권과 쿼터 미확인. 개별 금융기관은 약정된 API만 검토하고 개인 대출 조건을 추정하지 않는다.
