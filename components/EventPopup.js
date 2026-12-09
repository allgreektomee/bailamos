"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/components/Language";
import { photoAlt } from "@/lib/photoAlts";

/** 홈에 처음 들어오면 뜨는 행사 팝업. 행사가 바뀌면 이 배열만 고친다.
 *  여러 행사가 같은 기간에 겹치면 `‹ 1 / 2 ›` 로 넘겨 볼 수 있고,
 *  '오늘 하루 안 보이기'를 누르면 그 포스터만 오늘 감추고 다음 행사를 보여 준다.
 *  2026-12-09 지운 님 지시로 새해 LOCA 공연 포스터를 추가하고, 싱가포르는 그대로 두었다. */
const events = [
  {
    id: "loca-2027",
    // 대문 진입 시 가장 먼저 보이는 포스터. 두 장(엘 또리또 & 엘리 / 마르코 & 에이미)을 위아래로 붙였다.
    poster: "/images/loca-2027.webp",
    title: "Goodbye 2026 · Welcome 2027 with LOCA",
    // 이 시각(서울)이 지나면 팝업을 더 이상 띄우지 않는다. 2027/1/1이 끝나는 순간까지.
    until: "2027-01-02T00:00:00+09:00",
    // '오늘 하루 안 보이기'로 저장하는 키·값. 값은 오늘 날짜(YYYY-MM-DD, 서울 기준)다.
    storage: "btstango_loca2027_popup_hide",
    // 포스터와 카드 바탕색. 포스터 비율이 화면보다 길어 여백이 생길 때 이 색으로 채운다.
    bg: "#0b0806",
  },
  {
    id: "singapore-2026-12",
    poster: "/images/singapore-2026-12.webp",
    title: "Christmas Milonga · Singapore Tango Weekend (11–13 Dec 2026)",
    // 12/13이 끝나는 순간(12/14 00:00)까지 보인다.
    until: "2026-12-14T00:00:00+09:00",
    storage: "btstango_sg_popup_hide",
    bg: "#10231c",
  },
];

function seoulToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
}

function isEligible(event) {
  if (Date.now() >= Date.parse(event.until)) return false;
  // 오늘 하루 안 보이기를 눌렀으면 오늘 날짜가 저장되어 있어 그날은 감춘다.
  try {
    return window.localStorage.getItem(event.storage) !== seoulToday();
  } catch {
    return true;
  }
}

// 지금 보여 줄 행사 id 목록. 문자열로 돌려야 useSyncExternalStore 가 같은 값으로 알아본다.
function eligibleIds() {
  return events
    .filter(isEligible)
    .map((event) => event.id)
    .join(",");
}

const subscribe = () => () => {};

export default function EventPopup() {
  const { lang, t } = useI18n();
  // 서버에서는 항상 빈 값, 브라우저에서만 조건을 계산한다(하이드레이션 불일치 방지).
  const ids = useSyncExternalStore(subscribe, eligibleIds, () => "");
  const list = useMemo(
    () =>
      ids
        ? ids
            .split(",")
            .map((id) => events.find((event) => event.id === id))
            .filter(Boolean)
        : [],
    [ids],
  );
  const [closed, setClosed] = useState(false);
  const [pos, setPos] = useState(0);
  const open = list.length > 0 && !closed;
  const index = Math.min(pos, Math.max(list.length - 1, 0));
  const event = list[index];

  useEffect(() => {
    if (!open) return;
    function onKey(keyEvent) {
      if (keyEvent.key === "Escape") setClosed(true);
      if (list.length < 2) return;
      if (keyEvent.key === "ArrowLeft") setPos((p) => (p + list.length - 1) % list.length);
      if (keyEvent.key === "ArrowRight") setPos((p) => (p + 1) % list.length);
    }
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, list.length]);

  if (!open) return null;

  // 이 포스터만 오늘 감춘다. 뒤에 볼 행사가 있으면 그것을 보여 주고, 없으면 팝업을 닫는다.
  function hideToday() {
    try {
      window.localStorage.setItem(event.storage, seoulToday());
    } catch {}
    if (index < list.length - 1) setPos(index);
    else setClosed(true);
  }

  function step(direction) {
    setPos((p) => (p + direction + list.length) % list.length);
  }

  return (
    // 바깥(어두운 딤드)을 누르면 닫힌다. 카드 안을 누른 것은 stopPropagation 으로 막는다.
    <div className="contact-pop" onClick={() => setClosed(true)}>
      <div
        className="contact-pop-card event-pop-card"
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        style={{ background: event.bg }}
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        <button type="button" className="event-pop-x" aria-label={t("close")} onClick={() => setClosed(true)}>
          ×
        </button>
        <img
          className="event-pop-poster"
          style={{ background: event.bg }}
          src={event.poster}
          alt={photoAlt(event.poster, lang, event.title)}
        />
        {/* 행사가 둘 이상 겹칠 때만 보이는 전환 줄 */}
        {list.length > 1 && (
          <div className="event-pop-pager">
            <button type="button" aria-label={t("popupPrev")} onClick={() => step(-1)}>
              ‹
            </button>
            <span aria-live="polite">
              {index + 1} / {list.length}
            </span>
            <button type="button" aria-label={t("popupNext")} onClick={() => step(1)}>
              ›
            </button>
          </div>
        )}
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
