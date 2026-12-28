"use client";

import { useState } from "react";
import Link from "next/link";
import CourseName from "@/components/CourseName";
import { useContactDialog } from "@/components/ContactDialog";
import PrivateLessonBooking from "@/components/PrivateLessonBooking";
import { useI18n } from "@/components/Language";
import { classState, hasClassFrame, openingFor, resolveCourse, showsWhen } from "@/lib/curriculum";
import { applyHref, applyPrices, applyWindow, noticeCourses } from "@/lib/apply";
import { dayName, localizeCourse, longDate, won } from "@/lib/i18n";
import { photoAlt } from "@/lib/photoAlts";
import { lifecycleCohorts, nextOpening, openingAfter } from "@/lib/calendar";
import { trackEvent } from "@/lib/analytics";

// '수업 오실 때 준비사항' 항목별 장식 아이콘. 순서(신발 → 복장 → 준비물)로 붙이고
// 문구는 curriculum.js 원문·i18n 번역을 그대로 쓴다(2026-12-07 지운 님 "샤방하게").
const PREP_ICONS = ["👠", "👗", "💧"];

// 공지 승인 기록은 과정과 개강일을 함께 저장한다.
// 다음 기수는 기존 기수의 공지 여부를 물려받지 않는다.
const announcedOpeningDates = Object.freeze({
  beginner: "2027-01-30",
  "beginner-intermediate": "2027-01-09",
  "upper-intermediate": "2027-01-03",
  "special-intermediate": "2027-01-04",
  advanced: "2027-01-07",
  walk: "2027-01-09",
  competition: "2027-01-07",
});

function isAnnouncedOpening(courseId, opening, today) {
  return announcedOpeningDates[courseId] === opening &&
    noticeCourses(today).some((row) => row.id === courseId && row.opening === opening);
}

function periodText(course, t) {
  if (course.duration) return course.duration;
  if (course.weeks?.length) return t("weeksOf")(course.weeks.length);
  if (course.lifecycleResolved && course.sessions?.length) return t("weeksOf")(course.sessions.length);
  if (course.groups) return t("weeksOf")(24);
  if (course.curriculumPending && course.sessions?.length) return t("weeksOf")(course.sessions.length);
  return t("openBatch");
}

// 정보표 통일(2026-12-20 지운 님 지시): 모든 수업 상세에 요일·시간 / 기간 / 수강료 /
// 수강 대상 / 장소를 같은 순서로 두고, 수강료는 총 금액만 보여 준다.
// 전체 금액은 신청서와 같은 lib/apply.js applyPrices 일반 금액을 읽으므로 금액을 고치면
// 상세도 같이 바뀐다. 금액이 아직 '00만원'인 과정은 지어내지 않고 '추후 공지'로 둔다.
const detailLabels = {
  feeTbd: { ko: "추후 공지", en: "To be announced", zh: "待公布", ja: "後日お知らせ", es: "Por anunciar" },
  placeDefault: {
    ko: "홍대·연남동 스튜디오 엘리",
    en: "Studio Elly, Hongdae · Yeonnam-dong",
    zh: "Studio Elly（弘大·延南洞）",
    ja: "Studio Elly（弘大・延南洞）",
    es: "Studio Elly, Hongdae · Yeonnam-dong",
  },
  capacity: { ko: "정원", en: "Capacity", zh: "名额", ja: "定員", es: "Cupo" },
  capacityValue: { ko: "15커플", en: "15 couples", zh: "15对", ja: "15カップル", es: "15 parejas" },
  deadline: { ko: "신청 마감", en: "Application deadline", zh: "报名截止", ja: "申込締切", es: "Cierre de inscripción" },
  deadlineValue: { ko: "개강일", en: "Opening day", zh: "开课日", ja: "開講日", es: "Día de inicio" },
  privateFee: {
    ko: "1회 15만원부터 (엘리·지운 함께 25만원)",
    en: "From 150,000 won per session (Elly & Jiwoon together 250,000 won)",
    zh: "每次15万韩元起（Elly与Jiwoon一起25万韩元）",
    ja: "1回15万ウォンから（Elly・Jiwoon一緒は25万ウォン）",
    es: "Desde 150.000 wones por sesión (Elly y Jiwoon juntos, 250.000 wones)",
  },
};

function weeksCount(course) {
  const fromDuration = String(course.duration || "").match(/(\d+)\s*주/);
  if (fromDuration) return Number(fromDuration[1]);
  if (course.weeks?.length) return course.weeks.length;
  if (course.groups) return 24;
  if (course.sessions?.length) return course.sessions.length;
  return 0;
}

function feeText(course, lang) {
  if (course.id === "private") return detailLabels.privateFee[lang] || detailLabels.privateFee.ko;
  const weeks = weeksCount(course);
  const row = applyPrices[course.id];
  const total = row?.open || row?.once || "";
  // 초급·대회 준비반·쁘락띠까는 과정 데이터의 fee 문구를 그대로 쓴다.
  if (course.fee) return course.fee;
  if (!total || /^0+만원$/.test(total)) return detailLabels.feeTbd[lang] || detailLabels.feeTbd.ko;
  const weeksLabel = weeks ? `${weeks}${lang === "ko" ? "주 " : "wks "}` : "";
  return `${weeksLabel}${won(lang, total)}`;
}

function Inquire({ courseId, boxed, mode, today, location = "course_detail" }) {
  const { t } = useI18n();
  const { openContact } = useContactDialog();
  const baseHref = applyHref(courseId);
  // 준비중 과정이나 신청 기간이 지난 과정(인텐시브 9주차부터 · 쁘락띠까 4주차부터)은
  // 신청 버튼을 잠그고 문의만 받는다(2026-12-07 지운 님 지시).
  const closed = !applyWindow(courseId, today, mode).open;
  // 진행 중인 수업 전용 페이지에서는 일일수강만 받는다(/apply?course=[id]&mode=oneday).
  const href = baseHref && mode === "oneday" ? `${baseHref}&mode=oneday` : baseHref;
  // 쁘락띠까는 한 번 오는 수업이 아니라 패키지를 받으므로 버튼도 '패키지 신청'이다.
  const applyLabel = courseId === "practica" ? t("applyPackage") : t("apply");
  // 초급은 신청·문의 두 버튼을 정규수업 라벨 박스 안쪽 맨 아래에 넣는다(버튼 크기는 그대로).
  const wrapClass = boxed ? "inquire inquire-in-card" : "inquire";
  // 개인레슨은 신청 폼 없이 문의만 받는다.
  if (courseId === "private") {
    return (
      <div className={wrapClass}>
        <p className="inquire-note">{t("privateNote")}</p>
        <button type="button" className="inquire-btn" onClick={openContact}>
          {t("inquire")}
        </button>
      </div>
    );
  }
  const apply = closed ? (
    <span className="inquire-btn inquire-line is-off" aria-disabled="true">
      {applyLabel}
    </span>
  ) : href ? (
    <a className="inquire-btn inquire-line" href={href} onClick={() => trackEvent("apply_click", { course: courseId, location })}>
      {applyLabel}
    </a>
  ) : (
    <button type="button" className="inquire-btn inquire-line" onClick={openContact}>
      {applyLabel}
    </button>
  );
  return (
    <div className={wrapClass}>
      {apply}
      <button type="button" className="inquire-btn" onClick={openContact}>
        {t("inquire")}
      </button>
      {closed ? <p className="inquire-note">{t("applyClosed")}</p> : null}
    </div>
  );
}

// 라벨 박스 안, 요일·시간 위에 놓는 안내 블록(머리줄 · 목록 · 맺음줄).
// 목록 항목이 모두 👉 로 시작하면 점 불릿 대신 그 화살표만 쓴다.
// notice(필독 안내)가 있으면 별도 박스로 두지 않고 같은 연보라 박스 안에 구분선으로 이어 붙인다.
// leadNote 는 반대로 안내 블록보다 위에 먼저 오는 필독 안내다(지금은 중상급만 쓴다).
// 같은 박스 안에서 중상급의 쁘락띠까 패키지 안내(packageNote)가 그 아래 줄로 이어진다.
// 2026-12-09 — noticeFirst 를 켠 과정(대회 준비반)은 📌 필독 안내를 ⚡️ 블록보다 위로 올린다.
function ClassFlash({ flash, notice, leadNote, packageNote, noticeFirst }) {
  const arrows = flash?.items.every((item) => item.trim().startsWith("👉"));
  const noticeBlock = notice ? (
    <div className={noticeFirst ? "flash-notice flash-notice-top" : "flash-notice"}>
      <p className="flash-head flash-notice-head">📌 {notice.head}</p>
      <ul className="flash-list">
        {notice.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  ) : null;
  return (
    <div className={arrows ? "class-flash flash-arrows" : "class-flash"}>
      {noticeFirst ? noticeBlock : null}
      {leadNote || packageNote ? (
        <div className={flash || notice ? "flash-lead" : "flash-lead flash-lead-solo"}>
          {leadNote ? <p>📌 {leadNote}</p> : null}
          {packageNote ? <p>🎟️ {packageNote}</p> : null}
        </div>
      ) : null}
      {flash ? (
        <>
          {flash.head ? <p className="flash-head">{flash.head}</p> : null}
          <ul className="flash-list">
            {flash.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {flash.tail ? <p className="flash-tail">{flash.tail}</p> : null}
        </>
      ) : null}
      {noticeFirst ? null : noticeBlock}
    </div>
  );
}

function WeekRows({ weeks, id, weekUnit }) {
  return (
    <ol className="weeks">
      {weeks.map((week, index) => {
        const topic = typeof week === "string" ? week : week.topic;
        const detail = typeof week === "string" ? "" : week.detail;
        return (
          <li key={`${id}-${index}`} className="week">
            <div className="week-row">
              <span className="wk">{weekUnit(index + 1)}</span>
              <span className="tp">{topic}</span>
            </div>
            {detail ? <div className="body">{detail}</div> : null}
          </li>
        );
      })}
    </ol>
  );
}

function WeekList({ course, weekUnit }) {
  if (course.groups) {
    return course.groups.map((group, index) => (
      <section key={group.title}>
        <h2 className="group-title">{group.title}</h2>
        {group.desc ? <p className="group-desc">{group.desc}</p> : null}
        <WeekRows weeks={group.weeks} id={`${course.id}-${index}`} weekUnit={weekUnit} />
      </section>
    ));
  }
  if (!course.weeks.length) return null;
  return <WeekRows weeks={course.weeks} id={course.id} weekUnit={weekUnit} />;
}

// '다음 수업 미리보기' — 라벨 박스 안, 요일·시간 줄 아래의 작은 알약 버튼과
// 누르면 아래로 펼쳐지는 안내 박스(2026-12-05 지운 님 요청, 초중급 샘플).
// 개강 예정일은 preview.key 로 달력(lib/calendar.js)의 '개강' 일정에서 찾고, 달력에 그 일정이
// 없으면 '추후 공지'로 쓴다. 커리큘럼이 같으면 같다는 문장, 바뀌면 변경 안내와 변경 내역을 보여 준다.
// 2026-12-06 — 다음 기수 공지를 올린 뒤에는(lib/curriculum.js resolveCourse)
//   · preview.opening : 진행 중 기수 페이지에서 '공지된 다음 기수'의 개강일
//   · preview.after   : 메인 상세가 다음 기수로 바뀐 뒤, 그 뒤 첫 개강(= 다다음 기수)
//   · preview.pending : 다다음 기수 커리큘럼이 아직 없음 → '커리큘럼은 준비 중입니다'
const nonBeginnerCourseTerms = {
  nextSame: "현재 수업과 동일한 커리큘럼으로 진행됩니다.",
  nextChanged: "다음 수업부터 커리큘럼이 변경됩니다.",
  nextCurriculum: "다음 수업 커리큘럼",
  ongoingLocked: "다음 수업 모집 공지가 올라오면 열립니다.",
  ongoingNextCourse: "공지된 다음 수업 보기",
};

function courseTerm(t, lang, courseId, key) {
  return lang === "ko" && courseId !== "beginner" && nonBeginnerCourseTerms[key]
    ? nonBeginnerCourseTerms[key]
    : t(key);
}

// 중급·걷기 상세에 현재 안내 회차와 그 뒤 회차를 글자로 명시.
const cohortLabels = {
  ko: { opening: "이번 개강일", period: "이번 기간", preview: "차기 회차 미리보기", nextOpening: "차기 회차 개강일", nextPeriod: "차기 회차 기간" },
  en: { opening: "This cohort starts", period: "This cohort length", preview: "Next cohort preview", nextOpening: "Next cohort starts", nextPeriod: "Next cohort length" },
  zh: { opening: "本期开课日", period: "本期周期", preview: "下期课程预览", nextOpening: "下期开课日", nextPeriod: "下期周期" },
  ja: { opening: "今回の開講日", period: "今回の期間", preview: "次回コース案内", nextOpening: "次回の開講日", nextPeriod: "次回の期間" },
  es: { opening: "Inicio de este curso", period: "Duración de este curso", preview: "Próxima edición", nextOpening: "Inicio de la próxima edición", nextPeriod: "Duración de la próxima edición" },
};
function cohortTerm(courseId, lang, key, fallback) {
  return ["intermediate", "walk"].includes(courseId) ? (cohortLabels[lang] || cohortLabels.ko)[key] : fallback;
}

function NextPreview({ courseId, preview, today, action, openingSoon, sameWeeks = [] }) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const opening = preview.opening
    ? { date: preview.opening, time: preview.openingTime || "" }
    : preview.after
      ? openingAfter(preview.key, preview.after)
      : preview.explicit ? null : nextOpening(preview.key, today);
  const pending = Boolean(preview.pending);
  const changed = !pending && Boolean(preview.curriculumChanged);
  const changes = preview.changes || [];
  const sameTopics = pending || changed ? [] : sameWeeks.map((week, index) => ({ week: index + 1, topic: week.topic })).filter((week) => week.topic);
  const visibleTopics = changed ? changes : sameTopics;
  const previewLabel = cohortTerm(courseId, lang, "preview", t("nextPreview"));
  // 차기 기간은 커리큘럼 변경 항목 수가 아니라 실제 달력의 회차 수를 사용한다.
  const nextPeriod = courseId === "walk" && opening
    ? lifecycleCohorts(preview.key).find((cohort) => cohort.start === opening.date)?.dates.length || 0
    : 0;
  return (
    <div className="next-preview">
      <div className="next-preview-row">
        <button
          type="button"
          className="next-preview-toggle"
          aria-expanded={open}
          aria-controls="next-preview-panel"
          onClick={() => setOpen((value) => !value)}
        >
          {previewLabel}
          <span className="next-preview-caret" aria-hidden="true">
            ▾
          </span>
        </button>
        {action}
      </div>
      <div
        id="next-preview-panel"
        className={open ? "next-preview-box is-open" : "next-preview-box"}
        role="region"
        aria-label={previewLabel}
        aria-hidden={!open}
      >
        <div className="next-preview-inner">
          <div className="next-preview-card">
            <dl className="next-preview-facts">
              <dt>📅 {cohortTerm(courseId, lang, "nextOpening", t("nextPreviewWhen"))}</dt>
              <dd>
                {opening
                  ? `${longDate(lang, opening.date)}${opening.time ? ` ${opening.time}` : ""}`
                  : t(openingSoon ? "openingSoon" : "nextTbd")}
              </dd>
              {nextPeriod ? <><dt>{cohortTerm(courseId, lang, "nextPeriod", t("period"))}</dt><dd>{t("weeksOf")(nextPeriod)}</dd></> : null}
              <dt>📋 {t("curriculum")}</dt>
              <dd>{pending ? t("nextPending") : courseTerm(t, lang, courseId, changed ? "nextChanged" : "nextSame")}</dd>
            </dl>
            {visibleTopics.length ? (
              <>
                {/* 다음 회차 커리큘럼을 통째로 아는 과정(초급 트레이닝 특강)은 '변경 내역' 대신
                    '다음 기수 커리큘럼'으로 이름을 붙인다(nextPreview.fullCurriculum). */}
                <p className="next-preview-changes-label">
                  {courseTerm(t, lang, courseId, !changed || preview.fullCurriculum || (nextPeriod > 0 && visibleTopics.length === nextPeriod) ? "nextCurriculum" : "nextChanges")}
                </p>
                <ul className="next-preview-changes">
                  {visibleTopics.map((change, index) => (
                    <li key={`${change.week ?? ""}-${index}`}>
                      {change.week ? `${t("weekUnit")(change.week)} — ` : ""}
                      {change.topic}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

// '진행중인 수업 확인 / 일일수강 신청하기' 두 줄 버튼 — 다음 수업 미리보기 알약 바로 옆에 붙는다.
// 다음 기수 모집 공지가 올라오기 전에는 연하게 잠그고(disabled), 공지로 커리큘럼이 바뀐
// 과정만 resolveCourse 의 ongoingAvailable 이 true 가 되어 전용 페이지(/classes/[id]/ongoing)로 연결한다.
// 2026-12-06 지운 님 정정 — 개강일이 달력으로 자동 전환된 것만으로는 열지 않는다(autoCohort).
const pastCohortLabels = { ko: "이전 수업", en: "View previous course", zh: "查看上一期课程", ja: "前の期の講座を見る", es: "Ver el curso anterior" };

function OngoingLink({ courseId, enabled }) {
  const { lang, t } = useI18n();
  const label = t("ongoingApply");
  if (!enabled) {
    return (
      <button type="button" className="ongoing-btn" disabled title={courseTerm(t, lang, courseId, "ongoingLocked")}>
        <span className="ongoing-btn-dot" aria-hidden="true" />
        {label}
      </button>
    );
  }
  return (
    <Link className="ongoing-btn is-on" href={`/classes/${courseId}/ongoing`}>
      <span className="ongoing-btn-dot" aria-hidden="true" />
      {label}
    </Link>
  );
}

export default function CourseDetail({ courseId, today, dateQuery, mode }) {
  const { lang, t } = useI18n();
  // 상세(/classes/[id])는 공지된 다음 기수(있으면)를, 진행 중 기수 페이지(mode="ongoing")는
  // 바뀌기 전 스냅샷을 그린다. 공지가 없으면 둘 다 지금 데이터 그대로다.
  const view = resolveCourse(courseId, today);
  if (!view) return null;
  const ongoing = mode === "ongoing";
  const previousEnded = Boolean(view.ongoingAvailable && view.ongoingCourse?.end && today > view.ongoingCourse.end);
  const source = ongoing ? view.ongoingCourse || view.course : view.course;
  const course = localizeCourse(source, lang, Boolean(source.ownCurriculum));
  // 정보표 맨 윗줄 '개강일'(2026-12-06 지운 님 지시): 요일·시간 위에 보라색 굵게로 강조한다.
  // 기수 전환 시점과 예정 개강일은 달력 회차를 기준으로 한다.
  // 진행 중인 수업 페이지에서는 바뀌기 전 기수의 개강일을 그대로 보여 준다(auto=false).
  const openingShown = !source.private;
  const opening = openingShown ? openingFor(source, today, !ongoing) : null;
  const intensiveInProgress = courseId === "intensive" && classState(source, today) === "ongoing";
  const openingIsAnnounced = Boolean(opening && (ongoing || intensiveInProgress || source.cohortApproved || (!source.lifecycleResolved && isAnnouncedOpening(courseId, opening, today))));
  // 두 버튼 틀은 인텐시브·대회 준비반·개인레슨을 뺀 모든 과정에 깔린다(2026-12-06 지운 님 지시).
  // 미리보기 데이터를 아직 적지 않은 과정은 달력의 다음 개강일 + '커리큘럼은 준비 중입니다'로 그린다.
  const framed = hasClassFrame(course.id);
  const preview = course.nextPreview || { key: course.id, pending: true, curriculumChanged: false, changes: [] };
  // 요일·시간은 두 줄로: 첫 줄 "매주 토요일 18:10–19:10", 둘째 줄 "(수업 후 …)" 보충 설명.
  const when = course.day ? t("every")(dayName(lang, course.day), course.time, "") : "";
  const intro = course.intro?.length ? course.intro : [course.lead];
  const weekUnit = t("weekUnit");
  // 정규 수업 라벨: 초급·초중급·중급·중상급은 어느 반인지까지 붙여 보여 준다.
  const regularLabel = { beginner: "regularBeginner", "beginner-intermediate": "regularBeginnerIntermediate", intermediate: "regularIntermediate", "upper-intermediate": "regularUpperIntermediate" };
  const label = course.label || (course.track === "special" ? t("specials") : t(regularLabel[course.id] || "regular"));
  const curriculum = course.private ? null : course.groups || course.weeks.length ? (
    <WeekList course={course} weekUnit={weekUnit} />
  ) : (
    <p className="note">{t(course.curriculumPending ? "nextPending" : "weeksLater")}</p>
  );

  const meta = (
    <dl className={`meta${course.id === "practica" ? " is-practica" : ""}`}>
      {openingShown && course.id === "practica" && lang === "ko" && !ongoing && (!opening || opening === "2027-01-03") ? (
        <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", columnGap: "0.4em" }}>
          <dt className="opening-label">20번째 쁘락띠까 패키지 시작</dt>
          <dd className="opening-date">• 2027.01.03</dd>
        </div>
      ) : openingShown ? (
        <>
          <dt className="opening-label">{cohortTerm(courseId, lang, "opening", t(course.id === "practica" ? "practicaOpenLabel" : "openingDate"))}</dt>
          <dd className="opening-date">
            {opening
              ? course.id === "practica"
                ? t("practicaOpenOn")(longDate(lang, opening))
                : openingIsAnnounced
                  ? `${t("openingOn")(longDate(lang, opening))}${intensiveInProgress ? ` · ${t("statusLabels").ongoing}` : ""}`
                  : `${longDate(lang, opening)}${lang === "ko" ? " " : " · "}${t("openingSoon")}${!ongoing && source.lifecycleResolved && source.status === "soon" && !source.cohortApproved ? ` · ${t("statusLabels").soon}` : ""}`
              : t(course.openingSoon ? "openingSoon" : "openingTbd")}
          </dd>
        </>
      ) : null}
      {showsWhen(course) ? (
        <>
          <dt>{t("when")}</dt>
          <dd>
            {when}
            {course.timeNote ? (
              <>
                <br />({course.timeNote})
              </>
            ) : null}
          </dd>
        </>
      ) : course.scheduleLabel && lang === "ko" ? (
        <>
          <dt>{t("when")}</dt>
          <dd>{course.scheduleLabel}</dd>
        </>
      ) : null}
      <dt>{cohortTerm(courseId, lang, "period", t("period"))}</dt>
      <dd>{periodText(course, t)}</dd>
      <dt>{t(course.id === "practica" ? "practicaFee" : "tuition")}</dt>
      <dd>{feeText(course, lang)}</dd>
      {course.id === "beginner" && !ongoing ? (
        <>
          <dt>{detailLabels.capacity[lang] || detailLabels.capacity.ko}</dt>
          <dd>{detailLabels.capacityValue[lang] || detailLabels.capacityValue.ko}</dd>
          <dt>{detailLabels.deadline[lang] || detailLabels.deadline.ko}</dt>
          <dd>{`${detailLabels.deadlineValue[lang] || detailLabels.deadlineValue.ko}${opening ? ` · ${longDate(lang, opening)}` : ""}`}</dd>
        </>
      ) : null}
      <dt>{t(course.id === "practica" ? "practicaWho" : "who")}</dt>
      <dd>{course.target}</dd>
      <dt>{t("place")}</dt>
      <dd>{course.place || detailLabels.placeDefault[lang] || detailLabels.placeDefault.ko}</dd>
    </dl>
  );

  return (
    <article className="detail">
      <Link href={`/${dateQuery}`} className="back">
        ← {t("backClasses")}
      </Link>
      {/* 진행 중인 수업 전용 페이지: 맨 위에 배지와 공지된 다음 기수로 돌아가는 링크 */}
      {ongoing ? (
        <div className="ongoing-bar">
          <span className="ongoing-badge">{previousEnded ? (courseId === "beginner" && lang === "ko" ? "이전 기수 수업" : (pastCohortLabels[lang] || pastCohortLabels.en)) : t("ongoingBadge")}</span>
          <Link className="ongoing-back-link" href={`/classes/${course.id}`}>
            {view.announced ? courseTerm(t, lang, courseId, "ongoingNextCourse") : t("ongoingDetail")} →
          </Link>
        </div>
      ) : null}
      <h1>
        <CourseName name={course.name} />
      </h1>
      {/* 초급 상세 상단 정보 박스(2026-12-20 지운 님 미션 1): 개강일·시간·수강료를
          제목 바로 아래 글로 고정해 검색·공유·처음 온 사람이 바로 보게 한다.
          신청 버튼은 초급 4기가 미리 골라진 신청서로 연결한다(미션 2). */}
      {courseId === "beginner" && !ongoing && lang === "ko" ? (
        <section className="card" style={{ marginTop: 18 }}>
          <p style={{ margin: 0, fontSize: 19, fontWeight: 700, lineHeight: 1.6 }}>
            🌹 땅고 처음이라면 초급 4기부터
          </p>
          <p style={{ margin: "10px 0 0", lineHeight: 1.7 }}>
            2027년 1월 30일 토요일 18:10 개강 · 매주 토요일 18:10–19:10 · 8주 · 수강료 10만원 · 정원 15커플 · 신청 마감은 개강일
          </p>
          <p style={{ margin: "8px 0 0", lineHeight: 1.7 }}>
            혼자 와도 괜찮아요. 춤을 한 번도 배워본 적 없어도 시작할 수 있어요. 중간에 쉬어도 괜찮아요. 초급 수업은 <strong className="retake-highlight">무제한 재수강</strong>이라, 다시 오시면 돼요.
          </p>
          <p style={{ margin: "16px 0 0" }}>
            <a
              className="inquire-btn"
              href={applyHref("beginner")}
              onClick={() => trackEvent("apply_click", { course: "beginner", location: "beginner_info_box" })}
            >
              초급 4기 신청하기
            </a>
          </p>
          <p style={{ margin: "14px 0 0", fontSize: 13.5, lineHeight: 1.7, color: "var(--muted)" }}>
            2월 6일(설 연휴), 3월 13일(홍콩 일정), 4월 3일(베이징 일정)은 수업이 없고, 마지막 수업은 4월 10일이에요.
          </p>
        </section>
      ) : null}
      {course.image ? (
        <img
          className="detail-poster"
          src={course.image}
          alt={photoAlt(course.image, lang, course.name)}
          style={{ objectPosition: course.imagePosition || "center" }}
        />
      ) : null}
      {course.private ? <PrivateLessonBooking /> : (
        <>
      {/* 모든 수업 공통: 라벨 박스(신청·문의 버튼 포함) → 소개 박스 → 커리큘럼 박스 */}
      <div className="card" style={{ marginTop: 18 }}>
        <div className="top">
          <h3>{label}</h3>
        </div>
        {course.flash || course.notice || course.leadNote || course.packageNote ? (
          <ClassFlash flash={course.flash} notice={course.notice} noticeFirst={course.noticeFirst} leadNote={course.leadNote} packageNote={course.packageNote} />
        ) : null}
        {meta}
        {framed ? (
          <NextPreview
            courseId={course.id}
            preview={preview}
            today={today}
            openingSoon={Boolean(course.openingSoon)}
            sameWeeks={ongoing && view.announced ? course.weeks : undefined}
            action={!ongoing ? <OngoingLink courseId={course.id} enabled={view.ongoingAvailable && !previousEnded} /> : null}
          />
        ) : null}
        {course.warn ? <div className="warn">{course.warn}</div> : null}
        {!(ongoing && previousEnded) ? <Inquire courseId={course.id} boxed mode={ongoing ? "oneday" : undefined} today={today} /> : null}
      </div>
      {course.story?.length ? (
        <section className="card detail-story">
          {course.story.map((paragraph, index) => (
            <p key={paragraph} className={index === 0 ? "story-quote" : "story-line"}>
              {paragraph}
            </p>
          ))}
        </section>
      ) : intro.some(Boolean) || course.points?.length ? (
        <section className="card detail-story">
          {intro.filter(Boolean).map((paragraph) => (
            <p key={paragraph} className="story-line">
              {paragraph}
            </p>
          ))}
          {course.points?.length ? (
            <ul className="intro-points">
              {course.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
      {/* 수업 오실 때 준비사항 — 소개 박스와 커리큘럼 사이(2026-12-07 지운 님 지시).
          초급만 데이터(lib/curriculum.js prep)를 가지고 있어 다른 과정에는 나오지 않는다. */}
      {course.prep ? (
        <section className="card detail-prep">
          <div className="prep-head">
            <span className="prep-spark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="prepSparkGold" x1="4" y1="3" x2="20" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#7c3aed" />
                    <stop offset="1" stopColor="#e13d7a" />
                  </linearGradient>
                </defs>
                <path
                  d="M11.4 2.6c.7 4.4 2.9 6.7 7.3 7.4-4.4.7-6.6 3-7.3 7.4-.7-4.4-2.9-6.7-7.3-7.4 4.4-.7 6.6-3 7.3-7.4Z"
                  fill="url(#prepSparkGold)"
                />
                <path
                  d="M18.5 14.9c.3 1.9 1.2 2.8 3.1 3.1-1.9.3-2.8 1.2-3.1 3.1-.3-1.9-1.2-2.8-3.1-3.1 1.9-.3 2.8-1.2 3.1-3.1Z"
                  fill="url(#prepSparkGold)"
                  opacity=".62"
                />
              </svg>
            </span>
            <h3>{course.prep.title}</h3>
            <span className="prep-chip" aria-hidden="true">🩰</span>
          </div>
          <span className="prep-rule" aria-hidden="true" />
          <div className="prep-list">
            {course.prep.items.map((item, index) => (
              <div key={item.label} className={`prep-item prep-item-${index + 1}`}>
                <span className="prep-icon" aria-hidden="true">{PREP_ICONS[index] ?? "✨"}</span>
                <div className="prep-text">
                  <p className="prep-label">{item.label}</p>
                  <p className="prep-body">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {course.curriculumPending ? (
        <p className="note detail-curriculum">{t("statusLabels").soon}</p>
      ) : (
        <section className="card detail-curriculum">
          {course.private ? null : <h3>{t("curriculum")}</h3>}
          {curriculum}
        </section>
      )}
      {/* 커리큘럼 아래 신청 버튼 반복(2026-12-20 지운 님 지시): 전 수업 공통,
          상단과 같은 신청 링크·같은 잠금 상태(준비중/마감/개인레슨 문의)를 그대로 쓴다. */}
      {!(ongoing && previousEnded) ? (
        <div className="card" style={{ marginTop: 18 }}>
          <Inquire courseId={course.id} boxed mode={ongoing ? "oneday" : undefined} today={today} location="course_detail_bottom" />
        </div>
      ) : null}
        </>
      )}
    </article>
  );
}
