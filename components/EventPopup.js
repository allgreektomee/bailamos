"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/components/Language";
import { photoAlt } from "@/lib/photoAlts";

/** 홈에 처음 들어오면 뜨는 행사 팝업. 행사가 바뀌면 이 배열만 고친다.
 *  기간이 겹치는 행사는 한 장씩 넘기지 않고 처음부터 나란히(모바일은 위아래로) 함께 보여 준다.
 *  '오늘 하루 안 보이기'를 누르면 그 포스터만 오늘 감추고 나머지는 그대로 둔다.
 *  2026-12-09 지운 님 지시: 새해 LOCA 공연 포스터를 싱가포르와 함께 두 장 동시에 띄우고,
 *  LOCA 카드에 날짜·장소와 페이스북 안내 게시물 링크를 붙였다.
 *  2026-12-16 지운 님 지시: Una vez más, contigo, en O nada 포스터를 기존 팝업 아래에 겹치지 않게 추가. */
const events = [
  {
    id: "loca-2027",
    // 대문 진입 시 가장 먼저 보이는 포스터. 두 장(엘 또리또 & 엘리 / 마르코 & 에이미)을 위아래로 붙였다.
    poster: "/images/loca-2027.webp",
    title: "Goodbye 2026 · Welcome 2027 with LOCA",
    // 이 시각(서울)이 지나면 팝업을 더 이상 띄우지 않는다. 공연이 끝나는 12/26 밤까지.
    until: "2026-12-27T00:00:00+09:00",
    // '오늘 하루 안 보이기'로 저장하는 키·값. 값은 오늘 날짜(YYYY-MM-DD, 서울 기준)다.
    storage: "btstango_loca2027_popup_hide",
    // 포스터와 카드 바탕색. 포스터 비율이 화면보다 길어 여백이 생길 때 이 색으로 채운다.
    bg: "#0b0806",
    // 포스터 아래 날짜·장소 한 줄과, 더 자세한 안내(페이스북 게시물)로 가는 링크. 없는 행사는 비워 둔다.
    info: {
      ko: "2026년 12월 26일(토) 밤 · 로까 (Tango Club Ocho)",
      en: "Sat, 26 Dec 2026, night · Milonga Roca (Tango Club Ocho)",
      zh: "2026年12月26日(周六) 晚上 · 米隆加 Roca (Tango Club Ocho)",
      ja: "2026年12月26日(土) 夜 · ミロンガ・ロカ (Tango Club Ocho)",
      es: "Sábado 26 de diciembre de 2026, por la noche · Milonga Roca (Tango Club Ocho)",
    },
    link: "https://www.facebook.com/share/p/1DN8c7xbCH/",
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
  {
    id: "una-vez-mas-onada-2026",
    // snapshot push가 바이너리를 못 올려 JPEG를 base64로 품은 SVG로 둔다.
    poster: "/images/una-vez-mas-onada-2026.svg",
    title: "Una vez más, contigo, en O nada · Taeyang & Elly",
    // 행사가 12/31 새벽 1시에 끝나므로 그 뒤인 12/31 새벽 2시까지 보인다.
    until: "2026-12-31T02:00:00+09:00",
    storage: "btstango_una_vez_mas_onada_popup_hide",
    bg: "#4a1028",
    info: {
      ko: "2026년 12월 30일(수) 밤 8시–새벽 1시 · Tango O nada · Taeyang & Elly",
      en: "Wed, 30 Dec 2026, 8pm–1am · Tango O nada · Taeyang & Elly",
      zh: "2026年12月30日(周三) 晚上8点–凌晨1点 · Tango O nada · Taeyang & Elly",
      ja: "2026年12月30日(水) 20:00–25:00 · Tango O nada · Taeyang & Elly",
      es: "Miércoles 30 de diciembre de 2026, 20:00–1:00 · Tango O nada · Taeyang & Elly",
    },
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
  // '오늘 하루 안 보이기'를 누른 행사는 저장소를 다시 읽지 않고 바로 목록에서 뺀다.
  const [hidden, setHidden] = useState([]);
  const list = useMemo(
    () =>
      ids
        ? ids
            .split(",")
            .map((id) => events.find((event) => event.id === id))
            .filter((event) => event && !hidden.includes(event.id))
        : [],
    [ids, hidden],
  );
  const [closed, setClosed] = useState(false);
  const open = list.length > 0 && !closed;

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

  // 이 포스터만 오늘 감춘다. 남은 행사는 그대로 보이고, 마지막 한 장까지 감추면 팝업이 닫힌다.
  function hideToday(event) {
    try {
      window.localStorage.setItem(event.storage, seoulToday());
    } catch {}
    setHidden((prev) => (prev.includes(event.id) ? prev : [...prev, event.id]));
  }

  return (
    // 바깥(어두운 딤드)을 누르면 닫힌다. 카드와 카드 사이 여백을 눌러도 닫히지 않게 안쪽에서 막는다.
    <div className="contact-pop" onClick={() => setClosed(true)}>
      <div
        className={`event-pop-stack${list.length > 1 ? " multi" : ""}`}
        onClick={(clickEvent) => clickEvent.stopPropagation()}
      >
        {list.map((event) => (
          <div
            key={event.id}
            className="contact-pop-card event-pop-card"
            role="dialog"
            aria-modal="true"
            aria-label={event.title}
            style={{ background: event.bg }}
          >
            <button
              type="button"
              className="event-pop-x"
              aria-label={t("close")}
              onClick={() => setClosed(true)}
            >
              ×
            </button>
            <img
              className="event-pop-poster"
              style={{ background: event.bg }}
              src={event.poster}
              alt={photoAlt(event.poster, lang, event.title)}
            />
            {/* 날짜·장소와 '자세히 보기'는 안내 문구가 있는 행사에만 붙는다. */}
            {event.info && (
              <p className="event-pop-line">
                <span>{event.info[lang] || event.info.ko}</span>
                {event.link && (
                  <a href={event.link} target="_blank" rel="noopener noreferrer">
                    {t("popupMore")}
                    <span aria-hidden="true"> ↗</span>
                  </a>
                )}
              </p>
            )}
            <div className="event-pop-actions">
              <button type="button" onClick={() => hideToday(event)} aria-label={`${event.title} ${t("popupHideToday")}`}>
                {t("popupHideToday")}
              </button>
              {/* '닫기'는 팝업 전체를 닫는다(두 장이 떠 있어도 함께 닫힌다). */}
              <button type="button" onClick={() => setClosed(true)}>
                {t("close")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
