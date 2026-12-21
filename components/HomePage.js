"use client";

import Link from "next/link";
import { BrandIcon, ContactBoards, openOnPhone } from "@/components/ContactLinks";
import { useContactDialog } from "@/components/ContactDialog";
import EventAnnouncement from "@/components/EventAnnouncement";
import ComicTeaser from "@/components/ComicTeaser";
import HeroShare from "@/components/HeroShare";
import CourseName, { splitCourseName } from "@/components/CourseName";
import { useI18n } from "@/components/Language";
import ScheduleCalendar from "@/components/ScheduleCalendar";
import NaverMapCard from "@/components/NaverMapCard";
import TechTreeMap from "@/components/TechTreeMap";
import { classes, resolveCourse } from "@/lib/curriculum";
import { photoAlt } from "@/lib/photoAlts";
import { isApplyClosed, monthDay, noticeCourses, noticeSoonCourses } from "@/lib/apply";
import { dayName, localizeCourse } from "@/lib/i18n";
import { maps, applyHref, inmuFacebook, inmuFacebookPhone } from "@/lib/links";
import { trackEvent, trackSignupEvent } from "@/lib/analytics";

/** 수업 박스 아래 두 칸: 왼쪽 '내용보기'는 상세 페이지, 오른쪽 '바로신청'은 신청서로 간다.
 *  신청서가 없는 과정(개인레슨)은 '바로신청'을 그리지 않는다. 모바일에서도 이 버튼으로 상세·신청을 누른다. */
function CourseActions({ detailHref, courseId, today, preparingSpecial = false }) {
  const { t } = useI18n();
  const apply = applyHref(courseId);
  // 준비중 과정이나 신청 기간이 지난 과정은 '바로신청'을 잠근다(2026-12-07 지운 님 지시).
  const closed = isApplyClosed(courseId, today);
  return (
    <div className="course-actions">
      <Link href={detailHref} className="course-btn course-btn-detail">
        {t("courseDetails")}
      </Link>
      {apply ? (
        closed ? (
          <span className="course-btn course-btn-apply is-off" aria-disabled="true">
            {preparingSpecial ? t("statusLabels").soon : t("courseApply")}
          </span>
        ) : (
          <Link href={apply} className="course-btn course-btn-apply" onClick={() => trackEvent("apply_click", { course: courseId, location: "home_card" })}>
            {t("courseApply")}
          </Link>
        )
      ) : null}
    </div>
  );
}

/** 모바일 전용 계단 (테크트리): 초급 → 상급을 한 칸씩 오른쪽 아래로 올라가고, 인텐시브는 전 단계를 아우르는 긴 막대. */
/** 단계 표시: 탱고의 장미 🌹 5송이 중 몇 송이가 피었는지(색은 CSS 에서 보라색으로). `allLevel`(인텐시브 · 밀롱가 특강)은 장미 대신 '올레벨' 글자. */
/** 인무땅 12월 DJ 라인업 날짜. 이름은 언어별 `inmuDjNames` 에서 같은 순서로 읽는다. */
const INMU_DJ_DATES = ["12/9", "12/16", "12/23", "12/30"];
const STEP_ICON = "🌹";
const STAIR_LEVEL = {
  beginner: 1,
  "beginner-intermediate": 2,
  intermediate: 3,
  "upper-intermediate": 4,
  advanced: 5,
  intensive: 5,
};

/** 대문 첫 줄 브랜드명: 앞뒤 물음표(¿ · ?)는 그대로 두고, 가운데 이름만 진하게 보여 준다. */
function HeroBrand({ text }) {
  const lead = (String(text).match(/^[¿¡]+/) || [""])[0];
  const tail = (String(text).match(/[?!]+$/) || [""])[0];
  const name = String(text).slice(lead.length, String(text).length - tail.length);
  return (
    <span className="hero-brand">
      {lead ? <span className="hero-brand-mark">{lead}</span> : null}
      <b>{name}</b>
      {tail ? <span className="hero-brand-mark">{tail}</span> : null}
    </span>
  );
}

/** 테크트리 제목 속 브랜드 이름('Bailamos Tango')만 로고 글씨색(보라)으로 — 2026-12-08 지운 님 지시.
 *  5개 언어 제목 모두 'Bailamos Tango'를 담고 있어 그 부분만 갈라 색을 준다(스페인어는 문장 가운데에 온다). */
function TechTreeTitle({ text }) {
  const brand = "Bailamos Tango";
  const source = String(text);
  const at = source.indexOf(brand);
  if (at < 0) return source;
  return (
    <>
      {source.slice(0, at)}
      <span className="techtree-brand">{brand}</span>
      {source.slice(at + brand.length)}
    </>
  );
}

/** 상태 배지. 개강일이 아직 없는 과정(openingSoon)은 '준비중' 대신 '개강 예정'으로 보여 준다. */
function StatusTag({ status, openingSoon }) {
  const { t } = useI18n();
  if (!status) return null;
  const label = openingSoon && status === "soon" ? t("openingSoon") : t("statusLabels")[status];
  return <span className={`stair-status stair-status-${status}`}>{label}</span>;
}

function StepMark({ id, level }) {
  const { t } = useI18n();
  if (level === "all") return <span className="stair-lv stair-lv-all">{t("allLevels")}</span>;
  const filled = Number(level) || STAIR_LEVEL[id] || 0;
  if (!filled) return null;
  return (
    <span className="stair-lv" role="img" aria-label={`${filled}/5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= filled ? "on" : ""}>
          {STEP_ICON}
        </i>
      ))}
    </span>
  );
}
const STAIRS = ["beginner", "beginner-intermediate", "intermediate", "upper-intermediate", "advanced"];
const regularBadgeLabels = {
  beginner: "Beginner",
  "beginner-intermediate": "Pre-Intermediate",
  intermediate: "Intermediate",
  "upper-intermediate": "Upper Intermediate",
  advanced: "Advanced",
  intensive: "Intensive",
};

function RegularCardName({ course }) {
  const { base, topic } = splitCourseName(course.name);
  const badge = regularBadgeLabels[course.id];
  if (!topic || !badge) return <CourseName name={course.name} />;
  return (
    <>
      <span className="course-name-base">{base}</span>
      <span className="topic-tag" lang="en">{badge}</span>
    </>
  );
}

function Stairs({ items, dateQuery, lang, today }) {
  const { t } = useI18n();
  const byId = (id) => {
    const found = items.find((item) => item.id === id);
    return found ? localizeCourse(found, lang) : null;
  };
  const when = (course) =>
    course.day
      ? `${dayName(lang, course.day)} ${course.time}`
      : course.id === "advanced"
        ? t("stairThemes")
        : "";
  const weeks = (course) =>
    (course.weeksCount ?? course.weeks?.length) === 8 ? t("weeksOf")(8) : "";
  const href = (course) => `/classes/${course.id}${dateQuery}`;
  const intensive = byId("intensive");

  return (
    <div className="stairs">
      <p className="stairs-hint">{t("stairHint")}</p>
      <ol className="stairs-steps">
        {STAIRS.map((id, index) => {
          const course = byId(id);
          if (!course) return null;
          const sub = [when(course), weeks(course)].filter(Boolean).join(" · ");
          return (
            <li key={id} style={{ "--step": index }}>
              <div className={`stair stair-${index + 1}`}>
                {/* 박스 위쪽(사진·이름·소개)을 눌러도 상세로 가고, 아래 두 칸 버튼도 따로 있다. */}
                <Link href={href(course)} className="stair-main">
                  <span className="stair-head">
                    <StepMark id={id} />
                    <StatusTag status={course.status} openingSoon={course.openingSoon} />
                  </span>
                  <span className="stair-name">
                    <RegularCardName course={course} />
                  </span>
                  {sub ? <span className="stair-sub">{sub}</span> : null}
                  <span className="stair-lead">{t("stairLeads")[id]}</span>
                </Link>
                <CourseActions detailHref={href(course)} courseId={course.id} today={today} />
              </div>
            </li>
          );
        })}
        {intensive ? (
          <li>
            <div className="stair stair-wide">
              <Link href={href(intensive)} className="stair-main">
                <span className="stair-head">
                  <StepMark level="all" />
                  <StatusTag status={intensive.status} openingSoon={intensive.openingSoon} />
                </span>
                <span className="stair-name">
                  <RegularCardName course={intensive} />
                </span>
                <span className="stair-sub">
                  {when(intensive)} · {t("weeksOf")(24)}
                </span>
                <span className="stair-lead">{t("stairIntensiveNote")}</span>
              </Link>
              <CourseActions detailHref={href(intensive)} courseId={intensive.id} />
            </div>
          </li>
        ) : null}
      </ol>
    </div>
  );
}

/** 개인레슨 박스(2026-12-22 지운 님 지시): 정규 수업 전체 보기 접기 안에 있던 박스를
 *  접기 바로 아래, 워크숍(특강) 섹션 바로 위로 꺼냈다. 내용·링크·크기는 그대로 두고
 *  위치만 옮겼다. 모바일은 stair-solo 알약, PC 는 course-card-private 카드로 보인다. */
function PrivateLessonBox({ item, dateQuery, lang }) {
  const { t } = useI18n();
  if (!item) return null;
  const priv = localizeCourse(item, lang);
  const detailHref = `/classes/${priv.id}${dateQuery}`;
  return (
    <>
      <div className="stairs" style={{ marginBottom: 0 }}>
        <Link href={detailHref} className="stair stair-solo">
          <span className="stair-solo-text">
            <span className="stair-name">
              <span className="private-tag" aria-hidden="true">
                1:1
              </span>
              {priv.name}
            </span>
            <span className="stair-sub">{priv.lead}</span>
          </span>
          <span className="stair-ask">{t("stairAskName")} ›</span>
        </Link>
      </div>
      <ul className="course-grid course-grid-3">
        <li className="course-private-item">
          <Link href={detailHref} className="course-card course-card-private">
            <div className="course-visual">
              <span className="private-badge" aria-hidden="true">
                1:1
              </span>
              {priv.image ? (
                <img src={priv.image} alt={photoAlt(priv.image, lang, priv.name)} style={{ objectPosition: priv.imagePosition || "center" }} />
              ) : (
                <span className="course-mark">{priv.name}</span>
              )}
            </div>
            <div className="course-text">
              <p className="course-kicker">
                <span className="course-no">07</span>
                <span className="course-kind"> · {t("regular")}</span>
              </p>
              <p className="course-name">
                <RegularCardName course={priv} />
              </p>
              <p className="course-lead">{priv.lead}</p>
            </div>
            <span className="private-ask">{t("stairAskName")} ›</span>
          </Link>
        </li>
      </ul>
    </>
  );
}

/** 모바일 특강: 정규 수업처럼 2칸 박스. 맨 위 줄: 단계(장미 · 올레벨, 왼쪽) + 상태(진행중·모집중·준비중, 오른쪽). */
function SpecialBoxes({ items, dateQuery, lang, today }) {
  const { t } = useI18n();
  return (
    <div className="stairs stairs-specials">
      <p className="stairs-hint">{t("specialsHint")}</p>
      <ul className="stairs-steps">
        {items.map((item) => {
          const course = localizeCourse(item, lang);
          return (
            <li key={course.id}>
              <div className="stair">
                <Link href={`/classes/${course.id}${dateQuery}`} className="stair-main">
                  <span className="stair-head">
                    <span className="stair-marks">
                      <StepMark level={course.level} />
                    </span>
                    <StatusTag status={course.status} />
                  </span>
                  <span className="stair-name">
                    <CourseName name={course.name} />
                  </span>
                  <span className="stair-sub">{t("specialSubs")[course.id]}</span>
                  <span className="stair-lead">{t("specialLeads")[course.id]}</span>
                </Link>
                <CourseActions detailHref={`/classes/${course.id}${dateQuery}`} courseId={course.id} today={today} preparingSpecial={course.status === "soon"} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 모바일에서는 cover 한 장을 깔고, 아래에 강좌를 한 줄씩 모아서 한눈에 보여 준다. (PC 는 기존 카드) */
function CourseList({ items, kicker, dateQuery, lang, columns, cover, boxes, today }) {
  const { t } = useI18n();
  return (
    <>
    {cover ? (
      <div className="course-cover">
        <img src={cover.src} alt={photoAlt(cover.src, lang)} style={{ objectPosition: cover.position || "center" }} />
      </div>
    ) : null}
    {columns === 3 ? <Stairs items={items} dateQuery={dateQuery} lang={lang} today={today} /> : null}
    {boxes ? <SpecialBoxes items={items} dateQuery={dateQuery} lang={lang} today={today} /> : null}
    <ul className={columns === 3 ? "course-grid course-grid-3" : boxes ? "course-grid course-grid-boxes" : "course-grid"}>
      {items.map((item, index) => {
        const course = localizeCourse(item, lang);
        const detailHref = `/classes/${course.id}${dateQuery}`;
        const body = (
          <>
            <div className="course-visual">
              {course.private ? (
                <span className="private-badge" aria-hidden="true">
                  1:1
                </span>
              ) : null}
              {course.image ? (
                <img src={course.image} alt={photoAlt(course.image, lang, course.name)} style={{ objectPosition: course.imagePosition || "center" }} />
              ) : (
                <span className="course-mark">{course.name}</span>
              )}
            </div>
            <div className="course-text">
              <p className="course-kicker">
                <span className="course-no">{String(index + 1).padStart(2, "0")}</span>
                <span className="course-kind"> · {kicker}</span>
              </p>
              <p className="course-name">
                {columns === 3 ? <RegularCardName course={course} /> : <CourseName name={course.name} />}
              </p>
              {course.track === "special" || !course.day ? null : (
                <p className="course-when">
                  {dayName(lang, course.day)} {course.time}
                </p>
              )}
              <p className="course-lead">{course.lead}</p>
            </div>
          </>
        );
        return (
          <li key={course.id} className={course.private ? "course-private-item" : undefined}>
            {course.private ? (
              <Link href={detailHref} className="course-card course-card-private">
                {body}
                <span className="private-ask">{t("stairAskName")} ›</span>
              </Link>
            ) : (
              <article className="course-card">
                {/* 카드 위쪽(사진·글)도 상세 페이지로 가는 링크. 아래 '내용보기'·'바로신청'은 카드 밖 형제로 둔다. */}
                <Link href={detailHref} className="course-card-main">
                  {body}
                </Link>
                <CourseActions detailHref={detailHref} courseId={course.id} today={today} preparingSpecial={course.track === "special" && course.status === "soon"} />
              </article>
            )}
          </li>
        );
      })}
    </ul>
    </>
  );
}

/** 공지 한 줄의 둘째 줄 — 요일·시간(특강은 부제) · 기간 · 개강일.
 *  인텐시브는 개강일 대신 '진행중 N주차 · 8주차까지 신청'을 보여 준다(8주차가 지나면 목록에서 빠진다).
 *  조각마다 { text, opening } 으로 돌려준다 — 개강일(1/30 개강)은 초급 줄에서 굵게 강조한다
 *  (2026-12-08 지운 님 지시 "1/30 도 강조해줘"). */
function noticeLine(item, course, lang, t) {
  const parts = [];
  if (course.track === "special") {
    const special = t("specialSubs")[course.id];
    if (special) parts.push({ text: special });
  } else if (course.day && course.time) {
    parts.push({ text: `${dayName(lang, course.day)} ${course.time}` });
  }
  if (course.id === "intensive") {
    parts.push({ text: item.week > 0 ? t("noticeIntensive")(item.week) : t("stairIntensive") });
  } else {
    if (!course.track || course.track !== "special") {
      if ((course.weeksCount ?? course.weeks?.length) === 8) parts.push({ text: t("weeksOf")(8) });
    }
    const md = item.opening ? monthDay(item.opening) : "";
    if (md) parts.push({ text: t("noticeOpening")(md), opening: true });
  }
  return parts.filter((part) => part.text);
}

/** 홈 상단 공지: 지금 신청이 열린 과정을 개강일 순으로 보여 주고, 누르면 그 과정의 신청 폼으로 바로 간다.
 *  2026-12-07 지운 님 지시 — 두 단으로 나눈다.
 *   · 위(모집중): 신청이 열린 과정만 개강일 순으로. 인텐시브는 맨 뒤(8주차까지 신청 열림).
 *     오른쪽 끝에 보라색 '수업 신청' 박스가 붙은 링크.
 *   · 아래(준비중): 달력에 다음 개강일이 잡힌 준비중(soon) 과정을 개강일 순으로.
 *     누를 수 없는 회색 줄, 오른쪽 끝에 회색 '준비중' 박스.
 *   · 개강일이 이번 달·다음 달 안인 과정만 올린다("월별로 갈거니") — 그 뒤 개강은 내린다.
 *     인텐시브는 진행 중이라 늘 남는다. /apply 드롭다운은 이 제한을 받지 않는다.
 *  2026-12-08 지운 님 지시 — 초급을 맨 위에 고정하고 ✨·네온사인 깜빡임으로 강조
 *     (정렬은 lib/apply.js noticeCourses, 보이는 효과는 globals.css 의 .open-notice-row-featured).
 *  줄마다 오른쪽 박스는 PC·모바일 모두 늘 보인다(좁은 화면에서 글자를 숨기지 않는다).
 *  줄을 세우는 일은 lib/apply.js 의 noticeCourses · noticeSoonCourses 가 맡으므로
 *  상태·개강일·주차가 바뀌면 저절로 따라간다. */
function OpenNotice({ lang, today, dateQuery }) {
  const { t } = useI18n();
  const { openContact } = useContactDialog();
  const open = noticeCourses(today);
  const soon = noticeSoonCourses(today);
  // 줄의 왼쪽(수업명·일정)은 수업 상세로, 오른쪽 알약은 신청서로 간다(2026-12-07 지운 님 지시).
  const detailHref = (id) => `/classes/${id}${dateQuery || ""}`;
  return (
    <section className="open-notice" aria-label={t("noticeTitle")}>
      <p className="open-notice-title">
        <span className="open-notice-emoji" aria-hidden="true">💜</span> {t("noticeTitle")}
        {open.length ? <span className="open-notice-kicker"> - {lang === "ko" ? `${open.length}개 ` : ""}{t("noticeKicker")}</span> : null}
      </p>
      <p className="open-notice-hint">{t("noticeHint")}</p>
      <ul>
        {open.map((item) => {
          const course = localizeCourse(item.course, lang);
          const parts = noticeLine(item, course, lang, t);
          // 2026-12-08 지운 님 지시 — 초급은 맨 위에서 ✨와 네온 깜빡임으로 강조한다.
          const featured = course.id === "beginner";
          return (
            <li key={course.id}>
              <div className={`open-notice-row${featured ? " open-notice-row-featured" : ""}`}>
                <Link href={detailHref(course.id)} className="open-notice-text">
                  <b>
                    {/* ✨ 뒤에 U+FE0F(이모지 표현 선택자)를 붙여야 색이 있는 반짝이로 찍힌다 — 없으면 흑백용 ✦ 모양으로 나온다. */}
                    {featured ? <span className="open-notice-spark" aria-hidden="true">{"\u2728\uFE0F"}</span> : null}
                    <CourseName name={lang === "ko" && course.id === "practica" ? "가이드 쁘락띠까 패키지" : course.name} />
                    {/* 모집중인 모든 줄을 '초급(4기) 모집중'처럼 읽히게 상태를 이름 뒤에 붙인다(5개 언어).
                        2026-12-08 지운 님 지시 "상단으로 올라온 개강 수업들 초급 수업 처럼 모집중 추가해줘
                        네온사인은 안해도 되" — 글자만 모든 줄에, ✨·네온 깜빡임은 초급에만. */}
                    <span className="open-notice-state"> {t("statusLabels").open}</span>
                  </b>
                  {parts.length ? (
                    <em>
                      {parts.map((part, index) => (
                        <span key={index}>
                          {index ? " · " : null}
                          {part.opening ? <span className="open-notice-date">{part.text}</span> : part.text}
                        </span>
                      ))}
                    </em>
                  ) : null}
                </Link>
                <Link
                  href={applyHref(course.id)}
                  className={`open-notice-go${featured ? " open-notice-go-featured" : ""}`}
                  onClick={() => trackEvent("apply_click", { course: course.id, location: "home_notice" })}
                >
                  {t("noticeApply")}
                </Link>
              </div>
            </li>
          );
        })}
        {soon.map((item) => {
          const course = localizeCourse(item.course, lang);
          const md = monthDay(item.opening);
          return (
            <li key={course.id}>
              {/* 준비중: 오른쪽 '준비중' 박스는 누를 수 없고, 왼쪽 수업 바만 상세로 간다. */}
              <div className="open-notice-row open-notice-row-soon">
                <Link href={detailHref(course.id)} className="open-notice-text">
                  <b>
                    <CourseName name={course.name} />
                  </b>
                  {md ? <em>{md} · {t("openingSoon")}</em> : null}
                </Link>
                <span className="open-notice-go open-notice-go-soon" aria-disabled="true">
                  {t("applySoonTag")}
                </span>
              </div>
            </li>
          );
        })}
        {open.length ? null : (
          // 모집중인 과정이 없을 때: 진행중 과정은 문의로 참여할 수 있다고 안내
          <li>
            <button type="button" className="open-notice-row open-notice-none" onClick={openContact}>
              <span className="open-notice-text">{t("noticeNone")}</span>
              <span className="open-notice-go">{t("inquire")}</span>
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}

function PostCard({ post }) {
  const { lang } = useI18n();
  return (
    <>
      {post.cover ? (
        // 네이버 RSS 썸네일(blogthumb.pstatic.net)은 다른 사이트 주소를 referer 로 보내면 403 으로 막는다.
        // 홈 카드에서도 사진이 뜨도록 referrer 를 보내지 않는다.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.cover}
          alt={photoAlt(post.cover, lang, post.title)}
          loading="lazy"
          referrerPolicy="no-referrer"
          style={post.coverPos ? { objectPosition: post.coverPos } : undefined}
        />
      ) : null}
      <span className="blog-card-body">
        <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
        <strong>{post.title}</strong>
        {post.summary ? <span>{post.summary}</span> : null}
      </span>
    </>
  );
}

const heroBeginnerLabels = {
  ko: "탱고가 처음이라면",
  en: "New to tango?",
  zh: "第一次跳探戈？",
  ja: "タンゴが初めての方へ",
  es: "¿Nuevo en el tango?",
};

// 마지막 항목(무제한 재수강)은 보라 알약으로 강조한다.
const heroBeginnerSubLabels = {
  ko: ["8주 10만원 · 혼자 와도 괜찮아요", "무제한 재수강"],
  en: ["8 weeks · ₩100,000 · Come solo, it's fine", "Unlimited retakes"],
  zh: ["8周 · 10万韩元 · 一个人来也没关系", "无限重修"],
  ja: ["8週間 · 10万ウォン · お一人でも大丈夫", "無制限で再受講可"],
  es: ["8 semanas · 100.000 wones · Ven solo/a, está bien", "Repetición ilimitada"],
};

/** 홈 길이 다듬기(2026-12-20 지운 님 승인): 정규수업·특강 카탈로그는 접어 두고,
 *  "전체 수업 보기"를 눌러야 카드 목록이 펼쳐진다. 개강 수업(OpenNotice)은 그대로 보인다. */
const catalogFoldLabels = {
  ko: ["정규 수업 전체 보기", "특강 수업 전체 보기"],
  en: ["View all regular classes", "View all workshop classes"],
  zh: ["查看全部课程", "查看全部专题课"],
  ja: ["すべてのクラスを見る", "すべてのワークショップを見る"],
  es: ["Ver todas las clases", "Ver todos los talleres"],
};

function CatalogFold({ label, count, children }) {
  return (
    <details className="apply-map catalog-fold" style={{ margin: "22px 0 0" }}>
      <summary>
        <span>
          {label} ({count})
        </span>
        <i aria-hidden="true" />
      </summary>
      <div style={{ padding: "2px 16px 22px" }}>{children}</div>
    </details>
  );
}

export default function HomePage({ dateQuery, latestPost, today, nowIso }) {
  const { lang, t } = useI18n();
  const cards = classes.map((course) => resolveCourse(course.id, today).card);
  const regular = cards.filter((course) => course.track !== "special");
  const regularFold = regular.filter((course) => course.id !== "private");
  const privateLesson = regular.find((course) => course.id === "private");
  const specials = cards.filter((course) => course.track === "special");
  const beginner = resolveCourse("beginner", today)?.course;
  const beginnerGrade = beginner?.name.match(/(\d+)기/)?.[1];
  const beginnerDate = beginner?.start && (beginner.start >= today || beginner.status === "open") ? monthDay(beginner.start) : "";
  const beginnerAction = lang === "ko"
    ? `땅고 처음이라면 · 초급${beginnerGrade ? ` ${beginnerGrade}기` : ""} 보기`
    : heroBeginnerLabels[lang] || heroBeginnerLabels.ko;
  const beginnerLabel = beginnerDate
    ? `${beginnerAction} · ${beginner.cohortApproved ? t("noticeOpening")(beginnerDate) : `${beginnerDate} ${t("openingSoon")}`}`
    : beginnerAction;

  return (
    <>
      <section className="hero">
        <div className="hero-photo">
          <div className="hero-photo-frame">
            {/* 2026-12-08 지운 님: 대문 첫 사진을 v10 콜라주(2880×1620, 센터는 엘리 님 원피스 커플 화보)로 교체.
                가로로 넓은 모자이크라 좁은 화면은 그림 비율대로, 넓은 화면은 오른쪽 칸을 가득 채운다. */}
            <img
              src="/hero-v10.webp?v=1"
              srcSet="/hero-v10-1000.webp?v=1 1000w, /hero-v10-1600.webp?v=1 1600w, /hero-v10.webp?v=1 2400w"
              sizes="(min-width: 1024px) 50vw, 100vw"
              alt={t("heroCollageAlt")}
            />
          </div>
        </div>
        <div className="hero-copy">
          <p className="hero-kicker">Bailamos Tango · Studio Elly</p>
          <Link href={`/classes/beginner${dateQuery || ""}`} className="hero-beginner-link" onClick={() => trackSignupEvent("beginner_cta_click", { course: "beginner", location: "home_hero" })}>
            <span>{beginnerLabel}</span>
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true" focusable="false">
              <path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <p className="hero-beginner-sub">
            {(heroBeginnerSubLabels[lang] || heroBeginnerSubLabels.ko)[0]} ·{" "}
            <strong className="retake-highlight">{(heroBeginnerSubLabels[lang] || heroBeginnerSubLabels.ko)[1]}</strong>
          </p>
          <h1 className="hero-message">
            <span className="hero-meaning">
              <HeroBrand text={t("heroBrand")} />
              {/* heroMeaning 의 |…| 안은 뜻풀이 속 인용구로, 한 줄 안에서 끊기지 않게 묶는다. */}
              {(typeof t("heroMeaning") === "string" ? t("heroMeaning").split("|") : []).map((part, index) =>
                index % 2 ? <span className="hero-quote" key={index}>{part}</span> : part,
              )}
            </span>
            <span className="hero-guide">{t("heroGuide")}</span>
            <span className="hero-invite">{t("heroInvite")}</span>
          </h1>
          <span className="hero-invite-rule" aria-hidden="true" />
          {/* 대문 맨 아래: "아르헨티나 탱고란?" 글자 자체가 누르는 버튼 하나, 그 아래 홈페이지 공유하기. */}
          <div className="hero-about-row">
            <Link href="/argentine-tango" className="hero-about-link">
              <span className="hero-about-cta">{t("navAbout")}</span>
            </Link>
          </div>
          <HeroShare />
        </div>
      </section>

      <OpenNotice lang={lang} today={today} dateQuery={dateQuery} />

      {lang === "ko" ? (
        <section className="section" id="beginner-proof">
          <div className="section-head">
            <p>Beginner story</p>
            <h2>초급 3기, 8주를 마쳤어요</h2>
            <i />
          </div>
          <p className="section-lead">걷기부터 시작한 분들이 8주 뒤 개근상과 뒷풀이까지 함께했어요.</p>
          <ul className="blog-list home-blog">
            <li>
              <Link href="/blog/2026-12-06-beginner-3-week8" className="blog-card">
                <img src="/blog/2026-12-06-beginner-3-week8/01.jpg" alt="초급 3기 8주차 종강 단체 거울샷" loading="lazy" />
                <span className="blog-card-body">
                  <time dateTime="2026-12-06">2026.12.06</time>
                  <strong>초급 3기 8주차 종강, 개근상과 따뜻한 뒷풀이까지</strong>
                  <span>8주를 한 번도 빠지지 않은 네 분의 개근상, 피낭시에로 채운 쉬는 시간, 그리고 연탄불 앞 뒷풀이까지.</span>
                </span>
              </Link>
            </li>
          </ul>
        </section>
      ) : null}

      <section className="section" id="week">
        <div className="section-head">
          <p>Calendar</p>
          <h2>{t("monthTitle")}</h2>
          <i />
        </div>
        <p className="section-lead cal-lead">
          <span className="cal-lead-emoji" aria-hidden="true">
            📅
          </span>
          {" "}
          {t("monthLead")}
        </p>
        <ScheduleCalendar dateQuery={dateQuery} />
      </section>

      <EventAnnouncement nowIso={nowIso} />

      {/* 수업 테크트리: 달력과 정규 수업 사이. 그림 속 수업을 누르면 그 수업 상세로 간다. */}
      <section className="section section-techtree" id="techtree">
        <div className="section-head">
          <p>Curriculum map</p>
          <h2>
            <TechTreeTitle text={t("techtreeTitle")} />
          </h2>
          <i />
        </div>
        <p className="section-lead">{t("techtreeLead")}</p>
        <TechTreeMap dateQuery={dateQuery} />
      </section>

      <section className="section" id="courses">
        <div className="section-head">
          <p>Curriculum</p>
          <h2>{t("courses")}</h2>
          <i />
        </div>
        <p className="section-lead">{t("coursesLead")}</p>
        <CatalogFold label={(catalogFoldLabels[lang] || catalogFoldLabels.ko)[0]} count={regularFold.length}>
          <CourseList items={regularFold} kicker={t("regular")} dateQuery={dateQuery} lang={lang} columns={3} cover={{ src: "/teachers/couple.jpg?v=2", position: "center 28%" }} today={today} />
        </CatalogFold>
        <PrivateLessonBox item={privateLesson} dateQuery={dateQuery} lang={lang} />
      </section>

      <section className="section" id="specials">
        <div className="section-head">
          <p>Workshop</p>
          <h2>{t("specials")}</h2>
          <i />
        </div>
        <p className="section-lead">{t("specialsLead")}</p>
        <CatalogFold label={(catalogFoldLabels[lang] || catalogFoldLabels.ko)[1]} count={specials.length}>
          <CourseList items={specials} kicker={t("specials")} dateQuery={dateQuery} lang={lang} boxes cover={{ src: "/photos/elly-floral.jpg", position: "center 30%" }} today={today} />
        </CatalogFold>
      </section>

      <section className="section" id="teachers">
        <div className="section-head">
          <p>Maestros</p>
          <h2>{t("teachers")}</h2>
          <i />
        </div>
        <ul className="teacher-grid">
          <li>
            <Link href="/teachers" className="teacher-card teacher-together">
              <div className="course-visual">
                <img src="/photos/back.jpg" alt={photoAlt("/photos/back.jpg", lang)} style={{ objectPosition: "center 18%" }} />
              </div>
              <div className="teacher-body">
                <p className="course-kicker">Elly Chung · Ji Woon</p>
                <p className="course-name">{t("pairName")}</p>
                <p className="course-lead">{t("pairLead")}</p>
                <p className="teacher-more">{t("enter")}</p>
              </div>
            </Link>
          </li>
        </ul>
      </section>

      <section className="section" id="gather">
        <div className="section-head">
          <p>Social</p>
          <h2>{t("gather")}</h2>
          <i />
        </div>
        <p className="section-lead">{t("gatherLead")}</p>
        <ul className="gather-grid">
          <li className="gather-card is-linked" id="practica">
            {/* 쁘락띠까 카드는 어디를 눌러도 상세로 간다. 카드 전체를 덮는 링크를 깔고,
                비디오와 '패키지 안내'는 그 위로 올려 제 기능을 그대로 쓰게 한다. */}
            <Link
              href={`/classes/practica${dateQuery}`}
              className="gather-card-link"
              aria-label={t("practicaName")}
            />
            <div className="gather-title">
              <h3>{t("practicaName")}</h3>
              <a className="gather-apply" href={`/classes/practica${dateQuery}`}>
                {t("practicaGuide")}
              </a>
            </div>
            <p className="gather-hours">
              <span>{t("inmuHours")}</span>
              {t("practicaDay")} · 16:00–19:00 · {t("practicaPlace")}
            </p>
            <p className="gather-copy">{t("practicaLead")}</p>
            <p className="gather-pass">{t("practicaPass")}</p>
            <video
              className="gather-video"
              controls
              playsInline
              preload="none"
              poster="/videos/practica-2026-12-06.jpg"
              aria-label={t("practicaVideo")}
            >
              <source src="/videos/practica-2026-12-06.mp4" type="video/mp4" />
            </video>
          </li>
          <li className="gather-card is-linked inmu-card" id="inmudang">
            {/* 인무땅 카드도 어디를 눌러도 전용 상세 페이지로 간다(2026-12-08).
                페이스북 버튼만 그 위로 올려 그룹으로 보낸다. */}
            <Link href="/classes/inmudang" className="gather-card-link" aria-label={t("inmuName")} />
            <div className="gather-title">
              <div className="gather-name">
                {/* 인무땅의 영어 이름 위에 이 자리가 밀롱가라는 것을 한글로 먼저 보여 준다. */}
                <p className="gather-kicker">{t("inmuKicker")}</p>
                {/* 2026-12-08 지운 님 지시 — 인무땅 영어 제목 양쪽에 빨간 장미를 둔다. */}
                <h3 className="inmu-name">🌹 {t("inmuName")} 🌹</h3>
              </div>
              <a className="gather-fb" href={inmuFacebook} data-phone-href={inmuFacebookPhone} target="_blank" rel="noreferrer" onClick={openOnPhone}>
                <BrandIcon name="facebook" />
                <span>Facebook</span>
              </a>
            </div>
            {/* 화양연화 오마주 배너 — 위아래 폰 여백을 잘라낸 가운데 그림만 쓴다. */}
            <img className="inmu-shot" src="/images/inmudang/banner-wide.webp" alt={t("inmuPosterAlt")} loading="lazy" />
            <p className="gather-hours">
              <span>{t("inmuHours")}</span>
              {t("inmuDay")} · 20:00–00:00 · {t("inmuPlace")}
            </p>
            <p className="gather-copy">{t("inmuWhen")}</p>
            <p className="gather-lineup-title">{t("inmuLineupTitle")}</p>
            <ul className="gather-lineup">
              {INMU_DJ_DATES.map((date, i) => (
                <li key={date}>
                  <span>{date}</span>
                  <strong>{t("inmuDjNames")[i]}</strong>
                </li>
              ))}
            </ul>
            <p className="inmu-more">{t("inmuMore")} ›</p>
          </li>
        </ul>
      </section>

      {latestPost ? (
        <section className="section" id="latest-blog">
          <div className="section-head">
            <p>Blog</p>
            <h2>{t("homeBlogTitle")}</h2>
            <i />
          </div>
          <p className="section-lead">{t("homeBlogLead")}</p>
          <ul className="blog-list home-blog">
            <li>
              {latestPost.href ? (
                // 아직 홈페이지로 옮기지 않은 네이버 블로그 새 글은 원문으로 보낸다.
                <a href={latestPost.href} className="blog-card" target="_blank" rel="noreferrer">
                  <PostCard post={latestPost} />
                </a>
              ) : (
                <Link href={`/blog/${latestPost.slug}`} className="blog-card">
                  <PostCard post={latestPost} />
                </Link>
              )}
            </li>
          </ul>
          <p className="home-blog-more">
            <Link href="/blog">{t("blogMore")} ›</Link>
          </p>
        </section>
      ) : null}

      <ComicTeaser />

      <section className="section" id="contact">
        <div className="section-head">
          <p>Contact</p>
          <h2>{t("contact")}</h2>
          <i />
        </div>
        <p className="section-lead">{t("contactLead")}</p>
        <ContactBoards />
        <div className="visit" id="visit">
          <h3>{t("visit")}</h3>
          {/* 2026-12-09: 주소 한 줄 대신 네이버 지도 카드(스튜디오 핀 + 홍대입구역 1·2번 출구)를 둔다. */}
          <NaverMapCard />
          <div className="contact-row">
            {maps.map((item) => (
              <a key={item.name} href={item.href} target="_blank" rel="noreferrer">
                <BrandIcon name={item.icon} />
                {item.labelKey ? t(item.labelKey) : item.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">Bailamos Tango · Studio Elly</footer>
    </>
  );
}
