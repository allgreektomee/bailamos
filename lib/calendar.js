/** 홈 주간·월간 일정의 달력 데이터.
 *
 *  지운 님이 구글 캘린더에 넣어 두는 일정(보라색 그룹 수업, 가이드 쁘락띠까, 해외·행사)을
 *  매달 만드는 달력 이미지와 같은 모양으로 옮겨 적었다. 원본 추출본(144건)은 저장소에 두지 않고,
 *  달력이 쓰는 값만 여기에 정리한다 — 달을 옮길 때는 해당 프로그램의 dates 만 고치면 된다.
 *
 *  cycles[].no  는 그 묶음 첫 날의 주차다. 8주 과정이 두 달에 걸쳐 이어지거나 쉬는 주가 있어도
 *  dates 순서대로 no, no+1 … 이 붙는다(예: 11/1 6주차 → 11/15 7주차).
 */

const DOW = ["일", "월", "화", "수", "목", "금", "토"];

/** 수업 장소. 과정에 place 를 적지 않으면 이 값이 붙는다. */
export const STUDIO = "스튜디오 엘리";
/** 수요일 인무땅(밀롱가) 장소 — 수업 장소와 다르다. */
export const ONADA = "오나다";

/** kind: class 연보라(정규 수업) · intensive 진보라(인텐시브) · special 마젠타 보라(특강)
 *        · practica 파랑(쁘락띠까) · event 주황(공연·대회·행사·해외) · milonga 빨강(수요일 인무땅) */
const programs = [
  // ── 그룹 수업 ──────────────────────────────────────────────
  {
    key: "intermediate",
    kind: "class",
    time: "20:00–21:10",
    note: "practica2130",
    href: "/classes/intermediate",
    apply: "intermediate",
    cycles: [
      { no: 1, dates: ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-21", "2026-12-28"] },
      // 2026-12-08 지운 님 지시 — 3/15(월)은 홍콩 일정이라 한 주 미뤄 3/22 개강, 8주를 채우려고 5/3 까지.
      // 같은 날 밤 공휴일 지시 — 3/8 은 밀롱가 특강 4주차(월 20:00)와 같은 시간이라 그날을 빼고,
      // 5/3(노동절 대체공휴일)도 빼고 한 주씩 밀어 5/17 종강(8주).
      // 2026-12-08 밤 지시 — 베이징 심사·공연이 4/5(월)까지로 늘어 그날 수업을 빼고,
      // 뒤를 한 주씩 밀어 5/24 종강(8주).
      { no: 1, dates: ["2027-03-22", "2027-03-29", "2027-04-12", "2027-04-19", "2027-04-26", "2027-05-10", "2027-05-17", "2027-05-24"] },
    ],
  },
  {
    key: "beginner-3",
    kind: "class",
    time: "18:10–19:10",
    href: "/classes/beginner",
    apply: "beginner",
    cycles: [{ no: 4, dates: ["2026-11-07", "2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"] }],
  },
  {
    key: "beginner-4",
    kind: "class",
    time: "18:10–19:10",
    href: "/classes/beginner",
    apply: "beginner",
    cycles: [
      // 2026-12-08 지운 님 지시 — 2/6 설날 휴강, 8주를 채우려고 3/27 까지 이어진다.
      // 같은 날 저녁 지시 — 3/13(토)은 홍콩 일정이라 그날을 빼고 뒤에 4/3 을 붙여 8주.
      // 같은 날 밤 지시 — 4/3(토)은 베이징 대회(4/2~4/4)라 빼고 4/10 종강(8주).
      { no: 1, dates: ["2027-01-30", "2027-02-13", "2027-02-20", "2027-02-27", "2027-03-06", "2027-03-20", "2027-03-27", "2027-04-10"] },
    ],
  },
  {
    key: "beginner-5",
    kind: "class",
    time: "18:10–19:10",
    href: "/classes/beginner",
    apply: "beginner",
    // 2026-12-08 밤 지운 님 지시 — 5/22(토)부터 초급 5기, 8주(종강 7/10).
    // 4월 초급 트레이닝 특강(4/17~5/15)이 끝난 다음 토요일이고, 공휴일과 겹치는 날은 없다.
    cycles: [
      { no: 1, dates: ["2027-05-22", "2027-05-29", "2027-06-05", "2027-06-12", "2027-06-19", "2027-06-26", "2027-07-03", "2027-07-10"] },
    ],
  },
  {
    key: "beginner-intermediate",
    kind: "class",
    href: "/classes/beginner-intermediate",
    apply: "beginner-intermediate",
    cycles: [
      // 2026-12-08 지운 님 지시 — 개강을 한 주 미뤄 1/9 개강, 2/6 설날 휴강, 8주.
      { no: 1, time: "17:00–18:00", dates: ["2027-01-09", "2027-01-16", "2027-01-23", "2027-01-30", "2027-02-13", "2027-02-20", "2027-02-27", "2027-03-06"] },
      // 다음 기수도 토요일 17:00 8주. 초중급 트레이닝 특강이 3/20~4/17 로 밀려 4/24 개강(2026-12-08 밤 지시).
      // 같은 날 밤 공휴일 지시 — 5/1(토)이 노동절이라 그날을 빼고 한 주씩 밀어 6/19 종강(8주).
      { no: 1, time: "17:00–18:00", dates: ["2027-04-24", "2027-05-08", "2027-05-15", "2027-05-22", "2027-05-29", "2027-06-05", "2027-06-12", "2027-06-19"] },
    ],
  },
  {
    key: "advanced",
    kind: "class",
    time: "20:00–21:20",
    href: "/classes/advanced",
    apply: "advanced",
    cycles: [
      { no: 1, dates: ["2027-01-07", "2027-01-14", "2027-01-21", "2027-01-28", "2027-02-04", "2027-02-11", "2027-02-18", "2027-02-25"] },
      // 2026-12-08 지운 님 지시 — 3/11(목)은 홍콩 일정이라 빼고 뒤에 4/29 를 붙여 8주.
      { no: 1, dates: ["2027-03-04", "2027-03-18", "2027-03-25", "2027-04-01", "2027-04-08", "2027-04-15", "2027-04-22", "2027-04-29"] },
    ],
  },
  {
    key: "upper-intermediate",
    kind: "class",
    time: "14:30–15:50",
    href: "/classes/upper-intermediate",
    apply: "upper-intermediate",
    cycles: [
      { no: 6, dates: ["2026-11-01", "2026-11-15", "2026-11-22"] },
      { no: 1, dates: ["2027-01-03", "2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31", "2027-02-14", "2027-02-21", "2027-02-28"] },
      // 2026-12-08 밤 지운 님 지시 — 4/25 개강을 5/23(일) 개강으로 연기.
      // 2026-12-09 지시 — 5/23 개강을 한 주 더 미뤄 5/30 개강.
      // 6/6(일)은 현충일이라 빼고 8주를 채워 7/25 종강.
      { no: 1, dates: ["2027-05-30", "2027-06-13", "2027-06-20", "2027-06-27", "2027-07-04", "2027-07-11", "2027-07-18", "2027-07-25"] },
    ],
  },
  {
    key: "intensive",
    kind: "intensive",
    time: "20:00–22:00",
    season: 10,
    href: "/classes/intensive",
    apply: "intensive",
    cycles: [
      {
        no: 1,
        dates: [
          "2026-11-03", "2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01", "2026-12-08",
          "2026-12-15", "2026-12-22", "2026-12-29", "2027-01-05", "2027-01-12", "2027-01-19",
          "2027-01-26", "2027-02-02", "2027-02-16", "2027-02-23", "2027-03-02", "2027-03-09",
          "2027-03-16", "2027-03-23", "2027-03-30", "2027-04-06", "2027-04-13", "2027-04-20",
        ],
      },
    ],
  },

  // ── 수요일 인무땅 ──────────────────────────────────────────
  // 해마다 매달 첫째 주 수요일만 빼고 연다(2·3·4·5번째 수요일).
  // 인무땅은 수업이 아니라 오나다에서 여는 밀롱가라 장소를 따로 적는다(수업은 기본값 STUDIO).
  {
    key: "inmu",
    kind: "milonga",
    place: ONADA,
    time: "20:00–24:00",
    // 인무땅 상세 페이지(2026-12-08). 수업이 아니라 신청 버튼(apply)은 달지 않고
    // 상세 패널에 '인무땅 안내' 링크만 붙는다.
    href: "/classes/inmudang",
    cycles: [
      {
        no: null,
        dates: [
          "2026-12-09", "2026-12-16", "2026-12-23",
          "2027-01-13", "2027-01-20", "2027-01-27",
          "2027-02-10", "2027-02-17", "2027-02-24",
          "2027-03-10", "2027-03-17", "2027-03-24", "2027-03-31",
          "2027-04-14", "2027-04-21", "2027-04-28",
          "2027-05-12", "2027-05-19", "2027-05-26",
          "2027-06-09", "2027-06-16", "2027-06-23", "2027-06-30",
        ],
      },
    ],
  },
  // 12/30 수요일은 같은 인무땅을 연말파티로 연다 — 달력에서 금색으로 따로 보이게 party 를 단다.
  {
    key: "inmu-year-end",
    kind: "milonga",
    place: ONADA,
    party: true,
    time: "20:00–24:00",
    href: "/classes/inmudang",
    cycles: [{ no: null, dates: ["2026-12-30"] }],
  },

  // ── 특강 · 트레이닝 ────────────────────────────────────────
  {
    key: "ocho",
    kind: "special",
    time: "17:00–18:00",
    href: "/classes/ocho",
    apply: "ocho",
    cycles: [{ no: 1, dates: ["2026-11-07", "2026-11-14", "2026-11-21", "2026-11-28", "2026-12-05"] }],
  },
  {
    key: "solo",
    kind: "special",
    time: "17:00–18:00",
    href: "/classes/ocho",
    apply: "ocho",
    // 2026-12-08 지운 님 지시 — 개강을 두 주 미뤄 3/13 개강(4주).
    // 같은 날 저녁 지시 — 3/13(토)이 홍콩 일정이라 한 주 더 밀어 3/20 개강.
    // 같은 날 밤 지시 — 4/3(토)베이징 대회로 빼고 4/10·4/17 주차(3/20~4/17, 4주).
    cycles: [{ no: 1, dates: ["2027-03-20", "2027-03-27", "2027-04-10", "2027-04-17"] }],
  },
  {
    key: "walk",
    kind: "special",
    time: "18:10–19:10",
    href: "/classes/walk",
    apply: "walk",
    // 2026-12-08 지운 님 지시 — 1/2 → 1/9 개강. 1/30 초급 4기 시작에 자리를 내주느라 이번 회차는 3주만 하고,
    // 기존 4주 커리큘럼은 초급 4기 8주(1/30~4/10)가 끝난 다음 주 회차로 넘긴다.
    // 2026-12-08 저녁 지시 — 초급 4기 종강이 밀려 4월 회차도 뒤로 밀림.
    // 같은 날 밤 지시 — 4/17 개강, 5/1(노동절) 건너뛰고 5/15 종강(4주).
    cycles: [
      { no: 1, dates: ["2027-01-09", "2027-01-16", "2027-01-23"] },
      { no: 1, dates: ["2027-04-17", "2027-04-24", "2027-05-08", "2027-05-15"] },
    ],
  },
  {
    key: "special-intermediate",
    kind: "special",
    time: "20:00–22:00",
    href: "/classes/special-intermediate",
    apply: "special-intermediate",
    cycles: [{ no: 1, dates: ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"] }],
  },
  // 밀롱가 특강(4주). 2027년은 월요일 20:00–22:00.
  // 2026-12-08 밤 공휴일 지시 — 2/8(월)이 설날 연휴라 빼고 한 주 미뤘는데, 다음 월요일 3/1 은
  // 삼일절 공휴일이라 건너뛰고 3/8 에 4주차를 둔다(2/1 · 2/15 · 2/22 · 3/8).
  {
    key: "milonga",
    kind: "special",
    time: "20:00–22:00",
    href: "/classes/milonga",
    apply: "milonga",
    cycles: [{ no: 1, dates: ["2027-02-01", "2027-02-15", "2027-02-22", "2027-03-08"] }],
  },
  // 대회 준비반(커플 전용 8주). 목요일 상급(20:00–21:20)이 끝난 뒤 21:30 에 시작한다.
  {
    key: "competition",
    kind: "special",
    time: "21:30–23:00",
    href: "/classes/competition",
    apply: "competition",
    cycles: [
      { no: 1, dates: ["2027-01-07", "2027-01-14", "2027-01-21", "2027-01-28", "2027-02-04", "2027-02-11", "2027-02-18", "2027-02-25"] },
    ],
  },
  {
    key: "giro",
    kind: "special",
    time: "14:30–15:50",
    href: "/classes/giro",
    apply: "giro",
    // 다음 회차 날짜는 아직 정해지지 않았다. 확정되면 여기에 기수를 더한다.
    // 2026-12-08 밤 지운 님 지시 — 3/7(일)부터 다음 중상급 개강 전까지 9주.
    // 3/14 는 홍콩 페스티발리또, 4/4 는 베이징 대회(4/2~4/4) 기간이라 뺐다.
    // 2026-12-09 지시 — 중상급이 5/30 개강으로 밀려 5/23(일)이 비었다. 이 날을 채우라는 지시는 아직 없어 9주 그대로 둔다.
    cycles: [
      { no: 1, dates: ["2026-11-29", "2026-12-06"] },
      { no: 1, dates: ["2027-03-07", "2027-03-21", "2027-03-28", "2027-04-11", "2027-04-18", "2027-04-25", "2027-05-02", "2027-05-09", "2027-05-16"] },
    ],
  },

  // ── 쁘락띠까 ──────────────────────────────────────────────
  // 운영 규칙 (2026-12-08 지운 님 지시): 현재 진행 중인 시즌 + 다음 2개 시즌까지 미리 잡아 둔다.
  // 예: 19번째가 진행 중이면 21번째까지 일정이 나와 있어야 하고, 20번째가 시작되면 22번째를 미리 잡는다.
  // 일정 규칙 (2026-12-09 지운 님 지시 "쁘락띠까 일정도 휴일에 안해 일정 잡을때 기억해줘"):
  //  쁘락띠까도 공휴일·연휴·해외 일정(베이징 대회·홍콩 페스티발리또 같은 휴일)에는 열지 않는다.
  //  그런 날은 빼고 뒤를 한 주씩 밀어 12주를 채운다.
  {
    key: "practica",
    kind: "practica",
    time: "16:00–19:00",
    href: "/classes/practica",
    apply: "practica",
    cycles: [
      {
        no: 7,
        season: 19,
        dates: ["2026-11-01", "2026-11-15", "2026-11-22", "2026-11-29", "2026-12-06", "2026-12-20"],
      },
      {
        no: 1,
        season: 20,
        // 2026-12-08 지운 님 지시 — 1/10(일)은 쉬지 않고 연다(1주 연기 뒤 1/10이 비어 있던 것을 메운다).
        // 같은 날 저녁 지시 — 3/14(일)을 3/7(일)로 당긴다(3/11~15 홍콩 일정). 20주년 행사가 있는 3/7 에 함께 선다.
        // 같은 날 밤 지시 — 6주차를 2/14(일)로 당기고 그 뒤를 한 주씩 당긴다. 2/7(설날 당일)은 휴강,
        // 3/14 는 홍콩 페스티발리또 주간이라 빼고 12주로 정리한다.
        // 2026-12-09 지시 — 4/4(일)가 베이징 대회 심사·공연(4/2~4/5) 기간이라 그날을 빼고 4/11 로 옮긴다(12주 종강).
        dates: [
          "2027-01-03", "2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31", "2027-02-14",
          "2027-02-21", "2027-02-28", "2027-03-07", "2027-03-21", "2027-03-28", "2027-04-11",
        ],
      },
      {
        no: 1,
        season: 21,
        // 2026-12-09 지시 — 20번째 종강이 4/11 로 밀려 21번째는 그 다음 주 4/18(일)부터 12주.
        // 6/6(현충일)은 빼고 한 주 밀어 7/11 종강(12주).
        dates: [
          "2027-04-18", "2027-04-25", "2027-05-02", "2027-05-09", "2027-05-16", "2027-05-23",
          "2027-05-30", "2027-06-13", "2027-06-20", "2027-06-27", "2027-07-04", "2027-07-11",
        ],
      },
    ],
  },
  {
    // 초급 정규수업(18:10–19:10) 뒤에 이어지는 50분 쁘락띠까.
    // 2026-12-08 지운 님 지시 — 토요일 18:10–19:10 수업(초급 정규반·초급 트레이닝 특강)이 있는 날에는
    // 항상 따라온다. 단 초급 정규반의 **1주차(첫날)와 8주차(종강날)에는 없다**: 첫날은 걷기·서기부터
    // 천천히 시작하는 날이고, 종강날은 수업 안에서 마무리하기 때문이다(지운 님 "초급 수업 첫날과
    // 8주 종강날은 초급 쁘락 없어"). 특강(walk) 회차에는 그대로 따라온다.
    // 날짜를 손으로 늘릴 때는 그 달 토요일 18:10 수업 목록과 이 목록을 견줘 비는 날이 없는지 확인한다.
    key: "beginner-practica",
    kind: "practica",
    time: "19:10–20:00",
    href: "/classes/practica",
    cycles: [
      {
        no: null,
        dates: [
          // 초급 3기 4~7주차(8주차 종강날 12/5 는 없음)
          "2026-11-07", "2026-11-14", "2026-11-21", "2026-11-28",
          // 초급 트레이닝 특강 1월 회차(3주) — 초급 4기 개강 전
          "2027-01-09", "2027-01-16", "2027-01-23",
          // 초급 4기 2~7주차(1주차 1/30 · 8주차 종강날 4/10 은 없음). 3/13 은 홍콩 일정으로 수업이 없다.
          "2027-02-13", "2027-02-20", "2027-02-27", "2027-03-06", "2027-03-20", "2027-03-27",
          // 초급 트레이닝 특강 4월 회차(4주, 4/17~5/15) — 5/1 노동절은 건너뜀
          "2027-04-17", "2027-04-24", "2027-05-08", "2027-05-15",
          // 초급 5기 2~7주차(5/22 1주차·7/10 8주차 종강날은 없음). 2026-12-08 밤 지시.
          "2027-05-29", "2027-06-05", "2027-06-12", "2027-06-19", "2027-06-26", "2027-07-03",
        ],
      },
    ],
  },
];

/** 하루 또는 여러 날짜에 걸친 행사·해외 일정. end 는 마지막 날(포함). */
const events = [
  { key: "tanggueros", kind: "event", date: "2026-11-08", end: "2026-11-08", place: "안단테" },
  { key: "luminoso", kind: "event", time: "20:00–01:00", date: "2026-12-04", end: "2026-12-04", place: "Andante" },
  { key: "singapore", kind: "event", date: "2026-12-10", end: "2026-12-14" },
  // 12/26 (공연)밀롱가 로까 — 20시부터 새벽 2시까지. 끝이 다음 날로 넘어가지만 26일 칸 하나에만 표시한다.
  { key: "roka", kind: "event", time: "20:00–02:00", date: "2026-12-26", end: "2026-12-26" },
  // 초급 시작 1년 — 이름은 해마다 '초급 시작 N년'으로 자동으로 늘어난다(i18n anniversaryName).
  { key: "anniversary", kind: "event", date: "2027-03-07", end: "2027-03-07" },
  // 2026-12-08 밤 지운 님 지시 — 베이징 심사·공연을 4/5(월)까지로 늘린다.
  { key: "beijing", kind: "event", date: "2027-04-02", end: "2027-04-05" },
  // 2026-12-08 밤 지운 님 지시 — 홍콩 페스티발리또(3/11~15)를 행사로 넣는다.
  { key: "hongkong", kind: "event", date: "2027-03-11", end: "2027-03-15" },
  // 판초 로레나 초청은 일정이 바뀔 예정이라 뺐다(2026-12-08 밤 지시).
];

/** 달력에 뿌릴 낱개 일정. 수업은 여기서 dates 를 펴고, 행사는 start~end 로 남긴다. */
export const calendarEvents = [
  ...programs.flatMap((program) =>
    (program.cycles || []).flatMap((cycle) =>
      cycle.dates.map((date, index) => ({
        date,
        end: date,
        key: program.key,
        kind: program.kind,
        time: cycle.time || program.time || null,
        note: program.note || null,
        weekNo: cycle.no ? cycle.no + index : null,
        season: cycle.season ?? program.season ?? null,
        href: cycle.href || program.href || null,
        apply: program.apply || null,
        party: program.party || false,
        place: program.place || STUDIO,
        // 새 과정·새 시즌이 처음 열리는 날에만 '개강' 표시를 붙인다.
        // 가이드 쁘락띠까는 개강 대신 패키지 신청 기간(1~3주차)을 '패키지ON' 으로 보여 준다.
        opening: program.key !== "practica" && cycle.no === 1 && index === 0,
        packageOn: program.key === "practica" && cycle.no != null && cycle.no + index <= 3,
      })),
    ),
  ),
  ...events.map((item) => ({
    ...item,
    weekNo: null,
    season: null,
    opening: false,
    packageOn: false,
  })),
].sort((a, b) => a.date.localeCompare(b.date) || String(a.time || "").localeCompare(String(b.time || "")));

export function dayOfWeek(iso) {
  return DOW[new Date(`${iso}T00:00:00`).getDay()];
}

function shift(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function monthIndex(year, month) {
  return year * 12 + (month - 1);
}

const FIRST = calendarEvents[0].date;
const LAST = calendarEvents.reduce((latest, event) => (event.end > latest ? event.end : latest), FIRST);

/** 달력이 넘길 수 있는 첫 달·마지막 달 (monthIndex 값). */
export const firstCalendarMonth = monthIndex(Number(FIRST.slice(0, 4)), Number(FIRST.slice(5, 7)));
export const lastCalendarMonth = monthIndex(Number(LAST.slice(0, 4)), Number(LAST.slice(5, 7)));

/** 그 과정의 다음 개강 일정. 달력에서 '개강' 표시가 붙은(=한 기수의 첫 회차) 일정 중
 *  오늘 이후 가장 가까운 것을 돌려주고, 없으면 null 이다.
 *  수업 상세 페이지의 '다음 수업 미리보기'가 개강 예정일을 여기서 가져간다. */
export function nextOpening(applyKey, today) {
  if (!applyKey || !today) return null;
  return (
    calendarEvents.find(
      (event) => event.apply === applyKey && event.opening && event.date >= today,
    ) || null
  );
}

/** 그 과정의 기수(cycle)를 달력 데이터에서 그대로 편다 — 기수마다 첫 회차(개강일)와 회차 날짜들.
 *  개강 표시(opening)가 붙지 않는 쁘락띠까 시즌도 '시즌 시작일'로 잡히도록
 *  여기서는 opening 플래그를 보지 않고 cycle 의 첫 날짜를 쓴다.
 *  apply 키가 같은 프로그램이 여럿일 수 있어(예: 초급 정규반 beginner-3·beginner-4) 날짜순으로 합친다. */
function programCycles(applyKey) {
  return programs
    .filter((program) => (program.apply || program.key) === applyKey)
    .flatMap((program) =>
      (program.cycles || []).map((cycle) => ({
        start: cycle.dates[0],
        end: cycle.dates[cycle.dates.length - 1],
        dates: cycle.dates,
        time: cycle.time || program.time || null,
        no: cycle.no,
        season: cycle.season ?? program.season ?? null,
      })),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** 그 과정의 다음 기수 — 오늘(당일 포함) 이후에 시작하는 첫 기수.
 *  after 를 주면 그 날(지금 기수의 마지막 수업)보다 뒤에 시작하는 기수만 고른다 —
 *  달력에 지금 기수의 이어지는 회차(예: 6주차)가 따로 적혀 있어도 다음 기수로 잘못 잡지 않게.
 *  수업 상세의 '개강일'이 3주차 뒤에 자동으로 넘어갈 때, 그리고 아직 기수가 없는 과정이
 *  다음 개강일을 보여 줄 때 쓴다. 달력에 다음 기수가 없으면 null 이다(화면은 '추후 공지 · 준비중'). */
export function nextCohortFromCalendar(applyKey, today, after = null) {
  if (!applyKey || !today) return null;
  return (
    programCycles(applyKey).find(
      (cycle) => cycle.start >= today && (!after || cycle.start > after),
    ) || null
  );
}

/** 그 과정의 개강 일정 가운데 기준일 '뒤'의 첫 개강(기준일 당일은 뺀다).
 *  다음 기수를 이미 공지해 메인 상세가 그 기수로 바뀐 과정에서, '다음 수업 미리보기'가
 *  그다음(다다음) 기수의 개강 예정일을 잡을 때 쓴다 — lib/curriculum.js 의 resolveCourse. */
export function openingAfter(applyKey, iso) {
  if (!applyKey || !iso) return null;
  return (
    calendarEvents.find(
      (event) => event.apply === applyKey && event.opening && event.date > iso,
    ) || null
  );
}

/** 그 달에 걸린 일정. 여러 날 행사는 걸친 날마다 한 줄씩 나오고, 첫날에만 이름을 단다. */export function monthEvents(year, month) {
  const head = `${year}-${String(month).padStart(2, "0")}-01`;
  const tail = `${year}-${String(month).padStart(2, "0")}-${String(new Date(year, month, 0).getDate()).padStart(2, "0")}`;
  const out = [];
  calendarEvents.forEach((event) => {
    if (event.end < head || event.date > tail) return;
    let date = event.date < head ? head : event.date;
    const end = event.end > tail ? tail : event.end;
    for (let guard = 0; guard < 62; guard += 1) {
      out.push({
        ...event,
        date,
        dow: dayOfWeek(date),
        from: event.date,
        to: event.end,
        spanStart: date === event.date,
        spanEnd: date === event.end,
      });
      if (date >= end) break;
      date = shift(date, 1);
    }
  });
  return out.sort((a, b) => a.date.localeCompare(b.date) || String(a.time || "").localeCompare(String(b.time || "")));
}

/** 인무땅(밀롱가) 다음 일정 — 오늘(당일 포함) 이후 가장 가까운 count개.
 *  인무땅 상세 페이지(/classes/inmudang)의 '다음 인무땅'이 여기서 날짜를 가져간다.
 *  연말파티처럼 party 가 붙은 날도 같은 인무땅이라 함께 나온다. */
export function upcomingMilongas(today, count = 3) {
  if (!today) return [];
  return calendarEvents
    .filter((event) => event.kind === "milonga" && event.date >= today)
    .slice(0, count);
}
