"use client";

import { BrandIcon } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";
import { studioNaverMap } from "@/lib/links";

/** 대문 '찾아오는 길'의 지도 카드(2026-12-09 지운 님 지시 — 네이버 지도 카드 + 지도 버튼 3개).
 *
 *  네이버 지도는 iframe 임베드가 X-Frame-Options 로 막히고 JS SDK 는 도메인 키가 필요해
 *  라이브에서 빈 박스가 되기 쉽다. 그래서 여기서는 OpenStreetMap 타일로 미리 구워 둔
 *  정적 지도(public/images/map)를 깔고, 그 위에 지운 님 스튜디오 핀과 홍대입구역 출구
 *  표시를 얹었다. 카드를 누르면 네이버 지도(studioNaverMap)에서 그 장소가 열린다.
 *
 *  타일 좌표에서 계산한 마커 위치(퍼센트)는 아래 CSS 변수(--studio-x 등)에 있다.
 *  지도 그림을 다시 구우면 scripts/map-card-tiles.py 를 돌려 나온 값을 함께 고친다. */
export default function NaverMapCard() {
  const { t } = useI18n();

  return (
    <a
      className="nmap-card"
      href={studioNaverMap}
      target="_blank"
      rel="noreferrer"
      aria-label={`${t("studioShort")} · ${t("mapOpen")}`}
    >
      <div className="nmap-canvas">
        <picture>
          <source media="(max-width: 640px)" srcSet="/images/map/studio-nearby-m@2x.webp" />
          <img
            className="nmap-img"
            src="/images/map/studio-nearby@2x.webp"
            alt={t("mapAlt")}
            loading="lazy"
          />
        </picture>
        <span className="nmap-brand">
          <BrandIcon name="naver" />
          {t("mapNaver")}
        </span>
        <span className="nmap-pin" aria-hidden="true">
          <svg viewBox="0 0 28 36" width="28" height="36">
            <path
              d="M14 1.5C7.6 1.5 2.4 6.7 2.4 13.1c0 8.7 11.6 21.3 11.6 21.3s11.6-12.6 11.6-21.3C25.6 6.7 20.4 1.5 14 1.5z"
              fill="#03C75A"
              stroke="#ffffff"
              strokeWidth="2.4"
            />
            <circle cx="14" cy="13.1" r="4.3" fill="#ffffff" />
          </svg>
        </span>
        <span className="nmap-pin-label">{t("studioShort")}</span>
        <span className="nmap-exit" aria-hidden="true">
          <span className="nmap-exit-pill">{t("mapExit")}</span>
          <span className="nmap-exit-dot">2</span>
        </span>
        <span className="nmap-credit">© OpenStreetMap</span>
      </div>
      <div className="nmap-foot">
        <span className="nmap-text">
          <strong>{t("studioShort")}</strong>
          <span className="nmap-meta">
            {t("studioAddress")} · {t("mapWalk")}
          </span>
        </span>
        <span className="nmap-go">{t("mapOpen")} ›</span>
      </div>
    </a>
  );
}
