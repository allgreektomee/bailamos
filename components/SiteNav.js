"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { openOnPhone } from "@/components/ContactLinks";
import { useContactDialog } from "@/components/ContactDialog";
import { LangSwitch, useI18n } from "@/components/Language";

export default function SiteNav() {
  const { t } = useI18n();
  const { openContact } = useContactDialog();
  const [open, setOpen] = useState(false);
  // 데스크톱 상단 바와 모바일 3선 메뉴가 같은 배열을 쓴다. 앞 8개가 지운 님이 정한 순서이고,
  // 신청하기·문의는 그 뒤에 강조 버튼으로 이어진다.
  const links = [
    { href: "/argentine-tango", label: t("navAbout") },
    { href: "/blog", label: t("navBlog") },
    { href: "/#courses", label: t("navCourses") },
    { href: "/#specials", label: t("navSpecials") },
    { href: "/classes/private", label: t("navPrivate") },
    { href: "/#week", label: t("navWeek") },
    { href: "/#teachers", label: t("navTeachers") },
    { href: "/#visit", label: t("navVisit") },
    { href: "/apply", label: t("apply") },
    { href: "/#contact", label: t("navContact") },
  ];

  return (
    <div className="top-end">
      {open ? (
        <button type="button" className="nav-backdrop" aria-label={t("menuClose")} onClick={() => setOpen(false)} />
      ) : null}
      <nav id="site-nav" aria-label={t("navLabel")} className={open ? "open" : ""}>
        {links.map((link) =>
          link.href === "/#contact" ? (
            <button
              key={link.href}
              type="button"
              className="nav-contact"
              onClick={() => {
                setOpen(false);
                openContact();
              }}
            >
              {link.label}
            </button>
          ) : link.external ? (
            <a
              key={link.href}
              href={link.href}
              data-phone-href={link.phoneHref}
              target="_blank"
              rel="noreferrer"
              onClick={(event) => {
                setOpen(false);
                openOnPhone(event);
              }}
            >
              {link.label}
            </a>
          ) : (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ),
        )}
        <a className="nav-comics-mobile" href="/comics" onClick={() => setOpen(false)}>{t("navComics")}</a>
        <LangSwitch variant="menu" />
        <TextSize />
        <HomeShortcut />
      </nav>
      <LangSwitch />
      <button
        type="button"
        className={`nav-toggle${open ? " open" : ""}`}
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? t("menuClose") : t("menu")}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-bars" />
      </button>
    </div>
  );
}

/** 모바일 메뉴에서 홈 화면 바로가기를 추가한다.
 *  안드로이드는 설치 창만 띄우고, 아이폰은 공유 버튼과 홈 화면 추가 안내를 보여 준다. */
function HomeShortcut() {
  const { t } = useI18n();
  const [promptEvent, setPromptEvent] = useState(null);
  const [guide, setGuide] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setInstalled(standalone);
    function onPrompt(event) {
      event.preventDefault();
      setPromptEvent(event);
    }
    function onInstalled() {
      setInstalled(true);
      setPromptEvent(null);
      setGuide(false);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!guide) return;
    function onKey(event) {
      if (event.key === "Escape") setGuide(false);
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [guide]);

  async function add() {
    if (installed) return;
    if (promptEvent) {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      setPromptEvent(null);
      if (choice.outcome === "accepted") setInstalled(true);
      return;
    }
    if (!isIos()) return;
    setInApp(isInAppBrowser());
    setGuide(true);
  }

  return (
    <div className="nav-home">
      <button type="button" className="nav-home-btn" onClick={add} disabled={installed}>
        <img src="/icon.png?v=20261219" alt="" width="36" height="36" />
        <span>
          <b>{installed ? t("homeShortcutDone") : t("homeShortcut")}</b>
          <em>{t("homeShortcutHint")}</em>
        </span>
      </button>
      {guide ? createPortal(
        <div className="nav-home-pop" onClick={() => setGuide(false)}>
          <div
            className="nav-home-pop-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="nav-home-pop-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="nav-home-pop-close" aria-label={t("close")} onClick={() => setGuide(false)}>
              ×
            </button>
            <img src="/icon.png?v=20261219" alt="" width="48" height="48" />
            <b id="nav-home-pop-title">{t("homeShortcut")}</b>
            {inApp ? <p>{t("homeShortcutIosOpen")}</p> : null}
            <p className="nav-home-share">
              <SafariShareIcon />
              <span>{t("homeShortcutIosStep1")}</span>
            </p>
            <p className="nav-home-share">
              <SafariAddIcon />
              <span>{t("homeShortcutIosStep2")}</span>
            </p>
            <p className="nav-home-latest">{t("homeShortcutIosLatest")}</p>
            <p className="nav-home-share">
              <SafariMenuIcon />
              <span>{t("homeShortcutIosLatest1")}</span>
            </p>
            <p className="nav-home-share">
              <SafariShareIcon />
              <span>{t("homeShortcutIosLatest2")}</span>
            </p>
            <p className="nav-home-share">
              <span className="nav-home-icons">
                <SafariMoreIcon />
                <SafariAddIcon />
              </span>
              <span>{t("homeShortcutIosLatest3")}</span>
            </p>
            <button type="button" className="nav-home-pop-ok" onClick={() => setGuide(false)}>
              {t("close")}
            </button>
          </div>
        </div>,
        document.body,
      ) : null}
    </div>
  );
}

function SafariMenuIcon() {
  return (
    <svg className="nav-home-share-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 7h14M5 12h14M5 17h14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SafariMoreIcon() {
  return (
    <svg className="nav-home-share-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8.4" cy="12" r="1.15" fill="currentColor" />
      <circle cx="12" cy="12" r="1.15" fill="currentColor" />
      <circle cx="15.6" cy="12" r="1.15" fill="currentColor" />
    </svg>
  );
}

function SafariAddIcon() {
  return (
    <svg className="nav-home-share-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4.4" y="4.4" width="15.2" height="15.2" rx="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8.2v7.6M8.2 12h7.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SafariShareIcon() {
  return (
    <svg className="nav-home-share-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.2v10.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.4 6.6 12 3.1l3.6 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.2 10.2v8.2h9.6v-8.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function isIos() {
  const ua = window.navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua)) return true;
  return window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1;
}

function isInAppBrowser() {
  return /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\/|DaumApps|MicroMessenger/i.test(window.navigator.userAgent);
}

function TextSize() {
  const { t } = useI18n();
  const [size, setSize] = useState("base");

  useEffect(() => {
    const saved = window.localStorage.getItem("bailamos-text");
    if (saved === "large" || saved === "mid") setSize("mid");
    if (saved === "big") setSize("big");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.text = size === "base" ? "" : size;
  }, [size]);

  function choose(next) {
    setSize(next);
    window.localStorage.setItem("bailamos-text", next);
  }

  return (
    <div className="nav-langs" role="group" aria-label={t("textSize")}>
      <span>{t("textSize")}</span>
      <button type="button" aria-pressed={size === "base"} onClick={() => choose("base")}>
        {t("textBase")}
      </button>
      <button type="button" aria-pressed={size === "mid"} onClick={() => choose("mid")}>
        {t("textMid")}
      </button>
      <button type="button" aria-pressed={size === "big"} onClick={() => choose("big")}>
        {t("textLarge")}
      </button>
    </div>
  );
}
