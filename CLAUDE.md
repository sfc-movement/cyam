# 대학청년사역부 홈페이지 (cyam) — 관리 지침

- 주소: https://sfc-movement.github.io/cyam/ (GitHub Pages, `main` 브랜치 루트)
- 관리 요청자: 대학청년사역부 최 간사님(총무). 호칭은 "간사님".
- 디자인: 캠퍼스 찾기(campus.sfc.or.kr)의 색·로고 문법(한쪽 둥글고 반대쪽 사선) + 글꼴: 페이지 큰 제목만 GmarketSans, 나머지는 Pretendard Variable.

## 파일 구조 — 루트 .html 은 직접 고치지 않는다

| 파일 | 역할 |
|---|---|
| `src/*.html` | 각 페이지 본문. `_header.html`·`_footer.html`·`_home_main.html`·`_lnb_univ.html` 은 공통 조각 |
| `assets/site.js` | **상단 메뉴·서랍 메뉴·바닥 사이트맵 데이터(MENU).** 메뉴 수정은 여기서만. href 없으면 '준비 중' |
| `assets/home.js` | 홈 배너(SLIDES)·바로가기(QUICK)·소식판(NEWS) 데이터 |
| `assets/people.js` | 섬기는 사람들(PEOPLE) — 멤버 추가는 배열에 한 사람 분량 복사 |
| `assets/union-members.js` | 전국학생신앙운동 학원연합 위원 소개(UNION_MEMBERS) — 대표 홈 `union.html`과 하위 3개 페이지(`union-members.html` · `union-banner.html` · `union-activities.html`)가 `src/_lnb_union.html` 4개 탭을 공유 |
| `assets/site.css` | 전체 스타일 |
| `assets/fonts/` | GmarketSansBold(서브셋, 큰 제목용)와 `pretendard/`(Pretendard Variable 동적 서브셋 — 페이지에 쓰인 글자 조각만 내려받음, 외부 CDN 없이 자체 호스팅). build.py 가 `pretendard/pretendard.css`를 site.css 앞에 넣는다 |
| `content/forum/*.json` | **대학사역포럼 글 데이터.** 관리자 '글쓰기' 화면(/admin)이 저장하는 곳. 직접 고쳐도 된다 |
| `content/textbooks/*.json` | **대학사역 > 대학사역자료(univ-resources.html) 교재.** 제목·소개·대상·제작(maker)·형식·구글 드라이브 링크(url)·표지(cover). 관리자 화면 '교재'에서 추가. 파일 자체는 드라이브에 두고 사이트에는 올리지 않는다 |
| `content/articles/*.json` | **대학사역 > 대학사역자료 '게시글'.** resources 와 같은 장>카드 구조. univ-art-<slug>.html 로 생성되고 대학사역자료 페이지 위쪽 '게시글' 칸에 나열 |
| `content/resources/*.json` | **학생사역연구소 > 학생사역자료.** 강의안을 장(chapters) > 카드(cards) 구조로 저장. build.py 가 resources.html 목록과 res-<slug>.html 카드 페이지를 만든다. 글쓴이 author 와 사진 author_photo(없으면 SFC 마크)를 목록 카드와 맨 끝 카드에 표시. 강의 원고는 날짜·장소·청중 호칭을 빼고 '자료' 문체로 다듬어 넣는다 |
| `admin/` | 글쓰기 화면(Sveltia CMS) — `config.yml` 이 글 템플릿(필드) 정의 |
| `assets/uploads/` | 글쓰기 화면에서 올린 사진·파일 |
| `assets/posts.js` | 홈 소식판용 글 목록 — build.py 자동 생성 |
| `assets/resources.js` | 홈 '자료' 탭용 목록(대학사역자료 게시글·교재, 학생사역자료) — build.py 자동 생성 |
| `assets/img/brand/` | **대학청년사역부 워드마크(디자인 소스).** 간사님이 주신 원본(`cyam-wordmark-white-on-blue.png`, 복수형 MINISTRIES)과 이를 벡터로 딴 `cyam-wordmark.svg`(currentColor) · `cyam-wordmark-white.svg`(흰색). 홈 첫 화면 제목·바닥글·공유 미리보기 이미지에 쓴다 |
| `src/conf-53.html` · `assets/img/conf/53/` | **제53회 전국SFC 대학생대회 스케치 「우리가 사랑하자」.** 기획안·홍보 PPT·포스터·현장 사진(SFC 웹진·고신뉴스 KNC)으로 만든 손 페이지. 스타일은 site.css 의 '대회 스케치(conf-*)' 갈래. 공유 미리보기는 포스터 |
| `assets/img/og-default.jpg` · `favicon.png` · `apple-touch-icon.png` | 카톡·SNS 공유 미리보기 기본 이미지와 탭 아이콘. og:image 는 build.py 가 절대주소로 넣는다(포럼 글은 목록 사진) |
| `tools/optimize_uploads.py` | 올린 사진이 600KB를 넘으면 1600px로 줄임 |
| `.github/workflows/build.yml` | main 에 푸시되면 사진 줄이기 → build.py → 결과 커밋 |
| `build.py` | `src/` 를 합쳐 고정 페이지 생성 + `content/forum` 으로 게시글·게시판·posts.js 생성 |

작업 순서: `src/`·`assets/` 수정 → `python3 build.py` → 브라우저(390px·1440px) 확인 → 커밋·푸시(1~2분 뒤 반영).
새 페이지는 `src/` 에 만들고 `build.py` 의 PAGES 목록에 추가한다.
포럼 글(forum-*.html)과 forum.html 목록은 build.py 가 content/forum 에서 만든다 — src 에 따로 두지 않는다.
글쓰기 화면은 `admin/index.html`에서 Sveltia CMS **5.1.0** 버전으로 고정(갑작스러운 업데이트로 화면이 깨지는 것 방지). 새 기능이 필요할 때만 버전 번호를 올리고 로그인·글쓰기를 확인할 것.
글쓰기 로그인은 GitHub 토큰(Sign in with Token) 방식. 사용자가 늘면 Cloudflare 인증기(sveltia-cms-auth)를 붙이고 config.yml backend 에 base_url 추가.

## 합의된 원칙

- 글자색은 `--link`(밝을 때 블루, 다크모드에서 밝은 하늘색) 토큰을 쓴다. `color:var(--blue)`를 새로 쓰지 않는다. 흰 글씨 칩 바탕은 `--chip`(진한 청록, 대비 5.6:1).

- 제목 위 작은 머리글, 01/02 번호, 카드 왼쪽 색 막대, 유니코드 화살표 같은 'AI 티' 나는 장식은 쓰지 않는다.
- 상단 메뉴는 마우스를 올린 메뉴의 하위메뉴만 펼친다.
- 포럼 스케치처럼 AI로 요약한 글에는 하단에 AI 활용 고지를 둔다.
- 대학사역위원회 페이지에는 위원 추천 방식·위원 명단·세칙 원문을 싣지 않는다.
- 80주년·영역협의체, 그리고 각 U별 대학생대회 정보는 바깥 사이트로 링크만 건다. 전국SFC 대학생대회는 이 사이트 안에 대회 스케치(`conf-<회차>.html`)로 남긴다(대학사역 › 대학생대회 › 전국SFC 대학생대회).
- 대회 스케치는 대학내일 회사소개(corp.univ.me/ourstory) 문법: 흰 바탕, 따라오는 탭(대회 개요·주제·말씀·프로그램·현장), 묶음마다 [왼쪽 큰 제목 | 오른쪽 설명] + 매번 다른 블록(포스터+날짜별 일정표·성구 판·저녁 경건회 줄 목록·강사 사진·강해 목록·오후 프로그램 묶음·사진 모음), 남색 마무리 띠. 'AI 티' 점검: 큰 숫자+작은 라벨 통계 줄, 같은 크기 색 카드 세 개, 제목 위 작은 라벨, 한쪽 선 인용 상자, 장식용 동심원을 쓰지 않는다. 문장은 사실만 쓰고 '문을 열었다', '~의 순간들', '~해 보았습니다' 같은 감상·해석 표현을 피하며, 소제목은 내용을 말하는 문장으로 쓴다. 색은 그 대회 포스터의 색을 `.cf` 변수로 받아 쓴다. 예외로 성구 판과 맨 아래 마무리 띠는 대회 컨셉 색을 섞어 쓴다(53회: 성구 판은 빨강→하늘 그라데이션 + 노랑 출처 칩, 마무리 띠는 포스터 바탕처럼 분홍→크림→하늘 그라데이션에 세 색 글자, 두 곳 모두 포스터의 물방울 모양 장식). 사진 출처를 밝히고 AI 활용 고지를 둔다. 참가 인원 같은 확인되지 않은 수치는 넣지 않는다.
- 바깥 사이트(영역협의체·대학생대회·캠퍼스 찾기·공식홈페이지·인스타·유튜브·구글 드라이브) 링크는 새 창으로 연다. 대상 주소는 `assets/site.js`의 NEWWIN 목록에서 관리한다.
- 강의안·원고를 자료로 올릴 때는 날짜·장소·청중 호칭처럼 특정 강의를 가리키는 부분을 빼고 '자료' 문체로 다듬는다. 원문 통계는 출처가 없어도 임의로 고치지 않는다.
- 자료(강의안·기고문 등) 개별 페이지의 상단 색띠에는 제목·분류/강사·메뉴 버튼만 두고, 요약과 목차 칩(`.rhead` > `.rsum` + `.rtoc`)은 본문 최상단으로 내린다.
- 강의 카드(`.rdeck`·`.rcard`)는 고정 좁은 폭으로 묶지 않고 전체 콘텐츠 폭(`--wrap: 1200px`)과 유동 여백(`clamp`)으로 화면 크기·배율에 맞춰 반응형으로 조정한다.
- 모임 스케치는 누가 무슨 말을 했는지보다 어떤 대화가 오갔는지를 중심으로 쓰고, 과도한 해석·의미부여를 하지 않는다.
- 타이포그래피: GmarketSans는 메인·하위 페이지·게시글의 큰 제목(h1)과 로고 글자에만 쓰고, 나머지는 Pretendard. 굵기는 본문 400 · 메뉴/라벨 500 · 카드 제목/버튼 600 · 섹션 제목 700, 800~900은 쓰지 않는다. 크기·굵기·행간은 site.css 맨 위 변수(`--w-*`, `--fs-*`, `--lh-*`)와 맨 아래 '타이포그래피 체계' 갈래로 관리하고, 새 요소도 그 갈래에 넣는다.
- 글자 크기: 본문 16px(모바일 15), 길게 읽는 글(강의안 카드·스케치·게시글) 17px(모바일 16), 섹션 제목 28px(모바일 22), 카드 제목 18~20px, 부가정보·날짜 13~14px. 본문 행간 1.7(읽는 글 1.8), 제목 행간 1.3, 본문 자간 -0.015em.
- 영문 명칭은 **Campus & Young Adult Ministries**(복수)로 통일한다. 부서 아래 여러 사역을 묶는 이름이기 때문.
- 워드마크 'CAMPUS & YOUNG ADULT MINISTRIES'는 `assets/img/brand/`의 파일을 그대로 쓴다. 글꼴로 다시 쓰거나 늘이고 자르지 않는다. 블루·남색 바탕에는 흰색, 밝은 바탕에는 블루(--blue)로 쓴다. 새 홍보물·배너·공유 이미지도 이 워드마크를 디자인 소스로 삼는다.
- 부가정보는 색을 흐리게 하기보다 크기·굵기로 위계를 낮춘다(색은 --ink-2, 대비 4.5:1 이상 유지).
- 레이아웃: 두 사이트(대학청년사역부·영역운동)는 같은 틀을 쓴다 — 콘텐츠 폭 1200px, 좌우 여백 max(4vw,18px), 머리띠 높이 76px(모바일 64px), 섹션 사이 64px(모바일 48px), 섹션 제목 아래 24px. 머리띠는 [SFC 로고 | 사이트 이름 / 보조 이름] + 오른쪽 끝 메뉴 구성. 한쪽을 바꾸면 다른 쪽도 맞춘다. site.css 의 `.in`·`--wrap` 과 `.top>.in` 높이로 관리한다.
- 색을 바꾼 뒤에는 밝은/다크 모드 모두 글자 대비(WCAG AA 4.5:1)를 확인한다. 현재 두 모드 모두 대비 오류 0건.
- 제안 및 개선사항: 모든 페이지 우측 하단 고정 버튼(`.fb-fab`)과 인페이지 모달(`#fb-modal`)로 접수하며, Google Apps Script 웹 앱을 통해 공통 구글 시트 저장 및 담당 간사 이메일 알림으로 연결한다(`assets/site.js`).

## 공동관리 (Claude + Antigravity)

- 이 저장소는 Claude와 Antigravity가 함께 `main` 브랜치에 커밋한다.
- **작업 시작 전과 푸시 직전에 반드시 `git pull --rebase`** 해서 상대 쪽 작업이나 GitHub Actions 자동 커밋과 충돌하지 않게 한다.
- 생성된 루트 `.html`이나 `assets/posts.js`에서 충돌이 나면 손으로 합치지 말고, 원본(`src/`, `content/`, `assets/`)만 맞춘 뒤 `python3 build.py`로 다시 생성한다.
- 커밋 메시지는 한국어 한 줄(`페이지/영역: 바꾼 내용`)로 통일한다.
- **원칙은 말하지 않아도 지침에 남긴다.** 간사님과 대화하며 디자인·문체·운영 원칙이 새로 정해지거나 바뀌면, 따로 요청이 없어도 같은 작업 커밋에서 이 파일 '합의된 원칙'에 한 줄로 추가·수정한다. 한 번만 쓰는 지시(특정 글 문구 수정 등)는 적지 않는다.
- 상대 도구가 남긴 지침 변경은 작업 전 `git pull --rebase`로 받아 그대로 따른다. 어긋나는 원칙이 보이면 임의로 고치지 말고 간사님께 확인한다.
