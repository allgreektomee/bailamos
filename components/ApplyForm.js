"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import CourseName, { splitCourseName } from "@/components/CourseName";
import { useI18n } from "@/components/Language";
import StudioLocation from "@/components/StudioLocation";
import { classes, getCourse, openingFor, resolveCourse, seoulToday, showsWhen } from "@/lib/curriculum";
import { dayName, localizeCourse, longDate, won } from "@/lib/i18n";
import { applyBatchesFor, applyBatchOptions, applyCourseRows, applyCourseById, applyDayBatch, applyPrices, applyWindow, intensiveFeeRows, hasBatch, hasDayOption, hasMultiDay, hasPackage, practicaPackagePrice, applyBatchPrice, addWon, coupleTotal, dayWeeksTotal, remainingWeeks, monthDay, applyRoles, applySources, depositAccount, isCoupleOnly, coupleName, isMultiExcluded, applyExtraPrice } from "@/lib/apply";
import { contacts } from "@/lib/links";
import { photoAlt } from "@/lib/photoAlts";

const roleKey = { 리더: "roleLeader", 팔로워: "roleFollower", 커플: "roleCouple" };
const batchKey = { "커플 신청": "applyCoupleLabel", "B.T 기수 신청": "batchTerm", 재수강: "batchRetake", "일반 신청": "batchOpen", "일반 재수강": "batchOpenRetake", "일일 참여": "batchPracticaDay", "쁘락띠까 패키지": "batchPracticaPack", "연속 패키지": "batchPracticaRenew", "일일수강 신청": "batchDay" };
const sourceKey = {
  "지인 추천": "sourceFriend",
  "오픈채팅방": "sourceOpenChat",
  "외부단톡방": "sourceGroupChat",
  "네이버 블로그": "sourceBlog",
  유튜브: "sourceYoutube",
  인스타그램: "sourceInstagram",
  "스레드": "sourceThreads",
  X: "sourceX",
  페이스북: "sourceFacebook",
  "네이버 카페": "sourceNaver",
  "다음 카페": "sourceDaum",
  "네이버 클립": "sourceClip",
  "네이버 지도": "sourceNaverMap",
  "카카오맵": "sourceKakaoMap",
  "구글 지도": "sourceGoogleMap",
  "네이버 검색": "sourceNaverSearch",
  "구글 검색": "sourceGoogleSearch",
  기타: "sourceOther",
};

/** GA4 에 신청 흐름의 클릭을 남긴다 — 계좌 복사·신청 제출(2026-12-10).
 *  gtag 가 없거나 막힌 화면에서도 신청 자체는 그대로 진행된다. */
function track(name, params) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

export default function ApplyForm({ initialCourse, initialMode, nowIso }) {
  const { lang, t } = useI18n();
  // 신청 주차 목록은 화면을 만든 서버의 시각으로 한 번에 계산한다(서버·화면이 다른 주차를 그리지 않도록).
  const now = new Date(nowIso || Date.now());
  // 과정 프리뷰 카드의 개강 날짜·요일은 화면을 만든 서버의 날짜로 계산한다(상세 페이지와 같은 기준).
  const today = seoulToday(now);
  // 기본은 '과정을 선택하세요'. 수업 상세에서 ?course=... 로 들어올 때만 그 과정이 미리 선택된다.
  const preset = applyCourseById(initialCourse) ? initialCourse : "";
  const [course, setCourse] = useState(preset);
  // 복수신청으로 함께 고른 추가 과정들(기본 과정은 course). 중상급·인텐시브·커플 전용은 여기 들어오지 않는다.
  const [extraCourses, setExtraCourses] = useState([]);
  const [extraBatches, setExtraBatches] = useState({});
  const [role, setRole] = useState("");
  const [batch, setBatch] = useState("");
  // 일일수강 전용 모드: 진행 중인 수업 전용 페이지에서 /apply?course=[id]&mode=oneday 로 들어온다.
  // 일일수강이 있는 과정일 때만 위 3개 신청구분을 잠그고 일일수강 주차만 고르게 한다.
  const oneDayMode = initialMode === "oneday";
  const oneDay = oneDayMode && Boolean(course) && hasDayOption(course);
  // 일일수강 신청에서만 쓰는 '신청 주차'. 값은 '6|2026-12-07' 처럼 주차와 날짜를 한 문자열로 담는다.
  const [week, setWeek] = useState("");
  // 대회 준비반처럼 일일수강을 여러 주차로 받는 과정의 고른 주차들(같은 '주차|날짜' 문자열 목록).
  const [dayWeeks, setDayWeeks] = useState([]);
  // 커스텀 드롭다운 두 개(신청과정·일일수강 주차) 가운데 지금 펼쳐진 것. 값은 "" | "course" | "week".
  // 하나로 상태를 같이 쓰므로 하나를 열면 다른 하나는 저절로 닫힌다.
  // 일일수강 전용 모드로 들어오면 주차 목록을 처음부터 펀쳐 둔다(일일수강만 고를 수 있는 상태라서).
  const [openMenu, setOpenMenu] = useState(oneDayMode && Boolean(preset) && hasDayOption(preset) ? "week" : "");
  // 바깥 클릭을 가려내고 Escape 뒤에 박스로 초점을 돌려주기 위한 참조.
  const courseWrapRef = useRef(null);
  const courseBtnRef = useRef(null);
  const dayWrapRef = useRef(null);
  const dayBtnRef = useRef(null);
  // 박스에서 화살표 키로 목록을 열었을 때, 목록이 그려진 뒤 어느 항목으로 초점을 옮길지(첫/마지막).
  const courseFocusPending = useRef("");
  const dayFocusPending = useRef("");
  // 중상급에서만 쓰는 '쁘락띠까 패키지 함께 신청' 선택.
  const [withPackage, setWithPackage] = useState(false);
  const [name, setName] = useState("");
  // 커플 전용 과정(대회 준비반)에서만 쓰는 두 사람 닉네임.
  const [leader, setLeader] = useState("");
  const [follower, setFollower] = useState("");
  const [depositor, setDepositor] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState("");
  const [sourceOther, setSourceOther] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  function courseName(id) {
    if (id === "practica") return t("applyPractica");
    const found = classes.find((item) => item.id === id);
    return found ? localizeCourse(getCourse(id), lang).name : id;
  }

  /** 과정 이름을 세 조각으로 나눈다. '초중급 트레이닝 특강(Axis, Pivot, Ocho)' →
   *  브랜드 / 핵심 과정명 / 괄호 안 수업 내용. 박스와 펼친 목록이 같은 조각을 쓴다(5개 언어 모두). */
  function courseParts(id) {
    const { base, topic } = splitCourseName(courseName(id));
    return { brand: "BAILAMOS TANGO", name: base, topic };
  }

  /** 과정 이름 조각 그리기: 브랜드는 작은 연한 회색, 과정명은 보라·굵게, 괄호 안 내용은 다시 작은 회색. */
  function courseTextView(parts) {
    return (
      <>
        <span className="apply-course-brand">{parts.brand}</span>{" "}
        <b className="apply-course-key">{parts.name}</b>
        {parts.topic ? <span className="apply-course-topic"> ({parts.topic})</span> : null}
      </>
    );
  }

  /** 신청구분 라벨. 쁘락띠까는 신청 구분을 '패키지 신청 · 연속 신청'으로 보여 준다(시트에 적히는 값은 그대로). */
  function batchLabel(value, forCourse = course) {
    if (forCourse === "practica") {
      return value === "쁘락띠까 패키지" ? t("applyPackage") : t("batchPracticaRenewal");
    }
    return t(batchKey[value]);
  }

  /** 금액은 한국어 값으로 두고 화면에서 언어별 표기로 바꾼다. "00만원" 자리표시자는 그대로 둔다. */
  function price(value) {
    return value && !/^0+만원$/.test(value) ? won(lang, value) : value;
  }

  /** 일일수강 신청에서 고를 수 있는 남은 주차. 지난 회차는 달력에서 자동으로 빠진다. */
  const weekRows = course ? remainingWeeks(course, now) : [];
  // 일일수강을 여러 주차로 받는 과정(대회 준비반)인지. 이때는 드롭다운 대신 체크 목록을 연다.
  const multiDay = Boolean(course) && hasMultiDay(course);
  // 다중 선택에서 고른 주차 수. 주차를 하나도 고르지 않으면 0이다.
  const dayCount = multiDay ? dayWeeks.length : week ? 1 : 0;
  // 다중 선택 목록은 일일수강을 골랐을 때(일일수강 전용 모드에서는 처음부터) 펼쳐 둔다.
  const dayListOpen = multiDay && (batch === applyDayBatch || oneDay);
  // 일일수강으로 고른 주차. 박스 안에 그 주차 글자를 다시 그리려고 목록에서 찾는다.
  const pickedWeek = week ? weekRows.find((row) => `${row.weekNo}|${row.date}` === week) : null;
  const pickedParts = pickedWeek ? weekParts(pickedWeek) : null;
  // 다중 선택에서 고른 주차들의 글자('1주차 (1/7), 3주차 (1/21)'). 고른 순서대로 보여 준다.
  const pickedMultiParts = dayWeeks
    .map((value) => weekRows.find((row) => `${row.weekNo}|${row.date}` === value))
    .filter(Boolean)
    .map((row) => weekParts(row).label);

  /** 주차를 두 조각으로 나눈다. 박스·목록 안에서 'N주차 (M/D)'만 보라·굵게, 수업 내용은 더 작고 연하게 보여 준다. */
  function weekParts(row) {
    const md = monthDay(row.date);
    return {
      label: `${t("weekUnit")(row.weekNo)}${md ? ` (${md})` : ""}`,
      topic: row.topic ? ` · ${row.topic}` : "",
    };
  }

  /** 고른 주차를 서버로 보낼 꼴({ weekNo, date })로 바꾼다. 일일수강이 아니면 보내지 않는다. */
  function weekPayload() {
    if (batch !== applyDayBatch || !week || multiDay) return null;
    const [weekNo, date] = week.split("|");
    return { weekNo: Number(weekNo), date: date || "" };
  }

  /** 대회 준비반 다중 선택에서 고른 주차들을 서버로 보낼 목록으로 바꾼다. */
  function weeksPayload() {
    if (batch !== applyDayBatch || !multiDay || !dayWeeks.length) return null;
    return dayWeeks.map((value) => {
      const [weekNo, date] = value.split("|");
      return { weekNo: Number(weekNo), date: date || "" };
    });
  }

  /** 신청구분을 바꿔 신청 주차가 남지 않게 한다. */
  function pickBatch(value) {
    setBatch(value);
    if (value !== applyDayBatch) {
      setWeek("");
      setDayWeeks([]);
    }
    setOpenMenu("");
  }

  /** 주차 목록에서 한 주차를 고른다. 신청구분도 함께 '일일수강 신청'이 된다. */
  function pickWeek(value) {
    pickBatch(applyDayBatch);
    setWeek(value || "");
    // 일일수강에는 8주짜리 쁘락띠까 패키지를 함께 고를 수 없다.
    setWithPackage(false);
    setOpenMenu("");
  }

  /** 대회 준비반 일일수강: 누른 주차를 고르고/풀고, 신청구분을 '일일수강 신청'으로 맞춘다. */
  function toggleDayWeek(value) {
    if (batch !== applyDayBatch) setBatch(applyDayBatch);
    setWithPackage(false);
    setDayWeeks((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  }

  /** 기본 과정을 바꾼다. 그 과정에 없는 신청구분이나 패키지·커플 이름이 남지 않게 정리한다. */
  function setPrimaryCourse(next) {
    setCourse(next);
    if (!next || !applyBatchOptions(next).includes(batch)) setBatch("");
    setWeek("");
    setDayWeeks([]);
    if (!hasPackage(next)) setWithPackage(false);
    if (!isCoupleOnly(next)) {
      setLeader("");
      setFollower("");
    }
  }

  function defaultExtraBatch(id) {
    if (!hasBatch(id)) return "";
    if (id === "practica") return "쁘락띠까 패키지";
    return applyBatchesFor(id).includes(batch) ? batch : "일반 신청";
  }

  /** 과정 목록에서 누른 과정을 켜고/끈다(복수신청, 2026-12-16 지운 님 지시).
   *  처음 고른 과정이 기본 과정으로 설정되고, 이후 고른 과정은 추가 과정으로 함께 신청된다.
   *  중상급·인텐시브·커플 전용 과정은 별도 신청이라 복수로 함께 고를 수 없다. 목록은 열어 둔다. */
  function toggleCourse(next) {
    if (next === course) {
      // 기본 과정을 끄면 추가 과정 중 첫 번째가 기본 과정이 된다. 하나만 골랐으면 그대로 둔다.
      if (extraCourses.length) {
        const [promoted, ...rest] = extraCourses;
        setExtraCourses(rest);
        setPrimaryCourse(promoted);
        setBatch(extraBatches[promoted] || "");
      }
      return;
    }
    if (extraCourses.includes(next)) {
      setExtraCourses(extraCourses.filter((id) => id !== next));
      return;
    }
    if (!course) {
      setPrimaryCourse(next);
      return;
    }
    if (oneDay || isMultiExcluded(course) || isMultiExcluded(next)) return;
    setExtraCourses([...extraCourses, next]);
    setExtraBatches((prev) => ({ ...prev, [next]: prev[next] || defaultExtraBatch(next) }));
  }

  // 목록이 펼쳐진 동안: 바깥을 누르거나 Escape 를 치면 닫는다.
  useEffect(() => {
    if (!openMenu) return undefined;
    function onPointerDown(event) {
      const inside = [courseWrapRef.current, dayWrapRef.current].some((wrap) => wrap?.contains(event.target));
      if (!inside) setOpenMenu("");
    }
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      const btn = openMenu === "course" ? courseBtnRef : dayBtnRef;
      setOpenMenu("");
      // 닫은 뒤에는 다시 박스로 초점을 돌려 키보드로 이어 쓸 수 있게 한다.
      btn.current?.focus?.();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  // 화살표 키로 목록을 열었으면 그려진 뒤 첫(또는 마지막) 항목으로 초점을 옮긴다.
  useEffect(() => {
    if (openMenu !== "course" || !courseFocusPending.current) return;
    const items = Array.from(courseWrapRef.current?.querySelectorAll('[role="option"]') || []);
    const target = courseFocusPending.current === "last" ? items[items.length - 1] : items[0];
    courseFocusPending.current = "";
    target?.focus?.();
  }, [openMenu, course]);

  useEffect(() => {
    if (openMenu !== "week" || !dayFocusPending.current) return;
    const items = Array.from(dayWrapRef.current?.querySelectorAll('[role="option"]') || []);
    const target = dayFocusPending.current === "last" ? items[items.length - 1] : items[0];
    dayFocusPending.current = "";
    target?.focus?.();
  }, [openMenu, week]);

  /** 목록 안에서 위·아래 화살표·Home·End 로 항목을 옮겨 다닌다(초점은 항목에 둔다). */
  function moveOptionFocus(wrapRef, event) {
    const items = Array.from(wrapRef.current?.querySelectorAll('[role="option"]') || []);
    if (!items.length) return;
    const at = items.indexOf(document.activeElement);
    const last = items.length - 1;
    let next = null;
    if (event.key === "ArrowDown") next = at < 0 ? 0 : Math.min(at + 1, last);
    else if (event.key === "ArrowUp") next = at < 0 ? last : Math.max(at - 1, 0);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === null) return;
    event.preventDefault();
    items[next].focus();
  }

  function coursePreview(id) {    if (id === "practica") {
      return {
        image: "/videos/practica-2026-11-29.jpg",
        position: "center",
        kicker: t("gather"),
        name: t("practicaName"),
        // 쁘락띠까는 기수 개념이 없어(시즌·패키지) 개강 날짜 없이 요일·시간만 보여 준다.
        opening: "",
        when: `${t("practicaDay")} · 16:00–19:00`,
        lead: t("practicaLead"),
      };
    }
    const raw = getCourse(id);
    if (!raw) return null;
    // 상세 페이지와 같은 두 기수 분리(resolveCourse)를 거친 과정을 그린다 — 상세가 다음 기수로 넘어가면
    // 카드의 개강 날짜·요일·시간도 같이 넘어간다. 일일수강 전용 모드(mode=oneday)는 진행 중이던 기수 기준.
    const view = resolveCourse(id, today);
    const source = oneDayMode ? view?.ongoingCourse || view?.course || raw : view?.course || raw;
    const item = localizeCourse(source, lang, Boolean(source.ownCurriculum));
    const group = classes.filter((entry) => (entry.track === "special") === (raw.track === "special"));
    const index = group.findIndex((entry) => entry.id === id);
    const opening = openingFor(source, today, !oneDayMode);
    return {
      image: item.image,
      position: item.imagePosition || "center",
      kicker: `${String(index + 1).padStart(2, "0")} · ${raw.track === "special" ? t("specials") : t("regular")}`,
      name: item.name,
      opening: raw.private ? "" : opening ? t("openingOn")(longDate(lang, opening)) : t(item.openingSoon ? "openingSoon" : "openingTbd"),
      // 8주 고정 일정인 특강(대회 준비반)은 요일·시간을 카드에 같이 보여 준다.
      when: showsWhen(raw) ? `${dayName(lang, item.day)} ${item.time}` : "",
      lead: item.lead,
    };
  }

  async function copyAccount() {
    const wrote = await Promise.race([
      navigator.clipboard.writeText(depositAccount).then(() => true).catch(() => false),
      new Promise((resolve) => window.setTimeout(() => resolve(false), 400)),
    ]);
    if (!wrote) {
      const field = document.createElement("textarea");
      field.value = depositAccount;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
    track("copy_account");
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (source === "기타" && !sourceOther.trim()) {
      setError(t("applyRequired"));
      return;
    }
    // 신청과정은 커스텀 드롭다운이라 네이티브 required 검증이 없으므로 여기서 먼저 확인한다.
    if (!course) {
      setError(t("applyRequired"));
      return;
    }
    // 준비중 과정이나 신청 기간이 지난 과정은 서버로 보내지 않는다(2026-12-07 지운 님 지시).
    if (!applyWindow(course, today).open) {
      setError(t("applyClosed"));
      return;
    }
    // 신청구분은 3개 상자나 일일수강 신청(주차) 중 하나를 고르면 된다.
    // 일일수강 칸은 라디오가 아니라 별도 박스라 라디오의 필수 검증에 걸리지 않아 여기서 함께 확인한다.
    if (hasBatch(course) && !batch) {
      setError(t("applyRequired"));
      return;
    }
    // 커플 전용 과정은 두 사람 이름이 모두 있어야 하고, 시트에는 '리더 & 팔로워'로 합쳐 보낸다.
    const couple = isCoupleOnly(course);
    if (couple && (!leader.trim() || !follower.trim())) {
      setError(t("applyRequired"));
      return;
    }
    // 일일수강 신청은 어느 회차로 오는지(신청 주차)까지 골라야 접수한다.
    // 대회 준비반은 여러 주차 중 최소 1개를 골라야 한다(2026-12-08 지운 님 지시).
    if (hasDayOption(course) && batch === applyDayBatch && !dayCount) {
      setError(t("applyRequired"));
      return;
    }
    // 복수신청 추가 과정도 신청이 열려 있고 신청구분이 골라져 있어야 한다.
    if (extraCourses.some((id) => !applyWindow(id, today).open || (hasBatch(id) && !extraBatches[id]))) {
      setError(t("applyRequired"));
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          role: couple ? "커플" : role,
          leader: couple ? leader.trim() : "",
          follower: couple ? follower.trim() : "",
          batch: hasBatch(course) ? batch : "",
          week: weekPayload(),
          weeks: weeksPayload(),
          package: hasPackage(course) && withPackage,
          extras: extraCourses.map((id) => ({ course: id, batch: hasBatch(id) ? extraBatches[id] || "" : "" })),
          name: couple ? coupleName(leader.trim(), follower.trim()) : name,
          depositor,
          phone,
          source,
          sourceOther,
          note,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("idle");
        setError(data.error === "unconfigured" ? t("applyUnconfigured") : t("applyFail"));
        return;
      }
      setStatus("sent");
      track("apply_submit", { course });
      track("generate_lead", { course });
      for (const id of extraCourses) {
        track("apply_submit", { course: id });
        track("generate_lead", { course: id });
      }
    } catch {
      setStatus("idle");
      setError(t("applyFail"));
    }
  }

  const preview = coursePreview(course);
  // 커플 전용 과정: 포지션 대신 리더·팔로워 닉네임을 둘 다 받는다.
  const couple = isCoupleOnly(course);
  // 신청구분이 있는 과정은 고른 구분의 금액 하나만 보여 준다.
  // 지금 고른 과정의 신청 버튼을 눌러도 되는지(준비중 · 인텐시브 9주차 · 쁘락띠까 4주차).
  const applyState = course ? applyWindow(course, today) : null;
  const applyClosed = Boolean(applyState) && !applyState.open;
  // 과정 선택 목록은 오늘(한국 시각) 기준으로 다시 정렬한다 — 신청이 열린 과정이 위,
  // 준비중·신청 마감 과정이 아래. 열린 과정은 개강일이 이른 순서다(2026-12-07 지운 님 지시).
  const courseRows = applyCourseRows(today);
  const firstClosed = courseRows.findIndex((row) => !row.open);
  const closedTag = (reason) => t(reason === "soon" ? "applySoonTag" : "applyClosedTag");

  // 재수강 금액이 따로 있는 과정(초중급·중급·인텐시브)은 그 금액을, 없는 과정은 기수 금액을 재수강에 쓴다.
  // 인텐시브는 일반 재수강 금액(openRetake)까지 따로 있다.
  const batchPrice = applyBatchPrice(course, batch);
  // 포지션 '커플'은 두 사람이 함께 듣는 신청이라 금액을 두 배로 보여 준다(대회 준비반은 이미 커플 금액).
  const twoPeople = role === "커플" && !couple;
  const batchPriceView = coupleTotal(course, batchPrice, twoPeople);
  // 중상급에서 쁘락띠까 패키지를 함께 고르면 두 금액을 더한 합계를 보여 준다.
  const packageOn = hasPackage(course) && withPackage;
  const packagePriceView = coupleTotal(course, practicaPackagePrice, twoPeople);
  const packageTotal = packageOn && batchPrice ? coupleTotal(course, addWon(batchPrice, practicaPackagePrice), twoPeople) : "";

  // 복수신청 금액 합산: 기본 과정 금액 + 추가 과정 금액. 포지션 '커플'이면 각 금액을 두 배로 본다.
  const primaryAmount = !course
    ? ""
    : course === "competition"
      ? batch === applyDayBatch
        ? dayWeeksTotal("competition", Math.max(dayCount, 1))
        : applyPrices.competition.once
      : applyPrices[course]?.once
        ? coupleTotal(course, applyPrices[course].once, twoPeople)
        : packageOn && packageTotal
          ? packageTotal
          : batchPrice
            ? batchPriceView
            : "";
  const extraRows = extraCourses.map((id) => ({
    id,
    batch: extraBatches[id] || "",
    amount: coupleTotal(id, applyExtraPrice(id, extraBatches[id] || ""), twoPeople),
  }));
  const multiTotal =
    extraRows.length && primaryAmount && extraRows.every((row) => row.amount && !/^0+만원$/.test(row.amount)) && !/^0+만원$/.test(primaryAmount)
      ? addWon(primaryAmount, ...extraRows.map((row) => row.amount))
      : "";

  // 수업료 금액: 닉네임·이름 입력칸 위와 신청 완료 화면에서 같은 블록을 쓴다(2026-12-16 지운 님 지시).
  const priceBlock = applyPrices[course] ? (
  <>
    <p className="apply-price">
      {course === "competition" ? (
        // 대회 준비반은 커플 신청(8주)과 일일수강 신청(1회) 두 금액을 나란히 두고, 고른 쪽만 진하게 보여 준다.
        <>
          <span className={!batch || batch === "커플 신청" ? "is-on" : "is-dim"}>
            {t("applyCoupleLabel")} {price(applyPrices.competition.once)}
          </span>
          <span className="apply-price-mark" aria-hidden="true" />
          <span className={!batch || batch === applyDayBatch ? "is-on" : "is-dim"}>
            {t("batchDay")} {price(dayWeeksTotal("competition", Math.max(dayCount, 1)))}
            {t("applyDayTimes")(Math.max(dayCount, 1))}
          </span>
        </>
      ) : applyPrices[course].once ? (
        // 초급은 금액 앞에 '수업료'를 붙인다.
        <span className="is-on">
          {course === "beginner" ? `${t("applyPriceTuition")} ` : null}
          {price(coupleTotal(course, applyPrices[course].once, twoPeople))}
        </span>
      ) : applyPrices[course].term ? (
        <span className="is-on">
          {t("applyPriceTerm")} {price(coupleTotal(course, applyPrices[course].term, twoPeople))}
        </span>
      ) : batchPrice || course === "practica" ? (
        // 신청구분이 있는 모든 과정: 고르기 전에는 '수업료'만, 고르면 그 구분의 라벨과 금액만 보여 준다.
        batch ? (
          <>
            <span className="is-on">
              {batchLabel(batch)} {price(batchPriceView)}
            </span>
            {packageOn ? (
              <>
                <span className="apply-price-op">+</span>
                <span className="is-on">
                  {t("batchPracticaPack")} {price(packagePriceView)}
                </span>
              </>
            ) : null}
          </>
        ) : (
          <span className="is-on">{t("applyPriceTuition")}</span>
        )
      ) : (
        <>
          <span className={batch === "B.T 기수 신청" || batch === "재수강" ? "is-on" : batch ? "is-dim" : ""}>
            {t("applyPriceCohort")} · {t("applyPriceRetake")} {price(coupleTotal(course, applyPrices[course].cohort, twoPeople))}
          </span>
          <span className="apply-price-mark" aria-hidden="true" />
          <span className={batch === "일반 신청" ? "is-on" : batch ? "is-dim" : ""}>
            {t("applyPriceOpen")} {price(coupleTotal(course, applyPrices[course].open, twoPeople))}
          </span>
        </>
      )}
    </p>
    {packageOn && packageTotal ? (
      // 쁘락띠까 패키지까지 함께 고른 수업료 합계.
      <p className="apply-price-total">
        {t("applyTotal")} {price(packageTotal)}
      </p>
    ) : null}
    {extraRows.length ? (
      // 복수신청: 과정별 금액과 전체 합계를 함께 보여 준다.
      <div className="apply-price-lines">
        <p>
          <span>{courseParts(course).name}</span>
          <b>{primaryAmount ? price(primaryAmount) : t("applyBatchPick")}</b>
        </p>
        {extraRows.map((row) => (
          <p key={row.id}>
            <span>
              {courseParts(row.id).name}
              {row.batch ? ` · ${batchLabel(row.batch, row.id)}` : ""}
            </span>
            <b>{row.amount ? price(row.amount) : ""}</b>
          </p>
        ))}
        {multiTotal ? (
          <p className="apply-price-total">
            {t("applyTotal")} {price(multiTotal)}
          </p>
        ) : null}
      </div>
    ) : null}
    {course === "practica" ? <p className="apply-price-note">{t("applyPracticaNote")}</p> : null}
    {course === "competition" ? <p className="apply-price-note">{t("applyCoupleNote")}</p> : null}
  </>
) : null;

  if (status === "sent") {
    return (
      <article className="detail apply">
        <Link href="/" className="back">
          ← {t("backHome")}
        </Link>
        <h1>{t("applyDone")}</h1>
        <p className="apply-sent">{t("applySent")}</p>
        {/* 신청 완료 화면에도 금액과 계좌 복사를 한 번 더 보여 준다(인텐시브는 단톡방 안내 후 입금이라 계좌 복사는 두지 않는다). */}
        <div className="apply-sent-price">
          {priceBlock}
          {course === "intensive" ? null : (
            <button type="button" className="apply-copy apply-copy-sent" onClick={copyAccount}>
              {copied ? t("applyCopied") : t("applyCopy")}
            </button>
          )}
        </div>
        <p className="apply-chat">{t("applyChat")}</p>
        <a className="inquire-btn apply-chat-btn" href={contacts.find((item) => item.icon === "chat").href} target="_blank" rel="noreferrer">
          {t("applyChatBtn")}
        </a>
        <p className="apply-chat-note">
          {t("applyChatCode")} {contacts.find((item) => item.icon === "chat").note}
        </p>
      </article>
    );
  }

  return (
    <article className="detail apply">
      <Link href="/" className="back">
        ← {t("backHome")}
      </Link>
      {/* 쁘락띠까는 수업이 아니라 패키지를 받으므로 제목부터 '패키지 신청'이다. */}
      <h1>{course === "practica" ? t("applyPackage") : t("applyTitle")}</h1>
      <p className="apply-lead">{t("applyLead")}</p>
      {/* 일일수강 신청은 성비를 맞추기 위해 거절될 수 있다는 점을 첫 소개글 바로 아래에 강조한다.
          대회 준비반은 커플로만 받으므로 이 안내를 두지 않는다(2026-12-08 지운 님 지시). */}
      {course === "competition" ? null : <p className="apply-warn">{t("applyDayWarn")}</p>}
      <form className="apply-form" onSubmit={onSubmit}>
        <div className="apply-field">
          <span>
            {t("applyCourse")} <em className="apply-req">*</em>
          </span>
          {preview ? (
            <div className="apply-preview course-card">
              <div className="course-visual">
                {preview.image ? (
                  <img src={preview.image} alt={photoAlt(preview.image, lang, preview.name)} style={{ objectPosition: preview.position }} />
                ) : (
                  <span className="course-mark">{preview.name}</span>
                )}
              </div>
              <p className="course-kicker">{preview.kicker}</p>
              <p className="course-name">
                <CourseName name={preview.name} />
              </p>
              {preview.opening ? <p className="course-opening">{preview.opening}</p> : null}
              {preview.when ? <p className="course-when">{preview.when}</p> : null}
              <p className="course-lead">{preview.lead}</p>
            </div>
          ) : null}
          {/* 신청과정: 네이티브 <select> 대신 커스텀 드롭다운. 박스를 누르면 바로 아래로 흰 카드형 목록(role="listbox")이 펼쳐진다.
              박스·목록 모두 'BAILAMOS TANGO'는 작은 회색, 과정명만 보라·굵게, 괄호 안 수업 내용은 다시 작은 회색. */}
          <p className="apply-multi-note">{t("applyMultiNote")}</p>
          <div className="apply-course-wrap" ref={courseWrapRef}>
            <button
              type="button"
              ref={courseBtnRef}
              className={course ? "apply-course-box is-on" : "apply-course-box"}
              aria-haspopup="listbox"
              aria-expanded={openMenu === "course"}
              aria-controls={openMenu === "course" ? "apply-course-menu" : undefined}
              onClick={() => setOpenMenu(openMenu === "course" ? "" : "course")}
              onKeyDown={(event) => {
                // 박스에서 위·아래 화살표를 누르면 목록을 열고 그 끝 항목으로 초점을 옮긴다.
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                event.preventDefault();
                courseFocusPending.current = event.key === "ArrowUp" ? "last" : "first";
                setOpenMenu("course");
              }}
            >
              <span className={course ? "apply-course-view" : "apply-course-view is-empty"}>
                {course ? (
                  <>
                    {courseTextView(courseParts(course))}
                    {extraCourses.map((id) => (
                      <span key={id} className="apply-course-extra">
                        {" + "}
                        {courseParts(id).name}
                      </span>
                    ))}
                  </>
                ) : (
                  t("applyPick")
                )}
                {applyClosed ? <span className="apply-course-tag"> ({closedTag(applyState.reason)})</span> : null}
              </span>
              <span className="apply-course-arrow" aria-hidden="true" />
            </button>
            {openMenu === "course" ? (
              <ul
                id="apply-course-menu"
                className="apply-course-menu"
                role="listbox"
                aria-multiselectable="true"
                aria-label={t("applyCourse")}
                onKeyDown={(event) => moveOptionFocus(courseWrapRef, event)}
              >
                {courseRows.map((item, index) => {
                  const picked = item.id === course || extraCourses.includes(item.id);
                  const closed = !item.open;
                  // 복수신청 제외 과정은 이미 다른 과정이 골라져 있으면 눌러지지 않고, 제외 과정이 기본이면 나머지도 눌러지지 않는다.
                  const multiBlocked =
                    !picked &&
                    Boolean(course) &&
                    (oneDay || isMultiExcluded(course) || isMultiExcluded(item.id));
                  const disabled = closed || multiBlocked;
                  return (
                    <Fragment key={item.id}>
                      {/* 열린 과정과 닫힌 과정 사이에 옅은 구분선 하나(2026-12-07 지운 님 지시). */}
                      {index === firstClosed && firstClosed > 0 ? (
                        <li className="apply-course-sep" role="presentation" aria-hidden="true" />
                      ) : null}
                      <li
                        role="option"
                        tabIndex={-1}
                        aria-selected={picked}
                        aria-disabled={disabled ? "true" : undefined}
                        className={`apply-course-option${picked ? " is-on" : ""}${disabled ? " is-off" : ""}`}
                        onClick={() => {
                          if (!disabled) toggleCourse(item.id);
                        }}
                        onKeyDown={(event) => {
                          if (event.key !== "Enter" && event.key !== " ") return;
                          event.preventDefault();
                          if (!disabled) toggleCourse(item.id);
                        }}
                      >
                        <span className="apply-course-option-text">
                          {courseTextView(courseParts(item.id))}
                          {closed ? (
                            <span className="apply-course-tag"> ({closedTag(item.reason)})</span>
                          ) : multiBlocked ? (
                            <span className="apply-course-tag"> ({t("applyMultiSeparate")})</span>
                          ) : null}
                        </span>
                        <span className="apply-course-check" aria-hidden="true">
                          {picked ? "✓" : ""}
                        </span>
                      </li>
                    </Fragment>
                  );
                })}
              </ul>
            ) : null}
          </div>
          {extraCourses.filter((id) => hasBatch(id)).length ? (
            <div className="apply-extra-batches">
              <p className="apply-extra-head">{t("applyMultiBatch")}</p>
              {extraCourses
                .filter((id) => hasBatch(id))
                .map((id) => (
                  <div key={id} className="apply-extra-row">
                    <span className="apply-extra-name">{courseParts(id).name}</span>
                    <div className="apply-choices apply-split apply-split-3">
                      {applyBatchesFor(id).map((value) => (
                        <label key={value} className={extraBatches[id] === value ? "apply-choice is-on" : "apply-choice"}>
                          <input
                            type="radio"
                            name={`extra-batch-${id}`}
                            value={value}
                            checked={extraBatches[id] === value}
                            onChange={() => setExtraBatches((prev) => ({ ...prev, [id]: value }))}
                          />
                          {batchLabel(value, id)}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          ) : null}
        </div>

        {couple ? null : (
          <fieldset className="apply-field">
            <legend>
              {t("applyRole")} <em className="apply-req">*</em>
            </legend>
            <p className="apply-lock-note">{t("applyRoleHint")}</p>
            <div className="apply-choices apply-split apply-split-3">
              {applyRoles.map((value) => (
                <label key={value} className={role === value ? "apply-choice is-on" : "apply-choice"}>
                  <input type="radio" name="role" value={value} required checked={role === value} onChange={() => setRole(value)} />
                  {t(roleKey[value])}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {course && hasBatch(course) ? (
          <fieldset className="apply-field">
            <legend>
              {course === "intensive" || course === "practica" || couple ? t("applyBatchPick") : t("applyBatch")} <em className="apply-req">*</em>
            </legend>
            {/* 일일수강 전용 모드: 위 3개 신청구분은 연하게 잠그고 일일수강 주차만 고르게 한다. */}
            {oneDay ? <p className="apply-lock-note">{t("applyOneDayOnly")}</p> : null}
            <div className={course === "intensive" || course === "practica" || couple ? "apply-choices apply-split" : "apply-choices apply-split apply-split-3"}>
              {applyBatchesFor(course).map((value) => (
                <label key={value} className={`apply-choice${batch === value ? " is-on" : ""}${oneDay ? " is-locked" : ""}`}>
                  <input
                    type="radio"
                    name="batch"
                    value={value}
                    required={!hasDayOption(course)}
                    disabled={oneDay}
                    checked={batch === value}
                    onChange={() => pickBatch(value)}
                  />
                  {batchLabel(value)}
                </label>
              ))}
            </div>
            {hasDayOption(course) && !(oneDay && !weekRows.length) ? (
              multiDay ? (
                // 대회 준비반 일일수강(2026-12-08 지운 님 지시): 드롭다운 하나 대신 1~8주차를 여러 개 골라 체크하는 목록을 연다.
                // 박스를 누르면 신청구분이 '일일수강 신청'이 되고, 아래 목록에서 원하는 주차를 모두 고를 수 있다.
                // 고른 주차는 보라로 켜지고, 금액은 위 수료 줄에서 1회 금액 × 주차 수로 자동 합산된다.
                <div className="apply-day-wrap" ref={dayWrapRef}>
                  <button
                    type="button"
                    ref={dayBtnRef}
                    className={`apply-day-box is-multi${batch === applyDayBatch ? " is-on" : oneDay ? " is-focus" : ""}`}
                    aria-pressed={batch === applyDayBatch}
                    onClick={() => pickBatch(applyDayBatch)}
                  >
                    <span className="apply-day-view">
                      {dayCount ? (
                        <>
                          <span className="apply-day-kicker">{t("applyDayShort")} · </span>
                          <b className="apply-day-week">{t("applyDayPicked")(dayCount)}</b>
                          <span className="apply-day-picked-list">{pickedMultiParts.join(", ")}</span>
                        </>
                      ) : (
                        t("applyDayMulti")
                      )}
                    </span>
                  </button>
                  {dayListOpen && weekRows.length ? (
                    <div className="apply-day-multi-wrap">
                      <p className="apply-day-multi-hint">{t("applyDayPickHint")}</p>
                      <ul className="apply-day-multi" aria-label={t("applyDayMulti")}>
                        {weekRows.map((row) => {
                          const value = `${row.weekNo}|${row.date}`;
                          const parts = weekParts(row);
                          const picked = dayWeeks.includes(value);
                          return (
                            <li key={value}>
                              <label className={picked ? "apply-day-pick is-on" : "apply-day-pick"}>
                                <input type="checkbox" checked={picked} onChange={() => toggleDayWeek(value)} />
                                <b className="apply-day-week">{parts.label}</b>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : (
              // 일일수강 신청: 3개 상자 아래에 붙는 얇은 박스가 주차 목록을 여는 버튼이다(네이티브 <select> 대신 커스텀 드롭다운).
              // 박스를 누르면 바로 아래로 흰 카드형 목록(role="listbox")이 펼쳐지고, 주차를 고르면 신청구분이 '일일수강 신청'이 된다.
              // 반대로 위 3개 상자 중 하나를 고르면 pickBatch 가 주차를 비워 이 칸은 기본값으로 돌아간다.
              // 항목 안에서도 'N주차 (M/D)'는 보라·굵게, 수업 내용은 더 작고 연하게 보여 준다. 금액은 위 수업료 줄에만 보인다.
              <div className="apply-day-wrap" ref={dayWrapRef}>
                <button
                  type="button"
                  ref={dayBtnRef}
                  className={
                    batch === applyDayBatch ? "apply-day-box is-on" : oneDay ? "apply-day-box is-focus" : "apply-day-box"
                  }
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === "week"}
                  aria-controls={openMenu === "week" ? "apply-day-menu" : undefined}
                  onClick={() => setOpenMenu(openMenu === "week" ? "" : "week")}
                  onKeyDown={(event) => {
                    // 박스에서 위·아래 화살표를 누르면 목록을 열고 그 끝 항목으로 초점을 옮긴다.
                    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                    event.preventDefault();
                    dayFocusPending.current = event.key === "ArrowUp" ? "last" : "first";
                    setOpenMenu("week");
                  }}
                >
                  <span className="apply-day-view">
                    {pickedParts ? (
                      <>
                        <span className="apply-day-kicker">{t("applyDayShort")} · </span>
                        <b className="apply-day-week">{pickedParts.label}</b>
                        <span className="apply-day-topic">{pickedParts.topic}</span>
                      </>
                    ) : (
                      t("batchDay")
                    )}
                  </span>
                  <span className="apply-day-arrow" aria-hidden="true" />
                </button>
                {openMenu === "week" && weekRows.length ? (
                  <ul id="apply-day-menu" className="apply-day-menu" role="listbox" aria-label={t("batchDay")} onKeyDown={(event) => moveOptionFocus(dayWrapRef, event)}>
                    {weekRows.map((row) => {
                      const value = `${row.weekNo}|${row.date}`;
                      const parts = weekParts(row);
                      const picked = value === week;
                      return (
                        <li
                          key={value}
                          role="option"
                          tabIndex={-1}
                          aria-selected={picked}
                          className={picked ? "apply-day-option is-on" : "apply-day-option"}
                          onClick={() => pickWeek(value)}
                          onKeyDown={(event) => {
                            if (event.key !== "Enter" && event.key !== " ") return;
                            event.preventDefault();
                            pickWeek(value);
                            // 목록이 닫히면 초점을 다시 박스로 돌린다.
                            dayBtnRef.current?.focus?.();
                          }}
                        >
                          <span className="apply-day-option-text">
                            <b className="apply-day-week">{parts.label}</b>
                            {parts.topic ? <span className="apply-day-topic">{parts.topic}</span> : null}
                          </span>
                          <span className="apply-day-check" aria-hidden="true">
                            {picked ? "✓" : ""}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
              )
            ) : null}
            {oneDay && !weekRows.length ? <p className="apply-lock-note">{t("applyNoWeeks")}</p> : null}
            {hasPackage(course) && batch !== applyDayBatch ? (
              // 신청구분 아래에 얇게 붙는 추가 선택 상자(중상급만).
              <label className={withPackage ? "apply-pack is-on" : "apply-pack"}>
                <input type="checkbox" checked={withPackage} onChange={(event) => setWithPackage(event.target.checked)} />
                <span className="apply-pack-text">
                  {t("applyPackageAdd")}
                  <em className="apply-pack-hint">{t("applyPackageHint")}</em>
                </span>
                <b className="apply-pack-price">{price(packagePriceView)}</b>
              </label>
            ) : null}
          </fieldset>
        ) : null}

        {/* 수업료 금액은 닉네임·이름 입력칸 바로 위에 보여 준다(2026-12-16 지운 님 지시). */}
        {priceBlock}

        {couple ? (
          // 대회 준비반: 포지션 대신 두 사람 닉네임을 한 줄에 나란히 받고, 휴대폰은 아래에 둔다.
          <>
            <div className="apply-pair">
              <label className="apply-field">
                <span>
                  {t("applyLeaderName")} <em className="apply-req">*</em>
                </span>
                <input name="leader" autoComplete="name" value={leader} required maxLength={37} onChange={(event) => setLeader(event.target.value)} />
              </label>
              <label className="apply-field">
                <span>
                  {t("applyFollowerName")} <em className="apply-req">*</em>
                </span>
                <input name="follower" value={follower} required maxLength={37} onChange={(event) => setFollower(event.target.value)} />
              </label>
            </div>
            <label className="apply-field">
              <span>
                {t("applyPhone")} <em className="apply-req">*</em>
              </span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} required maxLength={30} onChange={(event) => setPhone(event.target.value)} />
            </label>
          </>
        ) : (
          <div className="apply-pair">
            <label className="apply-field">
              <span>
                {t("applyName")} <em className="apply-req">*</em>
                {/* 커플 신청은 한 칸에 두 이름을 적으므로 구분자·순서를 이름 라벨 바로 옆에 알린다. */}
                {couple ? null : <em className="apply-couple-hint">{t("applyCoupleNameHint")}</em>}
              </span>
              <input name="name" autoComplete="name" value={name} required maxLength={80} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="apply-field">
              <span>
                {t("applyPhone")} <em className="apply-req">*</em>
              </span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} required maxLength={30} onChange={(event) => setPhone(event.target.value)} />
            </label>
          </div>
        )}

        {course === "intensive" ? (
          // 인텐시브는 입금자명 대신 수업료 설명란을 둔다(단톡방 개설 후 안내와 함께 입금).
          // 포지션 '커플'이면 두 사람 수업료라 표의 총액·분납도 두 배로 보여 준다(intensiveFeeRows).
          <div className="apply-field">
            <div className="apply-fee">
              <p className="apply-fee-head">{t("feeGuideHead")}</p>
              <ul className="apply-fee-list">
                {intensiveFeeRows(twoPeople).map((row) => (
                  <li key={row.batch} className="apply-fee-item">
                    <p className="apply-fee-name">
                      <b>{t(batchKey[row.batch])}</b>
                      {row.discount ? ` (${t(row.discount)})` : ""}
                      {`: ${t("feeGuideTotal")(price(row.total))}`}
                    </p>
                    <p className="apply-fee-split">{t("feeGuideSplit")(...row.split.map(price))}</p>
                  </li>
                ))}
              </ul>
              <p className="apply-fee-note">{t("feeGuideNote1")}</p>
              <p className="apply-fee-note">{t("feeGuideNote2")}</p>
            </div>
          </div>
        ) : (
          <div className="apply-field">
            <span>
              {t("applyDepositor")} <em className="apply-req">*</em> <em className="apply-hint">{t("applyDepositHint")}</em>
            </span>
            {/* 커플 각자 입금 안내는 입금자명 라벨 바로 밑줄(입력칸 위)에 둔다. */}
            <p className="apply-depositor-hint">{t("applyDepositorHint")}</p>
            <input name="depositor" aria-label={t("applyDepositor")} value={depositor} required maxLength={80} onChange={(event) => setDepositor(event.target.value)} />
            <button type="button" className="apply-copy" onClick={copyAccount}>
              {copied ? t("applyCopied") : t("applyCopy")}
            </button>
            {/* 계좌만 복사하고 신청 버튼을 누르지 않는 일이 없도록, 버튼 이름을 그대로 넣어 알린다. */}
            <p className="apply-copy-note">
              {t("applyCopyNote")(course === "practica" ? t("applyPackage") : t("applySend"))}
            </p>
          </div>
        )}

        <fieldset className="apply-field">
          <legend>
            {t("applySource")} <em className="apply-req">*</em>
          </legend>
          <div className="apply-choices apply-sources">
            {applySources.map((value) => (
              <label key={value} className={source === value ? "apply-choice is-on" : "apply-choice"}>
                <input type="radio" name="source" value={value} required checked={source === value} onChange={() => setSource(value)} />
                {t(sourceKey[value])}
              </label>
            ))}
          </div>
          {source === "기타" ? (
            <input
              name="sourceOther"
              value={sourceOther}
              required
              maxLength={80}
              placeholder={t("applyOther")}
              onChange={(event) => setSourceOther(event.target.value)}
            />
          ) : null}
        </fieldset>

        <label className="apply-field">
          <span>
            {t("applyNote")} <em className="apply-optional">{t("applyOptional")}</em>
          </span>
          <textarea name="note" rows={4} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} />
        </label>

        {error ? <p className="apply-error">{error}</p> : null}
        {applyClosed ? <p className="apply-closed-note">{t("applyClosed")}</p> : null}
        <button type="submit" className={applyClosed ? "inquire-btn apply-submit-btn is-off" : "inquire-btn apply-submit-btn"} disabled={status === "sending" || applyClosed}>
          {/* 양쪽 화살표 10개씩이 번갈아 안쪽으로 반짝이며 신청 버튼으로 모인다(2026-12-17 지운 님 지시). */}
          {status !== "sending" && !applyClosed ? (
            <span className="apply-arrows apply-arrows-left" aria-hidden="true"><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i></span>
          ) : null}
          <span>{status === "sending" ? t("applySending") : course === "practica" ? t("applyPackage") : t("applySend")}</span>
          {status !== "sending" && !applyClosed ? (
            <span className="apply-arrows apply-arrows-right" aria-hidden="true"><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i></span>
          ) : null}
        </button>
      </form>
      <StudioLocation />
    </article>
  );
}
