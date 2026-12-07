"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";
import { galleryPhotos, galleryVideos } from "@/lib/inmudangGallery";
import { inmuShineMessenger } from "@/lib/links";

/** 필터 탭 — 항목이 늘어나도 이 세 갈래는 그대로다. */
const TABS = [
  { id: "all", key: "inmuGalleryTabAll" },
  { id: "photo", key: "inmuGalleryTabPhoto" },
  { id: "video", key: "inmuGalleryTabVideo" },
];

/** 인무땅 둘러보기(/classes/inmudang/gallery). 상세 페이지와 같은 딥 레드 × 골드 무드.
 *  사진·영상은 lib/inmudangGallery.js 의 배열만 늘리면 필터·그리드·라이트박스가 따라온다.
 *  2026-12-08 지운 님 지시로 신설 — 인무땅 상세 정보표의 '인무땅 둘러보기' 행에서 들어온다. */
export default function InmuGallery() {
  const { t } = useI18n();
  const [tab, setTab] = useState("all");
  /** 라이트박스에 크게 띄운 사진의 번호. -1 이면 닫힌 상태. */
  const [openIndex, setOpenIndex] = useState(-1);
  const lightboxOpen = openIndex >= 0 && galleryPhotos[openIndex];

  const showPhotos = tab === "all" || tab === "photo";
  const showVideos = (tab === "all" || tab === "video") && galleryVideos.length > 0;

  const step = (delta) => {
    setOpenIndex((i) => (i + delta + galleryPhotos.length) % galleryPhotos.length);
  };

  /* 열려 있을 때만: Esc 로 닫고, ←/→ 로 넘기고, 뒤 화면은 스크롤을 잠근다. */
  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpenIndex(-1);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen]);

  return (
    <article className="inmu-detail inmu-gallery-page">
      <Link href="/classes/inmudang" className="back">
        ← {t("inmuGalleryBack")}
      </Link>

      <header className="inmu-gallery-head">
        <p className="inmu-gallery-kicker">Milonga gallery</p>
        <h1>{t("inmuGalleryTitle")}</h1>
        <p className="inmu-gallery-lead">{t("inmuGalleryLead")}</p>
      </header>

      <div className="inmu-gallery-tabs" role="tablist" aria-label={t("inmuBoardTitle")}>
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? "is-on" : undefined}
            onClick={() => setTab(item.id)}
          >
            {t(item.key)}
          </button>
        ))}
      </div>

      {showVideos ? (
        <section className="inmu-gallery-videos">
          <div className="inmu-sec-head">
            <span>Video</span>
            <h2>{t("inmuGalleryVideoTitle")}</h2>
          </div>
          <div className="inmu-video-block">
            <div className="inmu-video-grid">
              {galleryVideos.map((item) => (
                <figure key={item.id} className="inmu-video-card">
                  <div className="inmu-video-frame">
                    <iframe
                      src={`https://www.youtube.com/embed/${item.youtube}`}
                      title={t("inmuGalleryVideoTitle")}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                </figure>
              ))}
            </div>
            <div className="inmu-video-aside">
              <p className="inmu-gallery-desc">{t("inmuGalleryVideoDesc")}</p>
              <dl className="inmu-video-meta">
                <div>
                  <dt>{t("inmuHours")}</dt>
                  <dd>{t("inmuSchedule")}</dd>
                </div>
                <div>
                  <dt>{t("place")}</dt>
                  <dd>
                    {t("inmuPlace")} · {t("inmuAddress")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {showPhotos ? (
        <section className="inmu-gallery-photos">
          <div className="inmu-sec-head">
            <span>Photos</span>
            <h2>{t("inmuGalleryPhotosTitle")}</h2>
          </div>
          {galleryPhotos.length ? (
            <ul className="inmu-photo-grid">
              {galleryPhotos.map((item, i) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="inmu-photo"
                    onClick={() => setOpenIndex(i)}
                    aria-label={t("inmuGalleryPhotoAlt")(i + 1)}
                  >
                    <img
                      src={item.src}
                      alt={t("inmuGalleryPhotoAlt")(i + 1)}
                      width={item.width}
                      height={item.height}
                      loading="lazy"
                    />
                    <span className="inmu-photo-zoom" aria-hidden="true">
                      +
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="inmu-gallery-empty">{t("inmuGalleryEmpty")}</p>
          )}
        </section>
      ) : null}

      {/* 아래로 내려온 사람의 다음 동작: 안내로 돌아가거나 바로 예약. */}
      <section className="inmu-gallery-cta">
        <Link className="inmu-fb inmu-fb-inline" href="/classes/inmudang">
          {t("inmuGalleryCtaBack")}
        </Link>
        <a
          className="inmu-fb inmu-fb-inline inmu-fb-primary"
          href={inmuShineMessenger}
          target="_blank"
          rel="noopener noreferrer"
        >
          <BrandIcon name="messenger" />
          <span>{t("inmuShineCta")}</span>
        </a>
      </section>

      {lightboxOpen ? (
        <div
          className="inmu-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("inmuGalleryPhotosTitle")}
          onClick={() => setOpenIndex(-1)}
        >
          <button
            type="button"
            className="inmu-lightbox-close"
            onClick={() => setOpenIndex(-1)}
            aria-label={t("inmuGalleryClose")}
          >
            ×
          </button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img
              src={galleryPhotos[openIndex].src}
              alt={t("inmuGalleryPhotoAlt")(openIndex + 1)}
              width={galleryPhotos[openIndex].width}
              height={galleryPhotos[openIndex].height}
            />
            <figcaption>
              <button type="button" onClick={() => step(-1)} aria-label={t("inmuGalleryPrev")}>
                ‹
              </button>
              <span>
                {openIndex + 1} / {galleryPhotos.length}
              </span>
              <button type="button" onClick={() => step(1)} aria-label={t("inmuGalleryNext")}>
                ›
              </button>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </article>
  );
}
