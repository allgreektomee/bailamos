"use client";

import { Fragment } from "react";
import Link from "next/link";
import { BrandIcon, openOnPhone } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";
import { longDate } from "@/lib/i18n";
import { photoAlt } from "@/lib/photoAlts";
import { inmuFacebook, inmuFacebookPhone, inmuShineMessenger } from "@/lib/links";

/** 인무땅이 열리는 오나다(O nada 1). 달력 아래 박스·카드와 같은 주소를 쓴다.
 *  이름은 5개 언어 사전의 `inmuPlace`(ko 오나다 · en·zh·es Onada · ja オナダ)를 그대로 쓴다 —
 *  2026-12-08 지운 님 지시로 화면의 영문 `O nada 1` 표기를 없앴다. */
const ONADA_ADDRESS = "서울 마포구 동교로 193";
const ONADA_LAT = 37.55768;
const ONADA_LNG = 126.92255;
const ONADA_QUERY = encodeURIComponent(`${ONADA_ADDRESS} 오나다`);
/** 인무땅 DJ 일정 — 2026-12-21 지운 님 지시로 받은 일정 전체를 넣어 둔다.
 *  '다음 인무땅'은 달력에서 오늘 이후 4주를 가져오므로, 주가 넘어가면 지난 날짜는
 *  자동으로 빠지고 다음 DJ가 채워진다. 첫째 주 수요일은 쉰다.
 *  12/23 Nathalie Cheng · 12/30 반아(1시 연장) · 1/13 곤즈 · 1/20 범이 · 1/27 하군 ·
 *  2/10 유 · 2/17 낙 · 2/24 민 · 3/10 프 · 3/17 디 · 3/24 베 · 3/31 반.
 *  이름은 언어별 `inmuDjNames` 에 있는 12월 네 명은 그쪽 표기를 쓰고,
 *  그 뒤 일정은 아래 원문 표기를 그대로 쓴다. */
const INMU_DJ = {
  "2026-12-09": 0,
  "2026-12-16": 1,
  "2026-12-23": 2,
  "2026-12-30": 3,
  "2027-01-13": 4,
  "2027-01-20": 5,
  "2027-01-27": 6,
  "2027-02-10": 7,
  "2027-02-17": 8,
  "2027-02-24": 9,
  "2027-03-10": 10,
  "2027-03-17": 11,
  "2027-03-24": 12,
  "2027-03-31": 13,
};
const INMU_DJ_NAMES = [
  "베카",
  "아녜스",
  "Nathalie Cheng",
  "반아",
  "곤즈",
  "범이",
  "하군",
  "유",
  "낙",
  "민",
  "프",
  "디",
  "베",
  "반",
];

/** 지도 링크는 사이트의 다른 지도 버튼과 같은 모양(구글맵 · 카카오맵 · 네이버맵)으로 둔다.
 *  오나다는 카카오 장소 ID 를 쓰지 않고 좌표 링크로 연다(2026-12-09). */
const ONADA_MAPS = [
  { icon: "google", labelKey: "googleMap", href: `https://www.google.com/maps/search/?api=1&query=${ONADA_QUERY}` },
  {
    icon: "kakao",
    labelKey: "kakaoMap",
    href: `https://map.kakao.com/link/map/${encodeURIComponent("오나다")},${ONADA_LAT},${ONADA_LNG}`,
  },
  {
    icon: "naver",
    labelKey: "naverMap",
    href: `https://map.naver.com/p/search/${ONADA_QUERY}`,
  },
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
                {/* 2026-12-08 지운 님 선택 — 카메라 아이콘이 어색하다고 하셔서 오나다 밤 분위기의
                    붉은 홍등으로 바꿨다(딥 레드 몸통 · 금빛 갓 · 살대). 18px 에서도 등불로 읽히도록
                    몸통을 크게, 매다는 줄·술은 짧게 두었다. */}
                <svg className="brand-icon inmu-lantern" viewBox="0 0 24 24" aria-hidden="true">
                  <defs>
                    <linearGradient id="inmuLanternBody" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#d4402f" />
                      <stop offset=".45" stopColor="#b4231f" />
                      <stop offset="1" stopColor="#8a0f15" />
                    </linearGradient>
                  </defs>
                  <path d="M12 2.3v1.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  <rect x="7.4" y="3.5" width="9.2" height="1.7" rx=".7" fill="#d9b46c" />
                  <path
                    d="M12 5.5c4.8 0 8.6 2.9 8.6 6.7s-3.8 6.7-8.6 6.7-8.6-2.9-8.6-6.7S7.2 5.5 12 5.5Z"
                    fill="url(#inmuLanternBody)"
                    stroke="currentColor"
                    strokeWidth=".75"
                  />
                  <path
                    d="M9 7.2c-1 1.4-1.6 3.1-1.6 5s.6 3.6 1.6 5M15 7.2c1 1.4 1.6 3.1 1.6 5s-.6 3.6-1.6 5"
                    fill="none"
                    stroke="#f0c98d"
                    strokeWidth=".7"
                    opacity=".62"
                  />
                  <path d="M12 5.5v13.4" fill="none" stroke="#f0c98d" strokeWidth=".65" opacity=".45" />
                  <rect x="7.4" y="18.7" width="9.2" height="1.7" rx=".7" fill="#d9b46c" />
                  <path d="M12 20.4v1.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <span>{t("inmuBoardCta")}</span>
              </Link>
            </dd>
          </div>
        </dl>
      </section>

      <figure className="inmu-feature-poster" id="silver-star">
        <img
          src="/images/inmudang/silver-star-2026-12.jpg"
          alt={photoAlt("/images/inmudang/silver-star-2026-12.jpg", lang)}
          width={1554}
          height={2048}
          loading="lazy"
        />
      </figure>

      {/* 다음 인무땅 — 달력 데이터에서 그대로 가져오므로 달을 옮겨도 따라간다. */}
      {dates.length ? (
        <section className="inmu-next">
          <div className="inmu-sec-head">
            <span>Next</span>
            <h2>{t("inmuNextTitle")}</h2>
          </div>
          <ul className="inmu-dates">
            {dates.map((item) => {
              const dj = INMU_DJ[item.date] != null ? djNames[INMU_DJ[item.date]] || INMU_DJ_NAMES[INMU_DJ[item.date]] : "";
              return (
                <li key={item.date} className={item.party ? "inmu-date-featured" : undefined}>
                  <b>{longDate(lang, item.date)}</b>
                  <span className="inmu-date-time">{(item.time || "20:00–24:00").replace(/24:00$/, "00:00")}</span>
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
            <img src="/images/inmudang/noodle-portrait.webp" alt={photoAlt("/images/inmudang/noodle-portrait.webp", lang)} loading="lazy" />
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

      {/* 마무리: 인무땅 단체 사진과 예약·페이스북 버튼 */}
      <section className="inmu-cta" id="inmudang-group-photo">
        <img
          src="/images/inmudang/o-nada-group-four.webp"
          alt={photoAlt("/images/inmudang/o-nada-group-four.webp", lang)}
          width={1440}
          height={1080}
          loading="lazy"
        />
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
