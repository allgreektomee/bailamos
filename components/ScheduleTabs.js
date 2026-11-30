"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { useI18n } from "@/components/Language";
import { WEEK_ORDER, resolveToday, weekPlan } from "@/lib/curriculum";
import { calendarEvents, dayOfWeek, firstCalendarMonth, lastCalendarMonth, monthEvents, monthIndex } from "@/lib/calendar";
import { applyHref } from "@/lib/apply";
import { calName, dayLetter, weekLabel, weekNote } from "@/lib/i18n";

const LOCALES = { en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP", es: "es-ES" };

const DOW_LABEL = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function Slot({ href, time, note, label }) {
  const body = (
    <>
      <span>
        {time}
        {note ? <em className="week-note">{note}</em> : null}
      </span>
      <strong>{label}</strong>
    </>
  );
  return href ? <Link href={href}>{body}</Link> : <div>{body}</div>;
}

function WeekView({ lang, t, dateQuery, today }) {
  // 주간 탭에 이번 주 해당 일정의 주차를 붙인다. 주차가 없는 일정은 이름만 보여 준다.
  const weekStart = mondayOf(today);
  const weekEnd = shiftDay(weekStart, 6);
  const weekNoFor = (item, day) => {
    const kind = item.id === "giro" ? "special" : item.name === "특강" ? "special" : item.name === "쁘락" ? "practica" : "class";
    const hit = calendarEvents.find(
      (event) => event.date >= weekStart && event.date <= weekEnd && event.kind === kind && dayOfWeek(event.date) === day,
    );
    return hit?.weekNo || null;
  };
  return (
    <ul className="week-schedule">
      {WEEK_ORDER.filter((day) => weekPlan.some((item) => item.day === day)).map((day) => (
        <li key={day} className={`week-day${day === "일" ? " sun" : day === "토" ? " sat" : ""}`}>
          <b>{dayLetter(lang, day)}</b>
          <div className="week-slots">
            {weekPlan
              .filter((item) => item.day === day)
              .map((item) => {
                const weekNo = weekNoFor(item, day);
                const name = weekLabel(item, lang);
                return (
                  <Slot
                    key={item.name}
                    href={item.id ? `/classes/${item.id}${dateQuery}` : item.href}
                    time={item.time}
                    note={weekNote(item, lang)}
                    label={weekNo ? `${name} · ${t("weekUnit")(weekNo)}` : name}
                  />
                );
              })}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 그 날이 속한 주(월~일)의 월요일. */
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

/** 한 날의 칸에 들어가는 이름. 예전 이름표(weekLabel)와 달력 이름표(calName)를 함께 쓴다. */
function eventName(item, lang) {
  const name = calName(item.key, lang);
  return name === item.key ? weekLabel(item, lang) : name;
}

function eventTitle(item, lang, t) {
  let title = eventName(item, lang);
  if (item.season) title += ` ${t("calSeason")(item.season)}`;
  if (item.weekNo) title += ` · ${t("weekUnit")(item.weekNo)}`;
  return title;
}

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
                {item.href || item.apply ? (
                  <div className="cal-item-links">
                    {item.href ? (
                      <Link href={item.href}>{t("calCourse")}</Link>
                    ) : null}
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

function MonthView({ lang, t, today }) {
  const [thisYear, thisMonth] = today.split("-").map(Number);
  const current = monthIndex(thisYear, thisMonth);
  const [index, setIndex] = useState(current);
  const [picked, setPicked] = useState(null);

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
    setPicked(null);
    setIndex(index + step);
  }

  return (
    <div className="cal">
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

      <div className="cal-grid">
        {DOW_LABEL.map((label, i) => (
          <div
            key={label}
            className={`cal-dow${i === 0 ? " sun" : i === 6 ? " sat" : ""}`}
            aria-hidden="true"
          >
            {label}
          </div>
        ))}

        {weeks.map((week) => {
          const showDetail = !!picked && week.includes(picked);
          return (
            <Fragment key={week[0] || week.join("|")}>
              {week.map((iso, column) => {
                if (!iso) {
                  return (
                    <div
                      key={`blank-${column}`}
                      className={`cal-cell blank${column === 0 ? " first" : ""}`}
                    />
                  );
                }
                const items = byDate.get(iso) || [];
                const day = Number(iso.slice(8));
                const dow = new Date(`${iso}T00:00:00`).getDay();
                // 개강 배지는 그날이 오기 전이면 '개강 예정', 당일·지난 뒤에는 '개강'.
                const opening = items.find((item) => item.opening);
                // 지난 날짜는 이번 달 안에서만 흐리게 — 지난 달 전체를 흐리게 두지 않는다.
                const isPast = index === current && iso < today;
                const chips = items.filter((item) => item.spanStart || item.date === item.end);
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
                    onClick={() => items.length && setPicked(picked === iso ? null : iso)}
                  >
                    <span className="cal-date">
                      <b>{day}</b>
                      {opening ? (
                        <span className="cal-open">
                          {opening.date > today ? t("calOpenSoon") : t("calOpen")}
                        </span>
                      ) : null}
                    </span>
                    <span className="cal-chips">
                      {chips.slice(0, 2).map((item) => (
                        <span key={`${item.key}-${item.time}-${item.weekNo}`} className={`cal-chip ${item.kind}`}>
                          {item.time ? <span className="cal-chip-time">{item.time.slice(0, 5)}</span> : null}
                          <b>
                            {eventName(item, lang)}
                            {item.weekNo ? ` ${t("weekUnit")(item.weekNo)}` : null}
                          </b>
                        </span>
                      ))}
                      {chips.length > 2 ? <span className="cal-more">+{chips.length - 2}</span> : null}
                      {items
                        .filter((item) => !(item.spanStart || item.date === item.end))
                        .map((item) => (
                          <span
                            key={`span-${item.key}`}
                            className={`cal-span ${item.kind}`}
                            aria-hidden="true"
                          />
                        ))}
                    </span>
                    <span className="cal-dots" aria-hidden="true">
                      {items.slice(0, 4).map((item) => (
                        <i key={`${item.key}-${item.time}-${item.weekNo}`} className={item.kind} />
                      ))}
                    </span>
                  </button>
                );
              })}
              {showDetail ? (
                <DayDetail
                  lang={lang}
                  t={t}
                  date={picked}
                  items={byDate.get(picked) || []}
                  onClose={() => setPicked(null)}
                />
              ) : null}
            </Fragment>
          );
        })}
      </div>

      <p className="cal-hint">{t("calHint")}</p>
      <div className="cal-foot">
        <ul className="cal-legend">
          {[
            ["class", t("calLegendClass")],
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
