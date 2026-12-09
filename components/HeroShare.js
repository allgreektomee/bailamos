"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/Language";

/** 공유할 주소. 주소창과 같은 값을 쓴다. */
const SITE_URL = "https://btstango.com";
const SITE_TITLE = "Bailamos Tango";
const SITE_TEXT = "Bailamos Tango · Studio Elly";

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="18" cy="5.2" r="2.4" />
      <circle cx="6" cy="12" r="2.4" />
      <circle cx="18" cy="18.8" r="2.4" />
      <path d="m8.3 10.8 7.4-4.3M8.3 13.2l7.4 4.3" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8.6" y="8.6" width="11" height="11" rx="2.2" />
      <path d="M15.4 5.4H6.6A2.2 2.2 0 0 0 4.4 7.6v8.8" />
    </svg>
  );
}

/** GA4 에 클릭 한 건을 남긴다 — 스크립트가 아직 없거나 막혀도 화면은 그대로 둔다(2026-12-10). */
function track(name, params) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", name, params);
  }
}

/** 주소를 클립보드에 넣는다. 최신 브라우저가 아니거나 권한이 없으면 옛 방식으로 한 번 더. */
async function copySiteUrl() {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(SITE_URL);
      return true;
    }
  } catch {
    /* 아래 옛 방식으로 넘어간다 */
  }
  try {
    const area = document.createElement("textarea");
    area.value = SITE_URL;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, SITE_URL.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * 손가락으로 누르는 기기인지(휴대폰·태블릿).
 * 맥 사파리·윈도 엣지처럼 PC 에서도 navigator.share 가 있는 경우가 있으므로
 * 공유 창은 이 판별을 통과한 기기에서만 연다. PC 는 링크 복사만 한다.
 */
function isMobileDevice() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator;
  const ua = nav.userAgent || "";
  if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
  // iPadOS 13 부터는 Macintosh 로 보고한다. 터치가 되면 아이패드로 본다.
  if (/Macintosh/i.test(ua) && nav.maxTouchPoints > 1) return true;
  // 그 밖의 터치 기기(폴더블 일부 설정 등)는 포인터 성질로 함께 잡는다.
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

/**
 * 대문 알약 바로 아래 버튼 하나.
 * 휴대폰은 '홈페이지 공유하기' — 누르면 OS 공유 창(카톡·위챗·대화 상대)이 바로 뜬다.
 * PC 는 '홈페이지 복사하기' — 누르면 주소가 클립보드로 들어간다.
 */
export default function HeroShare() {
  const { t } = useI18n();
  // 서버에서는 PC 모양으로 그리고, 화면에 붙은 뒤 기기 판별로 라벨·아이콘을 바꾼다.
  const [isMobile, setIsMobile] = useState(false);
  // 확인 문구는 언어를 바꿔도 그 언어로 다시 읽히도록 키로 들고 있는다.
  const [note, setNote] = useState("");
  const noteTimer = useRef(null);

  useEffect(() => {
    setIsMobile(isMobileDevice());
    return () => window.clearTimeout(noteTimer.current);
  }, []);

  function flash(key) {
    setNote(key);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(""), 6000);
  }

  function copyAndTell() {
    copySiteUrl().then((copied) => flash(copied ? "shareCopied" : "shareCopyFail"));
  }

  function onPress() {
    setNote("");
    const share = typeof navigator !== "undefined" ? navigator.share : undefined;
    // PC 에서는 공유 창을 열지 않는다 — 누르면 복사만.
    if (!isMobile || typeof share !== "function") {
      track("hero_share", { method: "copy" });
      copyAndTell();
      return;
    }
    // 공유 창은 클릭 제스처 안에서 바로 열어야 브라우저가 막지 않는다.
    track("hero_share", { method: "native" });
    share
      .call(navigator, { title: SITE_TITLE, text: SITE_TEXT, url: SITE_URL })
      .catch((error) => {
        // 사용자가 공유 창을 닫은 경우는 아무 말 없이 넘어간다.
        if (error && error.name === "AbortError") return;
        // 인앱 브라우저 등에서 공유가 막히면 링크 복사로 대신한다.
        copyAndTell();
      });
  }

  return (
    <div className="hero-share">
      <button type="button" className="hero-share-toggle" onClick={onPress}>
        {isMobile ? <ShareIcon /> : <CopyIcon />}
        {t(isMobile ? "shareTitle" : "shareCopySite")}
      </button>
      {note ? (
        <p className="hero-share-note" role="status">
          {t(note)}
        </p>
      ) : null}
    </div>
  );
}
