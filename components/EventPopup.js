"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/components/Language";
import { photoAlt } from "@/lib/photoAlts";

/** 홈에 처음 들어오면 뜨는 행사 팝업. 행사가 바뀌면 이 객체만 고친다.
 *  2026-12-08 지운 님 지시로 싱가포르 탱고 위크엔드(12/11~13) 포스터 팝업으로 바꿨다. */
const event = {
  id: "singapore-2026-12",
  // 포스터 한 장으로 끝나는 팝업이라 표(정보 줄)는 두지 않는다 — 포스터에 날짜·장소·프로그램이 다 있다.
  poster: "/images/singapore-2026-12.webp",
  title: "Christmas Milonga · Singapore Tango Weekend (11–13 Dec 2026)",
  // 이 시각(서울)이 지나면 팝업을 더 이상 띄우지 않는다. 12/13이 끝나는 순간(12/14 00:00)까지 보인다.
  until: "2026-12-14T00:00:00+09:00",
  // '오늘 하루 안 보이기'로 저장하는 키·값. 값은 오늘 날짜(YYYY-MM-DD, 서울 기준)다.
  storage: "btstango_sg_popup_hide",
};

const storageKey = event.storage;

function seoulToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
}

function shouldShow() {
  if (Date.now() >= Date.parse(event.until)) return false;
  // 오늘 하루 안 보이기를 눌렀으면 오늘 날짜가 저장되어 있어 그날은 감춘다.
  try {
    return window.localStorage.getItem(storageKey) !== seoulToday();
  } catch {
    return true;
  }
}

const subscribe = () => () => {};

export default function EventPopup() {
  const { lang, t } = useI18n();
  // 서버에서는 항상 false, 브라우저에서만 조건을 계산한다(하이드레이션 불일치 방지).
  const eligible = useSyncExternalStore(subscribe, shouldShow, () => false);
  const [closed, setClosed] = useState(false);
  const open = eligible && !closed;

  useEffect(() => {
    if (!open) return;
    function onKey(keyEvent) {
      if (keyEvent.key === "Escape") setClosed(true);
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  function hideToday() {
    try {
      window.localStorage.setItem(storageKey, seoulToday());
    } catch {}
    setClosed(true);
  }

  return (
    // 바깥(어두운 딤드)을 누르면 닫힌다. 카드 안을 누른 것은 stopPropagation 으로 막는다.
    <div className="contact-pop" onClick={() => setClosed(true)}>
      <div
        className="contact-pop-card event-pop-card"
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <button type="button" className="event-pop-x" aria-label={t("close")} onClick={() => setClosed(true)}>
          ×
        </button>
        <img className="event-pop-poster" src={event.poster} alt={photoAlt(event.poster, lang, event.title)} />
        <div className="event-pop-actions">
          <button type="button" onClick={hideToday}>
            {t("popupHideToday")}
          </button>
          <button type="button" onClick={() => setClosed(true)}>
            {t("close")}
          </button>
        </div>
      </div>
    </div>
  );
}
