"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import CourseName, { splitCourseName } from "@/components/CourseName";
import { useI18n } from "@/components/Language";
import StudioLocation from "@/components/StudioLocation";
import { classes, getCourse, openingFor, resolveCourse, seoulToday, showsWhen } from "@/lib/curriculum";
import { dayName, localizeCourse, longDate, won } from "@/lib/i18n";
import { applyBatchesFor, applyBatchOptions, applyCourseRows, applyCourseById, applyDayBatch, applyPrices, applyWindow, intensiveFeeRows, hasBatch, hasDayOption, hasPackage, practicaPackagePrice, applyBatchPrice, addWon, coupleTotal, dayWeeksTotal, remainingWeeks, monthDay, applyRoles, applySources, applyOtherSources, depositAccount, isCoupleOnly, coupleName, isMultiExcluded, applyExtraPrice, isSpecialCourse } from "@/lib/apply";
import { contacts } from "@/lib/links";
import { photoAlt } from "@/lib/photoAlts";
import { applyPoster } from "@/lib/applyPosters";
import { trackSignupEvent } from "@/lib/analytics";

const missingRing = { outline: "2px solid #c52b3e", outlineOffset: "-2px" };

const roleHelpLabels = {
  ko: "역할이 고민되면 신청 전 문의하기",
  en: "Not sure which role to choose? Ask us before applying",
  zh: "不确定选哪个角色？可在报名前向我们咨询",
  ja: "役割に迷ったら、お申し込み前にご相談ください",
  es: "¿No sabes qué rol elegir? Consúltanos antes de inscribirte",
};


const privacyConsentLabels = {
  ko: {
    title: "개인정보 수집·이용 동의",
    body: "수집 항목: 이름(닉네임), 휴대폰 번호, 입금자명, 유입경로, 남기고 싶은 말 · 목적: 수업 신청 접수와 안내 · 보유 기간: 신청·안내에 필요한 기간",
    refund: "환불 규정: 수업 시작 전 전액 환불, 시작 후에는 문의해 주세요.",
    agree: "위 내용에 동의합니다.",
  },
  en: {
    title: "Consent to collect and use personal information",
    body: "Items: name (nickname), mobile number, depositor name, how you heard about us, and your note · Purpose: receiving and guiding your class application · Retention: as long as needed for the application and guidance",
    refund: "Refund policy: full refund before the class starts; please ask us after it starts.",
    agree: "I agree to the above.",
  },
  zh: {
    title: "同意收集和使用个人信息",
    body: "收集项目：姓名（昵称）、手机号码、汇款人姓名、了解渠道、留言 · 目的：受理课程申请并提供指导 · 保存期限：申请和指导所需期间",
    refund: "退款规定：开课前全额退款，开课后请咨询。",
    agree: "我同意以上内容。",
  },
  ja: {
    title: "個人情報の収集・利用への同意",
    body: "収集項目：お名前（ニックネーム）、携帯電話番号、振込名義、知ったきっかけ、ご要望 · 目的：授業のお申し込み受付とご案内 · 保有期間：お申し込みとご案内に必要な期間",
    refund: "返金規定：授業開始前は全額返金、開始後はお問い合わせください。",
    agree: "上記に同意します。",
  },
  es: {
    title: "Consentimiento para recopilar y usar datos personales",
    body: "Datos: nombre (apodo), número de móvil, nombre del depositante, cómo nos conociste y tu mensaje · Finalidad: recibir y guiar tu inscripción · Conservación: el tiempo necesario para la inscripción y la orientación",
    refund: "Reembolso: reembolso completo antes de empezar la clase; consúltanos después de que empiece.",
    agree: "Acepto lo anterior.",
  },
};

const submitNoteLabels = {
  ko: "신청하기를 누르시면 총 금액과 계좌복사 버튼이 나옵니다",
  en: "After you apply, the total amount and a copy-account button will appear",
  zh: "点击报名后会显示总金额和复制账号按钮",
  ja: "お申し込みを押すと、合計金額と口座コピーボタンが表示されます",
  es: "Al inscribirte aparecerán el importe total y el botón para copiar la cuenta",
};

const roleKey = { 리더: "roleLeader", 팔로워: "roleFollower", 커플: "roleCouple" };
const batchKey = { "커플 신청": "applyCoupleLabel", "B.T 기수 신청": "batchTerm", 재수강: "batchRetake", "일반 신청": "batchOpen", "일반 재수강": "batchOpenRetake", "일일 참여": "batchPracticaDay", "쁘락띠까 패키지": "batchPracticaPack", "연속 패키지": "batchPracticaRenew", "일일수강 신청": "batchDay", "특강 신청": "batchSpecial" };
const sourceKey = {
  "지인 추천": "sourceFriend",
  "오픈채팅방": "sourceOpenChat",
  "외부단톡방": "sourceGroupChat",
  "네이버 블로그": "sourceBlog",
  "네이버 블로그·검색": "sourceBlogSearch",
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
  직접입력: "sourceDirect",
  틱톡: "sourceTiktok",
  티스토리: "sourceTistory",
  레드노트: "sourceRednote",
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
  // 복수신청으로 함께 고른 추가 과정들(기본 과정은 course). 인텐시브·커플 전용은 여기 들어오지 않는다(중상급은 가능).
  const [extraCourses, setExtraCourses] = useState([]);
  const [extraBatches, setExtraBatches] = useState({});
  const [role, setRole] = useState("");
  const [batch, setBatch] = useState("");
  // 일일수강 전용 모드: 진행 중인 수업 전용 페이지에서 /apply?course=[id]&mode=oneday 로 들어온다.
  // 일일수강이 있는 과정일 때만 위 3개 신청구분을 잠그고 일일수강 주차만 고르게 한다.
  const oneDayMode = initialMode === "oneday";
  const oneDay = oneDayMode && Boolean(course) && hasDayOption(course);
  const includesBeginnerRegular = (course === "beginner" && !oneDay) || extraCourses.includes("beginner");
  // 일일수강에서 고른 회차는 "주차|날짜" 형태로 저장한다.
  const [dayWeeks, setDayWeeks] = useState([]);
  // 커스텀 드롭다운 두 개(신청과정·일일수강 주차) 가운데 지금 펼쳐진 것. 값은 "" | "course" | "week".
  // 하나로 상태를 같이 쓰므로 하나를 열면 다른 하나는 저절로 닫힌다.
  // 일일수강 전용 모드로 들어오면 주차 목록을 처음부터 펀쳐 둔다(일일수강만 고를 수 있는 상태라서).
  const [openMenu, setOpenMenu] = useState(oneDayMode && Boolean(preset) && hasDayOption(preset) ? "week" : "");
  // 바깥 클릭을 가려내고 Escape 뒤에 박스로 초점을 돌려주기 위한 참조.
  const signupStarted = useRef(false);
  const courseWrapRef = useRef(null);
  const courseBtnRef = useRef(null);
  const dayWrapRef = useRef(null);
  const dayBtnRef = useRef(null);
  // 박스에서 화살표 키로 목록을 열었을 때, 목록이 그려진 뒤 어느 항목으로 초점을 옮길지(첫/마지막).
  const courseFocusPending = useRef("");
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
  const [sourceOtherChoice, setSourceOtherChoice] = useState("직접입력");
  const [note, setNote] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState("idle");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installDone, setInstallDone] = useState(false);
  const [installAccepted, setInstallAccepted] = useState(false);
  const installInFlight = useRef(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installEnv, setInstallEnv] = useState({ platform: "other", inApp: false, isSafari: false });
  const [linkCopied, setLinkCopied] = useState(false);
  const [linkCopyFailed, setLinkCopyFailed] = useState(false);

  // 홈페이지 바로가기(앱 설치): 설치 프롬프트를 잡아 두고, 서비스워커를 등록해 설치 조건을 갖춘다.
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    // 다른 화면에서 먼저 잡아 둔 설치 신호가 있으면 그대로 쓴다.
    if (window.__bailamosInstallPrompt) setInstallPrompt(window.__bailamosInstallPrompt);
    if (window.__bailamosInstalled || window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) setInstallDone(true);
    // iPad의 데스크톱 웹사이트 모드와 앱 내부 브라우저도 구별한다.
    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\/|Threads|; wv\)/i.test(ua);
    const isSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser|GSA/i.test(ua) && !inApp;
    setInstallEnv({ platform: isIOS ? "ios" : isAndroid ? "android" : "other", inApp, isSafari });
    if (isIOS || inApp) setShowInstallGuide(true);
    const onPrompt = (event) => {
      event.preventDefault();
      window.__bailamosInstallPrompt = event;
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      window.__bailamosInstallPrompt = null;
      window.__bailamosInstalled = true;
      setInstallDone(true);
      setInstallPrompt(null);
      setShowInstallGuide(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installShortcut() {
    if (installDone || installInFlight.current) return;
    const promptEvent = installPrompt || window.__bailamosInstallPrompt;
    if (promptEvent) {
      // 설치 이벤트는 1회용: 취소·실패·연속 클릭에도 같은 이벤트를 재사용하지 않는다.
      installInFlight.current = true;
      window.__bailamosInstallPrompt = null;
      setInstallPrompt(null);
      try {
        const result = await promptEvent.prompt();
        const choice = result?.outcome ? result : await promptEvent.userChoice;
        if (choice?.outcome === "accepted") {
          setInstallAccepted(true);
          setShowInstallGuide(false);
          return;
        }
      } catch {
        // 브라우저가 설치 창을 막았을 때도 바로 아래의 수동 안내로 이동한다.
      } finally {
        installInFlight.current = false;
      }
    }
    setShowInstallGuide(true);
  }
  async function copyHomepageLink() {
    setLinkCopied(false);
    setLinkCopyFailed(false);
    try {
      await navigator.clipboard.writeText("https://btstango.com/");
      setLinkCopied(true);
    } catch {
      setLinkCopyFailed(true);
    }
  }
  const [error, setError] = useState("");
  const [validationAttempt, setValidationAttempt] = useState(0);
  const formRef = useRef(null);

  function markValidationAttempt() {
    setValidationAttempt((count) => count + 1);
  }

  function missingField(missing) {
    return validationAttempt > 0 && missing;
  }

  function markField(missing, showRing = true) {
    return missingField(missing)
      ? { "aria-invalid": true, ...(showRing ? { style: missingRing } : {}) }
      : {};
  }

  useEffect(() => {
    if (!validationAttempt) return;
    // Native validation can focus its first input after the invalid events.
    // Run after that default action so an earlier custom control also wins.
    const frame = requestAnimationFrame(() => {
      const field = formRef.current?.querySelector('[aria-invalid="true"]:not(:disabled)');
      if (!field) return;
      field.focus({ preventScroll: true });
      (field.closest("label") || field).scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [validationAttempt]);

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

  const weekRows = course ? remainingWeeks(course, now, oneDay) : [];
  const dayCount = dayWeeks.length;
  const dayListOpen = openMenu === "week";

  /** 주차를 두 조각으로 나눈다. 박스·목록 안에서 'N주차 (M/D)'만 보라·굵게, 수업 내용은 더 작고 연하게 보여 준다. */
  function weekParts(row) {
    const md = monthDay(row.date);
    return {
      label: `${t("weekUnit")(row.weekNo)}${md ? ` (${md})` : ""}`,
      topic: row.topic ? ` · ${row.topic}` : "",
    };
  }

  function weeksPayload() {
    if (batch !== applyDayBatch) return null;
    return weekRows
      .filter((row) => dayWeeks.includes(`${row.weekNo}|${row.date}`))
      .map(({ weekNo, date }) => ({ weekNo, date }));
  }

  /** 신청구분을 바꿔 신청 주차가 남지 않게 한다. */
  function pickBatch(value) {
    setBatch(value);
    if (value !== applyDayBatch) {
      setDayWeeks([]);
    }
    setOpenMenu("");
  }

  function toggleDayPicker() {
    if (dayListOpen) {
      setOpenMenu("");
      return;
    }
    setBatch(applyDayBatch);
    if (hasPackage(course)) setWithPackage(false);
    setOpenMenu("week");
  }

  function toggleDayWeek(value) {
    if (batch !== applyDayBatch) setBatch(applyDayBatch);
    if (hasPackage(course)) setWithPackage(false);
    setDayWeeks((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  }

  /** 기본 과정을 바꾼다. 그 과정에 없는 신청구분이나 패키지·커플 이름이 남지 않게 정리한다. */
  function setPrimaryCourse(next) {
    setCourse(next);
    if (next === "beginner" && !(oneDayMode && hasDayOption(next))) {
      setRole((previous) => previous === "커플" ? "" : previous);
    }
    if (!next || !applyBatchOptions(next).includes(batch)) setBatch("");
    setDayWeeks([]);
    if (!hasPackage(next) && !extraCourses.some(hasPackage)) setWithPackage(false);
    if (!isCoupleOnly(next)) {
      setLeader("");
      setFollower("");
    }
  }

  function defaultExtraBatch(id) {
    if (!hasBatch(id)) return "";
    if (id === "practica") return "쁘락띠까 패키지";
    if (applyBatchesFor(id).includes(batch)) return batch;
    return applyBatchesFor(id).includes("일반 신청") ? "일반 신청" : applyBatchesFor(id)[0];
  }

  /** 과정 목록에서 누른 과정을 켜고/끈다(복수신청, 2026-12-16 지운 님 지시).
   *  처음 고른 과정이 기본 과정으로 설정되고, 이후 고른 과정은 추가 과정으로 함께 신청된다.
   *  인텐시브·커플 전용 과정은 별도 신청이라 복수로 함께 고를 수 없다. 중상급은 복수 가능(2026-12-22). 목록은 열어 둔다. */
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
      if (hasPackage(next) && !hasPackage(course)) setWithPackage(false);
      return;
    }
    if (!course) {
      setPrimaryCourse(next);
      return;
    }
    if (oneDay || isMultiExcluded(course) || isMultiExcluded(next)) return;
    if (next === "beginner") {
      setRole((previous) => previous === "커플" ? "" : previous);
    }
    setExtraCourses([...extraCourses, next]);
    setExtraBatches((prev) => ({ ...prev, [next]: prev[next] || defaultExtraBatch(next) }));
  }

  /** 드롭박스 중상급 바로 아래 하위 줄(중상급전용 쁘락패키지 추가)을 켜고/끈다(2026-12-22 지운 님 지시).
   *  중상급이 아직 안 골라져 있으면 패키지를 누르는 것만으로 중상급까지 함께 골라진다.
   *  중상급을 빼면 패키지도 꺼진다(toggleCourse·setPrimaryCourse). 기본 과정 중상급 일일수강이면 패키지 불가로 잠긴다. */
  function togglePackage() {
    if (hasPackage(course) && batch === applyDayBatch) return;
    if (hasPackage(course) || extraCourses.some(hasPackage)) {
      setWithPackage((value) => !value);
      return;
    }
    if (!course) {
      setPrimaryCourse("upper-intermediate");
    } else if (oneDay || isMultiExcluded(course)) {
      return;
    } else {
      setExtraCourses([...extraCourses, "upper-intermediate"]);
      setExtraBatches((prev) => ({ ...prev, "upper-intermediate": prev["upper-intermediate"] || defaultExtraBatch("upper-intermediate") }));
    }
    setWithPackage(true);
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

  // 수업 시간 옆 주차·수업 가격(2026-12-22 지운 님 지시, '전체' 없이 '8주 10만원' 형태): 모든 신청서 공통.
  // 주차는 상세 페이지와 같은 기준(duration·weeks·groups·sessions), 가격은 applyPrices 일반 금액.
  function weeksPriceText(id, source) {
    const weeksLabel = { ko: (n) => `${n}주`, en: (n) => `${n} weeks`, zh: (n) => `${n}周`, ja: (n) => `${n}週`, es: (n) => `${n} semanas` };
    const feeTbd = { ko: "추후 공지", en: "To be announced", zh: "待公布", ja: "後日お知らせ", es: "Por anunciar" };
    const fromDuration = String(source?.duration || "").match(/(\d+)\s*주/);
    const weeks = fromDuration ? Number(fromDuration[1]) : source?.weeks?.length || (source?.groups ? 24 : source?.sessions?.length || 0);
    const row = applyPrices[id];
    const total = id === "practica" ? row?.pack : row?.open || row?.once || "";
    // 쁘락띠까는 1회 가격도 함께 보여 준다(2026-12-22 지운 님 지시): '1회 1만4천원 · 12주 13만원'.
    if (id === "practica" && row?.day && total) {
      const onceLabel = { ko: "1회", en: "1 session", zh: "单次", ja: "1回", es: "1 sesión" };
      const weeksPart = weeks ? `${(weeksLabel[lang] || weeksLabel.ko)(weeks)}\u00A0` : "";
      return `${onceLabel[lang] || onceLabel.ko}\u00A0${price(row.day)} · ${weeksPart}${price(total)}`;
    }
    const parts = [];
    if (weeks) parts.push((weeksLabel[lang] || weeksLabel.ko)(weeks));
    if (total && !/^0+만원$/.test(total)) {
      // 대회 준비반 금액은 커플 기준임을 드러낸다(2026-12-22 지운 님 지시): '56만원(커플)'.
      const coupleLabel = { ko: "(커플)", en: " (per couple)", zh: "（双人）", ja: "（カップル）", es: " (por pareja)" };
      parts.push(id === "competition" ? `${price(total)}${coupleLabel[lang] || coupleLabel.ko}` : price(total));
    }
    else if (row) parts.push(feeTbd[lang] || feeTbd.ko);
    return parts.join(" · ");
  }

  function coursePreview(id) {
    if (id === "practica") {
      return {
        image: applyPoster(id),
        poster: true,
        position: "center",
        kicker: t("gather"),
        name: t("practicaName"),
        // 쁘락띠까는 기수 개념이 없어(시즌·패키지) 개강 날짜 없이 요일·시간만 보여 준다.
        opening: "",
        when: `${t("practicaDay")} · 16:00–19:00 · ${weeksPriceText(id, getCourse(id))}`,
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
    const poster = applyPoster(id, source.start);
    return {
      image: poster || item.image,
      poster: Boolean(poster),
      position: item.imagePosition || "center",
      kicker: `${String(index + 1).padStart(2, "0")} · ${raw.track === "special" ? t("specials") : t("regular")}`,
      name: item.name,
      opening: raw.private ? "" : opening ? (source.lifecycleResolved && !source.cohortApproved && !oneDayMode && source.status !== "ongoing" ? `${longDate(lang, opening)} · ${t("openingSoon")}` : t("openingOn")(longDate(lang, opening))) : t(item.openingSoon ? "openingSoon" : "openingTbd"),
      // 8주 고정 일정인 특강(대회 준비반)은 요일·시간을 카드에 같이 보여 준다.
      // 수업 시간 옆에 주차·수업 가격을 함께 표기한다(시간이 없는 과정은 주차·가격만).
      when: [showsWhen(raw) ? `${dayName(lang, item.day)} ${item.time}` : "", weeksPriceText(id, source)].filter(Boolean).join(" · "),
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

  function trackSignupStart() {
    if (signupStarted.current) return;
    signupStarted.current = true;
    trackSignupEvent("apply_start", { course: course || "unselected", mode: oneDay || batch === applyDayBatch ? "day" : "regular" });
  }

  async function onSubmit(event) {
    event.preventDefault();
    markValidationAttempt();
    trackSignupStart();
    if (!privacyConsent) {
      setError(t("applyRequired"));
      return;
    }
    if (!source || (source === "기타" && sourceOtherChoice === "직접입력" && !sourceOther.trim())) {
      setError(t("applyRequired"));
      return;
    }
    // 신청과정은 커스텀 드롭다운이라 네이티브 required 검증이 없으므로 여기서 먼저 확인한다.
    if (!course || (includesBeginnerRegular && role === "커플")) {
      setError(t("applyRequired"));
      return;
    }
    // 준비중 과정이나 신청 기간이 지난 과정은 서버로 보내지 않는다(2026-12-07 지운 님 지시).
    if (!applyWindow(course, today, oneDay ? "oneday" : "").open) {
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
          weeks: weeksPayload(),
          mode: oneDay ? "oneday" : undefined,
          package: packageOn,
          extras: extraCourses.map((id) => ({ course: id, batch: hasBatch(id) ? extraBatches[id] || "" : "" })),
          name: couple ? coupleName(leader.trim(), follower.trim()) : name,
          depositor,
          phone,
          source,
          sourceOther: source === "기타" && sourceOtherChoice !== "직접입력" ? sourceOtherChoice : sourceOther,
          note,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) {
        setStatus("idle");
        setError(data.error === "unconfigured" ? t("applyUnconfigured") : t("applyFail"));
        return;
      }
      setStatus("sent");
      trackSignupEvent("apply_success", { course, mode: oneDay || batch === applyDayBatch ? "day" : "regular" });
      track("apply_submit", { course });
      // 유입경로 선택값만 GA로 보낸다. 기타 직접 입력·이름·전화 등 개인정보는 보내지 않는다.
      track("generate_lead", { course, lead_source: source === "기타" && sourceOtherChoice !== "직접입력" ? sourceOtherChoice : source });
      for (const id of extraCourses) {
        track("apply_submit", { course: id });
        track("generate_lead", { course: id, lead_source: source === "기타" && sourceOtherChoice !== "직접입력" ? sourceOtherChoice : source });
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
  const applyState = course ? applyWindow(course, today, oneDay ? "oneday" : "") : null;
  const applyClosed = Boolean(applyState) && !applyState.open;
  // 과정 선택 목록은 오늘(한국 시각) 기준으로 다시 정렬한다 — 신청이 열린 과정이 위,
  // 준비중·신청 마감 과정이 아래. 열린 과정은 개강일이 이른 순서다(2026-12-07 지운 님 지시).
  const courseRows = applyCourseRows(today);
  const firstClosed = courseRows.findIndex((row) => !row.open);
  const closedTag = (reason) => t(reason === "soon" ? "applySoonTag" : "applyClosedTag");

  // 재수강 금액이 따로 있는 과정(초중급·중급·인텐시브)은 그 금액을, 없는 과정은 기수 금액을 재수강에 쓴다.
  // 인텐시브는 일반 재수강 금액(openRetake)까지 따로 있다.
  const batchPrice = batch === applyDayBatch ? dayWeeksTotal(course, dayCount) : applyBatchPrice(course, batch);
  // 포지션 '커플'은 두 사람이 함께 듣는 신청이라 금액을 두 배로 보여 준다(대회 준비반은 이미 커플 금액).
  const twoPeople = role === "커플" && !couple;
  const batchPriceView = coupleTotal(course, batchPrice, twoPeople);
  // 중상급(기본·추가 과정 모두)에서 쁘락띠까 패키지를 함께 고를 수 있다(2026-12-22 복수신청 허용).
  // 기본 과정이 중상급 일일수강이면 패키지는 붙지 않는다. 추가 과정 중상급은 일일수강이 없어 항상 고를 수 있다.
  const upperPicked = hasPackage(course) || extraCourses.some(hasPackage);
  const packageOn = upperPicked && withPackage && !(hasPackage(course) && batch === applyDayBatch);
  const packagePriceView = coupleTotal(course, practicaPackagePrice, twoPeople);
  const packageTotal = packageOn && hasPackage(course) && batchPrice ? coupleTotal(course, addWon(batchPrice, practicaPackagePrice), twoPeople) : "";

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
  const extraRows = extraCourses.map((id) => {
    const base = applyExtraPrice(id, extraBatches[id] || "");
    // 추가 과정이 중상급이고 패키지를 함께 골랐으면 그 줄 금액에 패키지를 더한다.
    const withPack = packageOn && hasPackage(id) && base && !/^0+만원$/.test(base);
    return {
      id,
      batch: extraBatches[id] || "",
      amount: coupleTotal(id, withPack ? addWon(base, practicaPackagePrice) : base, twoPeople),
    };
  });
  const multiTotal =
    extraRows.length && primaryAmount && extraRows.every((row) => row.amount && !/^0+만원$/.test(row.amount)) && !/^0+만원$/.test(primaryAmount)
      ? addWon(primaryAmount, ...extraRows.map((row) => row.amount))
      : "";

  // 수업료 금액: 신청하기 버튼 아래와 신청 완료 화면에서 같은 블록을 쓴다(2026-12-26 지운 님 지시).
  // 단독 신청일 때만 금액을 아랫줄에 쌓고, 복수 신청일 때는 글자 폭을 줄여 한 줄로 보여 준다.
  const priceStackClass = extraRows.length ? "" : " apply-price-stack";
  const priceBlock = applyPrices[course] ? (
  <>
    <p className={extraRows.length ? "apply-price apply-price-multi" : "apply-price"}>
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
            <span className={`is-on${priceStackClass}`}>
              <span>{batchLabel(batch)}</span>
              <span>{price(batchPriceView)}</span>
            </span>
            {packageOn && hasPackage(course) ? (
              <>
                <span className="apply-price-op">+</span>
                <span className={`is-on${priceStackClass}`}>
                  <span>{t("batchPracticaPack")}</span>
                  <span>{price(packagePriceView)}</span>
                </span>
              </>
            ) : null}
          </>
        ) : (
          <span className="is-on">{t("applyPriceTuition")}</span>
        )
      ) : (
        <>
          <span className={`${batch === "B.T 기수 신청" || batch === "재수강" ? "is-on" : batch ? "is-dim" : ""} ${priceStackClass}`}>
            <span>{t("applyPriceCohort")} · {t("applyPriceRetake")}</span>
            <span>{price(coupleTotal(course, applyPrices[course].cohort, twoPeople))}</span>
          </span>
          <span className="apply-price-mark" aria-hidden="true" />
          <span className={`${batch === "일반 신청" ? "is-on" : batch ? "is-dim" : ""} ${priceStackClass}`}>
            <span>{t("applyPriceOpen")}</span>
            <span>{price(coupleTotal(course, applyPrices[course].open, twoPeople))}</span>
          </span>
        </>
      )}
    </p>
    {packageOn && packageTotal && !extraRows.length ? (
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
              {packageOn && hasPackage(row.id) ? ` + ${t("batchPracticaPack")}` : ""}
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
        {course === "intensive" ? null : (
          <>
            <p className="apply-sent-note" style={{ margin: "10px 0 0", padding: "10px 12px", border: "1px solid #d2c2ea", borderLeft: "3px solid #653f8f", borderRadius: 10, backgroundColor: "#f7f2fc", color: "#2e1d42", fontSize: "0.88rem", lineHeight: 1.5 }}>{{ ko: "계좌 복사 후 입금을 완료하시면 48시간 이내에 문자가 발송되고 신청이 완료됩니다.", en: "After you copy the account and complete your payment, a text message will be sent within 48 hours and your application will be complete.", zh: "复制账号并完成汇款后，48小时内会发送短信，报名即完成。", ja: "口座をコピーして入金を完了すると、48時間以内にSMSが送信され、申し込みが完了します。", es: "Después de copiar la cuenta y completar el pago, recibirás un mensaje de texto en 48 horas y tu inscripción quedará completa." }[lang]}</p>
            <p className="apply-sent-note" style={{ margin: "6px 0 0", fontSize: "0.82rem", lineHeight: 1.45, color: "#504062" }}>{{ ko: "※ 문자가 오지 않으실 경우 홈페이지 문의에서 문의해 주세요.", en: "※ If you do not receive the text, please contact us through the homepage inquiry.", zh: "※ 如果没有收到短信，请通过主页咨询联系我们。", ja: "※ SMSが届かない場合は、ホームページのお問い合わせからご連絡ください。", es: "※ Si no recibes el mensaje, contáctanos desde la consulta de la página." }[lang]}</p>
          </>
        )}
        {/* 신청 완료 화면에도 금액과 계좌 복사를 한 번 더 보여 준다(인텐시브는 단톡방 안내 후 입금이라 계좌 복사는 두지 않는다). */}
        <div className="apply-sent-price">
          {priceBlock}
          {course === "intensive" ? null : (
            <button type="button" className="apply-copy apply-copy-sent" onClick={copyAccount}>
              {copied ? t("applyCopied") : t("applyCopy")}
            </button>
          )}
        </div>
        <p className="apply-chat">{{ ko: "홈페이지 바로가기를 만들어 두시면 다음에 바로 들어오실 수 있어요.", en: "Add a shortcut to our homepage so you can come back in one tap.", zh: "把主页添加到主屏幕，下次一键就能打开。", ja: "ホームページのショートカットを作っておくと、次回すぐ開けます。", es: "Crea un acceso directo a nuestra página para volver con un toque." }[lang]}</p>
        <button type="button" className="inquire-btn apply-chat-btn" onClick={installShortcut} disabled={installDone}>
          {installDone
            ? { ko: "바로가기가 만들어졌어요", en: "Shortcut added", zh: "已添加快捷方式", ja: "ショートカットを作成しました", es: "Acceso directo creado" }[lang]
            : installAccepted
              ? { ko: "설치 요청 확인됨 · 안내 다시 보기", en: "Install requested · show instructions", zh: "已请求安装 · 查看说明", ja: "インストールをリクエスト済み · 手順を見る", es: "Instalación solicitada · ver instrucciones" }[lang]
              : { ko: "홈페이지 바로가기 만들기", en: "Add homepage shortcut", zh: "添加主页快捷方式", ja: "ホームページのショートカットを作る", es: "Crear acceso directo" }[lang]}
        </button>
        {showInstallGuide && !installDone ? (
          <div className="apply-chat-note" style={{ textAlign: "left", lineHeight: 1.6 }}>
            {installEnv.platform === "ios" ? (
              <>
                <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{{ ko: "아이폰·아이패드 홈 화면에 추가", en: "Add to Home Screen on iPhone or iPad", zh: "添加到 iPhone 或 iPad 主屏幕", ja: "iPhone・iPadのホーム画面に追加", es: "Añadir a inicio en iPhone o iPad" }[lang]}</p>
                {!installEnv.isSafari ? (
                  <p style={{ margin: "0 0 6px" }}>{{ ko: "아래 홈페이지 주소를 복사한 뒤 Safari(사파리)를 열어 주소창에 붙여넣으세요. 앱 안에서 열었거나 공유 메뉴에 '홈 화면에 추가'가 없을 때에도 이 방법을 이용하세요.", en: "Copy the homepage address below and paste it into Safari. Use this method if you are inside an app or the share menu lacks Add to Home Screen.", zh: "复制下方主页地址，在 Safari 地址栏粘贴。如果在应用内或分享菜单没有“添加到主屏幕”，也请使用此方法。", ja: "下のURLをコピーしてSafariのアドレス欄に貼り付けます。アプリ内や共有メニューに「ホーム画面に追加」がない場合もこの方法を使ってください。", es: "Copia la dirección de abajo y pégala en Safari. Usa este método si estás dentro de una app o no aparece Añadir a pantalla de inicio." }[lang]}</p>
                ) : (
                  <p style={{ margin: "0 0 6px" }}>{{ ko: "아래 '홈페이지 열기'로 메인 화면을 먼저 여세요. 신청은 이미 접수되었으니 다시 신청하지 않아도 됩니다.", en: "Open our homepage first using the link below. Your application has already been received; do not submit it again.", zh: "先用下方链接打开主页。报名已收到，无需再次提交。", ja: "下のリンクから先にトップページを開いてください。申し込みは受付済みです。", es: "Abre primero la página principal con el enlace de abajo. Tu solicitud ya se ha recibido; no la envíes de nuevo." }[lang]}</p>
                )}
                <p style={{ margin: 0 }}>
                  {{ ko: "1. Safari에서 공유 버튼(네모+위 화살표)을 누르세요. 안 보이면 페이지 메뉴(···)에서 '공유'를 선택하세요.", en: "1. In Safari, tap Share (box with up arrow). If it is hidden, choose Share in the page menu (···).", zh: "1. 在 Safari 点分享（方框加向上箭头）；若未显示，从页面菜单（···）选分享。", ja: "1. Safariで共有（四角と上矢印）を押します。表示されなければページメニュー（···）から共有を選びます。", es: "1. En Safari, pulsa Compartir (cuadro con flecha hacia arriba). Si no aparece, elígelo en el menú de página (···)." }[lang]}
                  <br />{{ ko: "2. '홈 화면에 추가'를 선택하세요. 없으면 공유 메뉴 맨 아래의 '동작 편집'에서 추가하세요.", en: "2. Choose Add to Home Screen. If missing, add it using Edit Actions at the bottom of the share menu.", zh: "2. 选“添加到主屏幕”。如未显示，可在分享菜单底部“编辑操作”中添加。", ja: "2. 「ホーム画面に追加」を選びます。なければ共有メニュー下部の「アクションを編集」で追加します。", es: "2. Elige Añadir a pantalla de inicio. Si no aparece, añádelo desde Editar acciones al final del menú Compartir." }[lang]}
                  <br />{{ ko: "3. '웹 앱으로 열기' 옵션이 보이면 켜고, 오른쪽 위 '추가'를 누르세요.", en: "3. Turn on Open as Web App if shown, then tap Add.", zh: "3. 如果显示“作为 Web App 打开”，将其开启，然后点“添加”。", ja: "3. 「Webアプリとして開く」が表示される場合はオンにし、「追加」を押します。", es: "3. Activa Abrir como app web si aparece y pulsa Añadir." }[lang]}
                </p>
              </>
            ) : installEnv.inApp ? (
              <>
                <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{{ ko: "외부 브라우저에서 열어 주세요", en: "Open in your browser", zh: "请在外部浏览器打开", ja: "外部ブラウザで開いてください", es: "Abre en tu navegador" }[lang]}</p>
                <p style={{ margin: 0 }}>{{ ko: "카카오톡·인스타그램·네이버 앱 등에서는 설치가 제한될 수 있어요. 아래 크롬 버튼을 눌러 메인 화면을 열고, 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요. 안 열리면 앱 메뉴에서 '외부 브라우저로 열기'를 선택하거나 아래 주소를 복사해 Chrome 또는 삼성 인터넷에 붙여넣으세요.", en: "Installation may be restricted inside apps. Open our homepage in Chrome, then choose Install app or Add to Home screen from its menu. If it does not open, use your app's Open in browser menu, or copy the address into Chrome or Samsung Internet.", zh: "应用内可能限制安装。用 Chrome 打开主页，从菜单选择“安装应用”或“添加到主屏幕”。如果无法打开，可选应用菜单的“在外部浏览器打开”，或将地址复制到 Chrome 或 Samsung Internet。", ja: "アプリ内ではインストールが制限されることがあります。Chromeでトップページを開き、メニューから「アプリをインストール」または「ホーム画面に追加」を選びます。開けない場合は外部ブラウザで開くかURLをChromeまたはSamsung Internetに貼り付けてください。", es: "La instalación puede estar limitada dentro de las apps. Abre nuestra página en Chrome y elige Instalar app o Añadir a pantalla de inicio. Si no se abre, usa Abrir en navegador o copia la dirección en Chrome o Samsung Internet." }[lang]}</p>
                {installEnv.platform === "android" ? (
                  <a className="apply-copy" style={{ display: "inline-block", marginTop: 8, textDecoration: "none" }} href="intent://btstango.com/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fbtstango.com%2F;end">
                    {{ ko: "크롬으로 홈페이지 열기", en: "Open homepage in Chrome", zh: "在 Chrome 打开主页", ja: "Chromeでホームページを開く", es: "Abrir en Chrome" }[lang]}
                  </a>
                ) : null}
              </>
            ) : (
              <>
                <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{{ ko: "설치 창이 안 보일 때", en: "If the install window does not appear", zh: "如果未显示安装窗口", ja: "インストール画面が表示されない場合", es: "Si no aparece la ventana de instalación" }[lang]}</p>
                <p style={{ margin: 0 }}>{{ ko: "아래 홈페이지를 열고 브라우저 메뉴에서 '앱 설치' 또는 '홈 화면에 추가'를 선택하세요. Chrome이나 삼성 인터넷을 이용하면 됩니다. 이미 홈 화면에 아이콘이 있다면 다시 설치할 필요 없어요.", en: "Open the homepage below and choose Install app or Add to Home screen from the browser menu. You can use Chrome or Samsung Internet. If the icon is already on your home screen, no need to install it again.", zh: "打开下方主页，在浏览器菜单选择“安装应用”或“添加到主屏幕”。可使用 Chrome 或 Samsung Internet。如已有图标，无需重复安装。", ja: "下のトップページを開き、ブラウザメニューから「アプリをインストール」または「ホーム画面に追加」を選びます。ChromeやSamsung Internetが使えます。アイコンが既にあれば再インストールは不要です。", es: "Abre la página principal de abajo y elige Instalar app o Añadir a pantalla de inicio en el menú. Puedes usar Chrome o Samsung Internet. Si ya tienes el icono, no necesitas instalarlo otra vez." }[lang]}</p>
              </>
            )}
            <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a className="apply-copy" style={{ textDecoration: "none" }} href="https://btstango.com/" target="_blank" rel="noopener noreferrer">{{ ko: "홈페이지 열기", en: "Open homepage", zh: "打开主页", ja: "ホームページを開く", es: "Abrir página principal" }[lang]}</a>
              <button type="button" className="apply-copy" onClick={copyHomepageLink}>
                {linkCopied ? { ko: "주소 복사됐어요", en: "Address copied", zh: "地址已复制", ja: "住所をコピーしました", es: "Dirección copiada" }[lang] : { ko: "홈페이지 주소 복사", en: "Copy homepage address", zh: "复制主页地址", ja: "ホームページの住所をコピー", es: "Copiar dirección" }[lang]}
              </button>
            </div>
            <p role="status" style={{ margin: "6px 0 0", overflowWrap: "anywhere" }}>
              <span style={{ userSelect: "all" }}>https://btstango.com/</span>
              {linkCopyFailed ? <><br />{{ ko: "자동 복사가 안 되면 위 주소를 길게 눌러 직접 복사하세요.", en: "If automatic copying failed, press and hold the address above to copy it manually.", zh: "如果自动复制失败，请长按上方地址手动复制。", ja: "自動コピーできない場合は上のURLを長押ししてコピーしてください。", es: "Si falla la copia automática, mantén pulsada la dirección de arriba para copiarla." }[lang]}</> : null}
            </p>
          </div>
        ) : null}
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
      {(() => {
        const en = lang === "en";
        const intensive = course === "intensive";
        const steps = en ? [
          ["Choose classes", "Tap a class title box to apply for it together with other classes you want (multiple classes). Some classes are exceptions: intensive and couple-only classes must be applied for separately."],
          ["Complete required fields", "Choose your role and fill in the required fields. Please also select how you heard about the class — it really helps us know which channel brought you here."],
          ["Check tuition and apply", intensive ? "Submit your application, then follow the group chat payment instructions." : "Select the apply button, check the total amount, copy the bank account, and then make your payment."],
        ] : [
          ["수업 선택", "수업 제목 박스를 누르면 원하시는 다른 수업과 함께(복수) 신청 가능해요. 예외의 수업도 있어요. 인텐시브반·커플신청만 가능한 수업은 별도로 신청해 주세요."],
          ["필수 항목 입력", "역할을 고르고 필수 칸을 채워 주세요. 유입경로도 꼭 골라 주세요. 어떤 채널이 도움이 됐는지 알 수 있어 큰 도움이 됩니다."],
          ["수업료 확인·신청", intensive ? "수업료를 확인하고 신청을 누른 뒤, 단톡방의 입금 안내를 따라 주세요." : "신청 완료 버튼을 누르시고 총 금액을 확인, 계좌를 복사하신 후 입금 하시면 됩니다."],
        ];
        return (
          <section aria-labelledby="apply-steps-title" style={{ margin: "10px 0 12px", padding: "10px 12px", border: "1px solid #d2c2ea", borderLeft: "3px solid #653f8f", borderRadius: 10, backgroundColor: "#f7f2fc", color: "#2e1d42", fontSize: "0.82rem", lineHeight: 1.42 }}>
            <h2 id="apply-steps-title" style={{ margin: "0 0 5px", fontSize: "0.91rem", lineHeight: 1.3 }}>{en ? "How to apply" : "수업 신청 순서"}</h2>
            <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 3 }}>
              {steps.map(([label, copy], index) => (
                <li key={label} style={{ display: "grid", gridTemplateColumns: "1.1rem minmax(0, 1fr)", alignItems: "start", gap: 6 }}>
                  <span aria-hidden="true" style={{ display: "inline-grid", placeItems: "center", height: "1.05rem", width: "1.05rem", marginTop: 1, borderRadius: "50%", backgroundColor: "#653f8f", color: "white", fontSize: "0.67rem", fontWeight: 700 }}>{index + 1}</span>
                  <span><strong>{label}</strong> · {copy}</span>
                </li>
              ))}
            </ol>
            {!intensive ? (
              <>
                <p style={{ margin: "5px 0 0", fontSize: "0.75rem", lineHeight: 1.35, color: "#504062" }}>{en ? "※ If you forgot to copy the bank account or could not press the button, copy it again here." : "※ 계좌 복사를 잊거나 누르지 못하셨을 경우 이곳에서 다시 복사 하세요."}</p>
                <button type="button" className="apply-copy" onClick={copyAccount} style={{ marginTop: 6 }}>
                  {copied ? t("applyCopied") : t("applyCopy")}
                </button>
              </>
            ) : null}
          </section>
        );
      })()}
      {/* 일일수강 신청은 성비를 맞추기 위해 거절될 수 있다는 점을 첫 소개글 바로 아래에 강조한다.
          대회 준비반은 커플로만 받으므로 이 안내를 두지 않는다(2026-12-08 지운 님 지시). */}
      {course !== "competition" && (oneDay || batch === applyDayBatch) ? <p className="apply-warn">{t("applyDayWarn")}</p> : null}
      <form ref={formRef} className="apply-form" onSubmit={onSubmit} onInvalidCapture={markValidationAttempt} onChangeCapture={trackSignupStart}>
        <div className="apply-field">
          <span>
            {t("applyCourse")} <em className="apply-req">*</em>
          </span>
          {preview ? (
            <div className={`apply-preview course-card${preview.poster ? " apply-preview-poster" : ""}`}>
              <div className="course-visual">
                {preview.image ? (
                  <img src={preview.image} alt={preview.poster ? preview.name : photoAlt(preview.image, lang, preview.name)} style={{ objectPosition: preview.position }} />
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
              {/* 한 줄 설명 자리에는 상세 페이지 버튼을 둔다(2026-12-22 지운 님 지시). 고른 수업의 상세로 연결한다. */}
              <Link className="apply-detail-btn" href={`/classes/${course}`}>
                {{ ko: "상세 페이지 확인하기", en: "View class details", zh: "查看课程详情", ja: "詳細ページを見る", es: "Ver detalles de la clase" }[lang] || "상세 페이지 확인하기"}
              </Link>
            </div>
          ) : null}
          {/* 신청과정: 네이티브 <select> 대신 커스텀 드롭다운. 박스를 누르면 바로 아래로 흰 카드형 목록(role="listbox")이 펼쳐진다.
              박스·목록 모두 'BAILAMOS TANGO'는 작은 회색, 과정명만 보라·굵게, 괄호 안 수업 내용은 다시 작은 회색. */}
          {(() => {
            // 드롭박스 바로 위 복수신청 설명(2026-12-22 지운 님 지시): 첫 줄 '복수신청:'은 강조, 예외는 다음 줄.
            const [head, ...rest] = t("applyMultiNote").split("\n");
            const m = head.match(/^([^:：]+[:：])\s*(.*)$/);
            return (
              <p className="apply-multi-note">
                {m ? (
                  <>
                    <strong>{m[1]}</strong> {m[2]}
                  </>
                ) : (
                  head
                )}
                {rest.map((line, i) => (
                  <span key={i} className="apply-multi-note-line">
                    {line}
                  </span>
                ))}
              </p>
            );
          })()}
          <div className="apply-course-wrap" ref={courseWrapRef}>
            <button
              type="button"
              ref={courseBtnRef}
              {...markField(!course)}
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
                    {packageOn ? (
                      <span className="apply-course-extra">
                        {" + "}
                        {t("batchPracticaPack")}
                      </span>
                    ) : null}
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
                      {hasPackage(item.id) ? (
                        // 중상급 바로 아래 댓글처럼 들여쓴 하위 줄: 중상급전용 쁘락패키지 추가(2026-12-22 지운 님 지시).
                        // 누르면 중상급까지 함께 골라지고, 기본 과정 중상급 일일수강이면 잠긴다.
                        (() => {
                          const dayLocked = hasPackage(course) && batch === applyDayBatch;
                          const packDisabled = dayLocked || (!picked && disabled);
                          return (
                            <li
                              role="option"
                              tabIndex={-1}
                              aria-selected={packageOn}
                              aria-disabled={packDisabled ? "true" : undefined}
                              className={`apply-course-option apply-course-suboption${packageOn ? " is-on" : ""}${packDisabled ? " is-off" : ""}`}
                              onClick={() => {
                                if (!packDisabled) togglePackage();
                              }}
                              onKeyDown={(event) => {
                                if (event.key !== "Enter" && event.key !== " ") return;
                                event.preventDefault();
                                if (!packDisabled) togglePackage();
                              }}
                            >
                              <span className="apply-course-subcheck" aria-hidden="true">
                                {packageOn ? "✓" : ""}
                              </span>
                              <span className="apply-course-option-text">
                                <span className="apply-course-subname">↳ {t("applyPackageAdd")}</span>
                                <span className="apply-course-subhint">
                                  {dayLocked ? t("applyPackageDayOff") : t("applyPackageHint")}
                                </span>
                              </span>
                              <b className="apply-course-subprice">{price(packagePriceView)}</b>
                            </li>
                          );
                        })()
                      ) : null}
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
                  <div key={id} className="apply-extra-row" style={missingField(!extraBatches[id]) ? missingRing : undefined}>
                    <span className="apply-extra-name">{courseParts(id).name}</span>
                    <div className={isSpecialCourse(id) ? "apply-choices apply-split" : "apply-choices apply-split apply-split-3"}>
                      {applyBatchesFor(id).map((value) => (
                        <label key={value} className={extraBatches[id] === value ? "apply-choice is-on" : "apply-choice"}>
                          <input
                            type="radio"
                            name={`extra-batch-${id}`}
                            {...markField(!extraBatches[id], false)}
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
          <fieldset className="apply-field" style={missingField(!role) ? missingRing : undefined}>
            <legend>
              {t("applyRole")} <em className="apply-req">*</em>
            </legend>
            <p className="apply-lock-note">{t("applyRoleHint")}</p>
            <div className={includesBeginnerRegular ? "apply-choices apply-split" : "apply-choices apply-split apply-split-3"}>
              {applyRoles.filter((value) => !includesBeginnerRegular || value !== "커플").map((value) => (
                <label key={value} className={role === value ? "apply-choice is-on" : "apply-choice"}>
                  <input type="radio" name="role" {...markField(!role, false)} value={value} required checked={role === value} onChange={() => setRole(value)} />
                  {t(roleKey[value])}
                </label>
              ))}
            </div>
            {course === "beginner" ? (
              <a className="apply-role-help" href={contacts.find((item) => item.icon === "chat").href} target="_blank" rel="noreferrer">
                {roleHelpLabels[lang] || roleHelpLabels.ko}
              </a>
            ) : null}
          </fieldset>
        )}

        {course && hasBatch(course) ? (
          <fieldset className="apply-field" style={missingField(!batch && !oneDay) ? missingRing : undefined}>
            <legend>
              {course === "intensive" || course === "practica" || couple || isSpecialCourse(course) ? t("applyBatchPick") : t("applyBatch")} <em className="apply-req">*</em>
            </legend>
            {isSpecialCourse(course) ? <p className="apply-lock-note">{t("applySpecialNoCohortDiscount")}</p> : null}
            {/* 일일수강 전용 모드: 위 3개 신청구분은 연하게 잠그고 일일수강 주차만 고르게 한다. */}
            {oneDay ? <p className="apply-lock-note">{t("applyOneDayOnly")}</p> : null}
            <div className={course === "intensive" || course === "practica" || couple || isSpecialCourse(course) ? "apply-choices apply-split" : "apply-choices apply-split apply-split-3"}>
              {applyBatchesFor(course).map((value) => (
                <label key={value} className={`apply-choice${batch === value ? " is-on" : ""}${oneDay ? " is-locked" : ""}`}>
                  <input
                    type="radio"
                    name="batch"
                    {...markField(!batch && !oneDay, false)}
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
              <div className="apply-day-wrap" ref={dayWrapRef}>
                <button
                  type="button"
                  ref={dayBtnRef}
                  {...markField(!batch || (batch === applyDayBatch && !dayCount), Boolean(batch) || oneDay)}
                  className={batch === applyDayBatch ? "apply-day-box is-multi is-on" : oneDay ? "apply-day-box is-multi is-focus" : "apply-day-box is-multi"}
                  aria-expanded={dayListOpen}
                  aria-controls="apply-day-dates"
                  onClick={toggleDayPicker}
                >
                  <span className="apply-day-view">{t("applyDayMulti")}</span>
                  <span className="apply-day-arrow" aria-hidden="true" />
                </button>
                <div className="apply-day-multi-wrap" id="apply-day-dates" hidden={!dayListOpen}>
                  {weekRows.length ? (
                    <>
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
                                <span className="apply-day-option-text">
                                  <b className="apply-day-week">{parts.label}</b>
                                  {parts.topic ? <span className="apply-day-topic">{parts.topic}</span> : null}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  ) : <p className="apply-lock-note">{t("applyNoWeeks")}</p>}
                </div>
              </div>
            ) : null}
            {oneDay && !weekRows.length ? <p className="apply-lock-note">{t("applyNoWeeks")}</p> : null}
          </fieldset>
        ) : null}

        {couple ? (
          // 대회 준비반: 포지션 대신 두 사람 닉네임을 한 줄에 나란히 받고, 휴대폰은 아래에 둔다.
          <>
            <div className="apply-pair">
              <label className="apply-field">
                <span>
                  {t("applyLeaderName")} <em className="apply-req">*</em>
                </span>
                <input name="leader" {...markField(!leader.trim())} autoComplete="name" value={leader} required maxLength={37} onChange={(event) => setLeader(event.target.value)} />
              </label>
              <label className="apply-field">
                <span>
                  {t("applyFollowerName")} <em className="apply-req">*</em>
                </span>
                <input name="follower" {...markField(!follower.trim())} value={follower} required maxLength={37} onChange={(event) => setFollower(event.target.value)} />
              </label>
            </div>
            <label className="apply-field">
              <span>
                {t("applyPhone")} <em className="apply-req">*</em>
              </span>
              <input name="phone" {...markField(!phone.trim())} type="tel" inputMode="tel" autoComplete="tel" value={phone} required maxLength={30} onChange={(event) => setPhone(event.target.value)} />
            </label>
          </>
        ) : (
          <div className="apply-pair">
            <label className="apply-field">
              <span>
                {t("applyName")} <em className="apply-req">*</em>
                {/* 커플 신청은 한 칸에 두 이름을 적으므로 구분자·순서를 이름 라벨 바로 옆에 알린다. */}
                {couple || includesBeginnerRegular ? null : <em className="apply-couple-hint">{t("applyCoupleNameHint")}</em>}
              </span>
              <input name="name" {...markField(!name.trim())} autoComplete="name" value={name} required maxLength={80} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="apply-field">
              <span>
                {t("applyPhone")} <em className="apply-req">*</em>
              </span>
              <input name="phone" {...markField(!phone.trim())} type="tel" inputMode="tel" autoComplete="tel" value={phone} required maxLength={30} onChange={(event) => setPhone(event.target.value)} />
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
            {includesBeginnerRegular ? null : <p className="apply-depositor-hint">{t("applyDepositorHint")}</p>}
            <input name="depositor" {...markField(!depositor.trim())} aria-label={t("applyDepositor")} value={depositor} required maxLength={80} onChange={(event) => setDepositor(event.target.value)} />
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
            <>
              <select name="sourceOtherChoice" value={sourceOtherChoice} onChange={(event) => setSourceOtherChoice(event.target.value)}>
                {applyOtherSources.map((value) => (
                  <option key={value} value={value}>
                    {t(sourceKey[value])}
                  </option>
                ))}
              </select>
              {sourceOtherChoice === "직접입력" ? (
                <input
                  name="sourceOther"
                  {...markField(!sourceOther.trim())}
                  value={sourceOther}
                  required
                  maxLength={80}
                  placeholder={t("applyOther")}
                  onChange={(event) => setSourceOther(event.target.value)}
                />
              ) : null}
            </>
          ) : null}
        </fieldset>

        <fieldset className="apply-field" style={{ gap: 0, ...(missingField(!privacyConsent) ? missingRing : {}) }}>
          <legend>
            {(privacyConsentLabels[lang] || privacyConsentLabels.ko).title} <em className="apply-req">*</em>
          </legend>
          <p style={{ margin: 0, fontSize: "0.75rem", lineHeight: 1.5, color: "#504062" }}>
            {(privacyConsentLabels[lang] || privacyConsentLabels.ko).body}
          </p>
          <p style={{ margin: 0, fontSize: "0.75rem", lineHeight: 1.5, color: "#504062" }}>
            {(privacyConsentLabels[lang] || privacyConsentLabels.ko).refund}
          </p>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", margin: 0, fontSize: "0.8rem", lineHeight: 1.5, cursor: "pointer" }}>
            <input type="checkbox" name="privacyConsent" required checked={privacyConsent} onChange={(event) => setPrivacyConsent(event.target.checked)} style={{ width: "14px", height: "14px", flex: "none", margin: 0 }} />
            {(privacyConsentLabels[lang] || privacyConsentLabels.ko).agree}
          </label>
        </fieldset>

        {error ? <p className="apply-error">{error}</p> : null}
        {applyClosed ? <p className="apply-closed-note">{t("applyClosed")}</p> : null}
        {/* 계좌 복사 버튼은 신청 완료 화면에만 둔다. 신청 바 위 보라 알약으로 미리 알린다(인텐시브 제외). */}
        {course === "intensive" ? null : (
          <p className="apply-copy-note">{submitNoteLabels[lang] || submitNoteLabels.ko}</p>
        )}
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

        {/* 수업료 금액은 신청하기 버튼 바로 아래에 보여 준다. 누를 때 바로 확인할 수 있게(2026-12-26 지운 님 지시). */}
        {priceBlock}

        <label className="apply-field">
          <span>
            {t("applyNote")} <em className="apply-optional">{t("applyOptional")}</em>
          </span>
          <textarea name="note" rows={4} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
      </form>
      <StudioLocation />
    </article>
  );
}

