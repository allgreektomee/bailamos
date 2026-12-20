"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/Language";
import { resolveToday } from "@/lib/curriculum";
import {
  firstCalendarMonth,
  lastCalendarMonthFor,
  monthEvents,
  monthIndex,
} from "@/lib/calendar";
import { applyHref } from "@/lib/apply";
import { trackEvent } from "@/lib/analytics";
import { anniversaryName, calMain, calName, calPlace, practicaName, weekNote } from "@/lib/i18n";

const LOCALES = { en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP", es: "es-ES" };

const DOW_LABEL = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** 대한민국 법정 공휴일 — 요일과 상관없이 달력에서 일요일처럼 빨간 날로 보여 준다.
 *  2026-03 ~ 2028-12 전체.
 *  · 2026년·2027년: 우주항공청 「월력요항」(2025-06-30 · 2026-06-29 발표)의 관공서 공휴일·대체공휴일 표대로
 *    적었고, 노동절(5/1)·제헌절(7/17)은 2026년부터 공휴일이며 대체공휴일도 붙는다.
 *    선거일(2026-06-03 전국동시지방선거)도 공휴일이다.
 *  · 2028년: 아직 월력요항이 발표되지 않아 한국천문연구원 달력자료(2026-06-30 생성)와 「관공서의
 *    공휴일에 관한 규정」 제3조로 계산한 잠정치다 — 음력 명절·겹침 대체공휴일(10/5)까지 맞다.
 *    확정 발표가 나오면 이 표만 고치면 된다.
 *  신정·현충일은 주말과 겹쳐도 대체공휴일이 생기지 않아 그 날짜만 둔다.
 *  · 2027년에는 토·일·월 사흘 연휴의 가운데 일요일(5/2·7/18·10/10·12/26)도 표에 넣었다 —
 *    법정 공휴일은 아니지만 학교·수업을 열지 않는 연휴일이라 달력에서 '연휴'로 보이고,
 *    수업·쁘락띠까는 이 날을 빼고 한 주씩 민다(2026-12-09 지운 님 지시). */
const holiday = (ko, en, zh, ja, es) => ({ ko, en, zh, ja, es });
const KR_HOLIDAYS = {
  // ── 2026 (3월부터 — 달력이 여는 첫 달) ──────────────────
  "2026-03-01": holiday("삼일절", "Independence Movement Day", "三一节", "三一節", "Día del Movimiento por la Independencia"),
  "2026-03-02": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2026-05-01": holiday("노동절", "Labour Day", "劳动节", "労働節", "Día del Trabajo"),
  "2026-05-05": holiday("어린이날", "Children's Day", "儿童节", "こどもの日", "Día del Niño"),
  "2026-05-24": holiday("부처님오신날", "Buddha's Birthday", "佛诞节", "釈迦誕生日", "Cumpleaños de Buda"),
  "2026-05-25": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2026-06-03": holiday("전국동시지방선거일", "Local election day", "地方选举日", "地方選挙日", "Elecciones locales"),
  "2026-06-06": holiday("현충일", "Memorial Day", "显忠日", "顕忠日", "Día de los Caídos"),
  "2026-07-17": holiday("제헌절", "Constitution Day", "制宪节", "制憲節", "Día de la Constitución"),
  "2026-08-15": holiday("광복절", "Liberation Day", "光复节", "光復節", "Día de la Liberación"),
  "2026-08-17": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2026-09-24": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2026-09-25": holiday("추석", "Chuseok", "秋夕", "秋夕", "Chuseok"),
  "2026-09-26": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2026-10-03": holiday("개천절", "National Foundation Day", "开天节", "開天節", "Día de la Fundación Nacional"),
  "2026-10-05": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2026-10-09": holiday("한글날", "Hangul Day", "韩文节", "ハングルの日", "Día del Hangul"),
  "2026-12-25": holiday("성탄절 · 스튜디오 휴무", "Christmas · Studio closed", "圣诞节 · 工作室休息", "クリスマス · スタジオ休み", "Navidad · Estudio cerrado"),
  // ── 2027 ──────────────────────────────────────────
  "2027-01-01": holiday("신정", "New Year's Day", "元旦", "元日", "Año Nuevo"),
  "2027-02-06": holiday("설 연휴", "Seollal holiday", "春节假期", "ソルラル連休", "Fiesta de Seollal"),
  "2027-02-07": holiday("설날", "Seollal", "春节", "ソルラル", "Seollal"),
  "2027-02-08": holiday("설 연휴", "Seollal holiday", "春节假期", "ソルラル連休", "Fiesta de Seollal"),
  "2027-02-09": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-03-01": holiday("삼일절", "Independence Movement Day", "三一节", "三一節", "Día del Movimiento por la Independencia"),
  "2027-05-01": holiday("노동절", "Labour Day", "劳动节", "労働節", "Día del Trabajo"),
  // 노동절(토)~대체공휴일(월) 3일 연휴의 일요일 — 법정 공휴일은 아니지만 수업은 열지 않는다.
  "2027-05-02": holiday("연휴", "Long weekend", "连休", "連休", "Fin de semana largo"),
  "2027-05-03": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-05-05": holiday("어린이날", "Children's Day", "儿童节", "こどもの日", "Día del Niño"),
  "2027-05-13": holiday("부처님오신날", "Buddha's Birthday", "佛诞节", "釈迦誕生日", "Cumpleaños de Buda"),
  "2027-06-06": holiday("현충일", "Memorial Day", "显忠日", "顕忠日", "Día de los Caídos"),
  "2027-07-17": holiday("제헌절", "Constitution Day", "制宪节", "制憲節", "Día de la Constitución"),
  // 제헌절(토)~대체공휴일(월) 3일 연휴의 일요일.
  "2027-07-18": holiday("연휴", "Long weekend", "连休", "連休", "Fin de semana largo"),
  "2027-07-19": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-08-15": holiday("광복절", "Liberation Day", "光复节", "光復節", "Día de la Liberación"),
  "2027-08-16": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-09-14": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2027-09-15": holiday("추석", "Chuseok", "秋夕", "秋夕", "Chuseok"),
  "2027-09-16": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2027-10-03": holiday("개천절", "National Foundation Day", "开天节", "開天節", "Día de la Fundación Nacional"),
  "2027-10-04": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-10-09": holiday("한글날", "Hangul Day", "韩文节", "ハングルの日", "Día del Hangul"),
  // 한글날(토)~대체공휴일(월) 3일 연휴의 일요일.
  "2027-10-10": holiday("연휴", "Long weekend", "连休", "連休", "Fin de semana largo"),
  "2027-10-11": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2027-12-25": holiday("성탄절", "Christmas", "圣诞节", "クリスマス", "Navidad"),
  // 성탄절(토)~대체공휴일(월) 3일 연휴의 일요일.
  "2027-12-26": holiday("연휴", "Long weekend", "连休", "連休", "Fin de semana largo"),
  "2027-12-27": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  // ── 2028 (잠정 — 월력요항 발표 전) ────────────────────
  "2028-01-01": holiday("신정", "New Year's Day", "元旦", "元日", "Año Nuevo"),
  "2028-01-26": holiday("설 연휴", "Seollal holiday", "春节假期", "ソルラル連休", "Fiesta de Seollal"),
  "2028-01-27": holiday("설날", "Seollal", "春节", "ソルラル", "Seollal"),
  "2028-01-28": holiday("설 연휴", "Seollal holiday", "春节假期", "ソルラル連休", "Fiesta de Seollal"),
  "2028-03-01": holiday("삼일절", "Independence Movement Day", "三一节", "三一節", "Día del Movimiento por la Independencia"),
  "2028-04-12": holiday("국회의원선거일", "National Assembly election day", "国会议员选举日", "国会議員選挙日", "Elecciones legislativas"),
  "2028-05-01": holiday("노동절", "Labour Day", "劳动节", "労働節", "Día del Trabajo"),
  "2028-05-02": holiday("부처님오신날", "Buddha's Birthday", "佛诞节", "釈迦誕生日", "Cumpleaños de Buda"),
  "2028-05-05": holiday("어린이날", "Children's Day", "儿童节", "こどもの日", "Día del Niño"),
  "2028-06-06": holiday("현충일", "Memorial Day", "显忠日", "顕忠日", "Día de los Caídos"),
  "2028-07-17": holiday("제헌절", "Constitution Day", "制宪节", "制憲節", "Día de la Constitución"),
  "2028-08-15": holiday("광복절", "Liberation Day", "光复节", "光復節", "Día de la Liberación"),
  "2028-10-02": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2028-10-03": holiday("추석·개천절", "Chuseok · National Foundation Day", "秋夕·开天节", "秋夕・開天節", "Chuseok · Día de la Fundación Nacional"),
  "2028-10-04": holiday("추석 연휴", "Chuseok holiday", "秋夕假期", "秋夕連休", "Fiesta de Chuseok"),
  "2028-10-05": holiday("대체공휴일", "Substitute holiday", "替代公休日", "振替休日", "Festivo sustitutivo"),
  "2028-10-09": holiday("한글날", "Hangul Day", "韩文节", "ハングルの日", "Día del Hangul"),
  "2028-12-25": holiday("성탄절", "Christmas", "圣诞节", "クリスマス", "Navidad"),
};

/** 그 날이 공휴일이면 그 언어의 이름, 아니면 null. */
function holidayName(iso, lang) {
  const item = KR_HOLIDAYS[iso];
  if (!item) return null;
  return item[lang] || item.ko;
}


function monthLabel(lang, year, month) {
  return new Intl.DateTimeFormat(LOCALES[lang] || "ko-KR", { year: "numeric", month: "long" }).format(
    new Date(year, month - 1, 1),
  );
}

/** 연·월 점프 피커의 달 이름 — '1월' · 'Jan' · '1月' 처럼 짧게. */
function monthShort(lang, month) {
  return new Intl.DateTimeFormat(LOCALES[lang] || "ko-KR", { month: "short" }).format(
    new Date(2026, month - 1, 1),
  );
}

function dayLabel(lang, iso) {
  return new Intl.DateTimeFormat(LOCALES[lang] || "ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(`${iso}T00:00:00`));
}

/** 여러 날 행사의 기간 표기. 사이트의 다른 날짜 표기(11/8)와 같은 모양으로 쓴다. */
function shortDate(iso) {
  return `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;
}

/** 달력에 쓰는 일정 이름. 쁘락띠까는 기수까지 붙인 '19번째 가이드 쁘락띠까'다. */
function eventName(item, lang) {
  if (item.key === "practica") return practicaName(item.season, lang);
  // 초급 시작 기념일은 해마다 '초급 시작 N년'으로 이름이 바뀐다.
  if (item.key === "anniversary") return anniversaryName(item.date, lang);
  const name = calName(item.key, lang);
  // 정규수업 기수는 cycle 마다 lib/calendar.js 의 cohort 로 붙인다(2026-12-20 지운 님 지시).
  // 특강·인텐시브·대회 준비반에는 cohort 가 없어 붙지 않는다.
  // 중상급·상급은 기수 표기 자체를 붙이지 않는다(2026-12-20 지운 님 정정).
  if (!item.cohort || item.key === "upper-intermediate" || item.key === "advanced") return name;
  const suffix = {
    ko: ` (${item.cohort}기 과정)`,
    en: ` (cohort ${item.cohort})`,
    zh: `（第${item.cohort}期）`,
    ja: `（第${item.cohort}期）`,
    es: ` (grupo ${item.cohort})`,
  }[lang] || ` (${item.cohort}기 과정)`;
  return name + suffix;
}

/** 칩 이름을 '강조할 수업 이름'과 그 앞뒤로 나눈다. 이름에 없으면 강조하지 않는다. */
function splitMain(name, main) {
  if (!main) return null;
  const at = name.indexOf(main);
  if (at < 0) return null;
  return { before: name.slice(0, at), after: name.slice(at + main.length) };
}

function eventTitle(item, lang, t) {
  let title = eventName(item, lang);
  if (item.key !== "practica" && item.season) title += ` ${t("calSeason")(item.season)}`;
  if (item.weekNo) title += ` · ${t("weekUnit")(item.weekNo)}`;
  return title;
}

/** 한 날의 상세. 날짜를 누르면 그 주 아래에 그날 일정 전부가 열린다. */
function DayDetail({ lang, t, date, items, onClose }) {
  return (
    <div className="cal-detail" key={date}>
      <div className="cal-detail-head">
        <strong>{dayLabel(lang, date)}</strong>
        <button type="button" className="cal-detail-close" aria-label={t("calClose")} onClick={onClose}>
          ×
        </button>
      </div>
      {items.length === 0 ? (
        <p className="cal-detail-empty">{t("calNoEvent")}</p>
      ) : (
        <ul className="cal-detail-list">
          {items.map((item) => (
            <li key={`${item.key}-${item.time}-${item.weekNo}`} className={`cal-item ${item.kind}`}>
              <span className="cal-item-time">{item.time || t("calAllDay")}</span>
              <div className="cal-item-body">
                <strong>{eventTitle(item, lang, t)}</strong>
                {item.note ? <p className="cal-item-note">{weekNote(item, lang)}</p> : null}
                <p>
                  {item.from !== item.to
                    ? t("calPeriod")(shortDate(item.from), shortDate(item.to))
                    : null}
                  {item.from !== item.to && item.place ? " · " : null}
                  {calPlace(item.place, lang)}
                </p>
                {item.key !== "beginner-practica" && (item.href || item.apply) ? (
                  <div className="cal-item-links">
                    {item.href ? (
                      // 수업은 '과정 보기', 인무땅(밀롱가)은 그 자리 안내로 보낸다(2026-12-08).
                      <Link href={item.href}>
                        {item.kind === "milonga" ? t("calMilongaInfo") : t("calCourse")}
                      </Link>
                    ) : null}
                    {/* 수업 신청은 개강 예정·개강 알약이 붙은 일정에만 — 그 밖의 주차는 과정 보기만.
                        쁘락띠까는 '개강' 대신 패키지 신청 기간(1~3주차)에만 패키지 신청 버튼을 둔다. */}
                    {item.apply && (item.opening || item.packageOn) ? (
                      <Link href={applyHref(item.apply)} className="primary" onClick={() => trackEvent("apply_click", { course: item.apply, location: "calendar" })}>
                        {/* 쁘락띠까 일정은 수업이 아니라 패키지를 받으므로 '패키지 신청' */}
                        {item.apply === "practica" ? t("applyPackage") : t("stairApply")}
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * 홈의 일정은 월간 달력 하나다(2026-12-02 지운 님 요청으로 주간 일정과 주간/월간 탭을 없앴다).
 * 7열 달력에서 날짜를 누르면 그 주 아래에 그날 일정 전부가 열리고,
 * 여러 날 일정은 그 주의 칸을 가로지르는 막대로 그린다.
 */
function MonthView({ lang, t, today }) {
  const [thisYear, thisMonth] = today.split("-").map(Number);
  const current = monthIndex(thisYear, thisMonth);
  const [index, setIndex] = useState(current);
  const [picked, setPicked] = useState(null);
  const touchStart = useRef(null);
  const swiped = useRef(false);

  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;

  // 달력이 넘길 수 있는 마지막 달 — 오늘이 속한 해의 2년 뒤 12월(2026년에는 2028-12).
  const rangeLast = lastCalendarMonthFor(today);
  const firstYear = Math.floor(firstCalendarMonth / 12);
  const lastYear = Math.floor(rangeLast / 12);
  // 연·월 점프 피커(2026-12-09 지운 님 지시) — 연도 탭으로 해를 고르고, 달을 누르면 그 달로 바로 간다.
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpYear, setJumpYear] = useState(thisYear);

  // 피커가 열려 있을 때 Esc 로 닫는다(키보드·태블릿 키보드).
  useEffect(() => {
    if (!jumpOpen) return undefined;
    function onKey(e) {
      if (e.key === "Escape") setJumpOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [jumpOpen]);

  function openJump() {
    setJumpYear(year);
    setJumpOpen((open) => !open);
  }

  function jumpTo(target) {
    if (target < firstCalendarMonth || target > rangeLast) return;
    setPicked(null);
    setIndex(target);
    setJumpOpen(false);
  }

  // 이 달 그리드에는 앞·뒤 달 날짜도 함께 채운다(첫 주 앞칸·마지막 주 남은 칸).
  // 그 날짜의 일정까지 보이도록 앞뒤 달 일정도 함께 읽어 둔다 — 칸은 .outside 로 연하게 그린다.
  const lead = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();
  const firstCell = new Date(year, month - 1, 1 - lead);
  const cellCount = Math.ceil((lead + days) / 7) * 7;
  const cells = [];
  for (let i = 0; i < cellCount; i += 1) {
    const d = new Date(firstCell.getFullYear(), firstCell.getMonth(), firstCell.getDate() + i);
    cells.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    );
  }

  const byDate = new Map();
  const gridMonths = new Set(
    cells.map((iso) => monthIndex(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)))),
  );
  gridMonths.forEach((mi) => {
    monthEvents(Math.floor(mi / 12), (mi % 12) + 1).forEach((item) => {
      if (!byDate.has(item.date)) byDate.set(item.date, []);
      byDate.get(item.date).push(item);
    });
  });

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  function go(step) {
    const next = index + step;
    if (next < firstCalendarMonth || next > rangeLast) return;
    setPicked(null);
    setIndex(next);
  }

  // 모바일에서 달력(헤더·그리드)을 좌우로 스와이프해 이전/다음 달로 넘긴다.
  // 가로 이동이 50px 이상이면서 세로 이동의 1.2배를 넘을 때만 스와이프로 보고,
  // 세로 스크롤이나 날짜 탭은 그대로 둔다.
  function onTouchStart(e) {
    const touch = e.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
    swiped.current = false;
  }

  // 세로로 더 움직이면 스크롤로 보고 스와이프 후보에서 뺀다(스크롤은 건드리지 않는다).
  function onTouchMove(e) {
    const start = touchStart.current;
    const touch = e.touches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) touchStart.current = null;
  }

  function onTouchEnd(e) {
    const start = touchStart.current;
    touchStart.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
    // 스와이프가 끝난 자리의 날짜가 탭으로 처리되지 않도록 잠깐 막는다.
    swiped.current = true;
    window.setTimeout(() => {
      swiped.current = false;
    }, 500);
    go(dx < 0 ? 1 : -1);
  }

  return (
    <div className="cal" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div className="cal-head-wrap">
        <div className="cal-head">
          <div className="cal-brand">
            <img src="/wordmark-color.png" alt="BAILAMOS TANGO" />
          </div>
          <div className="cal-month">
            <button
              type="button"
              className="cal-nav"
              aria-label={t("monthPrev")}
              disabled={index <= firstCalendarMonth}
              onClick={() => go(-1)}
            >
              ‹
            </button>
            {/* 연도·달을 누르면 연·월 점프 피커가 열린다 — 한 번에 원하는 해와 달로 간다. */}
            <button
              type="button"
              className={`cal-month-btn${jumpOpen ? " open" : ""}`}
              aria-haspopup="dialog"
              aria-expanded={jumpOpen}
              aria-label={t("calJumpOpen")}
              onClick={openJump}
            >
              <strong className="cal-month-text">{monthLabel(lang, year, month)}</strong>
              <span className="cal-month-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            <button
              type="button"
              className="cal-nav"
              aria-label={t("monthNext")}
              disabled={index >= rangeLast}
              onClick={() => go(1)}
            >
              ›
            </button>
          </div>
          <span className="cal-head-num" aria-hidden="true">
            {String(month).padStart(2, "0")}
          </span>
        </div>

        {jumpOpen ? (
          <>
            {/* 바깥을 누르면 닫힌다(모바일 터치 포함). */}
            <div className="cal-jump-scrim" aria-hidden="true" onClick={() => setJumpOpen(false)} />
            <div className="cal-jump" role="dialog" aria-label={t("calJumpTitle")}>
              <div className="cal-jump-head">
                <span>{t("calJumpTitle")}</span>
                <button
                  type="button"
                  className="cal-jump-close"
                  aria-label={t("calClose")}
                  onClick={() => setJumpOpen(false)}
                >
                  ×
                </button>
              </div>
              <div className="cal-jump-years">
                {Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i).map((y) => (
                  <button
                    key={y}
                    type="button"
                    className={`cal-jump-year${y === jumpYear ? " on" : ""}`}
                    aria-pressed={y === jumpYear}
                    onClick={() => setJumpYear(y)}
                  >
                    {t("calJumpYear")(y)}
                  </button>
                ))}
              </div>
              <div className="cal-jump-grid">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                  const target = monthIndex(jumpYear, m);
                  // 달력 범위 밖(2026년 1·2월, 마지막 해 이후)은 고를 수 없다.
                  const out = target < firstCalendarMonth || target > rangeLast;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={`cal-jump-m${target === index ? " on" : ""}`}
                      disabled={out}
                      title={out ? t("calJumpOut") : undefined}
                      aria-current={target === index ? "true" : undefined}
                      onClick={() => jumpTo(target)}
                    >
                      {monthShort(lang, m)}
                    </button>
                  );
                })}
              </div>
              <button type="button" className="cal-jump-today" onClick={() => jumpTo(current)}>
                {t("calJumpToday")}
              </button>
            </div>
          </>
        ) : null}
      </div>

      <div className="cal-dows">
        {DOW_LABEL.map((label, i) => (
          <div
            key={label}
            className={`cal-dow${i === 0 ? " sun" : i === 6 ? " sat" : ""}`}
            aria-hidden="true"
          >
            {label}
          </div>
        ))}
      </div>

      <div className="cal-grid">
        {weeks.map((week) => {
          const showDetail = !!picked && week.includes(picked);

          // 여러 날 일정은 그 주에 걸친 칸을 가로지르는 막대로 그린다(일~토 경계에서 끊긴다).
          // 막대가 한 칸짜리로 남는 조각(이어지는 주의 일요일 등)은 그 칸의 일정 칩으로 보여 준다.
          const segments = [];
          week.forEach((iso, column) => {
            if (!iso) return;
            (byDate.get(iso) || []).forEach((item) => {
              if (item.from === item.to) return;
              const found = segments.find((segment) => segment.key === item.key);
              if (found) found.span = column - found.start + 1;
              else
                segments.push({
                  key: item.key,
                  kind: item.kind,
                  start: column,
                  span: 1,
                  label: item.spanStart ? eventName(item, lang) : "",
                  outside:
                    monthIndex(Number(item.date.slice(0, 4)), Number(item.date.slice(5, 7))) !== index,
                });
            });
          });
          const bands = segments.filter((segment) => segment.span > 1);
          const singleSegments = new Map(
            segments.filter((segment) => segment.span === 1).map((segment) => [segment.key, segment]),
          );
          const bandKeys = new Set(bands.map((band) => band.key));

          return (
            <div className="cal-week" key={week[0] || week.join("|")}>
              <div className="cal-week-cells">
                {week.map((iso, column) => {
                  const items = byDate.get(iso) || [];
                  // 앞·뒤 달 날짜는 이 달 달력에 자리만 채운 칸이라 연하게 그린다.
                  const outside =
                    monthIndex(Number(iso.slice(0, 4)), Number(iso.slice(5, 7))) !== index;
                  // 12/30 인무땅 연말파티는 칸 테두리와 칩을 금색으로 따로 꾸민다.
                  const party = items.some((item) => item.party);
                  const day = Number(iso.slice(8));
                  const dow = new Date(`${iso}T00:00:00`).getDay();
                  // 공휴일은 토요일이어도 파란 '토'가 아니라 빨간 날로 그리고, 칸에 날 이름을 작게 적는다.
                  const holidayLabel = holidayName(iso, lang);
                  const isHoliday = Boolean(holidayLabel);
                  // 개강 배지는 그날이 오기 전이면 '개강 예정', 당일·지난 뒤에는 '개강'.
                  // 가이드 쁘락띠까는 개강 대신 패키지 신청이 열려 있는 1~3주차에 '패키지ON'.
                  // 지난 날짜는 이번 달 안에서만 흐리게 — 지난 달 전체를 흐리게 두지 않는다.
                  const isPast = index === current && iso < today;
                  const chips = items.filter((item) => {
                    if (bandKeys.has(item.key)) return false;
                    if (item.from === item.to) return true;
                    // 한 칸짜리 조각은 그 칸에서 이름을 단다.
                    return singleSegments.get(item.key)?.start === column;
                  });
                  const covered = bands.filter((band) => band.start <= column && column < band.start + band.span).length;
                  // 2026-12-09 지시 — 개강 배지를 칸 맨 위에 하나만 띄우지 않고 그 개강 수업 칩 안 맨 위에 붙인다.
                  //  한 날에 두 수업이 개강하면(4/17 초중급 1주차·초급 특강 1주차) 칩마다 하나씩 붙는다.
                  // 칸에 보이는 칩은 최대 세 개 — 그 안에 개강 수업이 없을 때만 날짜 옆 배지를 쓴다.
                  const shownChips = chips.slice(0, 3);
                  const openingHidden = items.find((item) => item.opening && !shownChips.includes(item)) || null;
                  const classes = [
                    "cal-cell",
                    dow === 0 || isHoliday ? "sun" : "",
                    dow === 6 && !isHoliday ? "sat" : "",
                    isHoliday ? "holiday" : "",
                    outside ? "outside" : "",
                    isPast ? "past" : "",
                    iso === today ? "today" : "",
                    picked === iso ? "picked" : "",
                    column === 0 ? "first" : "",
                    party ? "yearend" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <button
                      key={iso}
                      type="button"
                      className={classes}
                      aria-expanded={picked === iso}
                      aria-label={holidayLabel ? `${dayLabel(lang, iso)} · ${holidayLabel}` : dayLabel(lang, iso)}
                      style={{ gridRow: 1, gridColumn: column + 1 }}
                      onClick={() => {
                        if (swiped.current) {
                          swiped.current = false;
                          return;
                        }
                        // 앞·뒤 달 날짜를 누르면 그 달로 넘기고 그날 상세를 연다.
                        if (outside) {
                          const target = monthIndex(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)));
                          if (target >= firstCalendarMonth && target <= rangeLast) {
                            setIndex(target);
                            setPicked(iso);
                            return;
                          }
                        }
                        if (items.length) setPicked(picked === iso ? null : iso);
                      }}
                    >
                      <span className="cal-date">
                        <b>{day}</b>
                        {holidayLabel ? <span className="cal-holiday">{holidayLabel}</span> : null}
                        {/* 세 칸을 넘어 칩으로 보이지 못하는 개강 일정이 있을 때만 날짜 옆에 남긴다. */}
                        {openingHidden ? (
                          <span className="cal-open">
                            {openingHidden.date > today ? t("calOpenSoon") : t("calOpen")}
                          </span>
                        ) : null}
                      </span>
                      <span className="cal-chips">
                        {covered ? (
                          <span
                            className="cal-band-gap"
                            style={{ height: `calc(var(--cal-band-step) * ${covered})` }}
                            aria-hidden="true"
                          />
                        ) : null}
                        {shownChips.map((item) => {
                          const name = eventName(item, lang);
                          const main = item.key === "anniversary" ? name : calMain(item.key, lang);
                          const parts = splitMain(name, main);
                          return (
                            <span
                              key={`${item.key}-${item.time}-${item.weekNo}`}
                              className={`cal-chip ${item.kind}${item.party ? " yearend" : ""}`}
                            >
                              {/* 개강 알약은 그 수업 칩 안 맨 위에 붙여, 어느 수업의 개강인지 바로 보이게 한다. */}
                              {item.opening ? (
                                <span className="cal-open cal-chip-open">
                                  {item.date > today ? t("calOpenSoon") : t("calOpen")}
                                </span>
                              ) : null}
                              {item.time ? <span className="cal-chip-time">{item.time.slice(0, 5)}</span> : null}
                              <b>
                                {/* 수업 이름(초급·중급·쁘락띠까…)만 굵게, 기수·주차는 얇게 */}
                                {parts ? (
                                  <>
                                    {parts.before}
                                    <span className="chip-main">{main}</span>
                                    {/* 연말파티는 이름 뒤 글자 대신 아래 금색 표찰로 보여 준다. */}
                                    {item.party ? null : parts.after}
                                  </>
                                ) : (
                                  name
                                )}
                                {item.weekNo && item.key !== "practica"
                                  ? ` ${t("weekUnit")(item.weekNo)}`
                                  : null}
                              </b>
                              {/* 연말파티 표찰 — 이름 뒤 ' · 연말파티'를 칩 안 금색 알약으로 옮겨 보여 준다. */}
                              {item.party && parts && parts.after.trim() ? (
                                <span className="cal-chip-tags">
                                  <span className="cal-party">{parts.after.replace(/^\s*·\s*/, "")}</span>
                                </span>
                              ) : item.weekNo && item.key === "practica" ? (
                                <span className="cal-chip-tags">
                                  <span className="cal-chip-week">{t("weekUnit")(item.weekNo)}</span>
                                  {item.packageOn ? (
                                    <span className="cal-package">{t("calPackage")}</span>
                                  ) : null}
                                </span>
                              ) : item.packageOn ? (
                                <span className="cal-chip-tags">
                                  <span className="cal-package">{t("calPackage")}</span>
                                </span>
                              ) : null}
                            </span>
                          );
                        })}
                        {chips.length > 3 ? <span className="cal-more">+{chips.length - 3}</span> : null}
                      </span>
                      <span className="cal-dots" aria-hidden="true">
                        {items.slice(0, 4).map((item) => (
                          <i key={`${item.key}-${item.time}-${item.weekNo}`} className={item.kind} />
                        ))}
                      </span>
                    </button>
                  );
                })}
                {bands.map((band, order) => (
                  <span
                    key={band.key}
                    className={`cal-band ${band.kind}${band.span <= 2 ? " tight" : ""}${band.outside ? " outside" : ""}`}
                    style={{
                      gridColumn: `${band.start + 1} / span ${band.span}`,
                      marginTop: `calc(var(--cal-band-top) + var(--cal-band-step) * ${order})`,
                    }}
                    aria-hidden="true"
                  >
                    {band.label}
                  </span>
                ))}
              </div>
              {showDetail ? (
                <DayDetail
                  lang={lang}
                  t={t}
                  date={picked}
                  items={byDate.get(picked) || []}
                  onClose={() => setPicked(null)}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="cal-hint">{t("calHint")}</p>
      <div className="cal-foot">
        <ul className="cal-legend">
          {[
            ["class", t("calLegendClass")],
            ["intensive", t("calLegendIntensive")],
            ["special", t("calLegendSpecial")],
            ["practica", t("calLegendPractica")],
            ["milonga", t("calLegendMilonga")],
            ["event", t("calLegendEvent")],
          ].map(([kind, label]) => (
            <li key={kind}>
              <i className={kind} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <div className="cal-places">
          <p className="cal-studio">
            {/* 수업은 네 가지 색으로 열린다 — 범례의 수업 색(정규·인텐시브·특강·쁘락띠까)을 작은 2×2 도형으로 모아 앞에 둔다. */}
            <span className="cal-studio-dots" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span>{t("calStudio")}</span>
          </p>
          {/* 인무땅은 오나다에서 연다 — 수업 장소와 헷갈리지 않게 범례와 같은 빨간 점으로 갈라 둔다. */}
          <p className="cal-milonga">
            <span className="cal-milonga-dot" aria-hidden="true" />
            <span className="cal-milonga-name">{t("calMilongaPlaceLabel")}</span>
            <span className="cal-milonga-place">{t("calMilongaPlace")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ScheduleCalendar({ dateQuery }) {
  const { lang, t } = useI18n();
  const today = resolveToday(dateQuery ? dateQuery.replace("?date=", "") : undefined);

  return <MonthView lang={lang} t={t} today={today} />;
}
