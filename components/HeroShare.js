"use client";

import { useEffect, useRef, useState } from "react";
import { BrandIcon } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";

/** 공유할 주소. 주소창과 같은 값을 쓴다. */
const SITE_URL = "https://btstango.com";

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

function CaretIcon() {
  return (
    <svg className="hero-share-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  );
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

/** 손가락으로 누르는 기기인지(휴대폰·태블릿). PC 에서는 앱을 부르지 않는다. */
function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

/** 앱 URL 스킴을 부른다. 앱이 없으면 아무 일도 없이 지나가도록 숨은 iframe 으로 연다. */
function openApp(url) {
  const frame = document.createElement("iframe");
  frame.style.display = "none";
  frame.setAttribute("aria-hidden", "true");
  frame.src = url;
  document.body.appendChild(frame);
  window.setTimeout(() => frame.remove(), 1600);
}

/** 대문 알약 바로 아래 '홈페이지 공유하기' → 링크복사 · 위챗 · 카톡 세 버튼. */
export default function HeroShare() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // 확인 문구는 언어를 바꿔도 그 언어로 다시 읽히도록 키로 들고 있는다.
  const [note, setNote] = useState("");
  const noteTimer = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => () => window.clearTimeout(noteTimer.current), []);

  useEffect(() => {
    if (!open) return;
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function flash(key) {
    setNote(key);
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(""), 6000);
  }

  async function onCopy() {
    flash((await copySiteUrl()) ? "shareCopied" : "shareCopyFail");
  }

  async function onWechat() {
    const copied = await copySiteUrl();
    flash(copied ? "sharePasteWechat" : "shareCopyFail");
    if (copied && isTouchDevice()) openApp("weixin://");
  }

  async function onKakao() {
    const copied = await copySiteUrl();
    flash(copied ? "sharePasteKakao" : "shareCopyFail");
    if (copied && isTouchDevice()) openApp("kakaotalk://");
  }

  return (
    <div className="hero-share" ref={rootRef}>
      <button
        type="button"
        className="hero-share-toggle"
        aria-expanded={open}
        aria-controls="hero-share-actions"
        onClick={() => {
          setOpen((value) => !value);
          setNote("");
        }}
      >
        <ShareIcon />
        {t("shareTitle")}
        <CaretIcon />
      </button>
      {open ? (
        <div className="hero-share-actions" id="hero-share-actions">
          <button type="button" className="hero-share-btn" onClick={onCopy}>
            <CopyIcon />
            {t("shareCopy")}
          </button>
          <button type="button" className="hero-share-btn" onClick={onWechat}>
            <BrandIcon name="wechat" />
            {t("shareWechat")}
          </button>
          <button type="button" className="hero-share-btn" onClick={onKakao}>
            <BrandIcon name="chat" />
            {t("shareKakao")}
          </button>
        </div>
      ) : null}
      {note ? (
        <p className="hero-share-note" role="status">
          {t(note)}
        </p>
      ) : null}
    </div>
  );
}
