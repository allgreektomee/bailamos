"use client";

import { Fragment } from "react";
import Link from "next/link";
import { BrandIcon, openOnPhone } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";
import { longDate } from "@/lib/i18n";
import { inmuFacebook, inmuFacebookPhone, inmuShineMessenger } from "@/lib/links";

/** 인무땅이 열리는 오나다(O nada 1). 달력 아래 박스·카드와 같은 주소를 쓴다.
 *  이름은 5개 언어 사전의 `inmuPlace`(ko 오나다 · en·zh·es Onada · ja オナダ)를 그대로 쓴다 —
 *  2026-12-08 지운 님 지시로 화면의 영문 `O nada 1` 표기를 없앴다. */
const ONADA_ADDRESS = "서울 마포구 동교로 193";
const ONADA_LAT = 37.55768;
const ONADA_LNG = 126.92255;
const ONADA_QUERY = encodeURIComponent(`${ONADA_ADDRESS} 오나다`);
/** 12월 인무땅 DJ 라인업 — 날짜별 이름은 언어별 `inmuDjNames` 에서 같은 순서로 읽는다.
 *  홈 소셜 섹션의 라인업(12/9 베카 · 12/16 아녜스 · 12/23 Nathalie Cheng · 12/30 반아)과 같은 값이다. */
const INMU_DJ = { "2026-12-09": 0, "2026-12-16": 1, "2026-12-23": 2, "2026-12-30": 3 };

/** 지도 링크는 사이트의 다른 지도 버튼과 같은 모양(구글맵 · 네이버맵)으로 둔다. */
const ONADA_MAPS = [
  { icon: "google", labelKey: "googleMap", href: `https://www.google.com/maps/search/?api=1&query=${ONADA_QUERY}` },
  { icon: "naver", labelKey: "naverMap", href: `https://map.naver.com/p/search/${ONADA_QUERY}` },
];

const MAP_LANG = { ko: "ko", en: "en", zh: "zh-CN", ja: "ja", es: "es" };

/** 인무땅 전용 상세 페이지. 수업이 아니라 밀롱가라서 CourseDetail 을 쓰지 않고 따로 그린다.
 *  화양연화를 오마주한 딥 레드 × 골드 무드 — 사진·타이포 모두 그 톤 안에서만 움직인다.
 *  dates 는 서버(app/classes/inmudang)에서 lib/calendar.js 의 upcomingMilongas 로 넘긴다. */
export default function InmuDetail({ dates = [] }) {
  const { lang, t } = useI18n();
  const guide = t("inmuGuide") || [];
  const djNames = t("inmuDjNames") || [];
  const placeName = t("inmuPlace");
  /** 안내문 속 `{reserve}` 자리에 문장 크기에 맞춘 작은 인라인 칩을 끼워 넣는다.
   *  01 '자리 잡기' 에서 '테이블 예약은 샤인님 또는 그룹' 처럼 '테이블 예약' 네 글자가 글줄 안에서 바로 눌리게 하려는 것(2026-12-08 지운 님 지시). */
  const withReserveChip = (text) => {
    const parts = String(text || "").split("{reserve}");
    if (parts.length === 1) return text;
    return parts.map((part, i) => (
      <Fragment key={i}>
        {part}
        {i < parts.length - 1 ? (
          <a
            className="inmu-guide-chip"
            href={inmuShineMessenger}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("inmuGuideReserve")}
          </a>
        ) : null}
      </Fragment>
    ));
  };
  /** 테이블 예약 담당 샤인 님께 바로 메시지를 보내는 버튼(2026-12-08 지운 님 지시로 맨앞). */
  const shineLink = (className) => (
    <a className={className} href={inmuShineMessenger} target="_blank" rel="noopener noreferrer">
      <BrandIcon name="messenger" />
      <span>{t("inmuShineCta")}</span>
    </a>
  );
  const fbLink = (className) => (
    <a
      className={className}
      href={inmuFacebook}
      data-phone-href={inmuFacebookPhone}
      target="_blank"
      rel="noreferrer"
      onClick={openOnPhone}
    >
      <BrandIcon name="facebook" />
      <span>{t("inmuFbCta")}</span>
    </a>
  );

  return (
    <article className="inmu-detail">
      <Link href="/" className="back">
        ← {t("backHome")}
      </Link>

      {/* 상단 무드 배너: 영화 스틸과 화양연화 타이포를 나란히 둔다. */}
      <header className="inmu-hero">
        <div className="inmu-hero-shot">
          <img className="inmu-hero-img" src="/images/inmudang/hero-poster.webp" alt={t("inmuPosterAlt")} />
        </div>
        <div className="inmu-hero-body">
          <p className="inmu-hero-kicker">{t("inmuHeroKicker")}</p>
          <h1>{t("inmuName")}</h1>
          <p className="inmu-hero-quote">{t("inmuHeroQuote")}</p>
          <p className="inmu-hero-meta">
            {t("inmuSchedule")}
            <br />
            {placeName} · {t("inmuAddress")}
          </p>
        </div>
      </header>

      {/* 운영 안내: 시간 · 장소 · 주최 · DJ·테이블 예약 */}
      <section className="inmu-facts" aria-label={t("inmuName")}>
        <dl>
          <div className="inmu-row">
            <dt>{t("inmuHours")}</dt>
            <dd>
              <b>{t("inmuSchedule")}</b>
              <span className="inmu-note">{t("inmuScheduleNote")}</span>
            </dd>
          </div>
          <div className="inmu-row">
            <dt>{t("place")}</dt>
            <dd>
              <b>
                {placeName} · {t("inmuAddress")}
              </b>
              <span className="inmu-map-links">
                {ONADA_MAPS.map((item) => (
                  <a key={item.labelKey} href={item.href} target="_blank" rel="noreferrer">
                    <BrandIcon name={item.icon} />
                    {t(item.labelKey)}
                  </a>
                ))}
              </span>
            </dd>
          </div>
          <div className="inmu-row">
            <dt>{t("inmuHostLabel")}</dt>
            <dd>{t("inmuHost")}</dd>
          </div>
          {/* 2026-12-08 지운 님 지시 — DJ 라인업은 아래 '다음 인무땅' 날짜 박스로 옮겼다.
              이 줄은 테이블 예약 설명 한 줄과 두 버튼(샤인 님 메신저 → 페이스북 그룹)만 둔다. */}
          <div className="inmu-row">
            <dt>{t("inmuDjTitle")}</dt>
            <dd>
              <span className="inmu-book-note">{t("inmuDjText")}</span>
              <div className="inmu-fb-row inmu-fb-row-inline">
                {shineLink("inmu-fb inmu-fb-inline inmu-fb-primary")}
                {fbLink("inmu-fb inmu-fb-inline")}
              </div>
            </dd>
          </div>
          {/* 2026-12-08 지운 님 지시 — DJ·테이블 예약 바로 아래 '인무땅 둘러보기' 줄.
              사진·영상 갤러리(/classes/inmudang/gallery)로 가는 버튼만 둔다. */}
          <div className="inmu-row">
            <dt>{t("inmuBoardTitle")}</dt>
            <dd>
              <Link className="inmu-fb inmu-fb-inline inmu-board-link" href="/classes/inmudang/gallery">
                <svg className="brand-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2L9 4h6l1.5 2h2A2.5 2.5 0 0 1 21 8.5v8A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-8Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle cx="12" cy="12.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span>{t("inmuBoardCta")}</span>
              </Link>
            </dd>
          </div>
        </dl>
      </section>

      {/* 다음 인무땅 — 달력 데이터에서 그대로 가져오므로 달을 옮겨도 따라간다. */}
      {dates.length ? (
        <section className="inmu-next">
          <div className="inmu-sec-head">
            <span>Next</span>
            <h2>{t("inmuNextTitle")}</h2>
          </div>
          <ul className="inmu-dates">
            {dates.map((item) => {
              const dj = INMU_DJ[item.date] != null ? djNames[INMU_DJ[item.date]] : "";
              return (
                <li key={item.date} className={item.party ? "inmu-date-featured" : undefined}>
                  <b>{longDate(lang, item.date)}</b>
                  <span className="inmu-date-time">20:00–00:00</span>
                  {dj ? <span className="inmu-date-dj">DJ {dj}</span> : null}
                  {item.party ? <span className="inmu-party">{t("inmuPartyTag")}</span> : null}
                </li>
              );
            })}
          </ul>
          <p className="inmu-cal-link">
            <Link href="/#week">{t("inmuCalLink")} ›</Link>
          </p>
        </section>
      ) : null}

      {/* 처음 오시는 분을 위한 안내 — 페북 그룹의 따뜻한 톤 그대로. */}
      <section className="inmu-guide">
        <div className="inmu-sec-head">
          <span>Milonga guide</span>
          <h2>{t("inmuGuideTitle")}</h2>
        </div>
        <p className="inmu-guide-lead">{t("inmuGuideLead")}</p>
        <div className="inmu-guide-body">
          <ol className="inmu-steps">
            {guide.map((item) => (
              <li key={item.t}>
                <b>{item.t}</b>
                <p>{withReserveChip(item.d)}</p>
              </li>
            ))}
          </ol>
          <figure className="inmu-figure">
            <img src="/images/inmudang/noodle-portrait.webp" alt="" loading="lazy" />
          </figure>
        </div>
        <p className="inmu-guide-note">{t("inmuGuideNote")}</p>
      </section>

      {/* 오시는 길 */}
      <section className="inmu-place">
        <div className="inmu-sec-head">
          <span>Map</span>
          <h2>{t("directions")}</h2>
        </div>
        <p className="inmu-place-name">
          <b>{placeName}</b> · {t("inmuAddress")}
        </p>
        <span className="inmu-map-links">
          {ONADA_MAPS.map((item) => (
            <a key={item.labelKey} href={item.href} target="_blank" rel="noreferrer">
              <BrandIcon name={item.icon} />
              {t(item.labelKey)}
            </a>
          ))}
        </span>
        <div className="inmu-map">
          <iframe
            src={`https://maps.google.com/maps?q=${ONADA_LAT},${ONADA_LNG}&z=17&hl=${MAP_LANG[lang] || "ko"}&output=embed`}
            title={t("directions")}
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>

      {/* 마무리: 포스터 한 장과 페이스북 그룹 버튼 */}
      <section className="inmu-cta">
        <img src="/images/inmudang/poster-square.webp" alt={t("inmuPosterAlt")} loading="lazy" />
        <div className="inmu-cta-body">
          <b>{t("inmuCtaTitle")}</b>
          <p>{t("inmuCtaText")}</p>
          <div className="inmu-fb-row">
            {shineLink("inmu-fb inmu-fb-primary")}
            {fbLink("inmu-fb")}
          </div>
        </div>
      </section>
    </article>
  );
}
