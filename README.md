# 경매·공매 데이터 연동 요구사항 v0.1
조사일 2026-12-13. 상태: 조사 및 설계, 실행 미검증.
## 역할
COMMONS 공통 지침 우선. DATA-HUB 원천 수집·정규화·이력·API; auction 검색·지도·투자 분석. 비밀키 서버 환경변수, 공개 저장소에 개인정보/원문 문서 저장 금지.
## 공식 출처
- 법원경매 https://www.courtauction.go.kr/ : 사건, 물건, 매각기일, 감정평가서, 현황조사서, 매각물건명세서, 사진, 결과. 공식 공개 검색 API 미확인. 허용된 조회/수동 import 우선, 차단 시 중단.
- 온비드 https://www.onbid.co.kr/ : 차세대 공식 API 우선, 인증키 및 서비스별 신청 필요.
- https://www.data.go.kr/data/15157247/openapi.do 부동산 상세
- https://www.data.go.kr/data/15157220/openapi.do 공고 물건 목록
- https://www.data.go.kr/data/15157218/openapi.do 공고 상세
- https://www.data.go.kr/data/15157252/openapi.do 입찰 결과 목록
- https://www.data.go.kr/data/15157254/openapi.do 입찰 결과 상세
- https://www.data.go.kr/data/15157757/openapi.do 용도별 통계
- 부동산 물건 검색 목록 및 코드 API 추가 발굴, 최신 명세/필수 파라미터/쿼터 확인 후 구현.
## 재사용 후보
- https://github.com/Jaemnani/auction : 지도, 수집, 위험 플래그, 실거래 비교. 라이선스 및 차단 우회 코드 검토, 우회 제외.
- https://github.com/BYM117/court-auction-crawler : 반자동 수집, SQLite, JSON API, 문서.
- https://github.com/XamTE/onbid_mcp : MIT 표기, 읽기 전용 MCP, 공식 API. 라이선스 파일 및 의존성 검증 후 로컬 실행.
- https://github.com/NomaDamas/k-skill/tree/main/court-auction-notice-search : 조회 스킬, 비공식 내부 통신은 허용 여부 확인 전 비활성.
- https://github.com/uincity/onbidapi : 기존 API 참고, 차세대 호환성 검증.
- https://apick.app/dev_guide/court_auction_search : 유료 대안, 기본 OFF.
모두 README/공개 설명 수준 조사; 설치 및 실행 검증 전.
## 데이터 계약
source, source_id, case_no, court_code, item_no, cltrMngNo, pbctCdtnNo, address, region_code, coordinates, property_type, appraisal_price, minimum_price, winning_price, failed_count, sale_date, status, land_share, area, source_url, fetched_at, source_updated_at, document_refs, raw_hash. 누락값 null, 출처별 식별자 및 회차 분리, 변경 이력 보존.
## 검색 UI
시도/시군구/읍면동/구역, 일반매매/경매/공매, 빌라/단독/다가구/상가/토지/아파트, 가격/실투자금/대지지분/유찰/기일. 전체/개별 수집, 자동 ON/OFF(기본 OFF), 상태/오류/최근 갱신 표시.
재개발 S00 논의 이전, S01 주민모임, S02 설명회, S03 동의서, S04 신청 준비, S05 심사, S06 후보지 선정, S07 계획, S08 지정, S09 조합, S10 시행, S11 관리처분, S12 착공, S13 준공, SX 취소, SU 미확인. S00~05 기본 검색, 공식 단계 별도 저장. 구역 편입은 경계와 필지 확인 전 미확인.
## 검증
라이선스/이용조건/비밀키/개인정보, API 응답 fixture, 페이지네이션, 중복/변경/취소, 실패 시 재시도 제한, 차단 시 중단, 원문 링크, 최신성, 실제 API smoke test, 독립 검수 후 PR 병합. 자동 입찰 없음.
