/** 공통 신청 폼. 시트에는 option 문자열이 신청과정 열로 들어간다. */
import { calendarEvents, lifecycleCohorts, nextCohortFromCalendar } from "./calendar.js";
import { classes, courseLifecycle, getCourse, openingFor, recruitmentNotice, resolveCourse, seoulToday } from "./curriculum.js";

export const applyCourses = [
  { id: "beginner", option: "1 초급" },
  { id: "beginner-intermediate", option: "2 초중급" },
  { id: "intermediate", option: "3 중급" },
  { id: "upper-intermediate", option: "4 중상급" },
  { id: "advanced", option: "5 상급" },
  { id: "intensive", option: "6 인텐시브" },
  { id: "walk", option: "9 초급 트레이닝 특강" },
  { id: "ocho", option: "8 초중급 트레이닝 특강" },
  { id: "special-intermediate", option: "14 중급 트레이닝 특강" },
  { id: "competition", option: "16 대회 준비반" },
  { id: "giro", option: "12 중상급 피구라 특강" },
  { id: "special-advanced", option: "15 상급 뮤직 특강" },
  { id: "milonga", option: "10 밀롱가 특강" },
  { id: "vals", option: "11 발스 특강" },
  { id: "practica", option: "13 가이드 쁘락띠까" },
];

export const applyRoles = ["리더", "팔로워", "커플"];

/** 복수신청에서 제외하는 과정(2026-12-16 지운 님 지시, 2026-12-22 중상급 해제): 인텐시브·커플 전용(대회 준비반)은 별도 신청이다. 중상급은 복수신청 가능하고 쁘락띠까 패키지도 함께 고를 수 있다.
 *  이 과정이 기본 과정이면 다른 수업을 함께 고를 수 없고, 다른 과정과 함께 이 과정을 추가할 수도 없다. */
export function isMultiExcluded(id) {
  return id === "intensive" || isCoupleOnly(id);
}

/** 복수신청으로 함께 고른 과정의 금액(한국어 금액). 초급은 once, 나머지는 고른 신청구분 금액이다.
 *  일일수강은 주차 선택이 필요해 복수신청 추가 과정에서는 받지 않는다. */
export function applyExtraPrice(id, batch) {
  if (id === "beginner") return applyPrices[id]?.once || "";
  return applyBatchPrice(id, batch);
}
/** 신청구분(기수·재수강·일반)을 고르게 하지 않는 과정: 초급.
 *  쁘락띠까는 기수·재수강 대신 패키지 / 연속 패키지 두 가지를 고른다(applyBatchesPractica).
 *  인텐시브는 고른 신청구분에 맞는 수업료 안내만 보여 주려고 신청구분을 받는다. */
export function hasBatch(id) {
  // 대회 준비반은 커플로만 받지만, 8주 커플 신청과 일일수강(1커플/1회) 두 가지를 고르므로 신청구분이 있다.
  if (isCoupleOnly(id)) return true;
  return id !== "beginner";
}

/** 커플로만 신청받는 과정. 포지션 대신 리더·팔로워 닉네임을 각각 받고,
 *  시트 포지션 칸에는 '커플', 이름 칸에는 '리더 & 팔로워'가 들어간다. */
export function isCoupleOnly(id) {
  return id === "competition";
}

/** 커플 신청을 시트 이름 칸에 적는 값. */
export function coupleName(leader, follower) {
  return `${leader} & ${follower}`;
}

export const applyBatches = ["B.T 기수 신청", "재수강", "일반 신청"];
/** 인텐시브반만 신청구분이 네 가지다("일반 재수강"은 인텐시브에서만 쓴다). */
export const applyBatchesIntensive = ["일반 신청", "일반 재수강", "B.T 기수 신청", "재수강"];
/** 쁘락띠까는 참여 방식이 두 가지다(2026-12-04 '일일 참여'는 신청 구분에서 뺐다).
 *  화면에는 '패키지 신청' · '연속 신청'으로 보이고, 시트에 적히는 값은 기존 문자열 그대로 둔다. */
export const applyBatchesPractica = ["쁘락띠까 패키지", "연속 패키지"];
/** 대회 준비반의 신청구분(2026-12-08 지운 님 지시). 8주 커플 신청이 기본이고,
 *  그 아래 일일수강 신청 상자(applyDayBatch)가 함께 열린다. 두 가지 모두 커플 단위다. */
export const applyBatchesCompetition = ["커플 신청"];
/** 특강 과정(2026-12-21 지운 님 지시): 기수·일반 구분 없이 '특강 신청' 하나와 일일수강만 고른다.
 *  특강은 기수할인이 적용되지 않는다. */
export const applySpecialBatch = "특강 신청";
export const applyBatchesSpecial = [applySpecialBatch];
const specialCourseIds = ["walk", "ocho", "special-intermediate", "giro", "special-advanced", "milonga", "vals"];
export function isSpecialCourse(id) {
  return specialCourseIds.includes(id);
}

/** 그 과정의 신청구분 목록. 다른 과정은 기존 세 가지 그대로다. */
export function applyBatchesFor(id) {
  if (id === "intensive") return applyBatchesIntensive;
  if (id === "practica") return applyBatchesPractica;
  if (isCoupleOnly(id)) return applyBatchesCompetition;
  if (isSpecialCourse(id)) return applyBatchesSpecial;
  return applyBatches;
}

/** 기수·재수강·일반 세 구분이 있는 모든 과정에 함께 고를 수 있는 '일일수강 신청'.
 *  신청구분 3칸 격자에는 넣지 않고 그 아래 얇은 상자 하나로 따로 그린다(components/ApplyForm.js).
 *  시트 신청구분 칸에는 '일일수강 신청 (3만원)'처럼 금액과 함께 적힌다. */
export const applyDayBatch = "일일수강 신청";

/** 그 과정에 일일수강 신청 상자를 두는지. 인텐시브·쁘락띠까는 자기 신청구분을 그대로 쓴다. */
export function hasDayOption(id) {
  return hasBatch(id) && id !== "intensive" && id !== "practica";
}

/** 화면·서버가 받아 주는 신청구분 전체. 일일수강 신청까지 포함한다. */
export function applyBatchOptions(id) {
  const base = applyBatchesFor(id);
  return hasDayOption(id) ? [...base, applyDayBatch] : base;
}

/** 신청구분 아래에 '쁘락띠까 패키지 함께 신청'을 함께 고를 수 있는 과정. 지금은 중상급만. */
export function hasPackage(id) {
  return id === "upper-intermediate";
}
/** 중상급 수업(8주)에 이어지는 쁘락띠까 50% 할인 패키지 금액. */
export const practicaPackagePrice = "5만6천원";

/** 일일수강이 열리는 과정은 날짜를 여러 개 고를 수 있다. */
export function hasMultiDay(id) {
  return Boolean(id) && hasDayOption(id);
}

/** 그 과정의 일일수강 1회 금액에 주차 수를 곱한 금액. 주차를 고르기 전(0)에는 1회 금액이다. */
export function dayWeeksTotal(id, count = 1) {
  const day = applyPrices[id]?.day || "";
  if (!day) return "";
  return timesWon(day, Math.max(1, Number(count) || 1));
}

/** 화면 표기용. 초급은 금액 하나, 나머지는 기수 / 일반.
 *  값은 한국어 금액("10만원", "14만4천원")으로 두고, 화면에서 won(lang, 값)으로 언어별 표기를 만든다.
 *  "00만원"은 아직 정해지지 않은 자리표시자다.
 *  retake 가 있는 과정은 일반 · B.T 기수자 · 재수강 세 금액을 따로 보여 준다.
 *  인텐시브는 openRetake(일반 재수강)까지 네 금액이다. */
export const applyPrices = {
  beginner: { once: "10만원" },
  // 대회 준비반: once 는 8주 1커플 금액, day 는 일일수강 1커플 금액(1회).
  competition: { once: "56만원", day: "8만원" },
  // day 는 일일수강 신청 1회 금액이다(일반 신청 8주 수업료의 1회분 + 5천원).
  // 일반 수업료가 아직 '00만원'인 과정은 day 를 두지 않아 금액 없이 상자만 보인다.
  "beginner-intermediate": { open: "16만원", cohort: "14만4천원", retake: "12만8천원", "day": "2만5천원" },
  intermediate: { open: "20만원", cohort: "18만원", retake: "16만원", "day": "3만원" },
  intensive: { open: "90만원", openRetake: "81만원", cohort: "81만원", retake: "72만원" },
  "upper-intermediate": { open: "24만원", cohort: "21만6천원", retake: "19만2천원", "day": "3만5천원" },
  // 2026-12-09 지운 님 확정 — 상급은 1회 3만5천원 × 8주. 일반 28만원, 기수 10% 25만2천원, 재수강 20% 22만4천원,
  // 일일수강은 정규반 규칙대로 1회분 + 5천원 = 4만원.
  advanced: { open: "28만원", cohort: "25만2천원", retake: "22만4천원", "day": "4만원" },
  // 2026-12-08 지운 님 지시 — 토요일 수업은 모두 1회 2만원.
  // 초급 트레이닝 특강은 1회 2만원 × 3주 = 6만원, 일일수강은 기존 규칙(1회분 + 5천원)대로 2만5천원.
  walk: { cohort: "6만원", open: "6만원", "day": "2만5천원" },
  // 초중급 트레이닝 특강은 1회 2만원 × 4주 = 8만원, 일일수강 2만5천원(다음 회차 3/20 개강, 준비중).
  ocho: { cohort: "8만원", open: "8만원", "day": "2만5천원" },
  // 2026-12-09 지운 님 확정 — 중급 트레이닝 특강은 1회 2만5천원 × 4주 = 10만원.
  // 다른 특강(walk·ocho·giro)처럼 기수 할인 없이 일반·기수 같은 금액, 일일수강은 1회분 + 5천원 = 3만원.
  "special-intermediate": { cohort: "10만원", open: "10만원", "day": "3만원" },
  // 중상급 특강(히로, 2주)은 기수 할인 없이 모두 8만원. 1회(4만원) + 5천원 = 일일수강 4만5천원.
  giro: { cohort: "8만원", open: "8만원", "day": "4만5천원" },
  "special-advanced": { cohort: "00만원", open: "00만원" },
  milonga: { cohort: "00만원", open: "00만원" },
  vals: { cohort: "00만원", open: "00만원" },
  practica: { day: "1만4천원", pack: "13만원", renew: "12만원" },
};
/** 인텐시브 수업료 안내(신청 페이지에서 인텐시브를 골랐을 때만 입금자명 자리에 보인다. 상세 페이지에는 두지 않는다).
 *  네 신청구분을 모두 보여 준다. total 은 24주 48시간 총액, split 은 분납 [1회차 수업료, 보증금, 2회차, 3회차].
 *  보증금은 마지막 4주 수업료로 대체된다. discount 는 화면에 붙는 할인 라벨의 i18n 키(없으면 빈 값).
 *  문구는 lib/i18n.js 의 feeGuideXxx 키. */
export const intensiveFees = [
  { batch: "일반 신청", total: "90만원", split: ["30만원", "15만원", "30만원", "15만원"], discount: "" },
  { batch: "일반 재수강", total: "81만원", split: ["27만원", "13.5만원", "27만원", "13.5만원"], discount: "applyPriceOff10" },
  { batch: "B.T 기수 신청", total: "81만원", split: ["27만원", "13.5만원", "27만원", "13.5만원"], discount: "applyPriceOff10" },
  { batch: "재수강", total: "72만원", split: ["24만원", "12만원", "24만원", "12만원"], discount: "applyPriceOff20" },
];
/** 수업료 안내 표에 그릴 줄. 포지션 '커플'은 두 사람 수업료라 총액과 분납 네 금액을 모두 두 배로 만든다.
 *  "13.5만원" 같은 소수점 금액도 timesWon 이 원 단위로 계산해 "27만원"처럼 같은 꼴로 돌려준다. */
export function intensiveFeeRows(couple = false) {
  if (!couple) return intensiveFees;
  return intensiveFees.map((row) => ({
    ...row,
    total: timesWon(row.total, 2),
    split: row.split.map((amount) => timesWon(amount, 2)),
  }));
}
/** 신청서 '수업 정보는 어디에서 알게 되셨나요?' 선택지 (2026-12-20 지운 님 지시).
 *  부담 없이 고르도록 우선순위 3개 + 기타(주관식)만 둔다.
 *  인스타그램(비팔로워 도달·프로필 방문이 가장 큼), 네이버 블로그·검색(검색 유입),
 *  지인 추천(소개 유입). 나머지는 기타에 직접 적는다. */
export const applySources = [
  "인스타그램",
  "네이버 블로그·검색",
  "지인 추천",
  "기타",
];
/** 기타를 고르면 나오는 드롭박스 (2026-12-26 지운 님 지시).
 *  첫 번째는 다른 경로(표시 문구, 고르면 주관식 칸에 직접입력 안내), 그 아래 나머지 공식 채널 전부. 채널을 고르면 시트에 '기타: 채널명'으로 들어간다. */
export const applyOtherSources = [
  "직접입력",
  "유튜브",
  "페이스북",
  "스레드",
  "X",
  "틱톡",
  "네이버 카페",
  "네이버 클립",
  "티스토리",
  "레드노트",
  "네이버 지도",
  "카카오맵",
  "구글 지도",
  "네이버 검색",
  "구글 검색",
  "오픈채팅방",
  "외부단톡방",
  "다음 카페",
];
/** 고른 신청구분의 수업료(한국어 금액). 그 과정에 없는 구분이면 빈 문자열.
 *  화면 표시와 서버가 보내는 합계가 어긋나지 않도록 한 곳에서만 계산한다. */
export function applyBatchPrice(id, batch) {
  const row = applyPrices[id];
  if (!row || !hasBatch(id)) return "";
  // 대회 준비반은 금액이 처음부터 커플 금액이다 — 커플 신청은 8주 금액, 일일수강은 1회 금액.
  if (isCoupleOnly(id)) {
    if (batch === applyDayBatch) return row.day || "";
    if (batch === "커플 신청") return row.once || "";
    return "";
  }
  // 쁘락띠까는 고른 참여 방식의 금액 하나만 쓴다.
  // '일일 참여'는 이제 신청 구분에 없지만, 예전에 보낸 신청을 다시 읽을 때를 위해 금액은 남겨 둔다.
  if (id === "practica") {
    if (batch === "일일 참여") return row.day;
    if (batch === "쁘락띠까 패키지") return row.pack;
    if (batch === "연속 패키지") return row.renew;
    return "";
  }
  if (batch === applyDayBatch) return row.day || "";
  if (!row.cohort) return "";
  if (batch === "재수강") return row.retake || row.cohort;
  if (batch === "일반 재수강") return row.openRetake || row.cohort;
  if (batch === "일반 신청" || batch === applySpecialBatch) return row.open;
  return row.cohort;
}

/** 시트 신청구분 칸에 적는 값: '일반 신청 + 쁘락 (29만6천원)'.
 *  금액은 applyPrices·practicaPackagePrice 를 그대로 읽으므로 금액을 고치면 시트에도 바뀐 금액이 들어간다.
 *  초급은 신청구분이 없어 '(10만원)'만, 아직 정해지지 않은 금액('00만원')은 금액 없이 구분만 적는다. */
export function applyBatchLabel(id, batch, withPackage = false, couple = false, dayCount = 1) {
  // 커플 전용 과정은 금액이 커플 금액이다. 시트에는 '커플 신청 (56만원)' · '일일수강 신청 (8만원)' 처럼 적는다.
  // 대회 준비반 일일수강은 고른 주차 수만큼 더한 금액을 적는다('일일수강 신청 (16만원)').
  if (isCoupleOnly(id)) {
    if (batch === applyDayBatch) {
      const day = hasMultiDay(id) ? dayWeeksTotal(id, dayCount) : applyPrices[id]?.day || "";
      return day ? `일일수강 신청 (${day})` : "일일수강 신청";
    }
    const couple = applyPrices[id]?.once || "";
    return couple ? `커플 신청 (${couple})` : "커플 신청";
  }
  const row = applyPrices[id];
  const base = batch === applyDayBatch ? dayWeeksTotal(id, dayCount) : hasBatch(id) ? applyBatchPrice(id, batch) : row?.once || "";
  const pack = withPackage && hasPackage(id);
  // 포지션 '커플'은 두 사람 수업료라 합계를 두 배로 적는다(쁘락뗀까 패키지 금액까지 함께).
  const sum = base && !/^0+만원$/.test(base) ? (pack ? addWon(base, practicaPackagePrice) : base) : "";
  const amount = coupleTotal(id, sum, couple);
  const label = pack ? `${batch} + 쁘락` : batch;
  return amount ? `${label ? `${label} ` : ""}(${amount})` : label;
}

/** "2026-12-07" 처럼 생긴 날짜를 "12/7" 로 줄인다. "12/7"꼴이 아니면 빈 문자열. */
export function monthDay(iso) {
  const match = String(iso || "").match(/^\d{4}-(\d{2})-(\d{2})$/);
  return match ? `${Number(match[1])}/${Number(match[2])}` : "";
}

/** 선택한 기수에서 아직 시작하지 않은 실제 회차만 돌려준다. */
export function remainingWeeks(id, now = new Date(), currentOnly = false) {
  const course = getCourse(id);
  if (!course || !hasDayOption(id)) return [];
  const today = seoulToday(now);
  const view = resolveCourse(id, today);
  const target = currentOnly ? view?.ongoingCourse || course : view?.course || course;
  if (currentOnly && (!target.start || target.start > today || (target.end && target.end < today))) return [];
  const bound = Boolean(target.start && target.end && target.end >= today);
  const upcoming = calendarEvents
    .filter((event) => event.apply === id && event.weekNo != null)
    .filter((event) => {
      if (bound && (event.date < target.start || event.date > target.end)) return false;
      const start = sessionStart(event.date, event.time);
      return start && start.getTime() > now.getTime();
    })
    .map((event) => ({
      weekNo: event.weekNo,
      date: event.date,
      topic: target.weeks?.[event.weekNo - 1]?.topic || "",
    }));
  const rows = [];
  for (const row of upcoming) {
    const prev = rows[rows.length - 1];
    if (prev && row.weekNo <= prev.weekNo) break;
    rows.push(row);
  }
  return rows;
}

/** 달력의 '20:00–21:10' 을 그날 그 시각(한국 시각)으로 바꿉니다. 시간이 없으면 그날 0시. */
function sessionStart(date, time) {
  const day = String(date || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const head = String(time || "").split(/[\u2013~-]/)[0].trim();
  const hhmm = /^\d{1,2}:\d{2}$/.test(head) ? head.padStart(5, "0") : "00:00";
  const parsed = new Date(`${day}T${hhmm}:00+09:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** "16만원" · "5만6천원" 같은 한국어 금액을 더해 같은 꼴의 한국어 금액으로 돌려준다. */
export function addWon(...amounts) {
  return formatWon(amounts.reduce((total, amount) => total + wonValue(amount), 0));
}

/** 한국어 금액에 배수를 곱한다. 커플 신청(두 사람 수업료)의 두 배 금액을 만들 때 쓴다. */
export function timesWon(amount, times = 1) {
  return formatWon(wonValue(amount) * times);
}

/** 포지션 '커플'은 두 사람 수업료라 금액을 두 배로 본다.
 *  대회 준비반은 금액 자체가 커플 금액이고, 아직 정해지지 않은 금액('00만원')은 두 배로 만들지 않는다. */
export function coupleTotal(id, amount, couple = false) {
  if (!couple || !amount || isCoupleOnly(id) || /^0+만원$/.test(amount)) return amount;
  return timesWon(amount, 2);
}

function formatWon(value) {
  const man = Math.floor(value / 10000);
  const rest = value - man * 10000;
  if (!rest) return `${man}만원`;
  return `${man}만${rest / 1000}천원`;
}

function wonValue(amount) {
  const text = String(amount || "").replace(/\s/g, "");
  const man = text.match(/(\d+(?:\.\d+)?)만/);
  const cheon = text.match(/(\d+(?:\.\d+)?)천/);
  if (!man && !cheon) {
    const plain = Number(text.replace(/원$/, ""));
    return Number.isFinite(plain) ? plain : 0;
  }
  return (man ? Number(man[1]) * 10000 : 0) + (cheon ? Number(cheon[1]) * 1000 : 0);
}

/** 입금자명 옆에 공개로 보여 주고, 계좌 복사 버튼이 이 문자열을 클립보드에 넣는다(2026-12-16 지운 님 지시). */
export const depositAccount = "7942-26-12330";

export function applyCourseById(id) {
  return applyCourses.find((course) => course.id === id) || null;
}

export function applyHref(id) {
  if (!applyCourseById(id)) return "";
  return `/apply?course=${encodeURIComponent(id)}`;
}

/** ── 신청 버튼 자동 활성/비활성 (2026-12-07 지운 님 지시) ─────────────────────
 *  · 준비중(soon) 과정은 언제나 닫는다.
 *  · 인텐시브는 개강 뒤 8주차까지 열고, 9주차부터 자동으로 닫는다(달력의 24회차 날짜 기준).
 *  · 가이드 쁘락띠까는 시즌 3주차까지 열고, 4주차부터 자동으로 닫는다.
 *    (19번째 시즌처럼 이미 3주차를 넘긴 시즌은 닫혀 있고, 새 시즌 1~3주차에 다시 열린다.)
 *  · 그 밖의 모집중(open)·진행중(ongoing) 과정은 연다.
 *  오늘은 한국 시간 기준이다. 화면(components)은 이 함수 하나만 보면 되고,
 *  달력에 다음 회차가 생기면 저절로 따라간다.
 */
const PRACTICA_OPEN_WEEKS = 3; // 시즌 1~3주차까지 패키지 신청
const INTENSIVE_OPEN_WEEKS = 8; // 개강 뒤 8주차까지
// 2026-12-22 지운 님 지시 — 인텐시브는 상단 개강 목록에서 내리고 신청 버튼을 비활성화한다.
// 다시 열 때는 이 값을 false 로 바꾼다.
const INTENSIVE_APPLY_CLOSED = true;

function dayKey(today) {
  return typeof today === "string" && /^\d{4}-\d{2}-\d{2}$/.test(today) ? today : seoulToday();
}

/** 달력에서 그 과정의 회차 날짜만 뽑는다. */
function sessionDates(key) {
  return calendarEvents.filter((event) => event.key === key).map((event) => event.date).sort();
}

/** 인텐시브 오늘 주차 — 개강 전이면 0, 개강일이 1주차. */
function intensiveWeek(today) {
  const passed = sessionDates("intensive").filter((date) => date <= today).length;
  return passed;
}

/** 패키지 선접수는 다음 시즌이 시작하기 전에도 열 수 있다. */
const PRACTICA_EARLY_OPEN = { 20: "2026-12-20" };

function practicaPackageWindow(today) {
  const seasons = new Map();
  for (const event of calendarEvents) {
    if (event.key !== "practica" || event.season == null || !Number.isFinite(event.weekNo)) continue;
    if (!seasons.has(event.season)) seasons.set(event.season, []);
    seasons.get(event.season).push({ date: event.date, weekNo: event.weekNo });
  }
  const list = [...seasons.entries()].map(([season, weeks]) => {
    weeks.sort((a, b) => a.date.localeCompare(b.date));
    return { season, first: weeks[0].date, last: weeks.at(-1).date, weeks };
  }).sort((a, b) => a.first.localeCompare(b.first));

  const early = list.find(({ season, first }) =>
    PRACTICA_EARLY_OPEN[season] && today >= PRACTICA_EARLY_OPEN[season] && today < first,
  );
  const active = list.find(({ first, last }) => first <= today && today <= last);
  const target = early || active || list.find(({ first }) => today < first);
  if (!target) return { open: false, reason: "window", week: null, opening: null };

  // 3주차 수업일 자정까지 포함. 4주차 수업일까지 기다리지 않는다.
  const deadline = target.weeks.find(({ weekNo }) => weekNo === PRACTICA_OPEN_WEEKS)?.date;
  const week = target.weeks.filter(({ date }) => date <= today).at(-1)?.weekNo ?? 0;
  const open = Boolean(deadline && today <= deadline);
  return { open, reason: open ? "" : "window", week, opening: target.first };
}

/** 지금 이 과정의 신청 버튼을 눌러도 되는지.
 *  { open, reason: "" | "soon" | "window" | "none", week } */
export function applyWindow(id, today, mode = "") {
  const day = dayKey(today);
  const course = getCourse(id);
  if (!course) return { open: false, reason: "none", week: null };
  if (id === "practica") return practicaPackageWindow(day);
  const lifecycle = courseLifecycle(id, day);
  if (lifecycle) {
    if (mode === "oneday") {
      const active = lifecycle.ongoingCourse || lifecycle.active;
      const open = hasDayOption(id) && Boolean(active?.sessions.some((session) => session >= day));
      return { open, reason: open ? "" : "window", week: null };
    }
    const current = lifecycle.course;
    const open = current.status === "open" || (current.status === "ongoing" && lifecycle.active?.start === current.start);
    return { open, reason: open ? "" : current.status === "soon" || current.start ? "soon" : "window", week: null };
  }
  if (id === "competition") {
    const current = resolveCourse(id, day).course;
    const open = Boolean(current.cohortApproved && current.end && day <= current.end);
    return { open, reason: open ? "" : "window", week: null };
  }
  if (course.status === "soon") return { open: false, reason: "soon", week: null };
  if (id === "intensive") {
    const week = intensiveWeek(day);
    const open = !INTENSIVE_APPLY_CLOSED && week <= INTENSIVE_OPEN_WEEKS;
    return { open, reason: open ? "" : "window", week };
  }
  return { open: true, reason: "", week: null };
}

/** 화면에서 버튼을 잠글지 정하는 한 줄짜리 도우미. */
export function isApplyClosed(id, today) {
  return !applyWindow(id, today).open;
}

/** ── 과정 선택 목록 정렬 (2026-12-07 지운 님 지시) ───────────────────────────
 *  신청이 열린 과정을 위로, 준비중·신청 기간이 지난 과정을 아래로 내린다.
 *  위 그룹은 '지금 신청하게 되는 기수'의 개강일이 이른 순서다 — 진행 중인 기수가 있으면
 *  그 개강일이 가장 이르므로 진행 중인 수업이 먼저 오고, 그다음에 곧 개강하는 수업이
 *  개강일 순서대로 이어진다. (인텐시브는 8주차까지 열려 있어 이 그룹에 남는다.)
 *  아래 그룹도 날짜가 있는 과정부터, 날짜가 아직 없는 준비중 과정은 맨 뒤에 둔다.
 *  같은 날짜면 lib/apply.js 의 원래 목록 순서를 지킨다. */
export function applyCourseRows(today) {
  const day = dayKey(today);
  return applyCourses
    .map((course, index) => {
      const state = applyWindow(course.id, day);
      return { ...course, index, open: state.open, reason: state.reason, startDate: cohortStartDate(course.id, day) };
    })
    .sort((a, b) => {
      if (a.open !== b.open) return a.open ? -1 : 1;
      const aKey = a.startDate || "9999-12-31";
      const bKey = b.startDate || "9999-12-31";
      return aKey === bKey ? a.index - b.index : aKey.localeCompare(bKey);
    });
}

/** ── 대문 '개강 바로가기'에 올릴 개강일의 마지막 날 (2026-12-07 지운 님 지시 "월별로 갈거니") ──
 *  오늘 기준 **다음 달 말일**(ISO). 예) 2026-12-07 → 2027-01-31, 2026-01-15 → 2026-02-28.
 *  이번 달·다음 달에 개강하는 수업만 공지에 올리고, 그 뒤 개강은 내린다. */
export function noticeCutoff(today) {
  const [year, month] = dayKey(today).split("-").map(Number);
  // Date.UTC 의 month 는 0부터라 month(1~12)를 그대로 넘기면 다음 달이 되고, 0일은 그 달의 말일이다.
  return new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10);
}

/** 개강일이 공지에 올릴 기간(이번 달·다음 달) 안인지. 날짜가 아직 없는 과정은 거르지 않는다. */
function inNoticeMonths(opening, cutoff) {
  return !opening || opening <= cutoff;
}

/** ── 대문 아래 '💜 개강 수업 신청 바로가기' 목록 (2026-12-07 지운 님 지시) ──────────
 *  · 모집중(open) 과정과 인텐시브 가운데 지금 신청이 열려 있는(applyWindow) 과정만 올린다.
 *  · 개강일이 이번 달·다음 달(noticeCutoff) 안인 과정만 올린다 — 그 뒤 개강은 공지에서 내린다.
 *    인텐시브는 진행 중이라 기간과 상관없이 늘 남긴다.
 *  · 먼저 개강하는 날짜(openingFor) 순으로 위에 오고, 날짜가 없는 과정은 맨 뒤.
 *  · 단, 초급(beginner)은 개강일과 상관없이 늘 맨 위(2026-12-08 지운 님 지시).
 *  · 인텐시브는 개강 예정 수업들 다음(목록 마지막)에 둔다 — 8주차까지 신청 열림,
 *    9주차부터는 applyWindow 가 닫혀 자동으로 빠진다.
 *  · 상태(status)·달력·주차가 바뀌면 저절로 따라간다.
 *  돌려주는 값: { id, course, opening(ISO, 없으면 null), week(인텐시브 진행 주차) } */
export function noticeCourses(today) {
  const day = dayKey(today);
  const cutoff = noticeCutoff(day);
  return [...classes, getCourse("practica")]
    .filter((course) => applyHref(course.id))
    .map((course, index) => {
      if (course.id === "practica") {
        const state = practicaPackageWindow(day);
        if (!state.open) return null;
        return { id: course.id, course, index, opening: state.opening, week: state.week };
      }
      const lifecycle = courseLifecycle(course.id, day);
      const notice = lifecycle && recruitmentNotice(course.id, day);
      const state = applyWindow(course.id, day);
      if (lifecycle) {
        if (!notice?.cohortApproved || !state.open || lifecycle.course.start !== notice.start) return null;
        return { id: course.id, course: notice, index, opening: notice.start, week: null };
      }
      if (!state.open || (course.status !== "open" && course.id !== "intensive")) return null;
      const calendar = course.id === "competition" ? lifecycleCohorts(course.id).find((row) => row.approved) : null;
      if (calendar?.dates[1] && day >= calendar.dates[1]) return null;
      const opening = calendar?.start || openingFor(course, day, true);
      if (course.id !== "intensive" && !inNoticeMonths(opening, cutoff)) return null;
      return { id: course.id, course: { ...course, start: opening }, index, opening, week: state.week };
    })
    .filter(Boolean)
    .sort((a, b) => {
      const aLast = a.id === "intensive";
      const bLast = b.id === "intensive";
      if (aLast !== bLast) return aLast ? 1 : -1;
      // 2026-12-08 지운 님 지시 — 초급(beginner)은 개강일과 상관없이 늘 맨 위.
      //  (초급 4기는 2027-01-30 개강이라 개강일 순으로 두면 맨 뒤로 밀렸다.)
      const aFirst = a.id === "beginner";
      const bFirst = b.id === "beginner";
      if (aFirst !== bFirst) return aFirst ? -1 : 1;
      const aKey = a.opening || "9999-12-31";
      const bKey = b.opening || "9999-12-31";
      return aKey === bKey ? a.index - b.index : aKey.localeCompare(bKey);
    });
}

/** ── 대문 아래 '💜 개강 수업 신청 바로가기' 아래쪽 · 준비중(soon) 그룹 ────────────
 *  2026-12-07 지운 님 지시 — 신청이 열린 과정 아래에 준비중 과정도 개강일과 함께 보여 주되,
 *  누를 수 없는 회색 '준비중' 박스로 둔다. 지운 님이 콕 집은 초급 트레이닝 특강(walk)·
 *  초중급 트레이닝 특강(ocho)이 여기 오고, 중급 트레이닝 특강(special-intermediate)·상급(advanced)은
 *  2026-12-09 신청을 열어(open) 이 목록에서 위 '모집중' 쪽으로 옮겨 갔다.
 *  · status 가 soon 인 과정 가운데 달력에 다음 개강일(openingFor)이 잡힌 것만 올린다.
 *    날짜가 아직 없는 준비중(중상급 특강·밀롱가·발스 등)까지 넣으면 박스가 길어져 뺀다.
 *  · 개강일이 이번 달·다음 달(noticeCutoff) 안인 것만 올린다 — 그 뒤 개강은 내린다.
 *    (2026-12-07 기준 초중급 트레이닝 특강 2/27 은 여기서 빠진다.)
 *  · 개강일이 이른 순서로 아래에 붙는다. 날짜가 잡히면 저절로 따라온다.
 *  돌려주는 값: { id, course, opening(ISO), index } */
export function noticeSoonCourses(today) {
  const day = dayKey(today);
  const cutoff = noticeCutoff(day);
  const open = new Set(noticeCourses(day).map((row) => row.id));
  return classes
    .filter((course) => applyHref(course.id) && !open.has(course.id))
    .map((course, index) => {
      const lifecycle = courseLifecycle(course.id, day);
      const notice = lifecycle && recruitmentNotice(course.id, day);
      if (lifecycle) {
        return notice ? { id: course.id, course: notice, index, opening: notice.start } : null;
      }
      if (course.status !== "soon") return null;
      const opening = openingFor(course, day, true);
      return opening && opening <= cutoff ? { id: course.id, course, index, opening } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.opening.localeCompare(b.opening) || a.index - b.index);
}

/** 그 과정에서 지금 신청 대상이 되는 기수의 개강일(ISO). 정해지지 않았으면 빈 문자열.
 *  진행 중인 기수가 있으면 그 기수의 개강일, 아니면 달력에서 오늘 이후 첫 기수 시작일이다. */
function cohortStartDate(id, today) {
  const course = getCourse(id);
  if (!course) return "";
  const lifecycle = courseLifecycle(id, today);
  if (lifecycle) return lifecycle.course.start || "";
  if (course.start && course.start <= today && (!course.end || today <= course.end)) return course.start;
  const next = nextCohortFromCalendar(course.nextPreview?.key || course.id, today);
  if (next) return next.start;
  return course.start && course.start > today ? course.start : "";
}
