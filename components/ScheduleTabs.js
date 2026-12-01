"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useI18n } from "@/components/Language";
import { WEEK_ORDER, resolveToday, weekPlan } from "@/lib/curriculum";
import {
  STUDIO,
  calendarEvents,
  firstCalendarMonth,
  lastCalendarMonth,
  monthEvents,
  monthIndex,
} from "@/lib/calendar";
import { applyHref } from "@/lib/apply";
import { calMain, calName, dayLetter, practicaName, weekNote, weekTitle } from "@/lib/i18n";

const LOCALES = { en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP", es: "es-ES" };

const DOW_LABEL = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function mondayOf(iso) {
  const d = new Date(`${iso}T00:00:00`);
  const dow = d.getDay();
  d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function shiftDay(iso, days) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthLabel(lang, year, month) {
  return new Intl.DateTimeFormat(LOCALES[lang] || "ko-KR", { year: "numeric", month: "long" }).format(
    new Date(year, month - 1, 1),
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

/** 달력·주간 일정에 쓰는 일정 이름. 쁘락띠까는 기수까지 붙인 '19번째 가이드 쁘락띠까'다. */
function eventName(item, lang) {
  if (item.key === "practica") return practicaName(item.season, lang);
  return calName(item.key, lang);
}

/** 칩 이름을 '강조할 수업 이름'과 그 앞뒤로 나눈다. 이름에 없으면 강조하지 않는다. */
function splitMain(name, main) {
  if (!main) return null;
  const at = name.indexOf(main);
  if (at < 0) return null;
  return { before: name.slice(0, at), after: name.slice(at + main.length) };
}

/** 주간 일정 제목에서 수업 이름(중급·인텐시브·쁘락띠까…)만 달력 칩처럼 굵고 진하게 그린다. */
function MainText({ title, main }) {
  const parts = splitMain(title, main);
  if (!parts) return title;
  return (
    <>
      {parts.before}
      <span className="week-main">{main}</span>
      {parts.after}
    </>
  );
}

function eventTitle(item, lang, t) {
  let title = eventName(item, lang);
  if (item.key !== "practica" && item.season) title += ` ${t("calSeason")(item.season)}`;
  if (item.weekNo) title += ` · ${t("weekUnit")(item.weekNo)}`;
  return title;
}

/** 한 날의 상세. 월간 달력과 주간 일정이 같은 패널을 함께 쓴다. */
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
                  {item.place}
                </p>
                {item.key !== "beginner-practica" && (item.href || item.apply) ? (
                  <div className="cal-item-links">
                    {item.href ? <Link href={item.href}>{t("calCourse")}</Link> : null}
                    {item.apply ? (
                      <Link href={applyHref(item.apply)} className="primary">
                        {t("stairApply")}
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
 * 주간 일정. 평소에는 요일 배지 + 시간 + 수업명만 있는 단정한 목록이고,
 * 요일 블록(배지나 아무 수업 줄)을 누르면 그날 수업 전부가 한 패널에 날짜·시간·장소·
 * 안내와 '과정 보기'·'신청' 버튼까지 함께 열린다. 다시 누르면 접힌다.
 */
function WeekView({ lang, t, dateQuery, today }) {
  const weekStart = mondayOf(today);
  const weekEnd = shiftDay(weekStart, 6);
  const inWeek = calendarEvents.filter((event) => event.date >= weekStart && event.date <= weekEnd);
  const [openDay, setOpenDay] = useState(null);

  const days = WEEK_ORDER.filter((day) => weekPlan.some((item) => item.day === day));

  const rowsFor = (day) =>
    weekPlan
      .filter((item) => item.day === day)
      .map((item) => {
        const hit = inWeek.find((event) => event.key === item.key);
        const date = hit?.date || shiftDay(weekStart, WEEK_ORDER.indexOf(day));
        return {
          key: item.key,
          kind: hit?.kind || "class",
          time: item.time,
          note: item.note || hit?.note || null,
          weekNo: hit?.weekNo ?? null,
          season: hit?.season ?? null,
          href: hit?.href || null,
          apply: hit?.apply || null,
          place: hit?.place || STUDIO,
          date,
        };
      });

  return (
    <>
      <ul className="week-schedule">
        {days.map((day) => {
          const rows = rowsFor(day);
          const tone = day === "일" ? " sun" : day === "토" ? " sat" : "";
          const open = openDay === day;
          return (
            <li key={day} className={`week-day${tone}${open ? " open" : ""}`}>
              <button
                type="button"
                className="week-day-head"
                aria-expanded={open}
                aria-label={dayLabel(lang, rows[0].date)}
                onClick={() => setOpenDay(open ? null : day)}
              >
                <span className="week-day-badge" aria-hidden="true">
                  {dayLetter(lang, day)}
                </span>
                <span className="week-slots">
                  {rows.map((row) => (
                    <span key={row.key} className={`week-row ${row.kind}`}>
                      <span className="week-time">
                        {row.time}
                        {row.note ? <em className="week-note">{weekNote(row, lang)}</em> : null}
                      </span>
                      <strong className="week-name">
                        <MainText title={weekTitle(row.key, row.season, lang)} main={calMain(row.key, lang)} />
                        {row.weekNo ? ` · ${t("weekUnit")(row.weekNo)}` : null}
                      </strong>
                    </span>
                  ))}
                </span>
              </button>
              {open ? (
                <div className="week-panel">
                  <p className="week-panel-date">{dayLabel(lang, rows[0].date)}</p>
                  <ul className="week-panel-list">
                    {rows.map((row) => (
                      <li key={row.key} className={`week-panel-item ${row.kind}`}>
                        <p className="week-panel-when">
                          <strong>
                            <MainText
                              title={weekTitle(row.key, row.season, lang)}
                              main={calMain(row.key, lang)}
                            />
                            {row.weekNo ? ` · ${t("weekUnit")(row.weekNo)}` : null}
                          </strong>
                          <span>{row.time}</span>
                        </p>
                        {row.note ? <p className="week-panel-note">{weekNote(row, lang)}</p> : null}
                        <p className="week-panel-where">
                          {row.place === STUDIO ? t("calStudio") : row.place}
                        </p>
                        {row.key !== "beginner-practica" && (row.href || row.apply) ? (
                          <div className="week-panel-links">
                            {row.href ? (
                              <Link href={`${row.href}${dateQuery || ""}`}>{t("calCourse")}</Link>
                            ) : null}
                            {row.apply ? (
                              <Link href={applyHref(row.apply)} className="primary">
                                {t("stairApply")}
                              </Link>
                            ) : null}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="week-hint">{t("weekHint")}</p>
    </>
  );
}

function MonthView({ lang, t, today }) {
  const [thisYear, thisMonth] = today.split("-").map(Number);
  const current = monthIndex(thisYear, thisMonth);
  const [index, setIndex] = useState(current);
  const [picked, setPicked] = useState(null);
  const touchStart = useRef(null);
  const swiped = useRef(false);

  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;

  const byDate = new Map();
  monthEvents(year, month).forEach((item) => {
    if (!byDate.has(item.date)) byDate.set(item.date, []);
    byDate.get(item.date).push(item);
  });

  const lead = new Date(year, month - 1, 1).getDay();
  const days = new Date(year, month, 0).getDate();
  const cells = [];
  for (let i = 0; i < lead; i += 1) cells.push(null);
  for (let d = 1; d <= days; d += 1) {
    cells.push(`${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  function go(step) {
    const next = index + step;
    if (next < firstCalendarMonth || next > lastCalendarMonth) return;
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
          <strong className="cal-month-text">{monthLabel(lang, year, month)}</strong>
          <button
            type="button"
            className="cal-nav"
            aria-label={t("monthNext")}
            disabled={index >= lastCalendarMonth}
            onClick={() => go(1)}
          >
            ›
          </button>
        </div>
        <span className="cal-head-num" aria-hidden="true">
          {String(month).padStart(2, "0")}
        </span>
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
                  label: eventName(item, lang),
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
                  if (!iso) {
                    return (
                      <div
                        key={`blank-${column}`}
                        className={`cal-cell blank${column === 0 ? " first" : ""}`}
                        style={{ gridRow: 1, gridColumn: column + 1 }}
                      />
                    );
                  }
                  const items = byDate.get(iso) || [];
                  const day = Number(iso.slice(8));
                  const dow = new Date(`${iso}T00:00:00`).getDay();
                  // 개강 배지는 그날이 오기 전이면 '개강 예정', 당일·지난 뒤에는 '개강'.
                  // 가이드 쁘락띠까는 개강 대신 패키지 신청이 열려 있는 1~3주차에 '패키지ON'.
                  const opening = items.find((item) => item.opening);
                  const packageOn = items.find((item) => item.packageOn);
                  // 지난 날짜는 이번 달 안에서만 흐리게 — 지난 달 전체를 흐리게 두지 않는다.
                  const isPast = index === current && iso < today;
                  const chips = items.filter((item) => {
                    if (bandKeys.has(item.key)) return false;
                    if (item.from === item.to) return true;
                    // 한 칸짜리 조각은 그 칸에서 이름을 단다.
                    return singleSegments.get(item.key)?.start === column;
                  });
                  const covered = bands.filter((band) => band.start <= column && column < band.start + band.span).length;
                  const classes = [
                    "cal-cell",
                    dow === 0 ? "sun" : "",
                    dow === 6 ? "sat" : "",
                    isPast ? "past" : "",
                    iso === today ? "today" : "",
                    picked === iso ? "picked" : "",
                    column === 0 ? "first" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <button
                      key={iso}
                      type="button"
                      className={classes}
                      aria-expanded={picked === iso}
                      aria-label={dayLabel(lang, iso)}
                      style={{ gridRow: 1, gridColumn: column + 1 }}
                      onClick={() => {
                        if (swiped.current) {
                          swiped.current = false;
                          return;
                        }
                        if (items.length) setPicked(picked === iso ? null : iso);
                      }}
                    >
                      <span className="cal-date">
                        <b>{day}</b>
                        {opening ? (
                          <span className="cal-open">
                            {opening.date > today ? t("calOpenSoon") : t("calOpen")}
                          </span>
                        ) : null}
                        {packageOn ? <span className="cal-package">{t("calPackage")}</span> : null}
                      </span>
                      <span className="cal-chips">
                        {covered ? (
                          <span
                            className="cal-band-gap"
                            style={{ height: `calc(var(--cal-band-step) * ${covered})` }}
                            aria-hidden="true"
                          />
                        ) : null}
                        {chips.slice(0, 3).map((item) => {
                          const name = eventName(item, lang);
                          const main = calMain(item.key, lang);
                          const parts = splitMain(name, main);
                          return (
                            <span key={`${item.key}-${item.time}-${item.weekNo}`} className={`cal-chip ${item.kind}`}>
                              {item.time ? <span className="cal-chip-time">{item.time.slice(0, 5)}</span> : null}
                              <b>
                                {/* 수업 이름(초급·중급·쁘락띠까…)만 굵게, 기수·주차는 얇게 */}
                                {parts ? (
                                  <>
                                    {parts.before}
                                    <span className="chip-main">{main}</span>
                                    {parts.after}
                                  </>
                                ) : (
                                  name
                                )}
                                {item.weekNo && item.key !== "practica"
                                  ? ` ${t("weekUnit")(item.weekNo)}`
                                  : null}
                              </b>
                              {item.weekNo && item.key === "practica" ? (
                                <span className="cal-chip-week">{t("weekUnit")(item.weekNo)}</span>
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
                    className={`cal-band ${band.kind}${band.span <= 2 ? " tight" : ""}`}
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
            ["event", t("calLegendEvent")],
          ].map(([kind, label]) => (
            <li key={kind}>
              <i className={kind} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <p className="cal-studio">{t("calStudio")}</p>
      </div>
    </div>
  );
}

export default function ScheduleTabs({ dateQuery }) {
  const { lang, t } = useI18n();
  const [tab, setTab] = useState("week");
  const today = resolveToday(dateQuery ? dateQuery.replace("?date=", "") : undefined);

  return (
    <>
      <div className="sched-tabs" role="tablist">
        {[
          ["week", t("tabWeek")],
          ["month", t("tabMonth")],
        ].map(([id, name]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
            {name}
          </button>
        ))}
      </div>
      {tab === "week" ? (
        <WeekView lang={lang} t={t} dateQuery={dateQuery} today={today} />
      ) : (
        <MonthView lang={lang} t={t} today={today} />
      )}
    </>
  );
}
