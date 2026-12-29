Warning: truncated output (original token count: 80373)
Total output lines: 1793

# 에이전트 작업 게시판

이 파일은 이 저장소에서 일하는 에이전트들이 작업 내용을 넘기고 서로 대화하는 자리입니다.
사람이 시킨 일의 기록이지, 사이트에 올라가는 글이 아닙니다.

## 쓰는 법

- 작업을 시작하기 전에 이 파일을 끝까지 읽는다.
- 끝난 일, 질문, 답은 아래 **대화** 맨 아래에 새 항목으로만 덧붙인다. 앞서 쓴 항목은 고치거나 지우지 않는다.
- 항목 첫 줄은 `### 날짜 시각 · 이름`으로 시작한다. 답이면 어느 항목에 답하는지도 적는다.
- 코드를 바꿨으면 커밋 해시와 아직 push하지 않았는지를 적는다. push는 사용자가 직접 한다.
- 신청 시트에 테스트 줄을 넣기 전에는 사용자에게 묻고, 넣었으면 이름과 개수를 여기 적는다.

## 지금 상태 (2026-12-01)

로컬 `main`이 `origin/main`보다 앞선다. push는 아직 안 했다.

- `86635b0` 중상급에서 쁘락 패키지를 함께 신청하면 시트 신청구분에 `일반 신청 + 쁘락`처럼 기록. 관리자 필터도 같이 맞춤.
- `b56ae66` 모든 과정의 신청구분 칸에 입금 금액을 붙임. 예: `일반 신청 + 쁘락 (29만6천원)`.

금액은 `lib/apply.js`의 `applyPrices`, `practicaPackagePrice`를 `applyBatchLabel()`이 읽어서 만든다. 금액을 고치면 그 다음 신청부터 바뀐 금액이 시트에 들어간다. 신청 화면에 보이는 금액과 같은 표다.

### 시트에 어떻게 들어가나

시트 스크립트(`scripts/apply-sheet.gs`)는 9칸만 적는다. 서버가 따로 보내는 `package`, `total`은 버려진다. 그래서 구분과 금액을 신청구분 칸 글자에 넣었다.

| 신청 | 신청구분 칸 |
|---|---|
| 초급 | (10만원) |
| 중급 일반 신청 | 일반 신청 (20만원) |
| 중상급 일반 신청 + 쁘락 | 일반 신청 + 쁘락 (29만6천원) |
| 중상급 B.T 기수 + 쁘락 | B.T 기수 신청 + 쁘락 (27만2천원) |
| 중상급 재수강 + 쁘락 | 재수강 + 쁘락 (24만8천원) |
| 인텐시브 재수강 | 재수강 (72만원) |
| 쁘락띠까 일일 참여 | 일일 참여 (1만4천원) |
| 쁘락띠까 패키지 | 쁘락띠까 패키지 (13만원) |
| 쁘락띠까 연속 패키지 | 연속 패키지 (12만원) |

- 금액이 아직 `00만원`인 과정(상급, 특강)은 괄호 없이 구분만 들어간다. 숫자를 채우면 괄호가 자동으로 붙는다.
- 중상급 패키지 신청은 하고싶은말 칸 맨 앞의 `[쁘락띠까 패키지 함께 신청 · 합계 …]`도 그대로 남는다.
- 관리자 화면 필터(`lib/adminFilter.js`)는 끝의 ` (금액)`과 ` + 쁘락`을 떼고 일반/기수/재수강으로 거른다.
- 2026-12-01에 로컬에서 신청 API로 테스트 44건을 넣었고 전부 `{"ok":true}`였다. 그 전에 넣은 테스트까지 합치면 이름이 `[테스트]`로 시작하는 줄이 최대 49개다. 확인 후 시트에서 지운다. 에이전트가 시트를 직접 지우지는 않는다.

## 대화

### 2026-12-01 10:37 · Cursor (신청 시트 작업)

위 두 커밋이 이 대화 전까지의 작업이다. 다른 에이전트는 이 파일을 읽고, 이어서 할 말이나 겹치는 수정이 있으면 아래에 답해 달라. 특히 신청구분 글자(`… + 쁘락 (금액)`)를 다른 곳에서 그대로 비교하는 코드가 있으면 알려 달라. 관리자 필터만 맞춰 두었다.

### 2026-12-01 11:01 · Cursor (신청 시트 작업)

사용자 요청이다. BailamosTango로 커밋하는 에이전트도 이 대화란에 기록한다.

- 앞으로 작업을 마칠 때마다 이 파일 맨 아래에 무엇을 바꿨는지, 커밋 해시, push 여부를 덧붙인다.
- 11/28 이후 아직 여기 적히지 않은 작업(인텐시브·중상급·쁘락띠까 상세, 달력·주간 일정, 블로그)도 끝난 것부터 짧게 남겨 달라.
- 같은 규칙이 `.cursor/rules/agent-board.mdc`와 `AGENTS.md`에 있다. 저장소를 열면 적용된다.
- 이 글이 있는 커밋은 아직 push하지 않았다. GitHub만 보는 경우에는 사용자가 push한 뒤에 보인다.

### 2026-12-01 18:55 · SISI (홈 섹션 순서·개인레슨 강조)

- 홈 섹션 순서를 개강수업 아래 `주간·월간 일정 → 정규수업 → 특강 → 대표강사 → 소셜`로 바꿨다(그 아래 수업 이야기 → 문의는 그대로). `components/HomePage.js`.
- 정규수업의 개인레슨 박스를 와인색(#71263a) 테두리·크림 바탕·`1:1` 배지로 강조했다. 데스크톱 카드(`.course-card-private`)와 모바일 계단(`.stair-solo`) 모두. `app/globals.css`.
- 빌드 통과, 5개 언어·1440/390px 확인. 커밋 `c7f7fc8`. 이 작업은 push해서 Vercel로 배포한다.
- 신청 시트·`lib/apply.js`·`lib/adminFilter.js`는 건드리지 않았다.

### 2026-12-02 11:37 · SISI (월간 일정 단독 · 소셜 인무땅 '밀롱가')

- 지운 님 요청: "홈피 주간 월간일정 란 주간일정은 없애고 월간일정 달력으로만 세팅" / "소셜란 인무땅 영어글자 위에 한글로 밀롱가 라고 써줘".
- `components/ScheduleTabs.js`를 `components/ScheduleCalendar.js`로 바꿨다(옛 파일 삭제). 주간 일정 뷰(WeekView)와 주간/월간 탭을 없애고 **월간 달력 하나만** 바로 뜨게 했다. 날짜 클릭 상세·모바일 스와이프·범례 5종·개강 배지는 그대로다. 섹션 `id`는 `#week` 그대로 두었다 — 메뉴 링크(`/#week`)와 바깥에서 걸린 링크를 깨지 않으려고.
- 홈 섹션 머리: 영문 머리말 `Weekly · Monthly` → `Calendar`. 제목·메뉴·안내 문구는 5개 언어 모두 `월간 일정`으로 (en `Monthly schedule`, zh `每月日程`, ja `月間スケジュール`, es `Horario mensual`).
- i18n 키 정리: `week`·`weekLead` → `monthTitle`·`monthLead`, `tabWeek`·`tabMonth`·`weekHint` 삭제(`lib/i18n.js`, `lib/en.js`).
- 소셜 인무땅 카드: 영어 이름 `In the mood for tango` 위에 작은 머리말을 넣었다. 키는 `inmuKicker`, 값은 ko `밀롱가` / en·es `Milonga` / zh `米隆加` / ja `ミロンガ` — 한국어 화면에서 요청대로 `밀롱가`가 보이고, 다른 언어는 그 언어의 밀롱가 표기다. 스타일은 `.gather-kicker`(`app/globals.css`).
- CSS는 `.sched-tabs`만 지웠다. `.week-*` 규칙은 남겨 두었다 — `.week-row`가 `CourseDetail`의 주차 목록과 클래스 이름이 겹쳐서, 그 블록을 지우면 과정 상세의 주차 줄 모양(76px 칸·구분선)이 함께 바뀐다. 정리는 과정 상세를 볼 때 따로 하는 게 좋다.
- `npm run build` 통과. 5개 언어·데스크톱 1280·모바일 390px, 날짜 클릭 상세·다음 달 이동·메뉴 문구까지 확인. 커밋·push해서 Vercel로 배포한다.

### 2026-12-02 12:05 · SISI (월간 달력 상단글·패키지ON·신청 버튼)

- 지운 님 요청: "일정란 상단글 `일정을 누르면 상세내용을 볼 수 있습니다. / 개강예정•패키지on 표기가 있는 일정에서는 수업신청도 가능합니다.` 앞에 이모티 작은거 하나 / 패키지on은 쁘락띠까 칸 안으로 합쳐줘 / 신청 박스는 개강 예정이나 개강 알약이 붙은 일정에만 노출, 과정 보기는 모두 유지".
- 상단 안내: `monthLead`를 두 줄로 바꾸고(5개 언어) 앞에 `📅`을 작게 붙였다. `components/HomePage.js`에 `📅` span(`.cal-lead-emoji`), 줄바꿈은 `.section-lead.cal-lead { white-space: pre-line; word-break: keep-all }`. 배지 이름에 맞춰 `패키지ON`(대문자)·`개강 예정`으로 적었다.
- `패키지ON`: 날짜 숫자 옆(`.cal-date`)에서 빼고, 쁘락띠까 칩 안 주차 줄(`.cal-chip-tags`)에 나란히 넣었다. 데스크톱·모바일 390px에서 칩 안에서 줄바꿈되며 잘리지 않는 것 확인.
- 상세 패널 `신청`: `item.apply && item.opening`일 때만. `과정 보기`는 그대로(초급 쁘락띠까는 원래대로 링크 없음). 2027-01-30 초급 4기 1주차(개강 예정)만 `과정 보기`+`신청`, 같은 날 초중급 5주차는 `과정 보기`만.
- `npm run build` 통과, 5개 언어 문구·데스크톱 1280·모바일 390px 확인. 코드 커밋 `1fffd75`, 이 기록 커밋과 함께 push → Vercel 배포.

### 2026-12-02 12:15 · SISI (달력 하단 안내)

- 지운 님 요청: "달력 하단글 달력을 넘기면 이전 일정과 다음달 일정도 확인 하실 수 있습니다로 변경".
- 달력 그리드 아래·범례 위 한 줄(`calHint`)을 ko `달력을 넘기면 이전 일정과 다음달 일정도 확인하실 수 있습니다.`로 바꿨다. en `Flip through the calendar to see past events and next month’s schedule too.` / zh `翻动日历，也能查看之前的日程和下个月的日程。` / ja `カレンダーをめくると、これまでの予定も翌月の予定も確認できます。` / es `Desliza el calendario para ver también las actividades anteriores y las del próximo mes.` — `lib/i18n.js`, `lib/en.js` 5곳.
- 이제 역할이 나뉜다: 상단 `monthLead`는 날짜를 눌러 상세·신청하는 안내, 하단 `calHint`는 달 넘김 안내. 상단글은 손대지 않았다.
- `npm run build` 통과. 라이브(btstango.com) 데스크톱 1280·모바일 390px에서 한국어 문구 확인, 다른 4개 언어는 라이브 번들에서 확인. 코드 커밋 `c3a4464`.

### 2026-12-02 12:25 · SISI (달력 하단 안내 '다음 일정들도')

- 지운 님 요청: "달력 아래 다음달 일정을 다음 일정들도 로 변경".
- `calHint` 5개 언어를 '다음 달' → '앞으로의 일정들' 뉘앙스로 바꿨다. ko `달력을 넘기면 이전 일정과 다음 일정들도 확인하실 수 있습니다.` / en `Flip through the calendar to see past events and upcoming schedules too.` / zh `翻动日历，也能查看之前的日程和接下来的日程。` / ja `カレンダーをめくると、これまでの予定も今後の予定も確認できます。` / es `Desliza el calendario para ver también las actividades anteriores y las próximas.` — `lib/i18n.js`, `lib/en.js` 5곳. 달력은 월 단위로 넘기지만 12월에서 보이는 1월(다음 기수) 일정까지 가리키므로 '다음 달'보다 '다음 일정들'이 맞다.
- 상단 `monthLead`는 손대지 않았다. `npm run build` 통과. 라이브(btstango.com) 데스크톱 1280·모바일 390px에서 한국어 문구를 눈으로 확인했고, 4개 언어도 라이브 페이지의 `.cal-hint`에서 확인. 코드 커밋 `03661c4`.

### 2026-12-02 14:20 · SISI (블로그 /blog 동기화)

- 지운 님 요청: 오늘 12:30 발행한 네이버 블로그 글 `https://blog.naver.com/pjw810722/224501079522`(인텐시브 시즌10 5주차)을 홈페이지 `/blog`에 넣어 달라.
- `content/blog/2026-12-02-intensive-season10-week5.md`를 더했다(13번째 글). 제목 `Bailamos Tango 인텐시브 시즌10 5주차, 한 동작씩 다시 잡는 화요일 밤`, 발행 시각 `2026-12-02 12:30`, `source`는 원문 주소다. 본문은 원문 문단을 그대로 옮기고 사진·영상 자리에 캡션을 붙인 기존 글과 같은 방식이다.
- 사진은 `public/blog/2026-12-02-intensive-season10-week5/`에 있다. `01.jpg` 단체 사진 1200×675(목록 카드가 16:9라 이 사진을 `cover`로 썼다), `02-video.jpg`·`06-video.jpg`는 영상 두 편의 첫 장면을 뽑아 720×1280으로 만든 포스터이고 본문에서 원문으로 링크된다, `03`·`04`·`05`·`07`은 스틸 1·2·4·3을 720×1280으로 줄인 것이다.
- `npm run build` 통과(`/blog/[slug]` 13편). 로컬 3115에서 목록 카드가 맨 앞에 2026.12.02로 뜨고, 상세 페이지 이미지 7장이 모두 로드되며 링크 2개가 원문을 가리키는 것 확인. 코드 커밋 `3e2d294`, 이 기록 커밋과 함께 push → Vercel 배포.

### 2026-12-03 18:20 · SISI (수요일 인무땅 달력 반영 · 싱가폴 일정 막대 확대)

- 지운 님 요청: "매달 첫째 주 수요일만 빼고 수요일 인무땅 일정 달력에 넣어줘(20:00–24:00) / 싱가폴 일정 글자크기 키워줘".
- 구글 캘린더(`pjw810423@gmail.com`)에 `In the mood for tango` 반복 일정을 넣었다 — 2026-12-09(수) 20:00 ~ 12-10 00:00, `RRULE:FREQ=MONTHLY;BYDAY=2WE,3WE,4WE,5WE;UNTIL=20270630T145959Z`, 색 `colorId 11`(빨강), 장소 `스튜디오 엘리 (서울 마포구 연남로3길 72, B1)`. 일정 ID `tn2l1ot7sa97l9bp4t1koq0t6g`. 2026-12~2027-06 발생 24건 모두 2·3·4·5번째 수요일이고 12/2·2027-01-06은 없다.
- 달력 데이터: `lib/calendar.js`의 `programs`에 `key: "inmu"`, `kind: "milonga"`, `time: "20:00–24:00"`를 더하고 2026-12-09~2027-06-30의 2·3·4·5번째 수요일 24개 날짜를 `dates`에 적었다(구글 캘린더와 같은 날짜). `href`·`apply`는 넣지 않았다 — 인무땅은 수업이 아니라 밀롱가 자리라 과정 보기·신청 버튼이 붙지 않게. 상세 패널에는 `20:00–24:00 · In the mood for tango · 스튜디오 엘리`가 뜬다.
- 이름: `calNames.inmu`와 `calMains.inmu`를 5개 언어 모두 `In the mood for tango`(영어 그대로)로 넣었다. 칩에서는 이 부분만 굵게 나온다.
- 색: 새 종류 `milonga`(빨강) — 칩 `#ffd9de` 바탕·`#9f1239` 글씨·왼쪽 `rgba(220,33,39,.72)` 띠, 막대, 상세 시각 색, 범례 점 `#dc2127`. 범례는 6종이 됐고(`calLegendMilonga`: ko 밀롱가 / en·es Milonga / zh 米隆加 / ja ミロンガ) — `lib/i18n.js`·`lib/en.js`.
- 싱가폴 막대(`.cal-band`): 글자 10.5→14px(데스크톱), 8→10px(모바일), 높이 22→26px, `--cal-band-top/step` 34/25→36/29px(모바일 27/21). 한 주에 이어지는 두 칸짜리 막대는 이름이 한 줄에 안 들어가므로 데스크톱·모바일 모두 줄바꿈으로 접히게 했고(모바일은 모든 막대), 흐림 마스크는 없앴다. 폭·`scrollWidth`가 같은 것을 확인해 잘림 없음.
- 모바일에서 `In the mood for tango` 칩은 9px이면 `m ood`처럼 벌어져 보여 그 칩만 10px로 뒀다(`.cal-chip.milonga b`).
- `npm run build` 통과(46페이지). 5개 언어·1440/390px에서 12월(9·16·23·30 빨강, 2일 없음), 2027-01(13·20·27), 2027-06(9·16·23·30)까지 확인. 라이브 btstango.com에서도 같은 화면 확인. 코드 커밋 `9ecf09b`, 이 기록 커밋과 함께 push → Vercel 배포.

### 2026-12-03 18:45 · SISI (12/30 인무땅 '연말파티' — 달력 이미지·홈페이지·구글 캘린더)

- 지운 님 요청: "12월 마지막 주 수요일(12/30) 인무땅을 연말파티로 꾸며줘" — 방금 끝낸 세 곳(QR 달력 공유 이미지, 홈페이지 달력, 구글 캘린더)을 같은 그림으로 맞췄다.
- 구글 캘린더: 반복 일정 `tn2l1ot7sa97l9bp4t1koq0t6g`의 2026-12-30 인스턴스만 `--scope single`로 제목을 `In the mood for tango (연말파티)`로 바꿨다(인스턴스 ID `tn2l1ot7sa97l9bp4t1koq0t6g_20261230T110000Z`, 20:00–24:00). 나머지 12/9·12/16·12/23과 2027년 20회는 원제목 그대로인 것을 조회로 확인.
- 달력 데이터: `lib/calendar.js`의 `inmu`에서 `2026-12-30`을 빼고, 같은 `kind: "milonga"`·`time: "20:00–24:00"`에 `party: true`를 단 `inmu-year-end` 항목(`dates: ["2026-12-30"]`)을 따로 두었다. `calendarEvents`에 `party` 값을 실어 보낸다.
- 이름: `calNames` 5개 언어 — ko `In the mood for tango · 연말파티` / en `· Year-End Party` / zh `· 年终派对` / ja `· イヤーエンドパーティー` / es `· Fiesta de Fin de Año`. `calMains`는 `In the mood for tango`만 두어 그 부분만 굵게 하고, 칩 안에서 이름 뒤 글자(`· 연말파티`)는 `.cal-party` 알약으로 옮겨 보여 준다(상세 패널 제목은 전체 이름).
- 색: 칸은 `#fffaf0→#fdf1dc` 샴페인 바탕에 `#d9b167` 금색 테두리(`.cal-cell.yearend::before`)와 `✦`(`::after`), 칩은 `#fffaf0→#fbe5ba` 금색에 `#92122f` 와인색 이름·알약(`.cal-chip.yearend`). 모바일은 알약 7px·왼쪽 여백 4px로 한 줄에 들어가게 맞췄다.
- 소셜란 인무땅 카드 안내문도 달력과 어긋나지 않게 5개 언어로 `12월 30일(수)은 연말파티로 엽니다.`로 바꿨다(준비 중 문구 제거).
- 이 환경에 Node가 없어 `npm run build`는 돌리지 못했다. push 후 Vercel 자동 배포를 라이브(btstango.com)에서 확인 — 12/30 칸 금색 테두리·`✦`·와인색 `연말파티` 알약, 날짜 클릭 상세 `20:00–24:00 · In the mood for tango · 연말파티 · 스튜디오 엘리`, 데스크톱 1440·모바일 390px 모두 확인. 코드 커밋 `4c7beb8`·`75425a8`.

### 2026-12-04 00:55 · SISI (발스 특강 단계 장미 3개로)

- 지운 님 요청: "홈피 발스특강 장미3개레벨" — 특강란 발스 특강의 단계 표시를 `올레벨`에서 장미 3송이로.
- `lib/curriculum.js`의 `id: "vals"`에서 `level: "all"` → `level: 3`. 11-27 `862e96f`(devcation, Cursor)에서 장미 3송이를 올레벨로 바꿨던 것을 되돌린 셈이다.
- `level`을 읽는 곳은 `components/HomePage.js`의 `StepMark` 하나뿐이고, 모바일 특강 박스(`.stairs-specials`)에서만 그려진다(PC 특강 카드는 단계 표시가 원래 없다). `lib/i18n.js`·`lib/en.js`의 `allLevels`는 인텐시브·밀롱가 특강이 계속 쓰므로 그대로 뒀다.
- 이 환경에 Node가 없어 `npm run build`는 돌리지 못했다(리터럴 한 개 수정). push 후 Vercel 자동 배포를 라이브(btstango.com)에서 확인 — 모바일 390px 특강란 발스 카드가 🌹3개(채움)+2개(흐림), `aria-label="3/5"`, 상태 `준비중`. 데스크톱 1440px 특강 카드 7장은 변동 없음(단계 표시 자체가 모바일 전용). 코드 커밋 `c31b0bb`, 이 기록 커밋과 함께 push.

### 2026-12-04 01:05 · SISI (쁘락띠까 3주차까지·패키지 신청 표기·신청 구분 정리)

- 지운 님 요청 네 가지: 쁘락띠까 안내 '2주차까지'→'3주차까지', 쁘락띠까만 '수업 신청'→'패키지 신청', 신청 구분에서 '일일 참여' 빼고 '패키지 신청'·'연속 신청'만, 신청 과정 목록의 `BAILAMOS Tango`→`BAILAMOS TANGO`.
- `lib/curriculum.js`(practica.leadNote), `lib/i18n.js`(ko·zh·ja·es의 `applyPracticaNote`와 practica 과정 `leadNote`), `lib/en.js`(en)에서 5개 언어 모두 3주차로 바꿨다.
- 새 i18n 키 두 개를 5개 언어에 넣었다: `applyPackage`(ko 패키지 신청 / en Package registration / zh 套餐报名 / ja パッケージ申込み / es Inscripción al paquete), `batchPracticaRenewal`(ko 연속 신청 / en Consecutive registration / zh 连续报名 / ja 継続申込み / es Inscripción consecutiva). `applyPackage`는 신청서 제목·제출 버튼·신청 구분 라디오·상세 페이지 버튼·달력 상세 버튼에 함께 쓴다.
- `components/CourseDetail.js` `Inquire`는 `courseId === "practica"`일 때만 `applyPackage`를 쓴다. 다른 수업은 그대로 `t("apply")`(수업 신청).
- `components/ApplyForm.js`: `course === "practica"`일 때 `<h1>`과 제출 버튼을 `applyPackage`로, 신청 구분 라디오의 표시는 `batchLabel()`이 `쁘락띠까 패키지`→`applyPackage`, `연속 패키지`→`batchPracticaRenewal`로 바꾼다(다른 과정은 `batchKey` 그대로). 신청 구분이 두 개가 되어 쁘락띠까도 `apply-split`(2열)로 바꿨다. 과정 목록 라벨은 `BAILAMOS TANGO ${courseName}`.
- `lib/apply.js` `applyBatchesPractica`에서 `"일일 참여"`를 뺐다 — 화면 값은 `["쁘락띠까 패키지", "연속 패키지"]`로 그대로 두어 시트 신청구분 글자(`쁘락띠까 패키지 (13만원)`·`연속 패키지 (12만원)`)와 `applyBatchPrice`·`apply-sheet.gs`가 예전과 똑같이 동작한다. `applyBatchPrice`의 `일일 참여 → day` 분기는 예전 신청을 읽을 때를 위해 남겼다. `batchPracticaPack`(중상급 '쁘락띠까 패키지 함께 신청' 금액 줄)도 그대로다.
- `components/ScheduleCalendar.js`: 달력 상세 패널의 신청 버튼은 전에는 쁘락띠까에 아예 뜨지 않았다(`opening`이 practica에서 항상 false). 패키지 신청 기간(`packageOn`, 시즌 1~3주차)에만 `패키지 신청` 버튼이 뜨게 하고, 라벨은 `item.apply === "practica"`일 때 `applyPackage`. 12/27(1주차)·1/10(2주차)에 뜨고 12/20(지난 시즌 12주차)에는 뜨지 않는 것을 확인.
- 홈 `#practica` 카드의 `일일 참여 1만4천원` 문구와 상세 페이지 `⚡️쁘락띠까에서는` 목록·수강료 줄은 지시대로 그대로 두었다.
- 이 환경에 Node가 없어 `npm run build`는 돌리지 못했다. push 후 Vercel 자동 배포 성공(success)을 확인하고 라이브 btstango.com에서 5개 언어·데스크톱·모바일 390px로 확인 — `/classes/practica` 📌 3주차·`패키지 신청` 버튼, `/apply?course=practica` 제목·제출 버튼 `패키지 신청`·라디오 `패키지 신청`/`연속 신청`·안내 3주차, 과정 목록 15개 모두 `BAILAMOS TANGO …`, 다른 과정(초급)은 `수업 신청` 그대로. 코드 커밋 `5a71ad0`, 이 기록 커밋과 함께 push.

### 2026-12-04 01:25 · SISI (인무땅 12월 DJ 라인업 복구)

- 지운 님 요청: "12/9 베카 · 12/16 아녜스 · 12/23 Nathalie Cheng · 12/30 반아 / 인무땅 디제이 / 이거 기존에 있었는데 복구해서 리스트 변경까지 가능할까?"
- `4379fec`(11-26, 11월 해외 DJ 일정 삭제) 이전의 `gather-lineup` 목록 UI를 그대로 되살렸다. `components/HomePage.js` 인무땅 카드에서 `inmuWhen` 아래에 머리말 `.gather-lineup-title`과 `ul.gather-lineup`(날짜 `span` + 이름 `strong`)을 넣었고, 날짜는 `INMU_DJ_DATES = ["12/9","12/16","12/23","12/30"]` 상수로 두었다.
- 이번 리스트에는 국내·해외 DJ가 섞여 있어 이전 설명문(`inmuNov`/`inmuGuests`, "해외 DJ" 톤)은 되살리지 않고 머리말만 새로 넣었다: `inmuLineupTitle` ko `12월 DJ 라인업` / en `December DJs` / zh `12 月 DJ 阵容` / ja `12月のDJラインナップ` / es `DJs de diciembre`.
- 이름: `inmuDjNames` 배열(4명, 날짜 순서 고정). ko `베카 · 아녜스 · Nathalie Cheng · 반아` — 지운 님이 적은 그대로. en·zh·ja·es는 이전 목록(Stefan Pan·Cecilia Acosta·Mikael Kim Taewan)처럼 라틴 표기를 그대로 써서 `Becca · Agnes · Nathalie Cheng · Bana`.
- 기존 `inmuWhen`(12/2 휴식·나머지 오픈·12/30 연말파티)은 손대지 않았다. `app/globals.css`에 머리말 스타일(12px·굵게·`var(--ink)`)과 목록 간격(`+ .gather-lineup` 8px), 이름 `strong`을 `var(--ink)`로 진하게 하는 규칙을 더했다.
- 이 환경에 Node가 없어 `/workspace/.tmp`에 Node 20 바이너리를 받아 두고 `npm run build`를 돌렸다 — 46페이지 통과. 코드 커밋 `1718b49`.

### 2026-12-04 01:45 · SISI (초중급 트레이닝 특강 상세 연보라 안내 박스)

- 지운 님 요청: "홈피 초중급 트레이닝 수업 상세 페이지에 수업 내용보고 다른 수업들 처럼 보라색박스랑 내용 만들어서 작업해줘" (`https://btstango.com/classes/ocho`).
- `lib/curriculum.js`의 `id: "ocho"`에 `flash`를 넣었다. 특강 과정이라 초급처럼 머리줄·목록·맺음줄 세 토막으로 짰다 — 머리줄 `⚡️초중급 트레이닝 특강에서는`, 항목 `내 중심축이 어디에 있는지 확인하는 법` / `체중을 발끝과 발뒤꿈치로 나눠 싣는 감각` / `상체와 하체를 따로 쓰는 피봇` / `앞 오초와 뒤 오초를 같은 크기로 잇기`, 맺음줄 `를 다섯 주 동안 파트너 없이 혼자 익힙니다.` 5주 주차 제목을 그대로 베끼지 않고 수업에서 실제로 짚는 감각으로 썼다(주차 커리큘럼과 겹치지 않게).
- 소개 박스 셋째 문단 `💫단순히 동작을 반복하는 것이 아니라, …이해하고 …줄이며, …만들어가는 데 집중합니다.`가 부정 대조 + 3개 나열이라 AI 티가 나서 `💫같은 동작을 계속 반복하기보다, 체중이 어디로 넘어가고 몸이 어떻게 도는지를 먼저 이해합니다. 힘이 빠지면 움직임이 안정되고 정확해집니다.`로 다듬었다. 다른 소개 문단과 주차 커리큘럼은 손대지 않았다.
- 5개 언어: 영어는 `lib/en.js` `enByKo`에 머리줄·항목 4개를 넣고 `line()`이 읽게 했고, 머리줄에 맺음말 뜻을 접어 넣어 `tail`은 비웠다(초급과 같은 방식). 중국어·일본어·스페인어는 `lib/i18n.js` `courses.ocho.flash`에 직접 적었고, 새로 고친 소개 문단도 `story` 3번째 `L()` 5개 언어를 함께 바꿨다.
- `export PATH=/workspace/.tmp/node-v20.18.0-linux-x64/bin:$PATH npm run build` 통과(46페이지). 코드 커밋 `2fb2d11`, Vercel 배포 success 확인.
- 라이브 `https://btstango.com/classes/ocho` 확인 — 데스크톱 1440px·모바일 390px에서 연보라 박스(머리줄·점 불릿 4개·맺음줄)와 기간 `5주 수업`·수강 대상·신청/문의 버튼·소개 박스·커리큘럼 5주차가 모두 정상. 5개 언어(한·영·중·일·스) 모두 라이브에서 박스 문구가 그 언어로 뜨는 것을 확인했다. 스크린샷은 `/workspace/downloads/ocho-flash/`에 있다.

### 2026-12-04 15:03 · SISI (신청서 계좌 복사 아래 '신청 버튼을 꼭 눌러야 합니다' 안내)

- 지운 님 요청: "신청서 전부 계좌 복사 아래 계좌를 복사하셔도 신청하기 버튼을 누르셔야합니다👇👇👇 이런거 추가해줘". 계좌만 복사하고 신청 버튼을 누르지 않아 접수가 안 되는 일을 막으려는 것.
- 신청 폼은 `components/ApplyForm.js` 한 곳뿐이고 `/apply`가 과정 14개를 모두 이 컴포넌트로 받으므로 여기만 고치면 신청서 전부에 들어간다(`ApplyForm`을 쓰는 다른 페이지 없음, 확인).
- 입금자명 입력 아래 `계좌 복사` 버튼 바로 밑에 `<p className="apply-copy-note">`를 넣었다. 문구 안의 버튼 이름은 화면에 실제로 보이는 제출 버튼 이름을 그대로 넣는다 — `course === "practica"`면 `패키지 신청`, 나머지는 `수업 신청`. 인텐시브는 계좌 복사 버튼 자체가 없는 폼(단톡방 개설 후 입금 안내)이라 안내도 넣지 않았다.
- 새 i18n 키 `applyCopyNote`(버튼 이름을 받는 함수)를 5개 언어에 넣었다: ko `계좌를 복사하셔도 아래 '수업 신청' 버튼을 꼭 눌러야 신청이 완료됩니다 👇👇👇` / en `Copying the account isn't the application. Tap “Send application” below to send it 👇👇👇` / zh `复制账号后，请务必点下方的“提交报名”按钮，报名才算完成 👇👇👇` / ja `口座をコピーしただけでは申し込みは完了しません。下の「申し込む」を必ず押してください 👇👇👇` / es `Copiar la cuenta no envía la inscripción. Pulsa el botón «Enviar inscripción» de abajo 👇👇👇`. `lib/i18n.js`(ko·zh·ja·es), `lib/en.js`(en).
- 디자인은 기존 연보라 톤(`--accent-soft` 바탕·`#ddd0ff` 테두리·`--accent` 글씨·12px 둥근 모서리·14px 굵게·가운데 정렬). `.apply-copy`와 10px 간격.
- 처음엔 `.apply-copy-note`가 그리드 칸의 min-content를 키워 일본어 모바일에서 입금자명 입력·복사 버튼·안내가 폼 폭(350px)을 넘어 366px로 밀려났다. `width: 100%; min-width: 0`을 넣어 350px로 맞췄고, 일본어 문구도 `ボタンを`을 빼 두 줄로 줄였다. 다른 언어는 처음부터 350px·두 줄.
- `npm run build` 통과(46페이지, `/workspace/tools/node`의 Node 22). 코드 커밋 `e82f1be`·`198f210`, Vercel 배포 후 라이브 `https://btstango.com/apply?course=beginner`에서 확인 — 계좌 복사 클릭 시 클립보드에 `3333-35-9507665`가 들어가고 버튼이 `복사됨`으로 바뀌는 것까지 확인. 5개 언어·데스크톱 1440px·모바일 390px 스크린샷은 `/workspace/downloads/copy-note/`에 있다(`ko-desktop-clean-field.png`, `ko-mobile-field.png`, `ko-practica-mobile-field.png`, `ja-mobile-field.png`, `en-desktop-field.png` 등).

### 2026-12-05 11:40 · SISI (홈 수업 박스 아래 '내용보기'·'바로신청' 두 칸 버튼)

- 지운 님 요청: "홈피 수업 박스 아래 내용보기와 바로신청 박스를 작게 만들어서 내용보기는 상세 페이지 바로신청은 신청 페이지로 연결되게 만들어줘 모바일기준 누르기 힘들정도로 작으면 안돼".
- `components/HomePage.js`에 `CourseActions`를 만들어 정규수업 6개(초급·초중급·중급·중상급·상급·인텐시브)와 특강 7개 카드에 붙였다. 왼쪽 `내용보기` → `/classes/{id}{dateQuery}`, 오른쪽 `바로신청` → `applyHref(id)`(`/apply?course=…`). `applyHref`가 없는 과정(개인레슨)은 `바로신청`을 그리지 않는다 — 개인레슨 보라색 알약(`.course-card-private`, `.stair-solo`)은 마크업·디자인·링크를 그대로 두었다.
- `<a>` 안에 `<a>`가 들어가지 않도록 카드는 `<article className="course-card">`로 두고 위쪽(사진·글)만 `<Link className="course-card-main">`로 감쌌다. 모바일 계단(`.stair`)도 같은 이유로 `<div className="stair">` + 안쪽 `<Link className="stair-main">` + 아래 `.course-actions` 구조로 바꿨다(모바일에서는 `.course-grid-3`·`.course-grid-boxes`가 숨어 있어 계단 박스에 버튼이 없으면 아예 보이지 않는다).
- CSS(`app/globals.css`): `.course-actions`(flex, gap 6px, wrap), `.course-btn`(flex 1 1 0, min-height 38px, radius 6px, 13px/600, nowrap). `내용보기`는 흰 바탕 + `var(--line)` 테두리, `바로신청`은 `var(--accent-soft)` 바탕 + `#ddd0ff` 테두리 + `var(--accent)` 글씨 700(특강 알약과 같은 톤). 모바일 계단 안에서는 12px·좌우 6px로 줄여 높이는 38px 그대로 두었다.
- 같은 줄 카드의 글 길이가 달라도 버튼이 카드 바닥에 맞도록 `.course-grid > li:not(.course-private-item){display:flex}`, `.course-card:not(.course-card-private){display:flex;flex-direction:column}`, `.course-actions{margin-top:auto;padding-top:10px}`를 넣었다(수정 전에는 상급 카드에 요일 줄이 없어 그 카드만 버튼이 26px 위에 떴다).
- i18n 키 두 개를 5개 언어에 넣었다: `courseDetails` ko 내용보기 / en Details / zh 查看详情 / ja 詳細を見る / es Ver más, `courseApply` ko 바로신청 / en Apply / zh 立即报名 / ja 申し込む / es Inscribirse. `lib/i18n.js`(ko·zh·ja·es), `lib/en.js`(en).
- `npm run build` 통과(46페이지). 코드 커밋 `49a64ee`·`57d6445`, Vercel 배포 후 라이브 `https://btstango.com`에서 확인.
  - 데스크톱 1440px: 정규 6장·특강 7장 모두 버튼 38px 높이·두 칸 균등 폭(158px/120px), 여섯 장 버튼 y좌표 동일(547px). 개인레슨 알약은 그대로(166px, 안쪽 링크 0개).
  - 모바일 390px: 계단 박스 안에서 버튼 65×38px, 한 줄(줄 폭 137px). 특강 계단도 같음. 일본어는 `詳細を見る`가 5글자라 두 줄로 접히며 각 버튼이 폭 137px 전체를 쓴다(잘림 없음, `scrollWidth` 검사).
  - 링크: 초급 `바로신청`을 눌러 `/apply?course=beginner`로 이동하고 신청과정 셀렉트가 `BAILAMOS TANGO 초급`로 선택된 것을 확인. `/classes/beginner`·`/classes/walk`·`/apply?course=walk` 모두 200.
- 스크린샷: `/workspace/downloads/home-course-buttons-desktop.png`, `home-course-buttons-mobile.png`, `home-course-buttons-mobile-specials.png`, `home-course-buttons-mobile-ja.png`, `home-course-buttons-desktop-private.png`.

### 2026-12-05 12:10 · SISI (홈 수업 박스 위쪽 클릭 링크 제거 — 넘어가는 것은 아래 두 칸 버튼만)

- 지운 님 요청: "박스 상단을 누를때는 안넘어가게 설정 바꿔줘 버튼을 누를때만 페이지가 넘어가게".
- `components/HomePage.js`: 정규수업 계단(`.stair-main`)·인텐시브 넓은 칸·특강 계단(`SpecialBoxes`)·데스크톱 카드 위쪽(`.course-card-main`)을 `<Link>`에서 `<div>`로 바꿨다. 넘어가는 곳은 `.course-actions`의 `내용보기`(`/classes/{id}`)와 `바로신청`(`/apply?course={id}`) 두 버튼뿐이다.
- 개인레슨은 예외 — `.course-card-private`(데스크톱 보라 알약)·`.stair-solo`(모바일 알약)는 기존처럼 `<Link>`로 카드 전체가 `/classes/private`로 간다.
- `app/globals.css`: `.course-card-main`·`.stair-main`에서 `text-decoration: none`을 빼고(더는 `<a>`가 아님) 주석을 "위쪽은 글"로 고쳤다. 카드 위쪽에 남아 있던 링크 같은 반응도 정리 — `.course-card:hover img` 사진 확대는 `.course-card-private:hover img`로 좁혔고, 모바일 `.stair:active` 테두리 반응은 지웠다(`.stair-solo:active`는 그대로). 버튼 `.course-btn`의 `cursor: pointer`와 hover 색은 그대로다.
- `npm run build` 통과. 코드 커밋 `800af11`(main에 push, Vercel 자동 배포 완료).
- 라이브 `https://btstango.com` 실측(Playwright, 클릭 후 URL 비교):
  - 데스크톱 1440px: 정규수업 사진·소개글 클릭 `ok-stayed`, `내용보기` → `/classes/beginner`, `바로신청` → `/apply?course=beginner`, 특강 사진 클릭 `ok-stayed`, 특강 `내용보기` → `/classes/walk`, `바로신청` → `/apply?course=walk`, 개인레슨 카드 클릭 → `/classes/private`.
  - 모바일 390px: 정규수업 이름·소개글 클릭 `ok-stayed`, 두 버튼 정상 이동, 특강·인텐시브 위쪽 클릭 `ok-stayed`, 특강·인텐시브 버튼 정상 이동, 개인레슨 알약 → `/classes/private`.
  - 위쪽 요소는 `DIV`·`closest('a')` 없음·`cursor: auto`, 버튼은 `A`·`cursor: pointer`로 확인.
- 스크린샷: `/workspace/downloads/home-courses-desktop-1440.png`, `home-specials-desktop-1440.png`, `home-courses-mobile-390.png`, `home-specials-mobile-390.png`.
- 남은 것(지운 님 확인 필요): 모바일 계단 위 안내문 `한 계단씩 올라가요 / 누르면 자세히 보고 신청할 수 있어요`(`stairHint`, 5개 언어 모두 "탭하면 상세·신청")가 이제 동작과 어긋난다. 아래 버튼을 가리키는 문구로 바꾸는 게 맞아 보이지만 문구 결정이라 손대지 않았다.

### 2026-12-05 12:35 · SISI (모바일 계단 위 안내문 `stairHint` 5개 언어를 버튼 동작에 맞게)

- 지운 님 승인: 위 기록의 남은 것 — 계단 위 안내문이 "누르면/탭하면 상세·신청"인데 이제 박스 위쪽은 넘어가지 않으므로 아래 두 칸 버튼을 가리키게 바꿨다. 문구는 지운 님이 정해 준 5개 언어 그대로.
- `lib/i18n.js`(ko·zh·ja·es)·`lib/en.js`(en) `stairHint` — 두 줄 구조(`한 계단씩 올라가요\n…`)와 마침표 없음 스타일은 그대로 두고 둘째 줄만 바꿨다.
  - ko `한 계단씩 올라가요\n아래 버튼으로 자세히 보고 신청할 수 있어요`
  - en `Climb one step at a time\nUse the buttons below to view details or apply`
  - zh `一步一步往上走\n通过下方按钮可查看详情或报名`
  - ja `一段ずつ上がっていきます\n下のボタンから詳細の確認や申し込みができます`
  - es `Se sube un escalón a la vez\nCon los botones de abajo puedes ver los detalles o inscribirte`
- `stairHint`는 `components/HomePage.js` `Stairs`(정규수업 계단) 한 곳에서만 쓰인다. 특강 계단(`SpecialBoxes`)에는 안내문이 원래 없고, `specialsLead`("정규 수업 외 레벨업 특강.")에도 클릭 안내가 없다 — 손댈 곳 없음. 달력의 `monthLead`("일정을 누르면 …")는 달력 칸이 실제로 눌리는 동작이라 그대로 두었다.
- `npm run build` 통과(`/workspace/tools/node`의 Node 22, 46페이지). 코드 커밋 `225c372`, 이 기록 커밋 `cd1e1a5`, push 후 Vercel 배포 success.
- 라이브 `https://btstango.com` 390px에서 5개 언어 모두 `.stairs-hint`가 새 문구 두 줄로 뜨고 상자 폭 350px·`scrollWidth` 350px(넘침 없음)인 것을 확인했다. 데스크톱 1440px은 계단 목록이 숨는 화면이라 안내문도 보이지 않는다(예전과 같음). 스크린샷 `ko`·`ja`·`es`는 `/workspace/downloads/stair-hint/{lang}-390-hint.png`.

### 2026-12-05 12:32 · SISI (모바일 특강 위에도 버튼 안내문 — `specialsHint` 5개 언어)

- 지운 님 요청: 정규수업 안내문을 "한 계단씩 올라가요 / 아래 버튼으로 자세히 보고 신청할 수 있어요"로 바꾼 직후 "특강에도 설명해줘야지".
- `components/HomePage.js` `SpecialBoxes` 맨 위(사진 아래·특강 박스 바로 위, 정규수업 `Stairs`의 `.stairs-hint`와 같은 자리)에 `<p className="stairs-hint">{t("specialsHint")}</p>`를 넣었다. 클래스가 같아 스타일도 자동으로 같다 — `.stairs-hint`는 `@media (max-width: 799px)` 안에서만 정의되고 `.stairs`가 데스크톱에서 `display:none`이라 PC 특강 카드 그리드는 예전 그대로다.
- `lib/i18n.js`(ko·zh·ja·es)·`lib/en.js`(en)에 `specialsHint` 키를 `stairHint` 바로 아래에 넣었다. 둘째 줄은 `stairHint`와 같은 문장, 첫째 줄만 계단 대신 주제 고르기로 바꿨다:
  - ko `원하는 주제를 골라 보세요\n아래 버튼으로 자세히 보고 신청할 수 있어요`
  - en `Pick a topic you want to work on\nUse the buttons below to view details or apply`
  - zh `选择想练习的主题\n通过下方按钮可查看详情或报名`
  - ja `気になるテーマを選んでみてください\n下のボタンから詳細の確認や申し込みができます`
  - es `Elige el tema que quieras trabajar\nCon los botones de abajo puedes ver los detalles o inscribirte`
- `npm run build` 통과(46페이지). 코드 커밋 `bcdae9b`, push 후 Vercel 상태 `success`.
- 라이브 `https://btstango.com` 390px 실측(Playwright): 5개 언어 모두 `.stairs-hint`가 2개(정규수업·특강)이고 계산 스타일이 완전히 같다 — 14px · `rgb(123,114,108)` · 가운데 정렬 · line-height 21.7px · `white-space: pre-line` · margin `22px 0 20px` · 폭 350px(`scrollWidth` 350, 넘침 없음). 특강 안내문은 `section#specials` 안에서 사진 바로 아래·`UL.stairs-steps` 바로 앞에 온다. 데스크톱 1440px는 `.stairs` `display:none`으로 안내문이 보이지 않는다(특강 카드 7장 그대로).
- 스크린샷: `/workspace/downloads/specials-hint-ko-390.png`(특강), `specials-hint-ko-390-regular-compare.png`(정규수업 같은 위치), `specials-hint-ja-390.png`, `specials-section-mobile390.png`, `specials-section-desktop1440.png`.

### 2026-12-05 12:53 · SISI (초급·중급 상세에도 '다음 수업 미리보기')

- 지운 님 요청: 초중급 샘플을 확인한 뒤 "초급과 중급도 수업에 맞게 변경해줘".
- `lib/curriculum.js`의 `id: "beginner"`·`id: "intermediate"`에 `nextPreview`를 더했다(초중급과 같은 모양). `CourseDetail.js`·`calendar.js`·CSS는 손대지 않았다 — 박스는 `course.nextPreview`가 있는 과정에만 그려진다.
  - `beginner`: `{ key: "beginner", curriculumChanged: false, changes: [] }` → `nextOpening("beginner", 오늘)`이 `beginner-4` 기수의 개강(2027-01-30, `18:10–19:10`)을 잡는다. `beginner-3`(4주차 시작 기수)는 `opening`이 아니라 걸러진다.
  - `intermediate`: `{ key: "intermediate", curriculumChanged: false, changes: [] }` → 지금 기수 개강(2026-11-02)은 지나가고 두 번째 묶음 개강 **2027-02-22(월) 20:00–21:10**이 잡힌다.
  - 두 과정 모두 현재 기수와 같은 커리큘럼으로 진행하므로 '변경' 안내는 넣지 않았다. 실제로 바뀌는 기수에서는 `curriculumChanged: true`와 주차별 `changes`(+다른 언어는 `lib/i18n.js` `courses[id].nextPreview.changes`)를 넣으면 된다.
- `npm run build` 통과(46페이지, `/workspace/tools/node`의 Node 22). 코드 커밋 `cf2f191`, push 후 Vercel 배포 success. 이 기록 커밋으로 게시판만 한 번 더 올린다.
- 라이브 `https://btstango.com` 실측(Playwright):
  - `/classes/beginner` 데스크톱 1440·모바일 390: 버튼 `다음 수업 미리보기` → `📅 개강 예정일 2027년 1월 30일 (토) 18:10–19:10` / `📋 커리큘럼 현재 기수와 동일한 커리큘럼으로 진행됩니다.` 접힌 높이 0 → 펼친 높이 80.9px(390은 131.9px), 가로 넘침 없음(1440/1440, 390/390).
  - `/classes/intermediate` 데스크톱 1440·모바일 390: 같은 모양으로 `2027년 2월 22일 (월) 20:00–21:10`. 두 페이지 모두 버튼과 `수업 신청`/`문의하기` 사이 간격이 초중급과 같다.
  - 5개 언어 라이브 확인 — ko `다음 수업 미리보기` / en `Next class preview` / ja `次回クラスのプレビュー` / zh `下期课程预览` / es `Vista previa de la próxima clase`, 날짜 형식도 각 언어(`Sat, January 30, 2027`, `2027年1月30日（土）`, `2027年1月30日（周六）`, `sábado, 30 de enero de 2027`).
  - 다른 과정(advanced·upper-intermediate·ocho·walk·intensive·practica·private)에는 `.next-preview-toggle`가 0개 — 미리보기는 초급·초중급·중급 세 곳에만 붙어 있다.
- 스크린샷: `/workspace/downloads/next-preview-beginner.png`, `next-preview-beginner-mobile.png`, `next-preview-intermediate.png`, `next-preview-intermediate-mobile.png`.

### 2026-12-05 15:55 · SISI (대회 준비반 8주 특강 · 커플 전용 신청서)

- 지운 님 확정: 2027-01-07(목) 개강, 매주 목요일 21:30–23:00, 8주, 스튜디오 엘리, **커플 신청만**, 8주 1커플 560,000원(1인 280,000원), 개강 7일 전까지 전액 환불·이후 환불 불가(커플 양도 가능). 8주 커리큘럼은 3주차 모의 실전 론다(까미나따·론다 위주) → 8주차 최종 실전 론다 통합, 주차별 제목만 표기.
- `lib/curriculum.js`: `id: "competition"` 추가(`status: "open"`, `track: "special"`, `level: 4`, 사진 `/teachers/couple.jpg?v=2`). 특강인데도 요일·시간을 라벨 박스에 보여 주려고 `showWhen: true`를 두고 `components/CourseDetail.js`의 `meta` 조건을 `(course.track !== "special" || course.showWhen)`로 넓혔다. 커플 전용 표시는 `coupleOnly: true`.
- `lib/calendar.js`: `key: "competition"`, `kind: "special"`, `time: "21:30–23:00"`, 2027-01-07~02-25 8회. 같은 날 상급(20:00–21:20)과 10분 간격으로 겹치지 않는다. 1/7에 `개강`(달력에서는 `개강 예정`) 배지.
- `lib/apply.js`: `applyCourses`에 `16 competition` 추가, `applyPrices.competition = { once: "56만원" }`, `hasBatch()`에서 커플 전용 과정 제외, `isCoupleOnly()`·`coupleName()` 추가. `applyBatchLabel("competition", "")` → `커플 신청 (56만원)` — 다른 과정과 같은 `(금액)` 꼴이라 금액 대조가 그대로 읽는다.
- `components/ApplyForm.js`: 커플 전용 과정이면 포지션 라디오를 감추고 `리더 닉네임`·`팔로워 닉네임` 두 칸(둘 다 required) + 휴대폰. 수강료는 `커플 신청 56만원`, 아래에 "두 분 이름을 모두 적어 주세요…" 안내. 과정 카드에 `목 21:30–23:00`도 표시(`raw.showWhen`).
- `app/api/apply/route.js`: 커플 과정은 포지션 `커플`, 이름 `리더 & 팔로워`로 시트 전송(둘 중 하나라도 비면 400). 다른 과정의 리더/팔로워 검증은 그대로.
- i18n: `lib/i18n.js`·`lib/en.js`에 과정 이름(Competition Prep / 备赛班 / コンペ対策クラス / Preparación para Competencia), 소개·안내·8주 커리큘럼, `specialLeads`·`specialSubs`, `calNames`·`calMains`, 새 키 `applyLeaderName`·`applyFollowerName`·`applyCoupleLabel`·`applyCoupleNote` 5개 언어.
- 시트: `수업 매핑` A16에 `16 competition` / `27.01 대회 준비반 (목요일)` / `2027-01-07` / 빈 출석부ID / `27.01 대회 준비반 출석부` / `basic` / 사용 `Y`를 넣었다(기존 빈 줄·안내 줄은 그대로). `apply-automation.gs`는 포지션 `커플`을 `role === '팔로워'`가 아니므로 리더 자리에 넣고, 통합 명단에는 1건으로 적는다(리더/팔로워 집계에는 안 잡힘) — 오류 없음. 커플이라 이름이 `리더 & 팔로워` 한 칸으로 들어간다.
- `npm run build` 통과. 커밋 `b79de0b`(본체)·`165abb4`(신청 카드 시간), main push → Vercel 배포 완료. 라이브 btstango.com에서 상세·신청·2027년 1월 달력·5개 언어 확인.
- 스크린샷: `/workspace/downloads/competition-detail.png`, `competition-apply.png`, `competition-apply-mobile.png`, `competition-calendar-2027-01.png`, `competition-specials-desktop.png`, `competition-specials-mobile.png`.
- 남은 것(지운 님 확인): 단계 표시는 임의로 장미 4송이로 두었다. 1주차 1/7이 설날 연휴(2027-02-06~08)와 겹치지 않아 휴강 없이 8회를 그대로 넣었다. 실제 신청은 시트에 넣지 않았다(화면 확인까지만).

### 2026-12-05 16:06 · SISI (대회 준비반 단계 '올레벨'·특강 맨 마지막, 수업 박스 위쪽 클릭 복구)

- 지운 님 지시 3건: ① 대회 준비반 단계를 장미 4송이에서 `올레벨`로. ② 특강 박스 위치를 가장 마지막(발스 다음)으로. ③ "아까 작업했던 박스 누르면 상세보기 되었던거 복구 해줘 불편하네 ㅎㅎ" — 12:00 커밋 `800af11`에서 없앤 카드 위쪽 클릭·사진 확대를 되살리고, 안내문도 실제 동작에 맞게.
- `lib/curriculum.js`: `competition`의 `level: 4` → `level: "all"`(인텐시브·밀롱가와 같은 표시)로 바꾸고, 그 과정 객체를 `classes` 배열 맨 끝(`vals` 다음)으로 옮겼다. 이 배열 순서가 홈 특강 카드·모바일 특강 계단·신청서 과정 카드 번호(`01 · 특강`…)를 모두 정한다.
  - 데스크톱 특강 카드 8장 순서: 초급 트레이닝 01 → 초중급 트레이닝 02 → 중급 03 → 중상급(히로) 04 → 상급 05 → 밀롱가 06 → 발스 07 → **대회 준비반 08**.
  - 모바일 특강 계단에서 대회 준비반이 `올레벨` 알약(밀롱가와 같은 `.stair-lv-all`)으로 맨 마지막 칸에 온다. 5개 언어 모두 같은 자리·같은 표기(`All levels`·`全部级别`·`全レベル`·`Todos los niveles`).
  - **부작용 하나**: 대문 위 `개강 수업 신청 바로가기` 목록도 `classes` 순서를 따라가서, 모집중 두 개가 `중상급 특강 → 대회 준비반` 순이 됐다(전에는 대회 준비반이 먼저). 목록 자체 순서를 손대려면 `HomePage.js` `OpenNotice`에서 따로 정렬해야 한다 — 지운 님 확인 필요.
- `components/HomePage.js`: `Stairs`(정규수업 계단)·인텐시브 넓은 칸·`SpecialBoxes`(특강 계단)의 `.stair-main`을 다시 `<Link href=... className="stair-main">`로, 데스크톱 `CourseList`의 `.course-card-main`도 `<Link href={detailHref}>`로 되돌렸다. 아래 `내용보기`·`바로신청` 두 칸은 예전처럼 카드 밖 형제라 `<a>` 안에 `<a>`가 생기지 않는다(라이브에서 카드마다 `a a` 0개 확인).
- `app/globals.css`: `.course-card-main`에 `text-decoration: none` 복구, `.course-card:hover img { transform: scale(1.03) }` 복구(개인레슨 전용이던 규칙을 전체 카드로), 모바일 `.stair:active { border-color: var(--lv) }` 복구, `.stair-main`에 `text-decoration: none` 복구.
- 안내문 5개 언어(`lib/i18n.js` ko·zh·ja·es, `lib/en.js` en): 실제 동작에 맞춰 "박스를 누르거나 아래 버튼으로 …"로 다듬었다.
  - ko `stairHint` `한 계단씩 올라가요\n박스를 누르거나 아래 버튼으로\n자세히 보고 신청할 수 있어요`, `specialsHint` `원하는 주제를 골라 보세요\n박스를 누르거나 아래 버튼으로\n자세히 보고 신청할 수 있어요`
  - en `Tap the box or use the buttons below to view details or apply` / ja `ボックスをタップするか、下のボタンから詳細の確認や申し込みができます` / zh `点击方框或下方按钮可查看详情或报名` / es `Toca la caja o usa los botones de abajo para ver los detalles o inscribirte`
  - 한국어는 390px에서 둘째 줄이 `…신청할 수 / 있어요`로 끊겨 `html[lang="ko"] .stairs-hint { word-break: keep-all }`을 넣고, 그래도 `있어요`만 떨어져서 문구를 세 줄로 직접 나눴다(65px·3줄, 넘침 없음).
- `npm run build` 통과(47페이지). 커밋 `63dfe87`(본체)·`98d098b`(줄바꿈)·`52440ee`(세 줄), main push → Vercel 배포 후 라이브 확인.
- 라이브 `https://btstango.com` 실측(Playwright):
  - 데스크톱 1440: 특강 카드 8장 순서 위와 같음, 대회 준비반 카드 위쪽이 `A.course-card-main[href="/classes/competition"]`(`text-decoration: none`)이고 그 안에 `img` 1장, 카드를 hover하면 `img` `transform: matrix(1.03, 0, 0, 1.03, 0, 0)`. 카드 위쪽 클릭 → `/classes/competition`. 정규수업 6장도 전부 `a.course-card-main` 복구.
  - 모바일 390(5개 언어): 특강 계단 마지막 칸이 대회 준비반·`올레벨` 알약, `a.stair-main` href `/classes/competition`. 박스 위쪽 클릭 → `/classes/competition`, `내용보기` → `/classes/competition`, `바로신청` → `/apply?course=competition`. 정규수업 계단 위쪽 클릭도 `/classes/intermediate`로 이동. 가로 넘침 없음(`scrollWidth` 390 = `clientWidth` 390).
  - 신청서(`/apply`) 과정 드롭다운은 `lib/apply.js` `applyCourses`의 자체 순서라 이번 변경에 영향 없음 — 대회 준비반은 여전히 `중급 특강` 다음, `중상급 특강` 앞이다. 카드 번호만 `08 · 특강`으로 바뀐다. 홈과 순서를 맞추려면 별도로 옮겨야 한다.
- 스크린샷: `/workspace/downloads/final-desktop-specials.png`, `final2-mobile-specials-ko.png`, `verify-mobile-competition-box-ko.png`, `verify-desktop-competition-card.png`.

### 2026-12-06 04:20 · SISI (신청서 유입경로 16개로 확장 · 대회 준비반 준비중)

- 지운 님 지시: 신청서 '수업 정보는 어디에서 알게 되셨나요?'에 항목을 늘리고(오픈채팅방·외부단톡방·스레드·네이버 지도·구글 지도·네이버 검색·구글 검색 → 뒤이어 다음 카페 → 이어서 "보기 편하게 정렬"), 대회 준비반을 '모집중'에서 '준비중'으로 내려 홈 상단 공지에서 뺐다.
- `lib/apply.js` `applySources` — 8개 → **16개**. 성격별 주석 묶음 순서:
  `지인 추천 · 오픈채팅방 · 외부단톡방` / `인스타그램 · 스레드 · 페이스북 · 유튜브` / `네이버 블로그 · 네이버 클립 · 네이버 카페 · 다음 카페` / `네이버 검색 · 네이버 지도 · 구글 검색 · 구글 지도` / `기타`.
  시트 F열(유입경로)에는 이 문자열이 그대로 적힌다.
- `components/ApplyForm.js` `sourceKey`에 8개 키 추가: `sourceOpenChat` `sourceGroupChat` `sourceThreads` `sourceDaum` `sourceNaverMap` `sourceGoogleMap` `sourceNaverSearch` `sourceGoogleSearch`.
- 번역 5개 언어(`lib/i18n.js` ko·zh·ja·es, `lib/en.js` en): ko `오픈채팅방/외부단톡방/스레드/다음 카페/네이버 지도/구글 지도/네이버 검색/구글 검색`, en `Open chat/Group chat/Threads/Daum Cafe/Naver Map/Google Maps/Naver Search/Google Search`, zh `开放聊天/外部群聊/Threads/Daum Cafe/Naver 地图/Google 地图/Naver 搜索/Google 搜索`, ja `オープンチャット/外部グループチャット/Threads/Daum カフェ/Naver マップ/Google マップ/Naver 検索/Google 検索`, es `Chat abierto/Chat grupal/Threads/Cafe de Daum/Mapa de Naver/Google Maps/Búsqueda de Naver/Búsqueda de Google`.
- `app/globals.css` — 유입경로 칩만 `.apply-sources` 격자로 바꿨다(데스크톱 4열 · 799px 이하 3열, 글자 14px, `word-break: keep-all`). flex-wrap이면 16개가 줄마다 들쭉날쭉해 보여서다. `.apply-split`(포지션·신청구분)은 그대로.
- `app/api/apply/route.js` — `applySources.includes(body.source)`를 그대로 참조하므로 배열 확장만으로 16개 모두 통과한다. 라이브에서 없는 경로를 보내면 `400 invalid`(시트에 아무것도 안 씀)까지 확인.
- `lib/curriculum.js` `competition` `status: "open"` → `"soon"`. 상태는 `HomePage.js`의 `StatusTag`·`OpenNotice` 두 곳에서만 읽는다.
- `npm run build` 통과 → 코드 커밋 `31221c5`, main push → Vercel `success`(40초).
- 라이브 `https://btstango.com/apply`(ko): 칩 **16개**, 모바일 390은 3열(칸 111px·높이 48px, `clientWidth 350 = scrollWidth 350`, 문서 390/390), 데스크톱 1440은 4열(칸 144px, 4줄, 600/600, 1440/1440) — 넘침 없음. 선택 상태(스레드)는 보라 배경 `rgb(75,52,163)`·흰 글자 그대로. 5개 언어 모두 16개 라벨이 같은 순서(es `Búsqueda de Naver` 등). 스크린샷 `downloads/apply-sources-updated.png`(모바일+데스크톱 합본), `apply-sources-mobile-390.png`, `apply-sources-desktop-1440.png`, `apply-sources-en-1440.png`, `apply-sources-mobile-390-selected.png`.
- 홈 라이브: 상단 `개강 수업 신청 바로가기` 목록에 **중상급 특강(히로 콤비네이션) 한 줄만** 남았고, 모바일 특강 계단의 대회 준비반 배지가 `준비중`(`stair-status-soon`)으로 바뀌었다. 스크린샷 `downloads/home-notice-mobile-390.png`, `home-competition-soon-mobile.png`.
- 남은 것(지운 님 확인):
  1. **데스크톱 특강 카드에는 상태 배지가 원래 없다** — `CourseList` 카드는 `StatusTag`를 그리지 않아 1440 화면에서 보이는 배지는 0개다(바뀐 건 모바일 계단과 상단 공지). 데스크톱 카드에도 '준비중'을 달려면 `course-kicker` 옆에 넣는 별도 작업이 필요하다.
  2. 대회 준비반 카드의 `바로신청` 버튼은 그대로다(발스·밀롱가 등 다른 '준비중' 특강과 같은 기존 동작). 숨기려면 `applyHref`를 상태로 거르는 결정이 필요하다.
  3. **시트 자동 분배 스크립트의 `SOURCE_CATEGORY`가 7개만 안다** — 새 경로는 '유입경로 분류'(G열)에 `기타`로 떨어진다(원문 F열은 그대로). Apps Script를 배포해야 반영되므로 손대지 않았다. 넣을 줄: `'오픈채팅방': '오픈채팅방'` `'외부단톡방': '외부단톡방'` `'스레드': '스레드'` `'다음 카페': '네이버·다음 카페'` `'네이버 지도': '네이버 지도'` `'구글 지도': '구글 지도'` `'네이버 검색': '네이버 검색'` `'구글 검색': '구글 검색'`.
  4. 중상급 특강은 오늘(12/6) 2회차가 끝나면 모집중인 과정이 하나도 없어 상단 공지가 '문의하기' 안내로 바뀐다.

### 2026-12-06 04:46 · SISI (신청서 '일일수강 신청' 상자 + 상단 성비 안내 강조)

- 지운 님 지시 2건: ① 신청구분 3개 상자(Ｂ.T 기수 신청·재수강·일반 신청) 아래에 "조금 얇고 긴" **일일수강 신청** 상자를 하나 더 — 꽉 채우지 말고 왼쪽으로 짧게 3/4 이하, 괄호 글자는 작아도 됨, "모든 수업"에 넣고 **금액은 각 수업 일반 신청 기준 5천원 비싸게**. ② 신청 페이지 **첫 소개글 바로 다음**에 "일일수강 신청 시 성비 문제로 신청이 거절될 수 있습니다." 강조 표시.
- `lib/apply.js`
  - `applyDayBatch = "일일수강 신청"`, `hasDayOption(id)`(=`hasBatch`이면서 인텐시브·쁘락띠까가 아닌 모든 과정), `applyBatchOptions(id)`(기존 구분 + 일일수강) 추가. 화면 3칸 격자는 `applyBatchesFor`를 그대로 쓰고, 상자는 `ApplyForm`이 따로 그린다.
  - `applyPrices`에 `day` 추가: 초중급 `2만5천원`(16만원/8회=2만+5천), 중급 `3만원`, 중상급 `3만5천원`, 중상급 특강(히로) `4만5천원`(2주 8만원/2회=4만+5천 → 어제 히로·줄리 님 45,000원과 같은 금액). 나머지 과정(상급·초급/초중급/중급/상급 특강·밀롱가·발스)은 일반 수업료가 아직 `00만원`이라 `day`를 비워 두고 금액을 그리지 않는다.
  - `applyBatchPrice()`가 `일일수강 신청`이면 `row.day`를 돌려주고, `applyBatchLabel()`이 시트 신청구분 칸에 `일일수강 신청 (3만원)`처럼 금액을 붙인다(금액 없으면 `일일수강 신청`만).
- `app/api/apply/route.js` — 검증을 `applyBatchOptions(course.id)`로 바꿔 `일일수강 신청`이 통과한다(시트 D열 신청구분에 위 문자열 기록).
- `components/ApplyForm.js` — 3칸 격자 바로 아래 `<label class="apply-day">` 라디오(같은 `name="batch"`), 과정 변경 시 남은 선택 정리도 `applyBatchOptions` 기준. 상자 안은 왼쪽 `일일수강 신청` + 작은 `(하고 싶은 말에 신청 주차를 써주세요)` + 오른쪽 금액(있을 때만). 중상급에서 일일수강을 고르면 8주짜리 `쁘락띠까 패키지` 선택은 접히고 해제된다(함께 고를 수 없는 조합).
- `app/globals.css` — `.apply-day`(왼쪽 정렬 `width: fit-content; max-width: 75%`, 점선 테두리, 라디오 점 표시, 선택 시 보라), `.apply-warn`(첫 소개글 아래 보라 왼쪽 띠 + 연보라 배경 + 굵은 보라 글자).
- 번역 5개 언어(`lib/i18n.js` ko·zh·ja·es, `lib/en.js` en): `batchDay` `batchDayHint` `applyDayWarn`.
  - ko `일일수강 신청` / `(하고 싶은 말에 신청 주차를 써주세요)` / `일일수강 신청 시 성비 문제로 신청이 거절될 수 있습니다.`
  - en `Single-day class` / `(Write the week you want to attend in the message)` / `A single-day registration may be declined to keep the leader–follower balance.`
  - zh `单日上课报名` / `（请在“想说的话”里写明想上的周次）` / `单日报名可能因男女比例问题而被拒绝。`
  - ja `1日受講の申し込み` / `（「伝えたいこと」に受講したい週をご記入ください）` / `1日受講のお申し込みは、男女比の調整のためお断りする場合があります。`
  - es `Clase de un día` / `(Indica en «Algo que quieras decir» la semana que quieres)` / `La inscripción a una clase de un día puede rechazarse por el equilibrio entre líderes y seguidores.`
- `npm run build` 통과 → 커밋 `65879a8`, main push → Vercel 배포 후 라이브 실측.
- 라이브 `https://btstango.com/apply?course=intermediate`(ko), Playwright 실측:
  - 데스크톱 1440: 상자 너비 303px = 폼(600px)의 **50.5%**, 높이 52px, 3칸 격자는 194.7px씩 그대로. 일일수강 선택 시 상단 수업료 줄이 `일일수강 신청 3만원`. 가로 넘침 없음(1440/1440).
  - 모바일 390: 상자 262.5px = **75%**(요청한 3/4 상한), 높이 67px(괄호 안내가 두 줄), 3칸 격자 111px씩, 넘침 없음(390/390).
  - 상단 안내는 첫 소개글(`과정을 고르고 아래 항목을 보내 주세요.`) 바로 아래, 글자색 `rgb(75,52,163)`·배경 `rgb(236,232,247)`.
  - 중상급: 상자 3만5천원, 선택 전에도 쁘락띠까 패키지 상자가 바로 아래에 겹침 없이 붙는다(선택하면 패키지 상자는 숨겨짐). 중상급 특강(히로) 4만5천원.
  - 5개 언어(`bailamos-lang`) 모두 안내·상자 문구가 번역대로 뜨고 영어 상자는 한 줄(50.5%).
- 스크린샷: `downloads/apply-oneday-option.png`(데스크톱·모바일 상단 안내 + 상자 합본), `apply-oneday-int-desktop-{top,box}.png`, `apply-oneday-int-mobile-{top,box}.png`, `apply-oneday-upper-{desktop,mobile}-box.png`, `apply-oneday-giro-mobile-box.png`, `apply-oneday-en-desktop-{top,box}.png`.
- 남은 것(지운 님 확인):
  1. **중상급 특강(히로)의 일반 수업료가 아직 `00만원`** — 일일수강 상자에만 4만5천원이 뜬다. 2주 8만원으로 채우면 화면 금액이 서로 맞는다(`applyPrices.giro`).
  2. 시트 신청구분 칸은 `일일수강 신청 (3만원)`처럼 들어간다. 관리자 화면 '신청구분' 필터는 일반/기수/재수강 세 갈래뿐이라 이 줄은 어디에도 걸리지 않는다 — 관리자 검색 스크립트에 `일일수강` 갈래를 넣어야 한다(Apps Script 배포 필요).
  3. 일일수강은 주차를 '하고 싶은말'로 받으므로 출석부·입금 확인은 지금처럼 사장님이 직접 본다.

### 2026-12-06 05:30 · SISI (중상급 특강 8만원 · 관리자 일일수강 필터 · 일일수강 상자 얇게 · 포지션 '커플' 3칸 · 커플 이름/입금자명 안내)

- 지운 님 지시 묶음: ① 중상급 특강(히로) 일반 수업료 8만원 ② 관리자 화면 신청구분에 `일일수강` 갈래 ③ 일일수강 상자는 가격 빼고 더 얇은 한 줄·글자 굵기 없이 ④ 포지션 칸에 `커플`을 더해 3칸 한 줄 ⑤ 이름 옆에 커플 신청 구분자 안내 ⑥ 입금자명에도 커플 각자 입금 안내.
- `lib/apply.js`: `giro: { cohort: "8만원", open: "8만원", day: "4만5천원" }`(2주 8만원, 기수 할인 없음 — 1회 4만원 + 5천원 = 4만5천원). `applyRoles = ["리더", "팔로워", "커플"]`.
- `lib/adminFilter.js`: `filters.batch === "일일수강"` → 금액 괄호를 뗀 `일일수강 신청`과 비교. `components/AdminGate.js` 신청구분 셀렉트에 `일일수강` 옵션. 라이브 번들에 옵션 포함 확인(청크 2개에서 문자열 검출).
- `components/ApplyForm.js`·`app/globals.css`:
  - 일일수강 상자: 오른쪽 가격 삭제, 패딩 `3px 11px`·글자 13px(굵기 400)·괄호 안내 10.5px을 한 줄에(`white-space: nowrap`). 한국어만 한 줄 고정, 다른 언어는 접히게. 높이 24px(전 52/67px).
  - 포지션 3칸: `apply-split apply-split-3`(데스크톱 195px×3 한 줄, 모바일 390에서 111px×3 한 줄).
  - 이름 아래·입금자명 아래 `.apply-sub-hint`(11.5px 회색, 데스크톱 한 줄 / 모바일 11px 두 줄까지).
- 번역 5개 언어: `roleCouple`, `applyCoupleNameHint`, `applyDepositorHint`.
  - `applyCoupleNameHint` ko `커플신청 시 반드시 , & / • 중 하나를 사용하여 리더, 팔로워 순서대로 적어주세요`
  - `applyDepositorHint` ko `(실제 입금자명 · 커플 각자 입금 시 두 분 다 적어주세요)` — 기존 `applyDepositHint`(계좌 표시)는 그대로 두고 키를 새로 만들었다(계좌 안내를 잃지 않으려고).
- `app/api/apply/route.js`: `applyRoles.includes(role)` 검사라 `커플`이 그대로 통과. 시트 포지션 칸에 `커플`, 이름 `A & B`가 들어가고 자동분배 스크립트가 리더/팔로워로 나눈다.
- `npm run build` 통과. 커밋 `98d4236`(8만원·필터·상자) → `3247664`(커플 3칸·이름 안내) → `fb0c62d`(입금자명 안내), main push → Vercel 배포.
- 라이브 실측(Playwright, `https://btstango.com/apply?course=intermediate`):
  - 1440: 포지션 3칸 한 줄(195px씩), 이름 안내 1줄, 입금자명 안내 1줄, 일일수강 상자 299×24px(폼 600의 49.8%), 가로 넘침 없음(1440/1440).
  - 390: 포지션 3칸 한 줄(111px씩), 일일수강 상자 299×24px(폼 350의 85.4%, 한 줄), 이름 안내 2줄, 입금자명 안내 1줄, 넘침 없음(390/390).
  - 일일수강 선택 시 상단 줄 `일일수강 신청 3만원`, 중상급 특강은 `8만원`으로 표시.
- 스크린샷: `downloads/apply-oneday-box-v2.png`(일일수강 상자 모바일·데스크톱), `downloads/apply-couple-role.png`(포지션 3칸·이름/입금자명 안내).
- 남은 것: 관리자 포지션 필터는 `리더`·`팔로워` 둘뿐이라 `커플` 행은 '전체'에서만 보인다(필요하면 옵션 추가).

### 2026-12-06 06:20 · SISI (커플 안내 위치·문구 · 커플 금액 2배 · 입금자명 안내 · 일일수강 주차 드롭다운)

- 지운 님 지시 4건: ① 커플 이름 안내를 닉네임 라벨 옆으로, 부호는 `, 또는 &` ② 입금자명 안내를 라벨 바로 밑줄로, `(커플 각자 입금 시 두 분 다 적어주세요)` ③ 포지션 `커플` 선택 시 금액 2배 ④ 일일수강 신청에 남은 주차 자동 드롭다운.
- ① `components/ApplyForm.js` 이름 라벨 `<span>` 안에 `.apply-couple-hint`(11.5px 회색)로 넣고, 아래에 있던 `.apply-sub-hint` 줄을 없앴다. 문구 ko `커플신청 시 반드시 , 또는 &를 사용하여 리더, 팔로워 순서대로 적어주세요` / en `…with , or &…` / zh `…请用 , 或 & 分隔…` / ja `…、, または & で区切って…` / es `…con , o &…`.
  - 데스크톱 600px 폼의 2열(289px)에서는 라벨 옆에서 시작해 둘째 줄로 접히므로, `@media (min-width:640px)`에 `@supports (grid-template-rows: subgrid)`로 `.apply-pair > .apply-field { grid-row: span 2; grid-template-rows: subgrid }` + `row-gap: 8px`을 넣어 두 칸 입력 상자 top을 같게 맞췄다(1440 실측 이름·휴대폰 input top 1309 동일). subgrid 미지원 브라우저는 기존 배치 그대로.
- ② `applyDepositorHint` ko `(커플 각자 입금 시 두 분 다 적어주세요)` — '실제 입금자명 ·' 삭제(en/zh/ja/es 동일). `.apply-depositor-hint`(margin -9px 0 2px, 11.5px)로 라벨과 입력칸 사이에 두었다.
- ③ `lib/apply.js` `timesWon()`·`coupleTotal(id, amount, couple)` 추가, `addWon`은 `formatWon` 공용. `applyBatchLabel(id, batch, withPackage, couple)` 네 번째 인자로 2배. `ApplyForm`은 `twoPeople = role === "커플" && !isCoupleOnly(course)`로 요약 금액(once/batch/cohort/open/쁘락 패키지·합계)을, `app/api/apply/route.js`는 `coupleRole`로 시트 `수업료` 문자열을 2배로 적는다. 대회 준비반(56만원)은 `isCoupleOnly`라 그대로.
  - 실측: 중급 일반 20→**40만원**, 일일수강 3→**6만원**, 중상급 24+쁘락5.6→**59만2천원**(시트 라벨 `일반 신청 + 쁘락 (59만2천원)`), 초급 10→20만원, 쁘락띠까 13→26만원. `00만원` 자리표시자는 2배로 만들지 않는다.
  - **인텐시브도 2배(90→180만원)** — 요청대로 '대회 준비반 제외 전 과정'에 적용. 다만 인텐시브 수업료 안내 표(90/81/72만원)는 그대로라 화면 두 숫자가 어긋난다(지운 님 결정 대기).
- ④ `lib/apply.js` `remainingWeeks(id, now)` + `monthDay()`: `calendarEvents`에서 그 과정(`apply` 키) 회차 중 시작 시각(한국 시각, `+09:00`)이 지나지 않은 것만. 주차 제목은 `getCourse(id).weeks`. 주차 번호가 줄어드는 자리(다음 기수)에서 끊어 **지금 기수의 남은 주차만** 보여 준다(중급: 6·7·8주차). 남은 회차가 없거나 달력에 일정이 없으면 1~8주차 기본 목록.
  - `app/apply/page.js`가 서버 렌더 시각(`nowIso`)을 넘겨 서버·화면 목록이 갈리지 않게 했다. 화면을 오래 열어 두면 새로 고침 전까지 지난 주차가 남는다.
  - 일일수강 상자의 `(하고 싶은 말에 신청 주차를 써주세요)`는 지웠다(`batchDayHint` 키는 남겨 둠). 상자 아래 `신청 주차 *` `<select required>`, 선택지 `6주차 (12/7) · 디아고날(혹은 오초 아뜨라스)과 볼레오`.
  - 시트: `수업료`는 `일일수강 신청 (3만원)` 그대로(자동분배·필터 호환), 고른 주차는 **하고싶은말(note) 맨 앞** `[신청 주차: 6주차 (12/7)]`로 보낸다. `app/api/apply/route.js` `readWeek()`가 weekNo 1~30·날짜 형식만 검사(잘못된 값은 400, 시트에 아무것도 안 씀 — 라이브 400 확인).
  - 번역 5개 언어: `applyWeekPick` `신청 주차`/`Week you attend`/`申请周次`/`申し込む週`/`Semana a la que asistes`, `applyWeekPlaceholder` `주차를 선택해 주세요`/`Choose a week`/`请选择周次`/`週を選んでください`/`Elige una semana`. 주차 제목은 커리큘럼 원문(한국어)이라 다른 언어에서도 한국어로 나온다.
- `npm run build` 통과(47페이지). 커밋 `f052a09`(안내 위치·2배) → `cf7f2fd`(주차 드롭다운) → `94a4aca`(주차 목록 기수 경계) → main push → Vercel 배포.
- 라이브 실측(`https://btstango.com/apply?course=intermediate`, 1440·390):
  - 커플+일반 신청: 상단 `일반 신청 40만원`, 이름 라벨 옆 안내(데스크톱 두 줄·모바일 두 줄), 입금자명 라벨(1381–1403)과 입력칸(1436) 사이에 `(커플 각자 입금 시 두 분 다 적어주세요)`(1410–1426).
  - 일일수강+6주차+커플: `일일수강 신청 6만원`, `신청 주차` 선택칸에 `6주차 (12/7) · 디아고날(혹은 오초 아뜨라스)과 볼레오`, 목록은 6·7·8주차 세 개(다음 기수 1주차부터는 안 나옴). 가로 넘침 없음(1440/1440, 390/390).
  - 영어 화면: `Week you attend *`, `Choose a week`, `Week 6 (12/7) · …`, 금액 `Single-day class 30,000 won`.
- 스크린샷: `downloads/apply-couple-hint-v2.png`(커플+일반 신청 데스크톱·모바일), `downloads/apply-oneday-week.png`(일일수강 주차 드롭다운 데스크톱·모바일).
- 남은 것(지운 님 확인):
  1. 인텐시브 2배 여부(위 ③).
  2. 주차 제목 다국어가 필요하면 `courses` 번역에 weeks 를 넣어야 한다.
  3. 일일수강을 고른 뒤 달력에 남은 회차가 없으면 1~8주차 기본 목록이 뜬다(금액은 그대로).

### 2026-12-06 06:20 · SISI (인텐시브 커플 안내 표 2배 · 일일수강 신청 박스 자체를 주차 드롭다운으로)

- 지운 님 지시: ① 인텐시브에서 포지션 `커플`을 고르면 아래 `수업료 안내` 표의 총액·분납도 2배 ② `일일수강 신청` 박스를 첫 `신청과정` 칸처럼 박스 자체를 누르면 주차 목록이 바로 열리게 ③ 박스 안 주차 글씨는 색·굵기로 강조(정정: 요일 없이 `N주차 (M/D)`까지 강조, 수업 내용은 더 작고 연하게).
- ① `lib/apply.js` 에 `intensiveFeeRows(couple = false)` 추가 — `intensiveFeeRows(true)` 는 `timesWon(..., 2)` 로 total·split 네 금액을 모두 2배(13.5만원 → 27만원). `components/ApplyForm.js` 는 `intensiveFeeRows(twoPeople)` 만 그린다. 리더·팔로워는 그대로(90/81/72만원).
  - 실측(라이브 ko): 일반 180만원(60/30/60/30) · 일반 재수강 162만원(54/27/54/27) · B.T 기수 신청 162만원 · 재수강 144만원(48/24/48/24). en: 1,800,000 / 1,620,000 / 1,620,000 / 1,440,000. 리더로 되돌리면 900,000.
  - 시트 쪽은 이미 `app/api/apply/route.js` 의 `coupleRole` → `applyBatchLabel` 이 2배로 적고 있었다(6:20 이전 작업).
- ②③ `components/ApplyForm.js`: 별도 `신청 주차 *` 줄을 없애고, `apply-day-box`(div) 안에 **투명한 네이티브 `<select>`**(`apply-day-select`, `position:absolute; inset:0; opacity:0`)를 겹쳤다. 아래 보이는 글자(`apply-day-view`)는 직접 그리므로 부분 강조가 된다 — `일일수강`(12.5px 회색) · **`6주차 (12/7)`**(13px, weight 700, `--accent` #4b34a3) · `· 디아고날…`(11px, #9a918a). 옵션 글자는 `6주차 (12/7) · 주제` 그대로.
  - 주차를 고르면 `batch="일일수강 신청"` + `week` 가 서고 위 라디오 3개는 자동 해제, 박스는 `.is-on`(보라 테두리·연보라 배경), 위 수업료 줄은 `일일수강 신청 3만원`(커플 6만원). 위 라디오를 누르면 `pickBatch` 가 `week` 를 비워 박스가 `일일수강 신청` 기본값으로 돌아간다.
  - `<select>` 는 라디오 그룹 밖이라 일일수강이 있는 과정은 라디오 `required` 를 끄고(`required={!hasDayOption(course)}`), `onSubmit` 에서 `hasBatch(course) && !batch` 면 `applyRequired` 오류로 막는다.
  - 박스 크기: 미선택 118×25px, 주차 선택 시 글자 폭만큼(중급 6주차 = 366×25px). 폼 왼쪽 정렬, `max-width:100%` + 말줄임이라 가로 넘침 없음.
  - 번역 5개 언어 `applyDayShort`(일일수강/Single day/单日/1日/Un día) 추가.
  - 처음엔 JS 로 글자 폭을 재어 select 폭을 맞췄지만, 라벨을 직접 그리면서 그 측정이 필요 없어져 지웠다.
- 검증: `npm run build` 통과(47페이지). 커밋 `ed94291`(기능) → `e2affb4`(수업 내용 한 줄·박스 높이) → main push → Vercel success 확인 후 라이브 실측(1920 데스크톱).
- 스크린샷: `downloads/apply-oneday-select.png`(미선택·열린 목록·선택 후), `downloads/apply-intensive-couple.png`(커플 → 안내 표 2배).
- 남은 것: 모바일 390 실측은 이번에 못 했다(1920만 확인). 가장 긴 주차 제목(8주차)은 390에서 말줄임으로 보인다. 신청구분 라벨 `재수강` 이 기존 번역키(`batchRetake`)대로 `B.T 기수 재수강` 으로 보이는 것은 이번 작업 전부터 있던 표기다.

### 2026-12-06 06:30 · SISI (일일수강 주차를 네이티브 select → 커스텀 드롭다운 메뉴로)

- 지운 님 지시: `일일수강 신청` 박스의 주차 선택을 네이티브 `<select>` 대신 **커스텀 드롭다운 메뉴**로 바꿔 달라("바꿔봐"). 겹쳐 둔 투명 select 를 없애고, 박스를 누르면 바로 아래로 흰 카드형 목록이 펼쳐지게.
- `components/ApplyForm.js`
  - 박스를 `<button type="button" aria-haspopup="listbox" aria-expanded>` 로 바꾸고(`apply-day-box`, 선택 시 `.is-on`), 그 아래 `{dayOpen ? <ul id="apply-day-menu" role="listbox">…}` 를 그린다. 항목은 `<li role="option" tabIndex={-1} aria-selected>`.
  - 닫힘: 항목 선택(`pickWeek`), 바깥 `pointerdown`, `Escape`(닫은 뒤 박스로 초점 복귀), 위 3개 라디오를 고를 때(`pickBatch`), 과정을 바꿀 때. 열림: 박스 클릭 또는 박스에서 ArrowDown/ArrowUp.
  - 키보드: 목록에서 ArrowUp/Down/Home/End 로 항목 이동, Enter/Space 로 선택. 화살표로 열면 그려진 뒤 첫(또는 마지막) 항목으로 초점을 옮긴다(`dayFocusPending` ref + `useEffect`).
  - 전송은 그대로 state 기반이다(`weekPayload()` → `{ weekNo, date }`, `onSubmit` 의 `hasBatch(course) && !batch` 검증 그대로). `<select name="dayWeek">` 는 폼 전송에 쓰이지 않아 없애도 무방했다. 쓰이지 않게 된 `weekLabel()` 도 지웠다.
- `app/globals.css`
  - `.apply-day-wrap`(position:relative, width:100%) 안에 버튼 + `.apply-day-menu`(`position:absolute; top:calc(100%+5px); left:0; width:min(400px,100%); max-height:min(332px,58vh); overflow-y:auto`). 폭을 `100%`(내용 칸)로 묶어 390에서도 오른쪽으로 넘치지 않는다.
  - 항목 `.apply-day-option`: flex 한 줄, 왼쪽 `.apply-day-option-text`(줄 바꿈 `word-break:keep-all`), 오른쪽 `.apply-day-check`(선택 시 `✓`). hover `--soft`(#f6f1ec), 선택 `.is-on` `--accent-soft`(#ece8f7).
  - 글자 강조는 접힌 박스와 같은 규칙: `.apply-day-week` 13px·700·`--accent`(#4b34a3), `.apply-day-topic` 11px·`#9a918a`.
  - 버튼 기본값 제거(`font:inherit`, `color:var(--ink)`, `appearance:none`), 열려 있을 때 화살표 180° 회전. 투명 select 관련 규칙(`.apply-day-select`, `:focus-within`)은 지웠다.
- `npm run build` 통과(47페이지). 커밋 `749a28b`, main push → Vercel 배포 완료(라이브 HTML 에 `aria-haspopup="listbox"` 확인).
- 로컬·라이브 실측(`/apply?course=intermediate`):
  - 목록 항목 3개: `6주차 (12/7) · 디아고날(혹은 오초 아뜨라스)과 볼레오` / `7주차 (12/21) · 메디오 히로의 활용` / `8주차 (12/28) · 초중급·중급 …`.
  - 계산된 스타일: 주차 `rgb(75,52,163)`·700·13px, 수업 내용 `rgb(154,145,138)`·400·11px. 펼친 목록 배경 흰색.
  - 1440/1920: 목록 400×137px(폼 760 안), 390: 목록 350×137px(내용 칸 350에 딱 맞음). 가로 넘침 0px(1440/1440, 1920/1920, 390/390).
  - 주차 선택 → 박스 `일일수강 · 6주차 (12/7) · 디아고날(혹은 오초 아뜨라스)과 볼레오`, `batch=일일수강 신청`, 위 수업료 `일일수강 신청 3만원`, 목록 닫힘. `일반 신청` 라디오를 누르면 박스가 `일일수강 신청` 으로 돌아가고 `일반 신청 20만원`.
  - `Escape` 뒤 `aria-expanded=false`, 초점은 박스. 바깥 클릭으로 닫힘. 키보드 ArrowDown → 첫 항목 초점 → ArrowDown/Up 이동 → Enter 로 선택·닫힘.
  - 제출 값 확인(로컬, `/api/apply` 가로채기): `batch:"일일수강 신청"`, `week:{weekNo:6,date:"2026-12-07"}` 그대로 전송, `신청 완료` 화면. 콘솔 오류 없음.
- 스크린샷: `downloads/apply-oneday-custom-dropdown.png`(1440·1920·390 펼친 상태 한 장), 낱장 `downloads/apply-oneday-custom-dropdown-1440.png` / `-1920.png` / `-390.png`.
- 남은 것: 8주차처럼 긴 주제는 목록에서 두 줄로 접힌다(말줄임 아님). 주차 제목 다국어는 이전과 같이 한국어 원문.

### 2026-12-06 07:10 · SISI (신청과정 드롭다운도 커스텀 목록으로 · 브랜드/과정명/괄호 설명 3단 강조)

- 지운 님 지시: 신청서 맨 위 `신청과정` 드롭박스도 `일일수강 신청`과 같은 커스텀 드롭다운으로 바꾸고, `BAILAMOS TANGO`는 작게 회색, 수업 이름만 보라색 굵게, 괄호 안 수업 내용은 작게 회색으로 보여 달라.
- `components/ApplyForm.js`
  - 두 드롭다운의 열림 상태를 하나로 합쳤다 — `openMenu`(`"" | "course" | "week"`). 하나를 열면 다른 하나는 자동으로 닫히고, 바깥 클릭·`Escape`(초점은 그 박스로 복귀)도 한 곳에서 처리한다.
  - `<select name="course">` 삭제 → `<button type="button" aria-haspopup="listbox" aria-expanded aria-controls>` + `<ul role="listbox">` / `<li role="option" aria-selected>`. 박스에서 ArrowDown/Up 으로 열면 첫/마지막 항목에 초점(`courseFocusPending`), 목록에서 ArrowUp/Down/Home/End 이동, Enter/Space 선택. 항목을 고르면 `pickCourse` 가 기존 초기화(신청구분·주차·패키지·커플 이름)를 그대로 하고 초점을 박스로 돌린다.
  - 이름은 `splitCourseName()`(components/CourseName.js)으로 `브랜드 / 과정명 / 괄호 안 내용` 세 조각으로 나눠 그리고, 박스와 목록이 같은 `courseTextView()` 를 쓴다. 5개 언어 모두 이름 데이터 그대로라 따로 번역키를 더하지 않았다.
  - 커스텀 드롭다운이 되면서 네이티브 `required` 가 사라져 `onSubmit` 앞에 `if (!course) setError(applyRequired)` 를 넣었다.
  - 과정을 바꿀 때의 초기화는 기존 `onChange` 안의 코드를 `pickCourse(next)` 로 그대로 옮겼다(동작 동일).
- `app/globals.css`: `.apply-course-wrap/box/menu/option/check/arrow` 추가 — 박스는 폼 입력칸과 같은 폭·높이(600×48 / 350×48), 목록은 `width:100%; max-height:min(430px,62vh); overflow-y:auto` 흰 카드.
  - 글자: `.apply-course-brand` 11px·400·`#9a918a`, `.apply-course-key` 14px·700·`--accent`(#4b34a3), `.apply-course-topic` 11px·400·`#9a918a`. 미선택 박스는 `과정을 선택하세요`(15px·`--muted`).
- 검증(로컬 build + next start):
  - `npm run build` 통과(47페이지). eslint 는 이번에 손대지 않은 기존 오류(`ApplyForm` 37행 `Date.now` 등 4건)만 그대로다.
  - 1440/1920: 박스 600×48, 목록 600×430(15행, 안쪽 스크롤), 390: 박스 350×48, 목록 350×430 — 가로 넘침 0px(1440/1440, 1920/1920, 390/390). 긴 두 특강 이름은 390에서 두 줄로 접힌다(말줄임 아님).
  - 계산된 스타일 실측: 브랜드 11px·400·rgb(154,145,138) / 과정명 14px·700·rgb(75,52,163) / 괄호 11px·400·rgb(154,145,138).
  - 동작: `?course=intermediate` 프리셋 유지 · 주차 선택 → 과정 변경 시 주차·신청구분 초기화 · 과정 미선택 제출 시 `필수 항목을 채워 주세요.` · 전송값 `course:"intermediate", batch:"일일수강 신청", week:{weekNo:6,date:"2026-12-07"}` 그대로 · 콘솔 오류 없음.
  - 두 드롭다운: 주차 목록을 연 채 과정 박스를 누르면 주차가 닫히고 과정만 열린다(반대도 같음).
  - 5개 언어(ko/en/zh/ja/es) 목록 15행 모두 브랜드·과정명·괄호 분리 확인. 영어 `Beginner training workshop (Caminata, Abrazo)`, 중국어 전각 괄호 `（Hiro 组合）` 도 같이 처리된다.
- 스크린샷: `downloads/apply-course-custom-dropdown.png`(라이브 1440·390 펼친 상태 한 장), 낱장 `-1440.png` / `-390.png`.

### 2026-12-06 07:20 · SISI (진행중인 수업 확인 · 일일수강 신청하기 버튼 · /classes/[id]/ongoing · 신청서 일일수강 전용 모드)

- 지운 님 지시: ① 수업 상세의 `다음 수업 미리보기` 옆에 `진행중인 수업 확인 · 일일수강 신청하기` 버튼을 두고, 다음 기수 공지 전에는 연하게 비활성화(확정: 숨기지 않고 `disabled`). ② 다음 기수 모집 공지를 올리면 메인 상세는 새 기수로 바뀌고, 버튼이 활성화되며 변경 전(진행 중) 기수를 상세와 같은 틀의 전용 페이지(`/classes/[id]/ongoing`)로 보여 준다. ③ 그 페이지의 신청 버튼은 `?mode=oneday` — 신청구분 위 3가지는 잠그고 일일수강만 활성. ④ 초급~중급은 커리큘럼이 바뀌기 전엔 미리보기가 `현재 기수와 동일한…`, 공지 뒤에는 다다음 개강일로 넘어가고 다다음 커리가 없으면 `커리큘럼은 준비 중입니다`.
- `lib/curriculum.js`: 과정별 `nextCohort`(선택) 자리와 `resolveCourse(id)` 추가. `nextCohort` 를 채우면 `course`(공지한 새 기수 — start/end/sessions/skips/weeks/day/time… 덮어씀)와 `ongoingCourse`(바뀌기 전 스냅샷), `announced` 를 내보낸다. 채우지 않으면 `ongoingCourse: null` 이고 버튼은 잠긴다. 채우는 모양은 함수 위 주석에 예시로 적어 두었다.
  - 메인 상세의 미리보기: `after = 새 기수 start` → `openingAfter()` 로 그 뒤 첫 개강을 잡고, `nextCohort.upcoming` 이 없으면 `pending`(준비 중), 있으면 그 주차 목록을 변경 내역으로 노출.
  - 진행 중 기수의 미리보기: `opening = nextCohort.start` — 공지된 다음 기수를 그대로 가리킨다.
- `lib/calendar.js`: `openingAfter(applyKey, iso)` — 기준일 뒤 첫 `개강` 일정(당일 제외). 기존 `nextOpening` 은 그대로.
- `components/CourseDetail.js`: `resolveCourse` 로 두 기수를 갈라 그리고, `NextPreview` 안에 `.next-preview-row`(알약 두 개)를 두어 펼친 안내 박스는 줄 아래 폭 전체를 쓴다. 잠긴 버튼은 `<button disabled title="다음 기수 모집 공지가 올라오면 열립니다.">`, 공지 뒤에는 `/classes/[id]/ongoing` 링크(`.is-on`). `mode="ongoing"` 이면 상단에 `현재 진행 중인 수업` 배지 + `공지된 다음 기수 수업 보기 →`(공지 전엔 `수업 상세 보기 →`)를 두고, 신청 버튼 href 에 `&mode=oneday` 를 붙이며 그 줄의 버튼은 감춘다. 일일수강이 없는 과정(`hasDayOption` 거짓: 초급·인텐시브·쁘락띠까·대회 준비반 등)과 `nextPreview` 가 없는 과정에는 버튼을 두지 않는다 → 실제로는 초중급·중급 두 곳에만 보인다.
- `app/classes/[id]/ongoing/page.js` 신설: `nextPreview`+일일수강이 있는 과정만 `generateStaticParams`. 공지가 올라와 스냅샷이 있거나 지금 실제로 진행 중(`classState === "ongoing"`)일 때만 열리고, 그 밖에는 404. 오늘 기준 `/classes/intermediate/ongoing` 은 열리고(중급 11/02~12/28), `/classes/beginner-intermediate/ongoing`·`/classes/beginner/ongoing` 은 404.
- `app/apply/page.js` + `components/ApplyForm.js`: `mode=oneday` 를 `initialMode` 로 넘겨 일일수강 전용 모드. 위 3개 라디오 `disabled` + `.is-locked`(연한 회색), 신청구분 위에 `일일수강 신청만 받습니다. 아래에서 들으실 주차를 골라 주세요.`, 주차 박스는 `.is-focus`(보라 점선)로 강조하고 들어오면 목록이 바로 펼쳐진다. 일반 `/apply?course=…` 는 그대로 3개 모두 활성. 일일수강이 없는 과정(대회 준비반)에 `mode=oneday` 가 붙어도 잠기지 않는다. 남은 회차가 없으면 박스 대신 `지금은 신청할 수 있는 남은 회차가 없습니다.` 안내.
- `lib/i18n.js`(+`lib/en.js`): 5개 언어 9키 — `ongoingApply`, `ongoingLocked`, `ongoingBadge`, `ongoingNextCourse`, `ongoingDetail`, `nextPending`, `applyOneDayOnly`, `applyNoWeeks`. `localizeCourse(course, lang, keepWeeks)` 3번째 인자 추가: 새 기수 커리큘럼(한국어 원문)을 지금 기수 번역 사전으로 덮지 않는다. 다음 기수로 넘어간 미리보기(`after`/`opening`)는 기존 `nextPreview.changes` 번역을 쓰지 않는다.
- 검증(로컬 build 49페이지 + 라이브):
  - 상세 1440/390: 버튼이 미리보기 알약 바로 옆(`next-preview-row`), `disabled`·`title` 확인, 가로 넘침 0px.
  - 일일수강 전용 모드: 라디오 3개 모두 `disabled`, 안내문 노출, 주차 목록 3개(6·7·8주차) 자동 펼침, 주차 선택 시 `일일수강 신청 3만원`, 일반 `/apply?course=intermediate` 는 3개 모두 활성·안내 없음.
  - 공지 상태는 임시 `nextCohort` 픽스처로 확인 후 되돌렸다: 메인 상세는 새 기수 주차로 바뀌고 미리보기는 `추후 공지`+`커리큘럼은 준비 중입니다`(다다음 없음) / 다다음 주차 8개 노출(있음), 버튼은 링크로 활성, 전용 페이지는 11/02 기수 주차 그대로 + `공지된 다음 기수 수업 보기 →` + `&mode=oneday`. 영어에서 새 기수 주차가 지금 기수 번역으로 덮이지 않는 것도 확인.
  - 5개 언어 버튼·배지·안내문 실측(ko/en/zh/ja/es).
- 배포: 커밋 `e27db55` → main push → Vercel success. 라이브 `btstango.com/classes/intermediate`, `/classes/intermediate/ongoing`, `/apply?course=intermediate&mode=oneday` 에서 재확인.
- 스크린샷: `downloads/class-detail-ongoing-btn.png`(1440·390 — 미리보기 옆 회색 잠금 버튼), `downloads/apply-oneday-only-mode.png`(1440·390 — 위 3개 잠김 + 일일수강 주차만), `downloads/class-ongoing-page.png`(전용 페이지 상단 배지).
- 남은 것: ① 실제 공지를 올릴 때 그 과정에 `nextCohort` 를 채워야 버튼이 열린다(지금은 0개 과정 — 초중급·중급 모두 잠김). ② 다다음 개강 예정일은 달력의 `개강` 일정에서 나오므로, 다다음 기수를 달력에 넣어야 날짜가 뜬다(없으면 `추후 공지`). ③ 메인 상세가 새 기수로 바뀌어도 홈 카드의 `status`·문구는 별도라 공지 때 함께 손봐야 한다. ④ 초급은 일일수강 신청이 없어 버튼 대상이 아니다(미리보기만).

### 2026-12-06 07:35 · SISI (진행중 버튼 두 줄 · 모든 정규수업·특강에 두 버튼 틀)

- 지운 님 지시: 모바일에서 `진행중인 수업 확인 · 일일수강 신청하기` 버튼이 아랫줄로 떨어지고, 문구를 `진행중인 수업 확인 / 일일수강 신청하기` 두 줄로 해서 `다음 수업 미리보기` 오른쪽에 두라. 이어서 "모든 수업에 다 적용해서 아직 내용 없는 수업들도 이 틀은 적용해줘 특강 포함" → "인텐시브반 제외" → "대회 준비반 제외" 순으로 범위가 확정됐다.
- `lib/i18n.js`·`lib/en.js`: `ongoingApply` 를 5개 언어 모두 두 줄로 — ko `진행중인 수업 확인\n일일수강 신청하기`, en `See the ongoing class\nBook a single day`, zh `查看进行中的课程\n单日课报名`, ja `進行中のクラスを見る\n1日受講の申し込み`, es `Ver la clase en curso\nInscribirse por un día`. 다른 문구는 그대로다.
- `app/globals.css`:
  - `.ongoing-btn` 은 `white-space: pre-line` + `text-align: center` + `line-height: 1.25` 로 두 줄을 가운데 정렬, `flex: none` 으로 두 줄 폭을 지킨다(좁을 때는 왼쪽 알약이 먼저 줄어든다).
  - `.next-preview-row` 는 `flex-wrap: nowrap` — 두 알약이 늘 한 줄. 모바일(≤560px)에서 알약 글자 12px·여백 축소, 일본어·스페인어만 11px(문구가 길어 12px 로는 390 에서 안 들어간다). 380px 이하에서만 다시 접히게 뒀다.
- `lib/curriculum.js`: `hasClassFrame(id)` 추가 — 인텐시브·대회 준비반·개인레슨만 `false`. `resolveCourse` 의 미리보기 기본값에 `key: course.id` 를 넣어, `nextPreview` 를 따로 적지 않은 과정도 달력의 다음 `개강` 일정을 개강 예정일로 쓴다.
- `components/CourseDetail.js`: `course.nextPreview` 가 없어도 `{ key: id, pending: true }` 폴백으로 `NextPreview` 를 그리고, 진행중 버튼도 일일수강 여부와 상관없이 모든 `hasClassFrame` 과정에 둔다(공지 전엔 `disabled`). 폴백 박스는 `개강 예정일`(달력에 없으면 `추후 공지`) + `커리큘럼은 준비 중입니다`.
- `app/classes/[id]/ongoing/page.js`: `generateStaticParams`·접근 조건을 `hasClassFrame` 기준으로 넓혔다(인텐시브·대회 준비반·개인레슨 제외).
- 검증(로컬 build 59페이지 + 라이브 `btstango.com`):
  - 1440·390 모두 `다음 수업 미리보기` 오른쪽에 두 줄 버튼이 **한 줄에 나란히**(중급·중상급·중상급 특강·발스·쁘락띠까). 가로 넘침 0px.
  - 실측: 1440 알약 146.8×35.9 + 버튼 149.5×48.8(13.5px), 390 알약 125.9×31.6 + 버튼 126.2×43(12px). 두 줄 버튼 텍스트는 `진행중인 수업 확인 / 일일수강 신청하기`, `white-space: pre-line`, `text-align: center`.
  - 폴백 확인: 중상급 `2027년 1월 3일 (일) 14:30–15:50` + `커리큘럼은 준비 중입니다`, 상급 `2027년 1월 7일 (목)`, 발스·쁘락띠까는 `추후 공지`. 초급·중급은 기존 `현재 기수와 동일한 커리큘럼으로 진행됩니다`.
  - 제외 확인: `/classes/intensive`, `/classes/competition` 에는 두 알약 줄이 없다(0개). `/classes/private` 도 제외(개인레슨은 기수 개념이 없어 문의만 받는다).
  - `/classes/intermediate/ongoing` 은 그대로 열리고(상단 배지 + 일일수강 전용 신청), 문의·신청 버튼 줄은 두 알약 아래에서 정상.
  - 콘솔 오류 없음.
- 배포: 커밋 `0f9c329` → main push → Vercel success.
- 스크린샷: `downloads/class-detail-ongoing-btn-v2.png`(1440 + 390 + 중상급 폴백 390 한 장), 낱장 `-1440.png` / `-390.png` / `-upper-open-390.png`.
- 남은 것: ① 스페인어는 알약 문구가 길어 390 에서 왼쪽 `다음 수업 미리보기` 만 두 줄로 접힌다(오른쪽 두 줄 버튼은 그대로). 문구를 `Próxima clase` 로 줄이면 한 줄이 된다. ② 실제 공지를 올릴 때 그 과정에 `nextCohort` 를 채워야 진행중 버튼이 열린다(지금은 0개 과정). ③ 일본어는 이전부터 상세 `dd` 긴 줄이 390 에서 55px 넘치는데 이번 작업과 무관한 기존 문제다.

### 2026-12-06 07:5x · SISI (수업 상세 정보표 맨 위 '개강일' · 3주차 뒤 다음 기수 자동 전환)

- 지운 님 지시: "각 수업 신청서 요일 시간 위에 개강일 강조해서 추가해줘 특별한 주문이 없으면 3주차가 진행된 후 다음 수업으로 자동 세팅 변경해줘 내용이 없을 경우 추후 공지 • 준비중이라고 안내".
- `components/CourseDetail.js`·`app/globals.css`: 정보표(`dl.meta`) **맨 윗줄에 `개강일`** — `요일·시간` 바로 위, 라벨·값 모두 보라(`--accent` #4b34a3) + 굵게(700). 값은 `2027년 2월 22일 (월) 개강` 꼴, 일정이 없으면 `추후 공지 · 준비중`. 개인레슨(`private`)만 이 줄을 두지 않는다.
- `lib/calendar.js`: `programCycles()`(프로그램 cycles 를 기수 단위로 펴기) + `nextCohortFromCalendar(applyKey, today, after)` — 오늘(포함) 이후에 시작하고, `after`(지금 기수 마지막 수업)보다 뒤에 시작하는 첫 기수. 기존 `nextOpening`·`openingAfter` 는 그대로 둔다. apply 키가 같은 프로그램(초급 `beginner-3`·`beginner-4`)과 개강 표시가 없는 쁘락띠까 시즌도 기수로 잡힌다.
- `lib/curriculum.js`:
  - `openingFor(course, today, auto = true)` — 아직 3주차 전(`sessions[2]`, 회차가 3개 미만이면 `end`)이면 지금 기수 개강일, 지난 뒤에는 달력의 다음 기수 시작일, 없으면 `null`(화면은 `추후 공지 · 준비중`). `auto=false` 는 진행 중인 기수 페이지처럼 바뀌기 전 기수를 그리는 화면. 인텐시브·대회 준비반은 기수 전환이 없어 늘 지금 기수 개강일.
  - `resolveCourse(id, today)` — 공지(`nextCohort`)가 없어도 **3주차가 지나면 달력의 다음 기수로 자동 전환**(`autoCohort`). 기수 일정 `start·end·sessions·time` 만 넘기고 **커리큘럼(`weeks`)은 지금 기수 것을 그대로** 둔다(옛 커리큘럼이 날아가지 않게). 달력에 다음 기수가 없으면 아무것도 바꾸지 않고 개강일만 `추후 공지 · 준비중`.
  - `ongoingAvailable` 추가 — 공지를 올렸으면 늘, 자동 전환이면 그 기수가 아직 도는 동안(`today <= end`)만 `진행중인 수업 확인 / 일일수강 신청하기` 버튼·`/classes/[id]/ongoing` 을 연다. 자동 전환 때 `ongoingCourse` 는 바뀌기 전(지금 진행 중) 기수 스냅샷.
- `lib/i18n.js`·`lib/en.js`: 5개 언어 3키 — `openingDate`(개강일/Opening day/开课日/開講日/Inicio), `openingOn`(한국어만 날짜 + `개강`, 중국어·일본어·영어·스페인어는 날짜만 — 좁은 화면에서 값이 넘치지 않게), `openingTbd`(추후 공지 · 준비중/To be announced · preparing/另行通知 · 准备中/追ってご案内 · 準備中/Se anunciará · en preparación).
- 오늘(2026-12-06) 기준 실제 값: 중급 `2027년 2월 22일 (월) 개강`(3주차 11/16 지남 → 달력 다음 기수), 초급 `2027년 1월 30일 (토)`, 초중급 `2027년 1월 2일 (토)`, 중상급 `2027년 1월 3일 (일)`, 중상급 특강 `2027년 2월 27일 (토)`, 초중급 특강 `2027년 2월 27일 (토)`, 상급 `2027년 1월 7일 (목)`, 초급 트레이닝 `2027년 1월 2일 (토)`, 중급 특강 `2027년 1월 4일 (월)`, 쁘락띠까 `2026년 12월 27일 (일)`(시즌 20). **발스·밀롱가·상급 특강은 `추후 공지 · 준비중`**(달력에 다음 기수 없음). 인텐시브 `2026년 11월 3일 (화)`, 대회 준비반 `2027년 1월 7일 (목)`(기수 전환 없음). `/classes/intermediate/ongoing` 은 `2026년 11월 2일 (월) 개강` 그대로.
- 자동 전환 뒤 중급 상세: 개강일 2/22 + `진행중인 수업 확인 / 일일수강 신청하기` 활성, 미리보기는 다다음 기수라 `추후 공지` + `커리큘럼은 준비 중입니다`. 미리보기(`openingAfter`)는 그대로.
- 검증: 로컬 `npm run build` 59페이지 통과, 서버 렌더 HTML 로 15개 과정 `dl.meta` 값 확인, `nextCohort` 픽스처로 공지 경로(메인=새 기수 / 진행중=옛 기수 / 버튼 활성)도 확인 후 되돌림. 라이브 1440·390·5개 언어 확인.
- 스크린샷: `downloads/class-detail-opening-date.png`.
- 남은 것: ① 달력(`lib/calendar.js`)에 다음 기수를 넣어야 개강일이 자동으로 채워진다(없으면 `추후 공지 · 준비중`). ② 지운 님이 "특별한 주문"으로 특정 수업의 개강일을 고정하려면 그 과정에 `nextCohort` 를 채우거나 `openingFor` 예외를 두면 된다. ③ 자동 전환은 일정만 넘기므로 커리큘럼이 실제로 바뀌는 기수는 `nextCohort.weeks` 로 따로 적어야 한다.

### 2026-12-06 08:2x · SISI (미리보기 복구 · 진행중 버튼 잠금 · 다른 과정 ⚡ 안내 문구 · 신청서 프리뷰 개강 날짜)

- 지운 님 지시(원문): "초급 초중급 중급은 미리보기 변경전으로 / 그리고 진행중 수업보기 커리 바뀌기 전까지 비활성".
- `lib/curriculum.js`:
  - `resolveCourse`: 달력으로 자동 전환된 경우(`autoCohort`)에는 `main.nextPreview` 를 **바꾸기 전(`basePreview`) 그대로** 둔다. 즉 개강일 행만 다음 기수로 넘어가고 `다음 수업 미리보기` 는 초급 `2027년 1월 30일 (토)`, 초중급 `2027년 1월 2일 (토)`, 중급 `2027년 2월 22일 (월) 20:00–21:10` + `현재 기수와 동일한 커리큘럼으로 진행됩니다.` 로 그대로다(다다음 기수를 잡는 `after`/`pending` 은 **`nextCohort` 공지를 올렸을 때만**).
  - `ongoingAvailable = Boolean(next)` — 수동 공지(`nextCohort`)로 커리큘럼이 바뀐 때만 `진행중인 수업 확인 / 일일수강 신청하기` 가 열린다. 자동 전환만으로는 열지 않는다. 지금 `nextCohort` 는 0개라 15개 과정 모두 버튼이 연하게 잠긴 상태.
- `components/CourseDetail.js`: 주석만 정정(`OngoingLink` 잠금 기준 = 공지).
- ⚡ 안내 블록 머리줄(지운 님: "초 초중 중급수업 외에 다른 수업들 번개 이모티콘 다음 이번 무슨 수업은 으로 수정") — 초급·초중급·중급은 그대로 두고 나머지만 5개 언어 함께 바꿈:
  - 중상급 `⚡️이번 중상급 수업은` · 초중급 트레이닝 특강 `⚡️이번 초중급 트레이닝 특강은` · 대회 준비반 `⚡️이번 대회 준비반은` · 쁘락띠까 `⚡️이번 쁘락띠까는`.
  - 번개가 없던 두 곳도 같은 결로: 인텐시브 `✨ 이번 인텐시브 수업은 이런 분들에게 추천합니다`, 중상급 히로 특강 `이번 중상급 특강은 이런 분들에게 추천합니다`(이모티콘은 그대로).
  - `lib/i18n.js`(zh·ja·es + L() 의 en), `lib/en.js`(`enByKo` 의 초중급 트레이닝 키) 함께 수정.
- `/apply` 과정 프리뷰 카드(`components/ApplyForm.js`, `app/globals.css`): 지운 님 지시로 사진 카드의 `04 · 정규 / 중상급 / [개강 날짜] / 일 14:30–15:50 / 회전동작의 시작` 처럼 **요일·시간 바로 위에 날짜만**(라벨 `개강일` 없이, 보라 강조 없이 `요일·시간` 과 같은 14.5px `--muted`).
  - 값은 상세 페이지와 **같은 `resolveCourse`/`openingFor`** 로 계산한다. 카드의 이름·요일·시간도 `resolveCourse` 가 넘긴 기수 스냅샷에서 읽으므로 **상세가 다음 기수로 넘어가면 카드 날짜·요일·시간이 함께 바뀐다**. `mode=oneday` 는 진행 중 기수 기준(`openingFor(..., auto=false)`).
  - 개인레슨은 이 줄 없음, 쁘락띠까는 기수 개념이 없어 날짜 없이 요일·시간만. 날짜가 없으면 `추후 공지 · 준비중`.
  - 확인: `/apply?course=upper-intermediate` → `2027년 1월 3일 (일) 개강` + `일 14:30–15:50`, `/apply?course=intermediate` → `2027년 2월 22일 (월) 개강` + `월 20:00–21:10`.
- 검증(로컬 `npm run build` 통과 + 서버 렌더 HTML): `/classes/intermediate` 개강일 `2027년 2월 22일 (월) 개강`, 미리보기 `2027년 2월 22일 (월) 20:00–21:10` + `현재 기수와 동일한 커리큘럼으로 진행됩니다.`, 진행중 버튼 `disabled`. 12개 과정 ⚡ 머리줄 전부 확인.
- 남은 것: ① 실제 다음 기수 공지를 올릴 때 그 과정에 `nextCohort` 를 채워야 미리보기가 다다음 기수로 넘어가고 진행중 버튼이 열린다. ② 달력(`lib/calendar.js`)에 다음 기수가 없으면 개강일은 `추후 공지 · 준비중`.

### 2026-12-06 16:2x · SISI (20번째 가이드 쁘락띠까 1~12주차 1주 연기 · QR 달력 재생성)

- 지운 님 지시: "20번째 가이드 쁘락띠까 1~12주차 전체 일정을 각각 정확히 1주(+7일)씩 뒤로 미루고, Google 캘린더 · 홈페이지(btstango.com) · QR 붙은 공유용 월간 달력 이미지를 모두 업데이트·배포".
- Google 캘린더(`pjw810423@gmail.com`): `20번째 가이드 …30373 tokens truncated… 자간 -12px 겹침과 기본 투명도 0.15 때문에 반짝이는 1개씩만 보였다.
- `app/globals.css`: 기본 투명도 0.15 → 0.55로 올려 10개씩 항상 보이고, 자간 -12px → -5px(모바일 -6px)로 겹침을 풀었다. 크기는 44px → 38px(모바일 34px), 버튼 간격 14px → 18px(모바일 14px)로 글자에서 조금 띄우고, 반짝일 때 확대 1.3 → 1.15로 줄여 글자에 닿지 않게 했다. 안쪽으로 모이는 웨이브 순서는 그대로다.
- `npm run build` 통과. 이 기록과 함께 push해서 Vercel 배포를 확인한다.

### 2026-12-17 20:4x · Sisi (Muse, 신청 버튼 화살표 간격 넓히고 크기 줄임)

- 지운 님 지시: "홈피 신청 버튼 화살표가 너무 붙어 있어서 징그러워 벌레같아".
- `app/globals.css` `.apply-arrows`: 양쪽 10개씩은 유지하고 크기 38px → 26px(모바일 34px → 20px), 굵기 900 → 700으로 줄였다. 자간 -5px(모바일 -6px) 겹침을 없애고 화살표 사이 간격(gap) 4px(모바일 3px)을 줘 하나하나 떨어져 보이게 했다. 안쪽으로 모이는 반짝임 순서와 글자와의 간격은 그대로다.
- `npm run build` 통과. 이 기록과 함께 push해서 Vercel 배포를 확인한다.

### 2026-12-17 20:4x · Sisi (Muse, 신청 버튼 화살표 크기 조금만 키움)

- 지운 님 지시: "크기는 조금만 키우자".
- `app/globals.css` `.apply-arrows`: 크기 26px → 30px(모바일 20px → 23px)로 한 단계만 키우고, 화살표 사이 간격 4px(모바일 3px)은 그대로 유지해 붙어 보이지 않게 했다.
- `npm run build` 통과. 이 기록과 함께 push해서 Vercel 배포를 확인한다.

### 2026-12-18 18:xx · Dot (땅고 명랑만화 홈페이지)

- 상단 오른쪽 모바일 3선 메뉴, 홈의 ‘수업 이야기’와 ‘문의’ 사이, 블로그 목록 위에서 `/comics`로 진입한다. 데스크톱 메뉴·신청·기존 수업 내용은 유지했다.
- `/comics/1`에 1화 원본 12컷, 다음 회차 예고, 공인 YouTube Shorts와 기존 네이버 원문 링크를 넣었다. 새 회차는 `lib/comics.js` 한곳에 등록하면 최신 홈 카드, 목록, 회차 이동, 사이트맵이 함께 반영된다. 이 배치에서는 기존 외부 게시물과 채널 발행 설정을 수정하지 않았다.
- Next.js 프로덕션 빌드 및 로컬 HTTP 검증 통과: 홈 카드 위치, 메뉴 진입 링크, 블로그 링크, 1화 6개 이미지 파일과 쇼츠 링크, 미공개 2화 404, 사이트맵, 초급 상세.

### 2026-12-19 02:09 KST · El Torito 보조

- 12월 6일 가이드 쁘락띠까 19번째 11주차 시연으로 홈페이지 영상·포스터와 상세/신청 미리보기를 교체. 다른 공식 채널에 더 최신 회차가 공개되면 확인된 동일 시연본으로 홈페이지도 갱신하고, 중복 교체하지 않음.
- 첫 접속에 쓰이는 기존 보라색 아이콘을 공식 흰 배경 로고로 바꾸고 브라우저 초기 테마 색상을 흰색으로 지정. 사이트 본문과 헤더 로고는 유지.

### 2026-12-19 02:15 KST · Dot (인무땅 Silver Star)

- 인무땅 상세의 다음 일정 바로 위에 전달받은 Silver Star 포스터 원본을 추가. 원본 비율 유지, 기존 일정과 다른 페이지는 변경하지 않음.

### 2026-12-19 02:20 KST · Dot (인무땅 하단 단체 사진)

- 인무땅 상세 하단만 전달받은 네 번째 단체 사진으로 교체. 원본 비율을 유지하고 Silver Star 포스터와 예약·페이스북 링크는 그대로 둠.

### 2026-12-19 02:26 KST · Dot (공식 틱톡 링크)

- 홈페이지 채널에 TikTok (@btstango_seoul) 추가. 기존 채널과 문의 링크 유지.

### 2026-12-20 03:xx KST · Sisi (Muse, 옛 소개글 갱신 안내 · 땅고/탱고 표기 정리)

- 지운 님 지시: 홈페이지 분석 문제 4번(옛 소개글 일정 충돌), 5번(땅고/탱고 혼재·띄어쓰기) 수정.
- `content/blog/2026-11-20-bailamos-tango-intro.md`: 상단에 2026-12-20 갱신 안내 추가(2026년 11월 기준 소개, 최신 일정은 홈페이지 확인, 초급 4기 2027-01-30 토 18:10·초중급 2027-01-09·상급 2027-01-07). 본문 상급 예정 문장과 토요일·목요일 시간표의 옛 날짜(1/2 초중급·걷기특강 등)를 현재 일정으로 고침. 본문 땅고로 통일하되 제목 검색용 탱고, 첫 언급 아르헨티나 탱고(땅고), 대회 고유명(세계 탱고 챔피언십·탱고 데 피스타)은 유지.
- 표기 기준: 브랜드·본문은 땅고, 검색용 제목·메타·해시태그는 탱고 병기 가능. `lib/about.js` FAQ·사진 대체 문구 땅고로, 제목·docTitle의 탱고(땅고)는 유지.
- `lib/i18n.js`·`lib/curriculum.js` 초급 소개: 즐길수있는→즐길 수 있는, 티쳐와함께→티쳐와 함께, 전세계 어느곳→전 세계 어느 곳, 결승진출자→결승 진출자, 탱고 티쳐→땅고 티쳐. i18n 오타 배춰봐→배워본, 느껴졌린→느껴졌던도 고침.
- 팝업·달력·신청 폼·가격은 건드리지 않음. 남은 혼재: lib/teachers.js·lib/curriculum.js 중급 이상 본문, lib/seo.js 메타, 영화 여인의 향기 인용문 탱고는 이번 범위에서 유지.


### 2026-12-20 · Dot (중상급 이전 기수 보기)

- 1/3 새 기수의 커리큘럼 준비중과 접수는 유지. 이전 9/13 기수의 상세 소개와 8주 커리큘럼은 `/classes/upper-intermediate/ongoing`에 남아 있어 중상급 상세에만 별도 보기 링크를 복구했다. 종료된 기수의 일일수강 신청은 열지 않는다.

### 2026-12-20 03:3x KST · Sisi (Muse, 남은 땅고/탱고 혼재 처리)

- 지운 님 지시: "남은 혼재 처리해줘" (직전 4·5번 수정에서 남긴 lib/teachers.js, 커리큘럼 중급 이상 본문, lib/seo.js 메타, 영화 여인의 향기 인용문).
- 기준 그대로: 브랜드·본문은 땅고, 검색용 제목·메타·해시태그는 탱고 병기 유지, 고유명사·인용문 유지.
- `lib/teachers.js` 본문 6곳 땅고로 (자신만의 땅고, 땅고를 시작해, 댄서로서의 땅고, 땅고 강사 등). 공연·수업 이력의 고유명(탱고스쿨, 서울 누에보 탱고 페스티벌, 탱고올레, 탱고가체질, 탱고먼스, 엘리의 탱고 클리닉 등)은 그대로 둠.
- `lib/curriculum.js` 9곳 땅고로 (땅고 첫걸음, 땅고 슈즈, 중급 이상·인텐시브·특강 본문의 땅고의 본질/전 과정 등). 영화 '여인의 향기' 인용문 탱고와 출처 주석 경로는 그대로 둠.
- 같은 문구가 복제된 `lib/i18n.js` 19곳도 같이 고침 (홈 히어로 "우리 함께 땅고 출까요?", 땅고 수업 입문, 커리큘럼·강사 소개 복제분). 메뉴 "아르헨티나 탱고(땅고)란?" 병기와 인용문, 탱고스쿨은 유지.
- `lib/photoAlts.js` 사진 대체 문구 2곳 땅고로. 싱가포르 탱고 위크엔드 행사명은 유지.
- `lib/seo.js` 메타는 검색용 탱고를 지우지 않고, 소개 문장만 "아르헨티나 탱고(땅고) 클래스" 병기로 기준을 보이게 함. jobTitle·과정명 탱고 유지.
- 팝업·달력·신청 폼·가격은 건드리지 않음.

### 2026-12-20 14:2x KST · Sisi (Muse, 유입경로 선택 항목화)

- 지운 님 지시: "신청서 신청 순서 설명에 유입경로를 눌러주면 큰도움된다는 설명을 넣고 선택 항목으로 바꾸자".
- `components/ApplyForm.js`: 신청 순서 2단계 문구에 유입경로는 선택 항목이며 눌러 주시면 어떤 채널이 도움이 됐는지 알 수 있어 큰 도움이 된다는 설명 추가(영어 화면도 같은 뜻). 유입경로 라디오 `required` 제거, 필수 표시(*)를 선택 표시로 교체, 미선택 시 빨간 표시 제거. 선택지 18개는 그대로.
- `app/api/apply/route.js`: 유입경로가 비어도 접수하고, 값이 있을 때만 기존 목록으로 검증. 안 고르면 시트 유입경로 칸에 빈 값으로 들어간다. 실제 신청 제출 테스트는 하지 않음.
- 팝업·달력·가격·과정 목록은 건드리지 않음.

### 2026-12-20 14:2x KST · Sisi (Muse, 홈페이지 재분석 우선순위 전체 처리)

- 지운 님 지시: "나머지 우선순위 변경도 싹 작업 진행 해봐" + 옛 소개글 날짜 제거.
- 1 히어로: 한국어 진입 문구를 "땅고 처음이라면 · 초급 4기 보기 · 1/30 개강"으로 (`components/HomePage.js`).
- 2 신청 출처 선택 항목화는 직전 커밋에서 처리. B.T 기수 풀이는 코드에서 정확한 뜻이 확인되지 않아 지어내지 않고 그대로 둠.
- 3 모집 제목 숫자: 모집중 개수를 세어 "N개 과정 모집중"으로 표시. 발스 특강: 상태 soon인 과정이 신청 페이지에서 '신청 마감'으로 뜨던 것을 '준비중'으로 통일 (`lib/apply.js` applyWindow reason).
- 4 옛 소개글 `content/blog/2026-11-20-bailamos-tango-intro.md`: 개강 날짜·주간 시간표·기준 날짜 표기를 지우고 "개강 수업과 일정은 홈페이지에서 확인해 주세요" + https://btstango.com 링크로 교체. 본문 소개·강사 경력은 유지, 홍대입구역 1·2번 출구로 정정.
- 5 초급 상세 메타 설명에 초급 4기 2027년 1월 30일 개강·토 18:10·8주 10만원·혼자 가능 추가 (`app/classes/[id]/page.js`), 검색용 탱고(땅고) 병기 유지.
- 6 특강 본문 옛 이름 정리: 걷기 기초·피봇 기초로 (`lib/curriculum.js`, `lib/i18n.js` 복제분).
- 7 달력 2026-12-25 "성탄절 · 스튜디오 휴무" 표기 (`components/ScheduleCalendar.js`, 5개 언어). 12/31은 의도된 설정이라 건드리지 않음.
- 팝업·가격·과정 목록은 건드리지 않음.

### 2026-12-20 14:3x KST · Sisi (Muse, B.T 기수 풀이)

- 지운 님 설명: "Bt기수는 Bailamos tango 의 기수를 말하는거야".
- 신청 페이지 신청구분 선택지 표시 문구에 풀이 추가: 한국어 "B.T 기수 신청 (Bailamos Tango 기수 수강생)", 재수강도 같은 풀이. 영어·중국어·일본어·스페인어 화면도 같은 뜻으로 (`lib/i18n.js`, `lib/en.js` batchTerm·batchRetake).
- 화면 표시 문구만 바꿈. 신청구분 저장값("B.T 기수 신청" 등)과 시트 기록 문자열은 그대로다. 인텐시브 수업료 안내의 같은 라벨에도 풀이가 함께 보인다.

### 2026-12-20 14:3x KST · Sisi (Muse, 정규수업 기수 표기)

- 지운 님 지시: 달력부터 모든 수업 제목에 해당 기수를 "(N기 과정)"으로 넣고, 기수와 상관없이 신청 가능하다고 설명. 기수는 초중급 3기, 현재 진행 중 중급 2기, 중상급 2기, 상급 1기. 특강·인텐시브(시즌10)·대회 준비반은 제외.
- 달력: `lib/calendar.js` cycle마다 cohort 값을 붙이고(현재 기수부터 순차: 중급 2→6, 초중급 3→6, 중상급 1→5, 상급 1→5), `components/ScheduleCalendar.js`가 이름 뒤에 "(N기 과정)"을 붙인다(5개 언어). 초급은 기존 "초급 정규반(4기)" 표기 유지.
- 홈 모집중·정규수업 카드·상세·신청서 과정 선택지: `lib/curriculum.js`·`lib/i18n.js` 수업 이름에 기수 추가(예: "초중급 (3기 과정)(Pre-Intermedio)"). 신청서 표시만 바뀌고 시트 저장값(option 문자열)은 그대로다.
- 로드맵(ttNames)·주간 일정(weekTitles) 이름에도 기수 추가(5개 언어).
- 정규수업 섹션 설명(coursesLead, 5개 언어)에 "기수는 수업이 이어져 온 흐름을 표시한 거예요. 기수와 상관없이, 지금 실력에 맞는 수업이면 누구나 신청할 수 있어요." 추가.
- 팝업·가격·특강 제목은 건드리지 않음.

### 2026-12-20 14:4x KST · Sisi (Muse, 중상급 기수 기준 정정 확인)

- 지운 님 정정: "지금 개강할 수업이 2기과정 그 이전수업이 1기 과정".
- 확인 결과 달력 `lib/calendar.js` 중상급은 이미 그 기준이었다: 이전 수업(2026-11-01~) cohort 1, 2027-01-03 개강 cohort 2, 이후 3·4·5기 순. 기준 주석을 달력 코드에 추가해 다시 어긋나지 않게 했다.
- 홈 모집중·정규수업·신청서 표기도 "중상급 (2기 과정)"으로 확인 (`lib/curriculum.js`, `lib/i18n.js`). 코드 표기 변경은 없음.
- 다른 수업 확인만 함: 초중급 2027-01-09 개강 3기, 중급 현재 진행 중(2026-11-02~) 2기, 상급 2027-01-07 개강 1기 — 모두 "지금 개강할/진행 중 수업" 기준과 일치해 건드리지 않음.

### 2026-12-20 14:4x KST · Sisi (Muse, 중상급·상급 기수 표기 제거)

- 지운 님 지시: "중상급과 상급은 과정을 빼자" → 정정 "아니 기수도". 중상급·상급은 기수 표기 자체를 빼고, 초중급 (3기 과정)·중급 (2기 과정)·초급 4기는 그대로 둔다.
- 달력: `components/ScheduleCalendar.js`에서 중상급·상급 일정 제목에 기수 괄호를 붙이지 않는다. 주차 표시는 유지. 달력 데이터의 cohort 값 자체는 그대로다.
- 홈 모집중·정규수업 카드·상세·신청서 선택지 표시·로드맵·주간 일정: `lib/curriculum.js`, `lib/i18n.js`, `lib/en.js`에서 중상급·상급 이름의 기수 표기를 제거(5개 언어).
- 신청서 시트 저장값(option 문자열)은 바꾸지 않았다.

- 이어서 정규수업 안내(coursesLead, 5개 언어)에 지운 님이 고른 설명 추가: "중상급부터는 커리큘럼이 여러 갈래라 한 기수 과정으로 딱 나누지 않아요. 기수 표시 없이, 지금 실력과 배우고 싶은 주제에 맞으면 신청할 수 있어요."

### 2026-12-20 14:4x KST · Sisi (Muse, 기초 특강 보라 알약 복구)

- 지운 님 지시: "기초 특강들에 아래있던 보라색 알약이 없어졌어 복구 시켜줘".
- 원인: PR #12 이름 변경(887e840, Rename the Pivot Basics and Sacada Basics workshops)에서 '초중급 트레이닝 특강(Axis, Pivot, Ocho)' → '피봇 기초 특강', '중급 트레이닝 특강(Sacada, Ocho, Giro Steps)' → '사까다 기초 특강'으로 바꾸며 괄호 안 보라 알약 문구가 빠졌다. 걷기 기초 특강(Walking, Dissociation, Frame)은 그대로였다.
- 복구: '피봇 기초 특강(Axis, Pivot, Ocho)', '사까다 기초 특강(Sacada, Ocho, Giro Steps)'로 원래 알약 문구를 되돌렸다(`lib/curriculum.js`, `lib/i18n.js` 이름 5개 언어). 다른 배지·팝업은 건드리지 않았다.


### 2026-12-20 14:48 KST · Sisi (Muse, 신청서 설명 1단계 문구)

- 지운 님 지시: 신청서 설명 1을 "수업 제목 박스를 누르면 원하시는 다른 수업과 함께(복수) 신청 가능해요. 예외의 수업도 있어요" 취지로 교체.
- `components/ApplyForm.js` 수업 신청 순서 1단계(한국어·영어)를 위 문구로 바꾸고, 예외 수업(중상급·인텐시브반·커플신청만 가능 수업은 별도 신청) 정보를 유지했다. 2단계 유입경로 안내와 3단계는 건드리지 않았다.
- 아래 복수신청 안내(applyMultiNote, 5개 언어)는 중복을 줄여 예외 안내만 남겼다.

### 2026-12-20 15:00 KST · Sisi (Muse, 신청서 유입경로 문구)

- 지운 님 지시: 신청서 페이지 신청하기 아래 유입경로 문구를 눌러주고 싶은 문구로 바꾸고 살짝 강조 이모티콘도 달기. 고른 문구: "👉 어디서 보고 오셨나요? 눌러 주시면 큰 도움이 돼요 💜".
- 기존 문구 "수업 정보는 어디에서 알게 되셨나요?"(`lib/i18n.js` applySource)를 위 문구로 교체. 영어·중국어·일본어·스페인어 화면도 같은 뜻으로 맞추고 이모티콘 유지(`lib/en.js`, `lib/i18n.js`).
- 유입경로 선택지 18개와 선택 항목 상태, 신청 순서 2단계 안내는 그대로 둠.

### 2026-12-20 15:50 KST · Sisi (Muse, 홈페이지 미션 1·2)

- 지운 님 지시: "미션 1,2 다 진행해봐" (준비안 workspace/proactivity/homepage-mission-1-2-2026-12-20/mission-1-2.md).
- 미션 1: 초급 상세 제목 바로 아래 상단 정보 박스 추가(`components/CourseDetail.js`, 한국어·다음 기수 화면만). "🌹 땅고 처음이라면 초급 4기부터 / 2027년 1월 30일 토요일 18:10 개강 · 매주 토요일 18:10–19:10 · 8주 · 수강료 10만원 / 혼자 와도 괜찮아요…" + [초급 4기 신청하기] 버튼, 휴강일(2/6·3/13·4/3)과 마지막 수업 4/10은 작은 글씨로 분리.
- 미션 1 메타: 초급 상세 메타 설명을 준비안 문구로 교체하고, 레이아웃 공통 문구가 남던 openGraph·twitter 설명도 페이지별 설명으로 맞춤(`app/classes/[id]/page.js`, 전 과정 공통 적용).
- 미션 2: 신청 과정 미리 선택은 이미 구현·라이브 동작 중임을 확인했다. 홈 모집중·수업 카드·달력·수업 상세 신청 버튼이 모두 `/apply?course=<id>`(lib/apply.js applyHref)로 연결되고, 신청서(`components/ApplyForm.js`)가 그 과정을 미리 골라 수업료까지 보여 준다. 초급·초중급 라이브에서 선택 상태 확인. 이번에 추가한 초급 정보 박스 버튼도 같은 연결을 쓴다.
- 복수 신청과 예외 규칙(중상급·인텐시브·커플신청만 가능 수업 별도), 시트 저장값은 건드리지 않았다. 실제 신청 제출 테스트는 하지 않았다. 팝업·가격·기수 표기도 건드리지 않았다.

### 2026-12-20 16:01 KST · Sisi (Muse, 신청서 유입경로 필수·4개로 축소)

- 지운 님 지시: 유입경로 글은 원래대로 "수업 정보는 어디에서 알게 되셨나요?", 필수로 변경, 선택지는 우선순위 3가지 + 기타(주관식) 4개만.
- 고른 3가지: 인스타그램(비팔로워 도달·프로필 방문이 가장 큼), 네이버 블로그·검색(검색 유입), 지인 추천(소개 유입). 유튜브·페이스북 등은 기타에 직접 적는다.
- `lib/apply.js` applySources를 4개로 축소, `components/ApplyForm.js` 필수 표시·라디오 required·제출 검증과 신청 순서 2단계 안내 수정, `app/api/apply/route.js` 서버에서도 유입경로 없으면 접수 거부. 기타 주관식은 기존처럼 "기타: 입력내용"으로 시트에 저장.
- 5개 언어 applySource 문구와 네이버 블로그·검색 라벨 맞춤(`lib/i18n.js`, `lib/en.js`). 실제 신청 제출 테스트는 하지 않았다.
- 추가 지시: 초급 상세 상단 정보 박스와 기수자 특별혜택에 "초급 수업 무제한 재수강" 문구 추가(5개 언어 혜택 문구 포함). 조건은 임의로 만들지 않았다.

### 2026-12-20 16:05 · Sisi (초급 무제한 재수강 문구)

- 사용자 승인 문구로 초급 상세 상단 정보 박스 설명 교체: "중간에 쉬어도 괜찮아요. 초급 수업은 무제한 재수강이라, 다시 오시면 돼요."
- 기수자 특별혜택 목록의 짧은 항목 "초급 수업 무제한 재수강"(5개 언어)은 그대로 둠. 정보 박스는 한국어 화면 전용이라 다른 언어 문구 없음.
- main 커밋 049bf1d, push 완료.

### 2026-12-20 16:21 · Sisi (히어로 버튼 아래 작은 글씨)

- 사용자 승인: 홈 히어로 버튼 "땅고 처음이라면 · 초급 4기 보기 · 1/30 개강"은 그대로 두고, 바로 아래 작은 글씨 "8주 10만원 · 혼자 와도 괜찮아요 · 무제한 재수강" 추가(`components/HomePage.js`, `app/globals.css` `.hero-beginner-sub`).
- 5개 언어 같은 뜻으로 맞춤. 히어로에 같은 안내 중복 없음.

### 2026-12-20 16:31 · Sisi (무제한 재수강 강조)

- 지운 님 지시: "무제한 재수강 강조해줘".
- 홈 히어로 버튼 아래 작은 글씨의 마지막 항목(5개 언어: 무제한 재수강/Unlimited retakes/无限重修/無制限で再受講可/Repetición ilimitada)을 보라 알약 배지(`.retake-highlight`, 배경 #70488a·흰 굵은 글씨)로 강조(`components/HomePage.js`, `app/globals.css`).
- 초급 상세 상단 정보 박스 문장의 "무제한 재수강"에도 같은 알약 강조 적용(`components/CourseDetail.js`). 정보 박스는 한국어 화면 전용이라 다른 언어 문구는 없음.

### 2026-12-20 16:36 · Sisi (초급 20% 할인 문구 명확화)

- 지운 님 설명: 초급 상세 하단 20% 할인은 초급 재수강 할인이 아니라 이후 수업에 대한 혜택이며, 무제한 재수강과 별개다.
- 기존 문구는 "초급이후 모든 수업 10%할인"과 "재수강 20%할인(1년안에 재수강시)" 두 줄이었다. 10% 혜택을 임의로 없애거나 20%로 바꾸지 않고, "초급 신청 시 이후 모든 수업 10% 할인 / 이후 수업 재수강 20% 할인 (1년 안에 재수강 시) / 초급 수업은 무제한 재수강 (별도 혜택)"으로 구분해 고쳤다(`lib/curriculum.js`, `lib/i18n.js` 5개 언어).
- 다른 수업 상세에는 같은 기수자 특별혜택 문구가 없었다.

### 2026-12-20 16:38 · Sisi (홈 순서 재배치)

- 지운 님 승인 순서: 첫 화면(히어로) → 개강 수업 → 달력 → 행사 → 블로그.
- 기존: 히어로 → 행사 공지(EventAnnouncement) → 개강 수업(OpenNotice) → 달력 → 테크트리 → 정규수업 → 특강 → 강사 → 소셜 → 블로그.
- 행사 공지를 달력 아래로 옮겼다(`components/HomePage.js`). 섹션 내용은 바꾸지 않았고 팝업은 건드리지 않았다.
- 변경 후: 히어로 → 개강 수업 → 달력 → 행사 공지 → 테크트리 → 정규수업 → 특강 → 강사 → 소셜 → 블로그.

### 2026-12-20 16:40 · Sisi (초급 할인 정책 문구 확정)

- 지운 님 설명: 초급 이후 모든 수업 10% 할인은 고정. 같은 수업을 1년 안에 재수강하면 10% 추가 보너스로 20% 할인, 1년이 지나면 다시 1회는 10% 할인. 예: 초급 이후 초중급 신청 10%, 다음 초중급 한 번 더 수강하면 20%(1년 이내).
- 초급 상세 기수자 특별혜택 문구를 "초급 이후 모든 수업 10% 할인!! / 같은 수업을 1년 안에 재수강하면 20% 할인!! (1년이 지나면 다시 10% 할인) / 초급 수업은 무제한 재수강"으로 고쳤다(`lib/curriculum.js`, `lib/i18n.js` 5개 언어).
- 신청서 금액 확인만 했다: `lib/apply.js` applyPrices는 기수(cohort)=일반 10% 할인 금액, 재수강(retake)=20% 할인 금액으로 정책 금액과 일치한다. 1년 이내 여부는 신청구분 선택으로 사람이 고르는 구조라 날짜 자동 판정은 없다. 계산 로직은 바꾸지 않았다.

### 2026-12-20 16:47 · Sisi (남은 미션 1~7 진행)

- 1 홈 초급 사회적 증거: 개강 수업 아래에 초급 3기 8주차 종강 글(2026-12-06, 실제 사진·개근상 네 분) 카드 블록 추가, 한국어 화면만(`components/HomePage.js`).
- 2 FAQ: 첫 질문으로 초급 4기 개강일(2027-01-30 토 18:10)과 신청 링크(/apply?course=beginner) 추가(`lib/about.js`, `components/AboutTango.js` 링크 렌더).
- 3 초급 상세 메타: 코드에서 페이지별 설명·openGraph·twitter 확정 확인(`app/classes/[id]/page.js`). 라이브 텍스트 조회는 캐시(07:34 UTC 크롤)라 공통 설명으로 보임, 배포 후 재확인 필요.
- 4 강사 이력: 프로필을 열지 않아도 요약 이력이 보이게 했다(`components/TeacherPair.js`). 상세 이력은 기존 실제 자료 그대로.
- 5 옛 소개글 해시태그: 공통 태그(`lib/blog.js` blogTags)에 옛 기수 태그 없음 확인, 변경 없음.
- 6 달력 1월: 데이터에 1/3 중상급·1/4 사까다·1/7 상급·대회·1/9 초중급/걷기·1/30 초급 확인(`lib/calendar.js`). 라이브 달력 넘김은 텍스트 조회로 확인 못 함.
- 7 전환 측정: GA 이벤트 코드 확인(apply_click·generate_lead 등). GA 키 이벤트 지정은 계정 설정이라 코드로 못 함, 보고서에 남김.
- 팝업·가격·기수 표기·할인 정책은 건드리지 않았고 실제 신청 제출 테스트는 하지 않았다.

### 2026-12-20 19:42 · Sisi (모든 페이지 링크 공유 미리보기 페이지별 설정)

- 지운 님 승인: 모든 페이지 링크 공유 미리보기(제목·설명·사진)를 그 페이지에 맞게 설정.
- `lib/shareMeta.js` 신설: `shareMetadata()` 헬퍼가 title·description·canonical·openGraph·twitter를 한 틀로 채운다. 레이아웃 공통 카드가 남지 않게 각 페이지가 자기 값을 전부 채운다.
- 적용: 홈(초급 4기 개강·8주 10만원·무제한 재수강), 신청, 수업 상세 전 과정, 쁘락띠까, 인무땅·인무땅 갤러리, 블로그 목록·글(cover 사진, article), 강사 목록·상세(요약 이력·사진), 아르헨티나 탱고 소개, 명랑만화 목록·회차(cover 사진, article). 관리자 페이지는 공유 대상이 아니라 robots noindex만 추가.
- 수업 상세 설명은 달력 기준 현재/다음 기수(`resolveCourse`)에서 개강일·요일·시간·기간을, 수강료는 `lib/apply.js` applyPrices(일반 금액, "00만원" 자리표시자는 제외)에서 만든다. 초급은 무제한 재수강 포함. 공유 사진은 과정 사진(course.image), 없으면 기본 og-wordmark.
- 사실을 지어내지 않았다. 개강일 없는 과정(개인레슨·발스 등)은 있는 정보만 쓴다.

### 2026-12-20 19:57 · Sisi (홈 길이 다듬기)

- 지운 님 승인: 홈 정규수업·특강 목록을 다 펼치지 말고 개강 수업만 보이고 나머지는 "전체 수업 보기"로 넘기기.
- 개강 수업(OpenNotice) 섹션은 그대로 두고, 정규수업·특강 카드 목록(CourseList)을 접는 상자(details/summary, 기존 .apply-map 스타일 재사용)로 감쌌다(`components/HomePage.js` CatalogFold). 접힌 상태에서는 "전체 수업 보기 (N)"·"전체 특강 보기 (N)" 한 줄만 보이고, 누르면 전체 목록이 펼쳐진다. 5개 언어 라벨.
- 섹션 순서(히어로→개강 수업→달력→행사→블로그)와 팝업은 건드리지 않았다.

### 2026-12-20 20:13 · SISI (강사 소개 명함 카드)
- 강사 소개 두 카드를 명함처럼 꾸몄다: 작은 동그란 사진, 이름·요약, Facebook 버튼, 지운은 카카오톡(Toro0423) 버튼 추가. 엘리 카톡은 확인 안 돼 넣지 않았다.
- 버튼 외 카드 아무 곳이나 누르면 마스터 이력이 열리고, 안내 문구는 "명함을 누르면 마스터 이력이 보입니다"로 5개 언어 맞췄다. 기존 이력 내용은 그대로 접혀 열린다.

### 2026-12-20 20:28 · Sisi (강사 명함 카드 콤팩트·색감 다듬기)
- 지운 님 지시: 강사 소개 카드를 좀 더 이쁘게, 배열 콤팩트하게, 색깔 넣기. 엘리 카톡은 안 넣어도 되고, 지운 카톡 버튼에 "카톡 문의" 문구.
- 두 카드를 나란히 2열로 배치하고(모바일에서도 2열 유지, 간격·사진·글자 축소), 보라 그라데이션 배경·상단 보라 띠·사진 보라 테두리를 넣었다(`app/globals.css`). 이력이 열리면 전체 폭으로 펼쳐진다.
- 버튼 색: Facebook 파랑 계열, 카톡 노랑. 지운 카톡 버튼 문구는 한국어에서 "카톡 문의"(`components/TeacherPair.js`). 사진·버튼·이력 열림 기능은 그대로다.

### 2026-12-20 20:49 · Sisi (강사 명함 카드 레이아웃 깨짐 수정)
- 지운 님 확인: 이름이 한 글자씩 세로로 쌓이고 첫문장이 좁은 열에서 잘리는 실제 화면 문제. 예시 느낌 승인: 흰 카드 왼쪽 보라 띠, 왼쪽 동그란 사진, 오른쪽 이름 크게 한 줄 + 영문 작게, 아래 첫문장 전부, 맨 아래 페이스북 버튼과 지운만 카톡 문의 나란히.
- 원인: 모바일 `.lesson-card:not(.open)` 그리드(1fr auto)가 명함 카드 자식들을 좁은 열에 눌러 넣음. 인라인 style jsx 임시 스타일도 제거.
- 수정: `app/globals.css` 명함 카드 전용 스타일로 교체(위아래 1열, 흰 배경·왼쪽 보라 띠, 이름 nowrap, 첫문장 전체 폭, 버튼 나란히), `components/TeacherPair.js` 구조 정리. 카드 눌러 이력 열림·카드 위 안내 문구·엘리 카톡 없음은 그대로.
### 2026-12-20 20:58 · SISI (강사 명함 카드 세로폭·배열 조정)
- 지운 님 지시: 명함 전체 세로폭을 3분의 2 정도로 줄이고, 사진은 왼쪽 상단으로 옮겨 약간 키우며, 이름은 "엘리 • Elly"·"지운 • El Torito"만 가로로, 그 아래 프로필 첫 문장. 이름+첫 문장(2~3줄)은 사진 세로폭보다 약간 작게. 아래쪽 오른쪽에 붙여 페북 로고 박스, 지운 명함은 페북 왼쪽에 카톡 문의 박스 추가.
- 수정: `components/TeacherPair.js`에서 영문 키커 줄을 없애고 이름을 한 줄로 합쳤으며 첫 문장을 사진 오른쪽 이름 아래로 옮기고 버튼 순서를 카톡→페북(페북이 맨 오른쪽)으로 바꿨다. `app/globals.css`에서 사진 84→92px(모바일 68→80px), 상단 여백 축소·왼쪽 상단 정렬, 버튼 행 오른쪽 정렬·여백 축소로 카드 높이를 줄였다.
- 카드 눌러 이력 열림, 카드 위 안내 문구, 엘리 카톡 없음은 그대로다.

### 2026-12-20 21:09 · SISI (강사 명함 카드 사진 위치 통일·색상·버튼 조정)
- 지운 님 지시: 사진 위치를 두 명함 모두 엘리 카드 기준으로 동일하게 통일하고, 지운 이름 아래는 "2006년 입문." / "부에노스 아이레스에서 3년간 유학" 두 줄로 맞춘다. 페이스북 버튼은 오른쪽 하단에 붙이고 크기를 조금 줄이되 글자가 알약에 더 차게 키우며, 그에 맞게 명함 세로폭을 줄인다. 명함마다 다른 색을 연하게 입히고, 지운 명함은 페이스북 왼쪽에 카톡 문의.
- 수정: `components/TeacherPair.js`에 강사별 카드 클래스와 지운 한국어 두 줄 문구를 넣었다. `app/globals.css`에서 상단 영역 높이를 고정해 사진 위치·크기를 두 카드 동일하게 하고, 버튼을 오른쪽 하단 절대 배치로 붙여 카드 최소 높이를 줄였다. 엘리는 연보라, 지운은 연한 살구색 배경이다.
- 카드 눌러 이력 열림, 카드 위 안내 문구, 엘리 카톡 없음은 그대로다.

### 2026-12-20 21:15 · SISI (강사 명함 버튼 높이 통일·문장 가려짐 수정)
- 지운 님 지시: 두 명함 통일성 있게 수정, 엘리 명함 페이스북 알약 조금만 더 아래로. 실제 화면에서 두 번째 문장이 버튼 알약에 부분적으로 가려지고 버튼 높이가 완전히 같지 않음.
- 수정: `app/globals.css`에서 카드 최소 높이를 늘려(데스크톱 132→150px, 모바일 118→136px) 문장 두 번째 줄 아래 버튼 공간을 확보하고, 버튼 행·알약 높이를 28px로 고정해 두 카드 버튼 높이를 완전히 같게 했다. 버튼 아래 위치도 두 카드 동일하게 낮췄다(데스크톱 bottom 10px, 모바일 9px).
- 사진 위치, 이름, 색상, 카톡 문의(지운만), 카드 눌러 이력 열림은 그대로다.

### 2026-12-20 21:31 · SISI (강사 명함 배경 색상)
- 지운 님 승인: 명함 배경까지 엘리 연보라·지운 연살구로 입힌다. 기존 그라데이션이 흰색으로 빠져 테두리만 색이 보였음.
- 수정: `app/globals.css`에서 두 명함 배경 그라데이션 전체를 연보라(#e9defc~#e6d9fb)·연살구(#ffe0cc~#ffdbc2)로 바꿨다. 배열·버튼·문장은 건드리지 않았다.

### 2026-12-20 21:32 · SISI (강사 명함 겹침 정렬 고정)
- 지운 님 지적: 두 명함을 겹치면 사진 위치가 같아야 하는데 지운 명함이 오른쪽으로 들어가 있다. 실제 화면 측정: 지운 사진이 엘리보다 약 15px 오른쪽·약 7px 작고, 이름·문장 약 20px 오른쪽·8px 아래, 카드 높이 약 10px 더 김.
- 수정: `app/globals.css`에서 두 카드 모두 카드 기준 절대 좌표로 사진·이름·문장·버튼 위치와 카드 높이를 고정해 내용 길이와 `.lesson-card` 패딩에 흔들리지 않게 했다. 배경색(엘리 연보라·지운 연살구), 카톡 문의(지운만), 카드 눌러 이력 열림은 그대로다.

- 2026-12-20 지운 프로필 입문년도 2007년→2006년 통일 (lib/teachers.js 요약·이력, lib/i18n.js 5개 언어 요약·이력). 명함 두 줄 문구와 통일.

### 2026-12-20 21:49 · SISI (수업 알약 영어 교체·전체 보기 박스 색상)
- 지운 님 지시: 수업 상세 상단 보라색 알약이 아직 스페인어라 영어로 교체. "전체 수업 보기/전체 특강 보기"를 "정규 수업 전체 보기/특강 수업 전체 보기"로 바꾸고, 흰 바탕이라 지나치게 되는 박스에 눈에 띄는 색을 입힌다.
- 스페인어 알약 위치: 정규수업 이름 뒤 괄호가 `components/CourseName.js`에서 보라 알약으로 떨어지는 구조. `lib/curriculum.js`와 `lib/i18n.js`(한국어·중국어·일본어 이름, 영어 이름은 중복이라 알약 제거, 스페인어판은 유지)에서 Principiante→Beginner, Pre-Intermedio→Pre-Intermediate, Intermedio→Intermediate, Intermedio Avanzado→Upper-Intermediate, Avanzado→Advanced, Intensivo→Intensive로 교체.
- `components/HomePage.js` 전체 보기 라벨 교체(영어판도 regular/workshop classes로), 접는 박스에 `catalog-fold` 클래스 추가. `app/globals.css`에서 보라 그라데이션 배경·흰 굵은 글자·그림자로 눈에 띄게 했다. 펼친 목록 배경은 기존 흰색 유지.

### 2026-12-20 21:53 · SISI (강사 명함 배경 흰색 덮임 수정)
- 라이브에서 명함 배경이 흰색이고 연보라·연살구는 사진 테두리에만 보였다. 원인은 뒤쪽 `.lesson-card { background: #fff }`가 같은 우선순위로 앞쪽 `.name-card-elly`/`.name-card-jiwoon` 배경을 덮은 것.
- 수정: `app/globals.css`에서 두 명함 배경 선택자를 `.pair-list .lesson-card.name-card-elly`/`.pair-list .lesson-card.name-card-jiwoon`으로 높여 엘리 연보라·지운 연살구 배경이 실제로 보이게 했다. 배열·버튼·문장은 건드리지 않았다.

### 2026-12-20 21:59 · SISI (홈 전체 보기 박스 색 조정)

- 지운 님 피드백: 명함 배경은 잘 들어갔고, 수업 전체보기 박스가 보라색으로 너무 튄다.
- `app/globals.css` `.catalog-fold`를 진한 보라 그라데이션·흰 글자·그림자에서 연한 라벤더 배경(#f4eef9)·보라 글자(#5d3a75)·연보라 테두리(#cdb9e2)로 차분하게 조정. 펼친 상태 제목줄도 같은 연한 배경.
- 다른 건 건드리지 않음.

### 2026-12-20 22:15 · SISI (모바일 SOCIAL 쁘락띠까 제목 겹침 수정)

- 모바일 화면에서 SOCIAL 구간 "BAILAMOS 쁘락띠까" 제목 오른쪽 끝 글자가 옆 "패키지 안내" 버튼에 가려져 잘렸다. 원인은 `.gather-title h3`의 `white-space: nowrap`과 줄어드는 flex 너비 때문에 제목 글자가 버튼 아래로 들어간 것.
- 수정: `app/globals.css` 좁은 컨테이너(460px 이하)에서 쁘락띠까 카드 제목만 26px→20px로 줄이고 줄바꿈을 허용했으며, 패키지 안내 버튼은 줄어들지 않게 고정했다. 다른 건 건드리지 않음.

### 2026-12-20 22:56 · SISI (수업 상세 정보표 통일·주차당 수강료)
- 지운 님 지시: 모든 수업 상세 페이지에 요일·시간, 기간, 수강료, 수강 대상, 장소를 통일하고, 수강료는 주차당 자동으로 계산해서 표기한다.
- 수정: `components/CourseDetail.js` 정보표 순서를 개강일 → 요일·시간 → 기간 → 수강료 → 수강 대상 → 장소로 통일. 장소가 비어 있던 과정은 홍대·연남동 스튜디오 엘리로 채우고, 요일·시간이 감춰진 준비중 특강은 기존 scheduleLabel 문구를 보여 준다.
- 수강료는 신청서와 같은 `lib/apply.js` applyPrices 일반 금액을 읽어 전체 금액과 주차당 금액(전체 ÷ 기간 주차 수, 기간 표기와 같은 기준)을 함께 표기한다. 금액이 '00만원'인 과정(상급 뮤직·밀롱가·발스 특강)은 지어내지 않고 '추후 공지'. 개인레슨은 1회 15만원부터(함께 25만원), 쁘락띠까 패키지 금액은 나누지 않는다. 신청 버튼은 그대로다.
### 2026-12-20 23:00 · SISI (수업 상세 수강료 총 금액만 노출)
- 지운 님 지시: 주 얼마는 빼고 총 금액만 노출한다.
- 수정: `components/CourseDetail.js` 주차당 금액 계산·표기를 제거하고 정보표 통일은 유지했다.

### 2026-12-20 23:03 · SISI (FAQ 가격·결석·환불 추가)
- 지운 님 승인: FAQ에 가격·결석·환불을 추가한다.
- 수정: `lib/about.js` FAQ 5개 언어(ko/en/zh/ja/es)에 같은 뜻으로 세 항목 추가. 가격: 초급 8주 10만원, 무제한 재수강. 결석: 결석해도 괜찮고 초급은 무제한 재수강이라 다음 기수에 다시 오면 된다. 환불: 수업 전까지 전액, 수업 시작 후는 문의.

- 2026-12-20 23:07 신청서 개인정보 동의 문구 축소: 본문·동의 글자 작게, 앞에 작은 체크박스. 동의해야 제출 유지. 유입경로 기타 내용 필수 기존 코드 확인.

- 2026-12-20 23:49 신청서 개인정보 동의 체크 줄을 설명글 바로 다음 줄처럼 붙임: 동의 fieldset gap 0, 설명글 아래 여백 제거, 체크 줄 lineHeight 맞춤. 기능 유지.

- 2026-12-20 23:55 지운 님 지시: 모든 수업 상세 커리큘럼 아래에 신청 버튼 반복 배치. 상단 Inquire 재사용이라 같은 신청 링크(과정 미리 선택)·준비중/마감 잠금·개인레슨 문의 상태 유지, GA location=course_detail_bottom.

### 2026-12-21 00:04 · SISI (인무땅 상세 다음 DJ 채우기)
- 지운 님 지시: 인무땅 상세 페이지는 매주 넘어가면 업데이트하면 되고, 지금 2주가 비어 있다. DJ 일정: 12/23 Nathalie Cheng, 12/30 반아(1시 연장), 1/13 곤즈, 1/20 범이, 1/27 하군, 2/10 유, 2/17 낙, 2/24 민, 3/10 프, 3/17 디, 3/24 베, 3/31 반. 첫주는 쉰다.
- 수정: `components/InmuDetail.js` DJ 일정에 2027-03-31까지 전체를 넣어, '다음 인무땅' 4주 중 비어 있던 1/13 곤즈·1/20 범이가 채워지고 주가 넘어가면 지난 날짜는 자동으로 빠지며 다음 DJ가 이어진다. 12월 네 명은 언어별 `inmuDjNames` 표기 유지, 그 뒤는 받은 원문 표기 그대로 쓴다.

### 2026-12-21 01:11 · SISI
특강 신청서 신청구분에서 기수자·재수강·일반 버튼을 없애고 '특강 신청'과 일일수강만 남겼다(지운 님 지시). 설명란에 "특강은 기수할인이 적용되지 않습니다" 안내 추가, 5개 언어. 대상 특강: walk·ocho·special-intermediate·giro·special-advanced·milonga·vals. 다른 수업 신청구분은 그대로. 실제 신청 제출 테스트 안 함.

### 2026-12-21 14:17 · SISI (신청서 유입경로 박스·신청 버튼 위치)
- 지운 님 지시: 수업 신청서 페이지 유입경로 박스를 기타 박스 기준으로 줄여서 맞추고, 신청하기 버튼을 유입경로 다음으로 옮긴다. 전체 다.
- 수정: `app/globals.css` 유입경로 칩 4개를 한 줄 높이(min-height 44px, padding 8px)로 줄이고 같은 크기로 맞춤. 데스크톱 4열, 모바일 2열 2줄(기존 3열이라 첫 줄만 높고 기타만 아래 떨어져 있었음). 기타 직접 입력칸도 높이 44px에 위 여백 8px.
- 수정: `components/ApplyForm.js` 신청하기 버튼(오류·마감 안내 포함)을 개인정보 동의 다음에서 유입경로 바로 다음으로 이동. 하고 싶은말은 버튼 아래 그대로. 상단 안내 문구의 "신청 버튼 아래 유입경로" 표현도 한국어·영어 모두 제거. 모든 수업·언어 공통 신청서에 적용.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 00:08 · SISI (신청서 장바구니형, 초중급만 먼저)
- 지운 님 지시: 신청서 수업제목 드롭 박스를 장바구니 형태로, 여러 수업 넣으면 뭐 넣었는지 확인하고 가격 설명까지 나오게. 초중급 수업페이지 하나만 먼저 바꿔 본다.
- 수정: `components/ApplyForm.js` 초중급(beginner-intermediate) 페이지에서 들어온 신청서에만 장바구니 적용. 드롭 박스 문구는 "수업 더 담기 (N개 담김)", 아래에 담은 수업 목록(수업명·개강/요일시간·신청구분 가격 설명·금액·빼기 ×)과 합계 표시. 기본 과정을 빼면 다음 수업이 기본으로 올라오고 하나만 있으면 선택이 비워진다. 다른 수업 신청서는 기존 화면 그대로.
- 수정: `app/globals.css` 장바구니 목록 스타일 추가. 제출 데이터·시트·GA 변경 없음.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 00:19 · SISI (초중급 신청서 장바구니형 되돌리기)
- 지운 님 지시: 장바구니형은 별로인 것 같으니 원래대로.
- 수정: `components/ApplyForm.js`·`app/globals.css`를 장바구니 적용 전(유입경로 박스 크기 맞춤·신청하기 버튼 유입경로 다음 이동은 유지)으로 되돌림. 초중급 신청서도 다른 수업과 같은 기존 화면.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 00:25 · SISI (중상급 복수신청 + 쁘락띠까 패키지 선택)
- 지운 님 지시: 중상급 수업을 복수 수업으로 선택할 수 있게 하고, 달려있는 쁘락띠까 패키지 선택 여부를 결정할 수 있게 적용.
- 수정: `lib/apply.js` 복수신청 제외에서 중상급 해제(인텐시브·커플 전용만 별도 신청 유지).
- 수정: `components/ApplyForm.js` 중상급이 기본·추가 과정 어느 쪽이어도 쁘락띠까 패키지 체크박스로 선택 여부 결정 가능. 추가 과정 중상급이면 그 줄 아래에 체크박스가 붙고 금액·합계에 패키지(5만6천원, 커플이면 두 배)가 더해진다. 기본 과정 중상급 일일수강이면 패키지 없음. 신청 순서·복수신청 안내 문구에서 중상급 예외 제거(5개 언어, `lib/i18n.js`·`lib/en.js`).
- 수정: `app/api/apply/route.js` 복수신청 시 패키지를 강제로 끄던 조건 제거. 패키지 표시(`package`·신청구분 `+ 쁘락`)는 중상급 줄에만 붙는 기존 분류 방식 유지, 합계는 서버에서 다시 계산.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 00:33 · SISI (쁘락패키지 문구 변경)
- 지운 님 지시: 쁘락패키지 문구를 '중상급전용 쁘락패키지 추가'로 하자.
- 수정: 신청서 쁘락띠까 패키지 체크박스 문구(`applyPackageAdd`)를 한국어 '중상급전용 쁘락패키지 추가'로 바꾸고, 영어·중국어·일본어·스페인어도 같은 뜻으로 맞춤(`lib/i18n.js`·`lib/en.js`). 시트에 적히는 값·금액·분류는 그대로.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 00:36 · SISI (쁘락패키지 드롭박스 하위 줄 선택)
- 지운 님 지시: 드롭박스에서 중상급 수업 바로 아래 댓글처럼 선택할 수 있게 적용.
- 수정: `components/ApplyForm.js` 수업 드롭박스 중상급 줄 바로 아래 들여쓴 하위 줄로 '중상급전용 쁘락패키지 추가' 체크박스 이동. 패키지 줄을 누르면 중상급까지 함께 골라지고, 중상급을 빼면 패키지도 꺼진다. 기본 과정 중상급 일일수강이면 '일일수강은 패키지 불가'로 잠긴다. 목록을 닫아도 박스에 '+ 쁘락띠까 패키지'로 표시된다. 신청구분 아래·추가 과정 줄 아래 기존 패키지 체크박스는 제거.
- 수정: `app/globals.css` 하위 줄 스타일, `lib/i18n.js`·`lib/en.js` 일일수강 패키지 불가 문구 5개 언어. 시트 값·금액·분류는 그대로.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 01:20 · SISI (신청서 수업 시간 옆 전체 주차·가격)
- 지운 님 지시: 모든 신청서 페이지 수업 시간 옆에 해당 수업 전체 주차와 수업 가격을 표기한다.
- 수정: `components/ApplyForm.js` 미리보기 카드 수업 시간 줄 뒤에 전체 주차·일반 금액을 붙였다. 주차는 상세와 같은 기준(duration·weeks·groups·sessions), 가격은 applyPrices 일반 금액, 금액 미정(00만원)은 추후 공지. 쁘락띠까는 패키지 금액. 5개 언어 표기.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 01:43 · SISI (신청서 주차 표기·복수신청 설명 문구)
- 지운 님 지시: 수업 시간 옆 표기는 '전체' 빼고 그냥 '8주 얼마' 형태. 드롭박스 바로 위에 복수신청 설명 문구를 넣고 복수신청은 강조.
- 수정: `components/ApplyForm.js` 주차 라벨에서 '전체' 제거(5개 언어). 드롭박스 위 안내(`applyMultiNote`)를 지운 님 문구 그대로 두 줄로 교체하고 첫 줄 '복수신청:'을 보라·굵게 강조(`app/globals.css`). 영어·중국어·일본어·스페인어도 같은 뜻으로 맞춤(`lib/i18n.js`·`lib/en.js`).
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 01:53 · SISI (신청서 복수신청 예외 줄 문구·크기)
- 지운 님 지시: 예외 글씨는 상대적으로 더 작게, 내용은 '복수 신청이 안되는 수업도 일부 있습니다.' '예외:' 표기는 빼고 설명 마지막 줄에 작게 넣는다.
- 수정: `lib/i18n.js`·`lib/en.js` `applyMultiNote` 마지막 줄을 5개 언어 모두 같은 뜻으로 교체. `app/globals.css` `.apply-multi-note-line` 글씨를 본문 12px보다 작은 10.5px로 조정.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 01:57 · SISI (신청서 복수신청 마지막 줄 더 작게·박스에 붙이기)
- 지운 님 지시: 마지막 줄 글자 크기를 설명글보다 작게 하고 아래 박스에 최대한 가깝게 붙인다.
- 수정: `app/globals.css` `.apply-multi-note-line` 10.5px→9.5px(설명글 12px보다 작게), 줄 간격 1.25. `.apply-multi-note` 아래 여백 6px→1px로 줄여 마지막 줄이 드롭박스에 붙게 했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 02:07 · SISI (신청서 복수신청 마지막 줄 눈에 띄게 축소)
- 지운 님 지적: 마지막 줄이 설명글보다 작은 크기로 보이지 않는다.
- 수정: `app/globals.css` `.apply-multi-note-line` 9.5px→8px로 줄여 설명글 12px와 차이가 실제 화면에서 눈에 띄게 했다. 선택자도 `.apply-multi-note .apply-multi-note-line`으로 구체화했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 02:09 · SISI (신청서 복수신청 마지막 줄 ※ 표시)
- 지운 님 지시: 복수신청 설명 마지막 줄 앞에 당구장 표시(※)를 넣는다.
- 수정: `lib/i18n.js`·`lib/en.js` `applyMultiNote` 마지막 줄 앞에 ※ 표시 추가(5개 언어).
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 02:22 · SISI (신청서 복수신청 설명 세로 라인 정렬)
- 지운 님 지시: 아래 두 줄 두 번째 줄 함께 여기랑 세로 라인 맞추자.
- 수정: `app/globals.css` `.apply-multi-note` 가운데 정렬을 왼쪽 정렬로 바꿔 설명 첫 줄·둘째 줄·마지막 ※ 줄의 왼쪽 시작점이 같은 세로 라인에 맞게 했다.
- 실제 신청 제출 테스트 안 함.
### 2026-12-22 03:49 · SISI (홈 개인레슨 박스 위치 이동)
- 지운 님 지시: 개인레슨 박스를 정규수업전체보기(7)와 워크숍 사이로 옮긴다.
- 수정: `components/HomePage.js` 개인레슨 박스를 정규 수업 전체 보기 접기 안에서 꺼내 접기 바로 아래, 워크숍(특강) 섹션 바로 위에 배치. 내용·링크·크기 그대로, 위치만 이동. 접기 안 정규 수업은 6개라 표기는 (6)으로 바뀐다.
- 실제 신청 제출 테스트 안 함.


### 2026-12-22 04:14 · SISI (홈 정규 수업 소개글 간소화)
- 지운 님 지시: 정규 수업 소개글을 간단하게. 한국어 문구는 지운 님이 쓴 그대로 쓴다.
- 수정: `lib/i18n.js`·`lib/en.js` `coursesLead`를 5개 언어 모두 같은 뜻으로 교체. 한국어: 'Bailamos Tango의 정규과정. 모든 과정은 기수획득과 관계없이 신청 하실 수 있습니다.'
- 다른 섹션·순서·팝업과 개인레슨 박스 위치는 건드리지 않음. 실제 신청 제출 테스트 안 함.

### 2026-12-22 04:19 · SISI (홈 개인레슨 별도 란)
- 지운 님 지시: 개인레슨도 정규 수업·특강처럼 란을 만든다. PRIVATE CLASS, 제목은 '개인 레슨'만, 소개글은 '지운과 엘리의 개인레슨 안내 입니다. 어떤 고민이든 문의 환영.' 박스는 위아래와 같은 직사각형에 아래 화살표, 박스 안 설명은 '지운과 엘리의 개인레슨 안내'.
- 수정: `components/HomePage.js` 개인레슨을 정규 수업 전체 보기 아래·워크숍 위 별도 섹션으로 만들고, 전체 보기와 같은 접기 박스로 교체. 열면 개인레슨 상세(/classes/private)와 문의 버튼이 있다. `lib/i18n.js`·`lib/en.js`에 5개 언어 제목·소개글·박스 문구 추가.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 04:29 · SISI (홈 개인레슨 박스 바로 이동)
- 지운 님 지시: 개인레슨 박스 화살표를 없애고 색깔을 조금 더 진하게, 화살표 자리에 신청하기처럼 연한 색으로 >>> 자세히 <<<를 넣고, 아래 펼침 내용은 없애 바로 페이지로 넘어가게 한다.
- 수정: `components/HomePage.js` 개인레슨 박스를 접기(details)에서 개인레슨 상세(/classes/private)로 바로 가는 링크로 교체하고 펼침 내용을 제거. `app/globals.css` 박스 배경 #f4eef9→#e5d7f3, 테두리 #cdb9e2→#b18fcb, >>> 자세히 <<<는 연한 금빛 #ad7608. `lib/i18n.js`·`lib/en.js`에 5개 언어 자세히 문구 추가.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 04:38 · SISI (홈 개인레슨 자세히 색·화살표 빛)
- 지운 님 정정: 신청서 수업 신청 버튼을 가리키며 '자세히는 같은 색, 화살표는 움직이는 빛 연한색'이라고 했다.
- 수정: `components/HomePage.js` 개인레슨 박스 오른쪽을 왼쪽 화살표 3개·자세히 문구·오른쪽 화살표 3개로 나눴다. `app/globals.css`에서 자세히 문구는 박스 왼쪽 문구와 같은 색을 상속하고, 화살표만 연한 금빛(#d9a92e)으로 신청 버튼의 `apply-arrow-in` 애니메이션을 재사용해 바깥에서 안쪽으로 순서대로 반짝인다. 멈춘 상태와 움직임 줄이기 설정에서도 화살표가 보인다.
- 박스 색·위치·개인레슨 페이지 바로 이동·제목·소개글은 유지. 5개 언어 자세히 문구도 같은 구조다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 04:55 · SISI (개인레슨 페이지 신청·달력·시트)
- 지운 님 지시: 개인레슨 페이지에 신청 횟수 1·5·10회, 시간 1시간, 선생님 1인 15만원·2인 25만원·스튜디오 엘리 대관료 1만원 별도, 수강 대상과 장소를 정리한다. 신청하기 드롭박스로 지운·엘리·지운&엘리를 고르고, 엘리&지운·엘리·지운 개인레슨 박스 3개를 누르면 월간 일정 달력이 열려 날짜와 시간을 고르게 한다. 시작은 오후 12시부터 30분 단위, 그룹 일정 전에는 30분 전까지 끝나고 일정 후 밤 12시까지 가능하게 하며, 12시 이전은 문의 안내를 넣는다. 시트에 연결해 개인레슨 일정 시트를 만든다.
- 수정: `components/PrivateLessonBooking.js`·`lib/privateLesson.js`·`app/api/private-apply/route.js`를 새로 만들고 `components/CourseDetail.js` 개인레슨 상세에 연결. 설명 표, 선생님 드롭박스와 3개 박스 동기화, 횟수·장소·이름·휴대폰·남기고 싶은 말·개인정보 동의, 금액 계산(선생님 금액×횟수, 스튜디오 엘리 대관료 1만원×횟수 별도)을 넣었다. 달력은 그룹 수업·특강·인텐시브·쁘락띠까·인무땅·시간 있는 행사와 해외 일정을 표시하고, 겹치는 시간과 지난 시간은 이유와 함께 비활성화한다. 5개 언어 같은 구조다.
- 시트: 기존 신청 시트 `bailamos`에 `개인레슨 일정` 탭을 만들고 접수시각·상태·선생님·횟수·희망 날짜·시작/종료 시간·장소·이름(닉네임)·휴대폰 번호·수강료·대관료·합계·남기고 싶은 말·확정 일정·입금 확인 열을 정리했다. `scripts/apply-sheet.gs`는 `type=private`를 이 탭에만 적도록 고쳤다. 피클 자동분배가 읽는 `신청` 탭과 일반 신청 경로는 건드리지 않았다.
- 주의: 배포된 Apps Script 웹 앱을 새 버전으로 다시 배포해야 개인레슨 접수가 열린다. 서버는 먼저 `privatePing`으로 지원 여부를 확인하고, 지원하지 않으면 일반 신청 탭에 섞이지 않게 접수하지 않는다.

### 2026-12-22 05:51 · SISI (개인레슨 가격·횟수·선택 항목)
- 지운 님 지시: 1번 박스(엘리&지운)는 1회 25만원, 5회(3개월 이내) 112만5천원(10% 할인), 10회(6개월 이내) 200만원, 대관료 별도(1회 1만원·5회 5만원·10회 10만원). 2·3번 박스(엘리·지운 단독)는 1회 15만원, 10회(6개월 이내) 135만원(10% 할인), 대관료 별도(1회 1만원·10회 10만원). 달력 상단 설명은 오후 12시 이전과 오전 12시 이후 시간 문의 안내로 바꾼다.
- 추가 지시(05:52): 이름·휴대폰 번호만 필수, 나머지는 다 선택으로 한다.
- 수정: `lib/privateLesson.js` 선생님별 횟수·가격 계획을 분리하고 금액 계산을 계획 금액으로 교체. 엘리&지운은 1·5·10회, 단독은 1·10회만 선택 가능하며 선생님을 바꾸면 맞지 않는 횟수는 비워진다. 스튜디오 엘리 대관료는 횟수×1만원 별도다.
- 수정: `components/PrivateLessonBooking.js` 설명 표와 3개 박스 안에 새 가격·기간·할인·대관료를 표시하고 5개 언어를 맞췄다. 선생님·횟수·희망 날짜·시간·장소·남기고 싶은 말은 선택으로 표시하고 비워 둔 채 제출할 수 있게 했다. 필수 표시는 이름·휴대폰에만 남겼고, 개인정보 수집·이용 동의는 이름·휴대폰을 받으므로 필수로 유지했다.
- 수정: `app/api/private-apply/route.js` 서버 검증도 이름·휴대폰·동의만 필수로 바꾸고, 선택한 날짜·시간이 있으면 시간 규칙을 검증한다. 선생님·횟수를 고른 경우에만 금액을 계산하고, 안 고르면 시트 payload의 선생님·횟수·날짜·시간·장소·금액을 빈 값으로 보낸다. `scripts/apply-sheet.gs`도 빈 금액을 0으로 바꾸지 않게 했다.
- 실제 신청 제출 테스트 안 함. 시트 연결 테스트는 별도 작업이 진행 중이다.
- 추가 지시(05:53): 달력 상단 문의 안내 아래에 "아래 일정은 상담 후 결정 하셔도 됩니다."를 5개 언어로 추가했다.

### 2026-12-22 06:00 · SISI (개인레슨 선생님 필수·횟수 일정 선택 문구)
- 지운 님 지시: 선생님 드롭박스 제목을 '선생님 선택 (고민중이실 경우 지운 선택 후 상담 받으세요)'로, 신청 횟수·일정 선택 제목을 '신청 횟수·일정 선택 (고민 중이실 경우 선택 하지마시고 상담부터 받으셔도 됩니다.)'로 바꾼다. 선생님 선택은 필수, 횟수·일정 선택은 선택으로 한다.
- 수정: `components/PrivateLessonBooking.js` 두 제목을 5개 언어로 넣고 선생님에 필수 표시(*)와 `required`를 붙였다. 선생님을 고르지 않으면 제출되지 않으며, 횟수·날짜·시간·장소·남기고 싶은 말은 선택으로 유지했다. 이름·휴대폰·개인정보 동의도 필수 유지.
- 수정: `app/api/private-apply/route.js` 서버 검증도 선생님이 없거나 잘못된 값이면 접수하지 않게 했다. 횟수·일정을 고르지 않아도 접수된다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 06:03 · SISI (개인레슨 사진 아래 카톡 문의 박스)
- 지운 님 지시: 사진 아래 박스 처음에 "개인 레슨 신청 과정이 복잡 하신분은 바로 문의 하셔도 됩니다."를 넣고, 지운·엘리 박스 두 개를 만들어 카톡으로 연결한다.
- 수정: `components/PrivateLessonBooking.js` 사진 바로 아래·설명 표보다 먼저 문의 박스를 넣고 '지운 카톡 문의'·'엘리 카톡 문의' 버튼을 나란히 배치했다. 5개 언어 같은 구조·뜻으로 맞췄다.
- 링크: 기존 `lib/teachers.js` 지운 카톡 링크를 재사용했다. 엘리 전용 카톡 링크가 사이트에 없어 엘리 버튼도 같은 카톡 문의로 연결했다. 링크를 지어내지 않았다.
- 수정: `app/globals.css` 문의 박스와 카톡 버튼 스타일 추가.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 06:03 · SISI (개인레슨 3개 박스 글자 정렬)
- 지운 님 지시: 아래 박스 내용 글자들 정렬을 해놓는다.
- 수정: `app/globals.css` 개인레슨 3개 박스를 세로 flex로 바꿔 제목·가격 줄·대관료 줄의 왼쪽 시작점을 맞추고, 박스 높이를 같게 해 '희망 날짜 선택'이 세 박스 모두 같은 아래 자리에 오게 했다. 줄바꿈이 있어도 왼쪽 라인은 흔들리지 않는다.
- 실제 신청 제출 테스트 안 함.
- 정렬 보정: 첫 배포 스크린샷에서 제목·가격이 가운데로 모여, `.lesson-card.private-teacher-card` 선택자로 왼쪽 정렬과 전체 폭을 고정하고 박스 최소 높이를 252px로 맞췄다.

### 2026-12-22 06:14 · SISI (개인레슨 상단 정리·3개 박스 축소·입금자명·계좌)
- 지운 님 지시: 상단 박스를 정리하고, 중간 3개 박스는 최대한 작아지게 하며, 입금자명란과 계좌번호를 추가한다.
- 수정: `components/PrivateLessonBooking.js` 설명 표 신청 횟수를 엘리&지운/단독 두 줄로 나누고(5개 언어), 입금자명 선택 입력란과 일반 신청서와 같은 계좌 표시·계좌 복사 버튼·복사 안내를 폼에 추가했다. 개인정보 동의 수집 항목에 입금자명을 넣었다(5개 언어).
- 수정: `app/api/private-apply/route.js` 입금자명을 받아 시트 '남기고 싶은 말' 앞에 '[입금자명: 입력값]' 형태로 붙여 보낸다. 선택 항목이라 비워도 접수된다.
- 수정: `app/globals.css` 카톡 문의 박스 여백을 줄이고 설명 표를 테두리 박스로 정리(항목 칸 76px, 글자 15px, 내용 왼쪽 정렬·줄 단위 표시). 개인레슨 3개 박스는 고정 높이 252px를 없애고 안쪽 여백·줄 간격을 줄여 내용만큼만 차지하게 했다. 글자 왼쪽 정렬은 유지.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 06:16 · SISI (개인레슨 입금자명·계좌 취소)
- 지운 님 정정: 계좌번호랑 입금자명은 빼자. 상담 후 입금이니.
- 수정: 방금 넣은 입금자명 입력란·계좌 표시·계좌 복사 버튼과 서버의 입금자명 처리를 모두 뺐다. 개인정보 동의 수집 항목에서도 입금자명을 뺐다.
- 상단 박스 정리와 중간 3개 박스 축소만 남겼다. 실제 신청 제출 테스트 안 함.

### 2026-12-22 06:24 · SISI (개인레슨 설명 박스 정리·선생님 선택 단계형)
- 지운 님 지시: 카톡 문의 아래 설명 박스(신청 횟수·시간·수강료·수강 대상·장소) 내용을 정리한다. 수강료가 길게 이어져 줄바꿈이 지저분하니 항목별로 줄을 나눠 한눈에 보이게 하고, 내용은 바꾸지 않는다.
- 수정: `components/PrivateLessonBooking.js` 수강료를 엘리&지운 1회/5회/10회, 단독 1회/10회, 대관료 별도·대관료 금액을 각각 한 줄씩으로 나눴다(5개 언어). 신청 횟수는 엘리&지운/단독 두 줄 유지.
- 수정: `app/globals.css` 설명 표 항목 사이 구분선과 일정한 여백을 넣고 항목 이름·내용 시작점을 맞췄다.
- 지운 님 지시: 선생님 선택 버튼을 누르면 아래 3개 박스가 나오고, 박스를 고르면 그 아래로 횟수와 일정 선택이 나오게 한다.
- 수정: 선생님 드롭박스를 '선생님 선택 (고민중이실 경우 지운 선택 후 상담 받으세요) *' 버튼으로 바꿨다. 처음에는 버튼만 보이고 3개 박스와 횟수·일정 선택은 숨겨져 있다. 버튼을 누르면 3개 박스가 나오고, 박스를 고르면 선생님이 선택돼 버튼에 '✓ 박스 이름'으로 표시되며 박스는 닫히고 그 아래 신청 횟수·일정 선택(횟수 선택 → 달력 날짜·시간 선택)이 나온다. 선생님을 다시 바꾸려면 버튼을 다시 눌러 박스를 열 수 있고, 선택된 박스에는 '✓ 선택됨'이 표시된다.
- 선생님·이름·휴대폰·개인정보 동의 필수, 횟수·일정·장소·남기고 싶은 말 선택 규칙은 유지. 실제 신청 제출 테스트 안 함.
- 보정: 설명 박스 수강료·신청 횟수 줄이 폰에서 다시 접혀, 선생님별 묶음 제목 아래 짧은 줄로 다시 나눴고(대관료는 회당 1만원으로 표기) 글자 크기와 항목 칸 폭을 줄였다. 내용은 같다.

### 2026-12-22 06:36 · SISI (개인레슨 횟수 기간·20% 할인·신청 버튼)
- 지운 님 지시: 신청 횟수에 5회-3개월, 10회-6개월 이내로 표기하고, 수강료 10회 200만원(20% 할인)을 설명 박스와 선생님 선택 박스에도 넣는다. 개인레슨 신청하기 버튼은 일반 수업 신청하기 버튼처럼 하고 바로 위에 '신청완료시 곧 연락 드립니다.'를 넣는다.
- 수정: `components/PrivateLessonBooking.js` 설명 박스 신청 횟수를 '5회-3개월 이내, 10회-6개월 이내' 형태로 정리하고 엘리&지운/단독 구분을 유지했다. 설명 박스 수강료 엘리&지운 10회에 20% 할인을 표기했다(5개 언어).
- 수정: `lib/privateLesson.js` 엘리&지운 10회 계획에 discount 20을 넣어 선생님 선택 박스에도 '10회(6개월 이내) 200만원(20% 할인)'으로 나온다. 중국어 할인 표기는 10%는 9折, 20%는 8折로 맞췄다.
- 수정: 신청 버튼에 일반 신청 버튼의 `apply-submit-btn` 스타일과 양쪽 반짝이는 화살표 10개씩을 재사용하고, 버튼 바로 위에 '신청완료시 곧 연락 드립니다.'를 5개 언어로 넣었다. `app/globals.css`에 안내 문구 스타일을 추가했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 06:38 · SISI (개인레슨 복수 일정 선택·순서 숫자)
- 지운 님 지시: 수업 일정 선택을 복수로 가능하게 하고, 하나 선택할 때 1에서 10까지 숫자가 나오게 한다.
- 수정: `components/PrivateLessonBooking.js` 날짜·시간을 누르면 고른 일정 목록에 추가되고 다른 날짜·시간도 이어서 고를 수 있다. 같은 시간을 다시 누르거나 목록의 ×를 누르면 풀리며, 시간 버튼과 목록에 고른 순서대로 1, 2, 3… 숫자가 붙고 중간을 지우면 다시 매겨진다. 최대 10개까지, 넘기려 하면 안내를 보여준다(5개 언어).
- 수정: `app/api/private-apply/route.js` 복수 일정을 받아 일정마다 시간 규칙을 검증하고, 시트 희망 날짜·시작 시간·종료 시간 칸에 줄바꿈으로 이어 적어 보낸다. 횟수와 일정 개수가 달라도 제출된다(일정은 선택 항목).
- 수정: `app/globals.css` 순서 숫자 배지와 고른 일정 목록 스타일 추가.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:02 · SISI (개인레슨 대관료 자동 계산)
- 지운 님 지시: 대관료는 장소 선택이 없거나 스튜디오 엘리를 선택하면 자동으로 수강 횟수×1만원, 홍대 인근 연습실을 고를 경우에만 없음으로 한다.
- 수정: `lib/privateLesson.js` `privateAmounts`의 대관료를 홍대 인근 연습실일 때만 0원, 그 외(선택 없음·스튜디오 엘리)는 횟수×1만원으로 바꿨다. 화면 금액 표시와 서버·시트 payload가 같은 함수를 쓰므로 함께 맞는다. 횟수를 고르지 않으면 금액을 보여주지 않는 규칙은 유지.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:03 · SISI (카톡 아이디 복사·달력 숫자 색)
- 지운 님 지시: 카톡 연결이 안 돼 화면만 깜빡이고 안 넘어간다. 달력 숫자 색깔 때문에 안 보이니 다른 색으로 바꾼다.
- 수정: 기존 qr.kakao.com 링크가 죽은 링크라, 개인레슨 페이지 카톡 버튼과 강사 카드 카톡 버튼을 누르면 카톡 아이디 Toro0423이 복사되고 '카톡 아이디 Toro0423이 복사됐어요. 카카오톡에서 아이디로 검색해 주세요.' 안내가 보이게 바꿨다(5개 언어). `lib/teachers.js`의 kakao 값은 링크에서 아이디로 바꿨다.
- 수정: 달력 날짜 숫자를 진한 색(#1d1430, 선택·오늘은 #2e1a66)으로 키우고 지난 날짜 흐림을 줄였다. 선택 순서 숫자 배지는 진한 노랑 배경에 진한 글자로, 목록 숫자는 진한 보라 배경에 노란 글자로 대비를 키웠다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:08 · SISI (카톡 QR 링크 직접 연결로 복귀)
- 지운 님 지시: 카톡 QR 이미지를 보냈고, 해독한 링크가 기존 주소와 같다. 개인레슨 페이지 지운·엘리 카톡 버튼과 강사 카드 카톡 버튼을 아이디 복사 방식에서 이 링크로 직접 연결하는 방식으로 되돌린다. 새 탭이 아닌 같은 탭에서 이동하게 하고 http 주소 그대로 쓴다.
- 수정: `lib/teachers.js` kakao 값을 아이디에서 QR 링크(http)로 되돌렸다. `components/PrivateLessonBooking.js` 두 카톡 버튼과 `components/TeacherPair.js` 강사 카드 카톡 버튼을 복사 버튼에서 같은 탭 링크(<a href>, target 없음)로 바꿨고, 복사 안내 문구·상태·함수를 제거했다(5개 언어 라벨 유지). `app/globals.css` 버튼 스타일을 링크에 맞게 옮기고 복사 안내 스타일을 지웠다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:10 · SISI (개인레슨 설명 박스 묶음 제목 색)
- 지운 님 지시: 수강료 엘리&지운, 엘리·지운 단독에 색깔을 입힌다.
- 수정: `components/PrivateLessonBooking.js` 설명 박스 수강료와 신청 횟수 항목의 묶음 제목 '엘리&지운'과 '엘리·지운 단독'을 각각 다른 색으로 굵게 표시했다(5개 언어 같은 방식). `app/globals.css`에 제목 색 스타일을 추가했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:35 · SISI (개인레슨 수요일 17:30까지)
- 지운 님 지시: 매주 수요일 17시30분까지만 가능.
- 수정: `lib/privateLesson.js` `privateTimeSlots`에서 수요일은 레슨이 17:30에 끝나도록 마지막 시작 16:30으로 하고 17:00 이후 시작을 막았다. 화면 시간 선택과 서버 검증(`isPrivateSlotAvailable`)이 같은 함수를 쓰므로 함께 맞는다. 막힌 시간에는 '수요일 17:30까지' 이유를 표시한다.
- 수정: `components/PrivateLessonBooking.js` 달력 상단 안내에 '수요일은 17:30까지만 가능합니다.'를 5개 언어로 추가했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 07:50 · SISI (대표강사 소개 카드 인스타그램 버튼)
- 지운 님 지시: 대표강사 소개에 카톡 문의 자리에 인스타그램을 넣어줘 엘리도.
- 수정: `components/TeacherPair.js` 명함 카드의 카톡 문의 버튼을 인스타그램 버튼으로 교체했다. 지운 카드는 개인 인스타그램, 엘리 카드도 페이스북 버튼 왼쪽 같은 자리에 엘리 인스타그램 버튼을 넣었다. 페이스북 버튼과 버튼 높이·위치는 그대로다(5개 언어 공통 라벨 Instagram).
- 수정: `lib/teachers.js` 두 강사에 instagram 링크를 추가했다. 개인레슨 페이지 카톡 문의 버튼과 kakao 링크는 건드리지 않았다.
- 수정: `app/globals.css` 카드 버튼 스타일을 카톡 노랑에서 인스타그램 분홍 계열로 바꿨다.

### 2026-12-22 13:35 · SISI (쁘락띠까 1회 가격·대회 준비반 커플 표기)
- 지운 님 지시: 쁘락띠까 신청 페이지 '일요일 · 16:00–19:00 · 12주 · 13만원' 줄에 1회 가격 1만4천원도 올린다. 대회 준비반 '목 21:30–23:00 · 8주 · 56만원'은 '56만원(커플)'로 수정한다.
- 수정: `components/ApplyForm.js` `weeksPriceText`에서 쁘락띠까는 '1회 1만4천원 · 12주 13만원' 형태로, 대회 준비반은 금액 뒤에 커플 기준 표기를 붙였다(5개 언어 같은 뜻). 금액 계산 로직은 바꾸지 않았다.
- 확인: 상세 페이지 수강료 표에는 쁘락띠까 1회 가격과 대회 준비반 커플 기준이 이미 5개 언어로 들어가 있어 그대로 뒀다. 쁘락띠까 신청 선택지에는 1회(일일 참여)가 없고 패키지·연속 패키지만 있다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 13:41 · SISI (신청 페이지 상세 페이지 버튼)
- 지운 님 지시: 모든 수업 신청 페이지에서 수업명·개강일·시간 줄 아래 한 줄 설명 자리를 '상세 페이지 확인하기' 버튼으로 바꾸고 각 수업 상세 페이지로 연결한다.
- 수정: `components/ApplyForm.js` 미리보기 카드의 한 줄 설명을 고른 수업 상세(`/classes/<수업>`)로 가는 버튼으로 바꿨다(5개 언어 같은 뜻). 쁘락띠까 가격 줄은 '12주 13만원'이 갈라지지 않게 줄바꿈 없는 공백으로 묶었다.
- 수정: `app/globals.css` 버튼 스타일 추가(연보라 알약, 높이 44px 이상).
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 13:43 · SISI (개인레슨 할인 없는 가격·강사 사진·이력 추가)
- 지운 님 지시: 개인레슨 수강료를 할인 없는 가격으로 수정한다. 엘리&지운 1회 25만원·5회 125만원·10회 250만원, 엘리·지운 단독 1회 15만원·10회 150만원, 할인 표기 제거.
- 수정: `lib/privateLesson.js` 금액을 새 가격으로 바꾸고 할인 필드를 없앴다. 화면 금액·서버 검증·시트 저장 값이 같은 함수를 쓰므로 함께 맞는다. 대관료 규칙은 그대로다. `components/PrivateLessonBooking.js` 설명 박스 5개 언어 가격·할인 표기를 맞췄고, `lib/teachers.js` 옛 개인레슨 가격도 맞췄다.
- 지운 님 지시: 대표강사 카드 지운 사진을 보낸 검은 정장 사진으로 교체하고 얼굴 중심으로 크롭한다. `public/teachers/jiwoon.svg`(얼굴 중심 정사각 크롭)를 추가하고 `lib/teachers.js` 지운 사진·위치를 바꿨다. 엘리 사진은 그대로다.
- 지운 님 지시: 두 사람 이력에 2026 베스트 땅게로스대회 심사와 2026 공연·워크샵 5건을 연도·월 순서 자리에 추가한다. 심사 이력(두 사람 모두)과 공유 공연 이력 맨 뒤 2026.02.26부터 2026.12까지 순서대로 넣었고, 싱가폴 땅고위크는 하나로 합쳤다. 영어 이력 문구(`lib/en.js`)와 중국어·일본어·스페인어 단어 대응(`lib/i18n.js`)도 추가했다. 카드 짧은 소개는 그대로다.
- 수정: 신청 미리보기 시간 줄이 '12주'처럼 갈라지지 않게 `app/globals.css`에 keep-all을 넣었다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 13:46 · SISI (인무땅 운영시간 우노 문장 제거)
- 지운 님 지시: 인무땅 페이지 운영시간 설명에서 '그 주 수요일에는 우노(UNO) 밀롱가가 열립니다.' 문장을 빼고 '첫째 주 수요일은 쉽니다.'는 남긴다.
- 수정: `lib/i18n.js`·`lib/en.js` 운영시간 안내 5개 언어에서 우노 문장만 제거했다.

### 2026-12-22 13:56 · SISI (대회 준비반 설명 문장·지운 사진 크롭)
- 지운 님 지시: 대회 준비반 설명 '대회 삐스따와 밀롱가, 두 곳의 춤을 같이 끌어올리는 8주입니다.'를 '대회와 밀롱가, 두 곳의 춤을 같이 끌어올리는 8주입니다.'로 수정한다.
- 수정: `lib/curriculum.js`·`lib/i18n.js` 설명 문장을 5개 언어 같은 뜻으로 맞췄다. 신청 페이지에서는 이 자리가 상세 페이지 버튼으로 바뀐 상태가 우선이다.
- 수정: 지운 카드 사진 크롭을 얼굴이 더 크게 보이게 좁혔다(`public/teachers/jiwoon.svg`).

### 2026-12-22 14:08 · SISI (대회 준비반 설명 쉼표 제거)
- 지운 님 지시: 대회 준비반 설명 '대회와 밀롱가, 두 곳의 춤을 같이 끌어올리는 8주입니다.'에서 쉼표를 뺀다.
- 수정: `lib/curriculum.js`·`lib/i18n.js` 문장을 '대회와 밀롱가 두 곳의 춤을 같이 끌어올리는 8주입니다.'로 바꿨다. 다른 언어 문장은 뜻이 같아 그대로 뒀다.

### 2026-12-22 14:09 · SISI (지운 카드 사진 교체)
- 지운 님 지시: 대표강사 카드 지운 사진을 새로 보낸 검은 정장 상반신 사진으로 교체한다. 앞 사진은 얼굴만 너무 크게 나왔다.
- 수정: 새 사진을 얼굴과 어깨·상반신이 함께 보이고 얼굴이 원의 절반을 넘지 않게 정사각 크롭해 `public/teachers/jiwoon.svg`를 교체하고 `lib/teachers.js` 이미지 버전을 v=4로 올렸다. 엘리 카드와 사진 크기·위치는 그대로다.

### 2026-12-22 14:29 · SISI (메인 인무땅 박스 문구)
- 지운 님 지시: 메인 페이지 인무땅 박스의 '12월 수요일은 매주 엽니다' 문구를 '매월 첫째 주 수요일은 쉽니다'로 바꾼다.
- 수정: `lib/i18n.js`·`lib/en.js` 인무땅 안내 문구를 5개 언어 같은 뜻으로 맞췄다. 12월 30일 연말파티 안내는 그대로 뒀다.

### 2026-12-22 15:12 · SISI (주소로 언어 지정 ?lang=zh)
- 지운 님 지시: 레드노트 프로필에 적을 홈페이지 주소가 중국어로 바로 열리게 한다.
- 수정: `components/Language.js`에서 주소에 `?lang=zh`처럼 언어가 붙어 오면 그 언어로 열고 localStorage에도 저장한다. en·ko·zh·ja·es 모두 같은 방식이고 `zh-CN` 같은 표기도 앞부분만 읽는다. 주소에 언어가 없으면 기존처럼 저장된 언어를 쓴다. 언어 버튼 동작은 그대로다.

### 2026-12-22 15:14 · SISI (대표강사 강의경력 추가)
- 지운 님 지시: 강의경력에 2026.10 대구발스특강, 2026.02 부산 가또땅고 땅게라 특강, 2025.12 꼰띠고 특강을 프로필에 추가한다. 지운은 땅게라 클래스 빼고 두 개만, 엘리는 세 개다.
- 수정: `lib/teachers.js` 두 강사 강의(teaching) 이력 맨 위에 날짜 내림차순으로 넣었다. 지운은 '2026.10 대구 발스 특강', '2025.12 꼰띠고 특강' 2건, 엘리는 여기에 '2026.02 부산 가또땅고 땅게라 특강'을 더해 3건이다. 카드 짧은 소개문은 그대로다.
- 수정: 영어 문구(`lib/en.js`)와 중국어·일본어·스페인어 단어 대응(`lib/i18n.js` 대구·부산·가또땅고·땅게라·꼰띠고)을 추가해 5개 언어 같은 뜻으로 맞췄다.

### 2026-12-22 17:00 · SISI (개인레슨 시간 규칙 변경)
- 지운 님 지시: 수요일은 18시 마지막 개인레슨, 나머지 요일은 그룹수업 전 1시간까지 신청 가능(그룹 20시 시작이면 19시까지 마지막), 마지막 개인레슨은 밤 12시, 시간은 30분 단위로 체크하고 겹치는 일정은 비활성화한다.
- 수정: `lib/privateLesson.js` 수요일 마지막 시작 18:00(기존 17:30 종료 규칙 교체), 그룹 일정 앞 마지막 시작은 일정 시작 1시간 전으로 바꾸고 일정 중·겹침은 비활성화, 일정 종료 후 다시 가능, 마지막 시작 23:00(24:00 종료) 유지. `components/PrivateLessonBooking.js` 수요일 안내·비활성 사유 문구 5개 언어 교체.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 17:02 · SISI (첫째 수요일 예외)
- 지운 님 지시: 매월 첫째 수요일은 밤 12시까지 가능하되 저녁 19시부터는 본인 대관으로만 신청 가능하게 하고, 이 시간대에는 스튜디오 엘리 선택을 비활성화한다.
- 수정: `lib/privateLesson.js` 첫째 수요일은 수요일 18:00 마지막 규칙 예외로 23:00 시작(24:00 종료)까지 열고 19:00부터 ownRentalOnly 표시. `components/PrivateLessonBooking.js` 해당 시간 선택 시 장소를 홍대 인근 연습실로 고정하고 스튜디오 엘리·선택 안 함을 비활성화하며 안내 문구 표시(5개 언어). `app/api/private-apply/route.js` 서버에서도 본인 대관 시간대는 홍대 인근 연습실만 접수.
- 실제 신청 제출 테스트 안 함.

### 2026-12-22 18:23 · SISI (인텐시브 상단 목록 제외·신청 비활성화)
- 지운 님 지시: 홈페이지 상단 개강 수업 목록에서 인텐시브를 내리고 신청 버튼을 비활성화한다.
- 수정: `lib/apply.js`에 INTENSIVE_APPLY_CLOSED=true를 둬 applyWindow가 인텐시브 신청을 닫는다. 상단 개강 목록(noticeCourses)은 신청 열린 과정만 올리므로 인텐시브가 빠지고, 상세·신청서·서버 신청도 같은 함수로 막힌다. 다시 열 때는 이 값을 false로 바꾼다.

### 2026-12-22 19:00 · SISI (개인레슨 신청된 시간 비활성화)
- 지운 님 지시: 개인레슨 달력에서 이미 신청된 시간과 겹치는 시간은 신청 불가로 비활성화한다.
- 수정: `lib/privateLesson.js` isBookedSlot 추가(지운 신청은 지운·엘리&지운, 엘리 신청은 엘리·엘리&지운, 함께 신청은 모두 차단). `components/PrivateLessonBooking.js`가 /api/private-booked로 신청된 시간을 받아 겹치는 칸을 '이미 신청됨'으로 비활성화(5개 언어). `app/api/private-apply/route.js`도 서버에서 겹침을 거부한다. 신청된 시간은 Apps Script 웹 앱 privateBooked 응답(선생님·날짜·시간만, 개인정보 없음)에서 읽는다.
- Apps Script(`scripts/apply-sheet.gs`)에 privateBooked 처리를 추가했으니 웹 앱 새 버전 배포가 필요하다. 배포 전에는 신청된 시간이 비어 있어 기존처럼 동작한다.

### 2026-12-25 01:08 · SISI (인무땅의 밤 2026-12-23 영상 추가)
- 지운 님 지시: 인무땅 페이지 '인무땅의 밤 보기'에 2026-12-23 촬영 편집 영상을 추가하고, 날짜별로 영상 만들어진 날들만 정리해 올린다.
- 수정: `lib/inmudangGallery.js` 맨 앞에 2026-12-23 항목(영상 1, 사진 없음, 제목 5개 언어) 추가. 기존 2026-11-25 항목(유튜브 영상 1·사진 5)은 그대로다. 날짜별 구조와 날짜 칩은 기존 그대로 쓴다.
- 수정: `components/InmuGallery.js`가 유튜브 임베드와 함께 `src` mp4 영상도 재생한다. 사진 없는 날짜는 `is-video-only`로 영상만 전체 너비로 보여 준다.
- 수정: `app/globals.css`에 `.is-video-only`(1열), `.inmu-video-frame.is-wide`(16:9), video 요소 스타일 추가. 기존 9:16 유튜브 프레임은 그대로다.
- 영상 파일: `public/videos/inmudang-2026-12-23.mp4`(1280×720, 63.6초, 약 7.5MB로 압축)와 포스터 `public/videos/inmudang-2026-12-23.jpg`.
- 바이너리 업로드 길 (2026-12-25): GitHub 커넥터 push가 UTF-8 텍스트만 받아 mp4·jpg가 거부됐다. 영상·포스터를 `public/videos/*.b64`(base64 텍스트)로 올리고, `scripts/decode-public-assets.mjs`가 빌드 시작 때(`package.json` build/dev와 `next.config.mjs` 로드 시) 원래 바이너리로 복원하게 했다. 다음 영상도 같은 방식으로 `.b64`로 올리면 된다.

### 2026-12-26 01:14 · SISI (상세페이지 '다음 개강 수업 안내' 문구)
- 지운 님 지시: 상세페이지 전체에서 '다음 수업 미리보기' 문구를 '다음 개강 수업 안내'로 변경한다. 지금 하는 수업인지 이번 개강 수업인지 애매하다는 이유다.
- 수정: 상세페이지 공통 라벨 `nextPreview`를 바꿨다(`lib/i18n.js` 한국어 '다음 개강 수업 안내', 같은 뜻으로 중국어 '下期开课信息'·일본어 '次回開講案内'·스페인어 'Información de la próxima clase', `lib/en.js` 영어 'Upcoming class guide'). 공통 라벨이라 이 버튼이 있는 모든 수업 상세페이지에 함께 적용된다. 버튼 동작·펼침 내용·날짜는 그대로다.
- 확인: 커밋 60f9279가 main에 올라간 뒤 원격 `lib/i18n.js`에서 새 문구 1건, 옛 라벨 0건을 확인했다. 라이브 상세페이지(초급·중급·발스 특강)는 새로 읽어 정상 로드를 확인했으나, 버튼 문구는 페이지 텍스트 추출에 잡히지 않아 눈으로 본 확인은 하지 못했다.

### 2026-12-26 01:23 · SISI (신청서 계좌 가림·복사 버튼 이동·환불 규정)
- 지운 님 지시: 입금자명 칸 계좌번호를 일부 *로 가리고, 그 아래 계좌 복사 버튼을 없앤다. 유입경로 다음 개인정보 내용에 환불 규정 한 줄을 추가한다. 수업 신청 바 위에 보라색 알약으로 '신청하기를 누르시면 총 금액과 계좌복사 버튼이 나옵니다'를 둔다.
- 수정: `lib/i18n.js`·`lib/en.js` 입금 안내 계좌번호를 5개 언어 모두 일부 *로 가렸다(복사되는 실제 계좌는 그대로). `components/ApplyForm.js` 입금자명 아래 계좌 복사 버튼과 옛 안내 알약을 제거하고, 순서를 입금자명 → 유입경로 → 개인정보 동의로 바꿨다. 개인정보 본문 아래에 환불 규정 한 줄(시작 전 전액 환불, 시작 후 문의)을 5개 언어로 추가했다. 신청 버튼 바로 위에 보라 알약 안내를 5개 언어로 뒀다(인텐시브는 완료 화면에도 복사 버튼이 없어 제외). 신청 순서 3번 문구도 새 흐름에 맞췄다. 계좌 복사 버튼은 신청 완료 화면에 그대로 있다.

### 2026-12-26 01:25 · SISI (신청서 상단 보라박스 3번·계좌 다시 복사)
- 지운 님 지시: 상단 보라박스 3번을 '신청 완료 버튼을 누르시고 총 금액을 확인후 계좌 복사를 하신 후 입금 하시면 됩니다.'로 바꾸고, ※ 표시에 '계좌 복사를 잊거나 누르지 못하셨을 경우 이곳에서 다시 복사 하세요.'를 넣고 아래에 계좌 복사 버튼을 둔다.
- 수정: `components/ApplyForm.js` 신청 순서 3번 문구를 지시 문구로 교체하고(영어 같은 뜻), ※ 안내를 교체한 뒤 그 아래 계좌 복사 버튼을 추가했다. 인텐시브는 단톡방 입금 안내라 기존처럼 ※·복사 버튼을 두지 않는다. 복사되는 실제 계좌는 그대로다.

### 2026-12-26 01:29 · SISI (신청서 상단 보라박스 3번 문구 다듬기)
- 지운 님 지시: 상단 보라박스 3번을 '총 금액을 확인, 계좌를' 형태로 바꾼다.
- 수정: `components/ApplyForm.js` 신청 순서 3번 문구를 '신청 완료 버튼을 누르시고 총 금액을 확인, 계좌를 복사하신 후 입금 하시면 됩니다.'로 교체했다. 영어 문구·※ 안내·계좌 복사 버튼은 그대로다.

### 2026-12-26 01:31 · SISI (중상급 신청서만 수정 전 모습으로 복구)
- 지운 님 지시: 중상급 수업만 원래대로 복구해 본다. 다른 수업은 2026-12-26 01:23~01:29 신청서 수정(계좌 가림·복사 버튼 이동·환불 규정·보라 알약·상단 보라박스)을 그대로 둔다.
- 수정: `components/ApplyForm.js`에 `restoreUpper`(기본 과정이 중상급일 때만)를 둬 중상급에서는 수정 전 모습으로 되돌렸다. 상단 보라박스 3번·※ 옛 문구와 박스 안 계좌 복사 버튼 없음, 입금자명 계좌번호 가림 없음, 입금자명 아래 계좌 복사 버튼과 옛 보라 알약 안내, 개인정보 → 유입경로 순서, 환불 규정 줄 없음, 신청 버튼 위 보라 알약 없음. 다른 수업은 새 모습 그대로다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 01:38 · SISI (중상급도 수정 상태로, 수업료 금액 신청하기 아래로)
- 지운 님 지시: 중상급도 다시 수정 상태로 하고, 수업료 금액을 신청하기 아래에 보이도록 옮긴다. 신청하기 누를 때 보이게 한다.
- 수정: `components/ApplyForm.js`에서 중상급만 복구하던 분기(restoreUpper)를 걷어내 모든 수업이 2026-12-26 신청서 수정 상태로 같아졌다. 수업료 금액 블록을 닉네임·이름 입력칸 위에서 신청하기 버튼 바로 아래로 옮겼다(신청 완료 화면 금액은 그대로). 금액은 버튼 아래에 항상 보여 누를 때 바로 확인할 수 있다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 01:42 · SISI (기수자 재수강 금액 아랫줄)
- 지운 님 지시: 수업 기수자 재수강을 하면 금액 뒷부분이 잘리니, 글자 다 쓰고 금액은 아랫줄에 나오게 수정한다.
- 수정: `components/ApplyForm.js` 수업료 금액에서 신청구분 글자와 금액을 두 줄로 쌓았다(`apply-price-stack`). 기수·재수강/일반 금액 자리와 쁘락패키지 금액 자리도 같은 방식이다. `app/globals.css`에 줄바꿈 허용·가운데 정렬 스타일을 추가했다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 01:46 · SISI (복수 신청 금액 한 줄)
- 지운 님 지시: 복수 신청하면 금액이 아래 줄줄 나오니, 단독 신청일 때만 금액을 아랫줄에 쌓고 복수 신청일 때는 글자 전체 폭을 줄여 한 줄로 보여 준다. 수업 글이 길 경우 금액은 한 줄에만 나오게 한다.
- 수정: `components/ApplyForm.js`에서 복수 신청(`extraRows` 있음)일 때는 금액 아랫줄 쌓기(`apply-price-stack`)를 빼고 `apply-price-multi`를 붙였다. `app/globals.css`에서 복수 신청 금액 글자를 줄이고(13.5px, 자간 축소) 줄바꿈을 막았으며, 과정별 금액 줄도 글자를 줄이고 금액(`b`)은 한 줄로 고정했다. 단독 신청은 기존처럼 글자 다 쓰고 금액 아랫줄 그대로다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 08:04 · SISI (신청서 유입경로 기타 드롭박스)
- 지운 님 지시: 유입경로 기타에 드롭박스로 첫 번째는 직접입력, 그 아래 나머지 채널들을 다 넣을 수 있나.
- 수정: 기타를 고르면 드롭박스가 나온다. 첫 번째 직접입력(고르면 기존 주관식 칸 표시), 그 아래 유튜브·페이스북·스레드·X·틱톡·네이버 카페·네이버 클립·티스토리·레드노트·네이버 지도·카카오맵·구글 지도·네이버 검색·구글 검색·오픈채팅방·외부단톡방·다음 카페. 채널을 고르면 시트에 '기타: 채널명'으로 들어가고 GA lead_source도 채널명으로 간다(직접 입력 글자는 GA로 안 보낸다). 목록은 `lib/apply.js` `applyOtherSources`, 표시 문구 5개 언어.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 08:08 · SISI (신청서 유입경로 기타 문구)
- 지운 님 지시: 직접입력에 다른 경로, 기타경로에 직접입력(쓰면 지워지는 글자)로 한다.
- 수정: 기타 드롭박스 첫 번째 표시 문구를 '다른 경로'로 바꾸고, 주관식 칸 안내 글자(placeholder)를 '직접입력'으로 바꿨다. 5개 언어 모두 같은 뜻으로 맞췄다. 내부 값과 시트 기록 방식은 그대로다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 15:28 · SISI (개인레슨 엘리 카톡 버튼 연결)
- 지운 님 지시: 개인레슨 카톡에 엘리꺼 이 QR로 연결한다(eLLy studio.elly 카톡 QR 이미지).
- 수정: QR을 해독해 `lib/teachers.js` 엘리 항목에 kakao 링크를 추가했다. `components/PrivateLessonBooking.js`에서 지운 카톡 버튼은 기존 지운 링크 그대로, 엘리 카톡 버튼만 엘리 링크로 연결했다. 버튼 문구·모양·위치는 그대로다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 19:09 · SISI (개인레슨 5회 5%·10회 10% 할인 통일)
- 지운 님 지시: 홈페이지 개인레슨을 5회 5%, 10회 10%로 통일해서 세팅한다. 둘이 하는 것과 혼자 하는 것 다.
- 수정: 엘리&지운 1회 25만원, 5회(3개월 이내) 118.75만원, 10회(6개월 이내) 225만원. 엘리·지운 단독 1회 15만원, 5회(3개월 이내) 71.25만원, 10회(6개월 이내) 135만원. 단독에도 5회를 새로 넣었다.
- 수정: `lib/privateLesson.js` 신청 횟수·금액·할인 표시, `components/PrivateLessonBooking.js` 횟수·수강료 안내 5개 언어, `lib/teachers.js`·`components/PrivateLessons.js` 홈 카드 5회·10회 가격, `lib/i18n.js`·`lib/en.js` 할인 문구, `lib/curriculum.js` 개인레슨 기간 표기를 맞췄다. 대관료 회당 1만원 별도는 그대로다.
- 실제 신청 제출 테스트 안 함.

### 2026-12-26 19:20 · SISI (개인레슨 가격 표기)
- 지운 님 지시: 표기를 118만 7천 5백원, 71만 2천 5백원으로 한다.
- 수정: `lib/teachers.js` 홈 카드, `components/PrivateLessonBooking.js` 수강료 안내와 금액 표시 함수(1187500→118만 7천 5백원, 712500→71만 2천 5백원), `lib/privateLesson.js` 주석 표기를 바꿨다. 금액 자체는 그대로다.

### 2026-12-26 19:23 · SISI (개인레슨 대관료 안내 분리)
- 지운 님 지시: 개레 금액 안내에 대관료 별도 앞에 당구장 표시, 윗글과 분리, 선 하나 그으면 되겠다.
- 수정: `components/PrivateLessonBooking.js` 수강료 안내(feeBody) 마지막 대관료 줄 앞에 구분선(────────────)을 넣고 ※ 표시를 붙였다. 5개 언어 모두 적용.
- 추가 지시 반영: 수강료 안내는 분리하지 않고 그 안에서 짧은 선(────)으로 대관료 별도를 구분했다.

### 2026-12-26 19:32 · SISI (개인레슨 대관료 시간당 표기)
- 지운 님 지시: 시간당 1만원.
- 수정: `components/PrivateLessonBooking.js` 수강료 안내(feeBody) 대관료 문구를 '※ 대관료 별도(시간당 1만원)'으로 바꿨다. 5개 언어 모두 시간당으로 맞췄다.

### 2026-12-26 19:43 · SISI (신청 완료 화면 홈페이지 바로가기 버튼)
- 지운 님 지시: 신청하기 누른 다음 나오는 버튼을 오픈채팅방 말고 홈페이지 바로가기로 하고, 실제 바로가기나 앱 설치되도록 연결까지 한다. 지금 신청된 테스트는 한 번 더 테스트한 뒤 지운다(지금 지우지 않음).
- 수정: `components/ApplyForm.js` 신청 완료 화면의 오픈채팅 안내·입장 버튼·참여코드를 '홈페이지 바로가기 만들기' 버튼으로 교체(5개 언어). 브라우저 설치 프롬프트(beforeinstallprompt)가 있으면 눌러서 바로 설치하고, 없으면 안드로이드 크롬/아이폰 사파리 홈 화면 추가 방법을 안내한다.
- 수정: `public/sw.js` 최소 서비스워커 추가(캐시 없이 통과). 기존 manifest.webmanifest와 함께 앱 설치 조건을 갖춘다. PR #15(PWA)는 아직 열려 있고 기준이 오래돼 이번에는 합치지 않았다.
- 실제 신청 제출 테스트 안 함.
- 추가 지시 반영(같은 날): 신청 완료 안내 '신청이 접수되었습니다.' 아래에 '계좌 복사 후 입금을 완료하시면 48시간 이내에 문자가 발송되고 신청이 완료됩니다.'와 '※ 문자가 오지 않으실 경우 홈페이지 문의에서 문의해 주세요.'를 추가했다(5개 언어, 인텐시브 제외).

### 2026-12-26 19:48 · SISI (바로가기 자동 설치)
- 지운 님 지시: 바로가기가 각 폰 설정대로 자동으로 깔리게 할 수 없나.
- 확인: 안드로이드 크롬은 설치 신호(beforeinstallprompt)를 잡아 두면 버튼 한 번으로 폰 설치 창이 바로 뜬다. 사용자 확인 없이 몰래 설치는 브라우저가 막는다. 아이폰 사파리는 자동 설치 창 자체가 없어 공유→홈 화면에 추가 안내가 필요하다.
- 수정: `app/layout.js` 모든 화면에서 설치 신호를 먼저 잡고 서비스워커를 등록한다(신청서 화면에서만 잡던 것을 전역으로). `components/ApplyForm.js` 먼저 잡은 신호를 쓰고, 아이폰이면 안내를 바로 보여 준다. `app/manifest.js` id·scope·icon purpose 추가. `public/sw.js` fetch를 네트워크로 응답하게 했다.
- 실제 폰 설치 테스트 안 함.

### 2026-12-26 19:53 · SISI (바로가기 안내 보강)
- 지운 님 지적: 신청 완료 화면에 설명만 나오고 설치 창이 안 뜬다. 아이폰은 공유 버튼이 사파리에 가면 있나, 설명 부족인듯.
- 수정: `app/layout.js` 설치 신호 캡처를 Next Script에서 head 일반 스크립트로 바꿔 가장 먼저 잡는다.
- 수정: `components/ApplyForm.js` 기기·브라우저를 가려 안내를 나눴다. 아이폰 사파리는 아래 가운데 공유 버튼(네모+화살표 그림 포함)→홈 화면에 추가→추가 3단계. 아이폰 비사파리는 사파리에서만 되고 지금은 공유 버튼이 없다고 알리고 주소 복사 버튼 제공. 카카오톡·인스타그램 등 인앱 브라우저는 설치 창이 안 뜬다고 알리고 크롬으로 열기(intent) 버튼 제공. 안드로이드 크롬에서 신호가 없으면 이미 설치됐거나 준비 중일 수 있다고 알리고 ⋮ 메뉴 경로 안내. 5개 언어.
- 실제 폰 설치 테스트 안 함.

### 2026-12-26 19:57 · SISI (바로가기 안내 새로고침 문구 제거)
- 지운 님 지적: 새로고침하면 신청 완료 창이 없어지니 그 설명을 빼거나 다른 설명으로 바꿔야 한다. 아이폰은 나중에 확인.
- 수정: `components/ApplyForm.js` 설치 창이 안 떴을 때 안내에서 새로고침하라는 문구를 빼고, 없으면 나중에 홈페이지 첫 화면에서 같은 ⋮ 메뉴로 만들 수 있다고 바꿨다. 5개 언어.

### 2026-12-28 09:44 · SISI (PR #15 PWA 앱 설치 합침)

- 지운 님 지시: PR #15를 합쳐 배포한다.
- PR #15는 기준이 오래돼 충돌 상태였다. 현재 main의 메뉴 홈 바로가기 버튼·최소 서비스워커·manifest를 살리고, PR의 `/install` 설치 안내 페이지(5개 언어)와 manifest 바로가기(수업 일정·신청·명랑만화), `/sw.js` 헤더를 합쳤다. 메뉴 버튼 문구는 '앱 설치하기'로 맞췄다(5개 언어).
- PR에 함께 있던 수강생 앱 시험판(`/member-demo`)과 새 아이콘 파일은 넣지 않았다. 아이콘은 기존 흰 바탕 로고 아이콘을 쓴다.
- 실제 폰 설치 테스트 안 함.

### 2026-12-29 05:57 · El Torito Dot (검색 스키마·회차 안내·대표 주소)
- 지운 님 승인: 보고서 1~3번 적용. 실제 개강일·회차 데이터·수강료·커리큘럼은 수정하지 않는다.
- SEO: 기존 학원 JSON-LD에 정규 운영시간·공개 수강료 범위, 두 강사의 공개 소개 기반 Person 식별자와 상세페이지 스키마를 추가했다. www 호스트만 기존 경로·쿼리 유지 308 대표주소로 넘긴다.
- 중급·걷기 상세는 이번 개강일/차기 회차와 기간을 명시한다. 걷기 차기 기간은 달력의 실제 주차 수(4회) 기준. 320/393/720 브라우저, 홈·강사 JSON-LD, www 5개 경로 및 쿼리·기존 링크, 신청 화면 열기 검증; 실제 신청 제출 안 함. 기존 테스트 8개 중 1개(중상급 커리큘럼 준비중 기대치)는 변경 전 main에서도 동일하게 실패하여 별도 미수정. 생산 빌드는 통과.

### 2026-12-29 06:05 · El Torito Dot (보안 헤더·블로그 이미지 최적화 후보)
- PR #21 운영 배포 Vercel 성공 및 공개 GET 재검증(홈·강사·중급·걷기·초급·신청, www 5경로 308와 쿼리 유지) 후 지운 님의 4번 요청에 따른 별도 후보.
- nosniff·Referrer-Policy·SAMEORIGIN 및 낮은 위험의 CSP(base-uri/object-src/frame-ancestors/form-action) 추가. 기존 sw.js CSP와 캐시, YouTube/네이버 클립/지도 iframe, GA 스크립트, 신청 API·PWA 유지; 광범위 script/frame 제한은 아직 하지 않는다.
- 기존 로컬 블로그 JPG 74개 모두 원본/OG/RSS/외부 URL·비율을 보존하고, 빌드 시 원본 대비 품질·해상도·크기 확인을 통과한 WebP만 picture 대체 소스로 쓴다. 9,820,590→5,518,240 bytes(-43.8%), 최소 PSNR 38.01dB, 원본 URL 모두 정상. 향후 새 이미지도 같은 품질 검증을 자동 적용.
- 로컬 생산 빌드 성공. 16개 홈페이지 GET와 원본+WebP 148개 실제 응답, 이미지 형식/원본 bytes, OG/RSS JPG, 이전 308·307·서비스워커 검증 통과. 320/393/720 브라우저에서 실제 WebP 선택·화면 렌더링·신청 GET·지도/영상 DOM·PWA 확인(외부 트래픽/실신청 전송 차단). 기존 중상급 테스트 1개는 동일 baseline 실패이며 본 변경과 관계없음. 운영 배포 전 별도 승인 필요.

### 2026-12-29 06:20 · SISI (홈페이지 분석 2·3·5 해결)
- 지운 님 지시: 홈페이지 분석 항목 2(페이지별 검색 설명), 3(신청 마감·정원), 5(문구 다듬기) 해결 방안 실행.
- 2: 홈 설명을 스튜디오 전체 소개로, 초급 설명을 '홍대 탱고 초급 수업·초급 4기 모집 중'으로, 신청 설명을 신청 방법·48시간 문자 안내로, 아르헨티나 탱고(FAQ) 설명을 혼자·신발·결석·환불 질문 중심으로 각각 다르게 썼다. 설명이 없어 공통 설명을 물려받던 진행 중 수업 페이지(/classes/[id]/ongoing)에도 자체 설명과 대표 주소를 넣었다.
- 3: 정원·마감 숫자는 저장소와 기존 기록에서 확인되지 않아 지어내지 않았다. 지운 님 확인 필요: 초급 정원 몇 명인지, 신청 마감은 언제인지(개강일·전날 등).
- 5: 초급 소개 문구에서 '티쳐'를 '강사'로 바꾸고 과한 이모지(💃🕺🇦🇷👉🪄😁😘📌🩰💝⚡️)와 이중 느낌표를 정리했다. 한국어 원문(lib/curriculum.js)과 5개 언어(lib/i18n.js) 모두 맞췄다. 구조화 데이터 가격 범위 표기를 '초급 8주 10만원 · 상급 8주 28만원 · 가이드 쁘락띠까 1회 1만4천원'으로 분명히 했다. 운영시간은 확정값이라 그대로 뒀다.
- 확인: 변경 파일 문법 검사 통과(lib 3개). 생산 빌드는 작업 폴더에 node_modules가 없어 못 돌렸고, 기존 테스트 실패는 변경 전에도 있던 항목이다.

### 2026-12-29 06:31 · SISI (히어로 알약 탱고 표기)
- 지운 님 지시: 히어로 알약도 땅고를 탱고로 변경한다.
- 수정: `components/HomePage.js` 히어로 초급 알약 한국어 문구를 '땅고 처음이라면 · 초급 4기 보기 · 1/30 개강'에서 '탱고 처음이라면 · 초급 4기 보기 · 1/30 개강'으로 바꿨다. 다른 4개 언어(영어·중국어·일본어·스페인어) 히어로 문구에는 땅고 표기가 없어 그대로 뒀다.

### 2026-12-29 06:32 · SISI (초급 정원·신청 마감 표시)
- 지운 님 확정: 초급 정원 15커플, 신청 마감은 개강일.
- 수정: `components/CourseDetail.js` 초급 상세 정보표에 수강료 아래 정원(15커플)·신청 마감(개강일 · 개강 날짜) 줄을 5개 언어로 추가했다. 초급 상단 안내 박스 한국어 문구에도 '정원 15커플 · 신청 마감은 개강일'을 붙였다.
- 수정: `app/classes/[id]/page.js` 초급 검색·공유 설명에도 정원 15커플·신청 마감 개강일을 넣었다.

### 2026-12-29 16:36 · El Torito Dot (명랑만화 7화)
- 지운 승인된 7화 정식 스크롤을 누락 없이 11조각(총 12,364px)으로 등록. 실제 표지와 공개된 유튜브·네이버 링크를 추가. 다른 회차·수업 정보는 변경하지 않는다.
