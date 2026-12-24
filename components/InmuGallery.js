"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BrandIcon } from "@/components/ContactLinks";
import { useI18n } from "@/components/Language";
import { galleryCounts, galleryDateLabel, galleryEntries } from "@/lib/inmudangGallery";
import { inmuShineMessenger } from "@/lib/links";

/** 인무땅의 밤(/classes/inmudang/gallery). 상세 페이지와 같은 딥 레드 × 골드 무드.
 *  날짜 하나가 카드 하나다 — 그날 영상과 사진을 한 묶음으로 보여 준다.
 *  위쪽 날짜 칩으로 하루만 골라 보거나, '전체'로 최신순 타임라인을 훑는다.
 *  2026-12-08 지운 님 지시로 '영상 섹션 + 사진 섹션' 분리 구조에서 날짜별 아카이브로 개편. */
export default function InmuGallery() {
  const { t, lang } = useI18n();
  /** 날짜 필터 — "all" 이면 전부, 아니면 그 날짜 id 하나. */
  const [day, setDay] = useState("all");
  /** 라이트박스 — 연 묶음(photos)과 그 안의 번호를 함께 들고 넘긴다. */
  const [box, setBox] = useState(null);

  const entries = useMemo(
    () => galleryEntries.filter((entry) => entry.videos?.length || entry.photos?.length),
    [],
  );
  const shown = day === "all" ? entries : entries.filter((entry) => entry.id === day);
  const lightboxOpen = Boolean(box);

  const step = (delta) => {
    setBox((current) => {
      if (!current) return current;
      const next = (current.index + delta + current.photos.length) % current.photos.length;
      return { ...current, index: next };
    });
  };

  /* 열려 있을 때만: Esc 로 닫고, ←/→ 로 넘기고, 뒤 화면은 스크롤을 잠근다. */
  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setBox(null);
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

      {entries.length ? (
        <>
          <nav className="inmu-day-chips" aria-label={t("inmuGalleryDateFilter")}>
            <button
              type="button"
              aria-pressed={day === "all"}
              className={day === "all" ? "is-on" : undefined}
              onClick={() => setDay("all")}
            >
              {t("inmuGalleryAllDates")}
            </button>
            {entries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={day === entry.id}
                className={day === entry.id ? "is-on" : undefined}
                onClick={() => setDay(entry.id)}
              >
                {galleryDateLabel(lang, entry.date)}
              </button>
            ))}
          </nav>

          <div className="inmu-days">
            {shown.map((entry) => {
              const when = galleryDateLabel(lang, entry.date);
              return (
                <section key={entry.id} id={entry.id} className="inmu-day">
                  <header className="inmu-day-head">
                    <div>
                      <p className="inmu-day-date">{when}</p>
                      <h2>{entry.title?.[lang] || entry.title?.ko}</h2>
                    </div>
                    <p className="inmu-day-count">{galleryCounts(entry, t)}</p>
                  </header>

                  <div
                    className={`inmu-day-body${
                      entry.videos?.length && !entry.photos?.length
                        ? " is-video-only"
                        : entry.videos?.length
                          ? ""
                          : " is-photos-only"
                    }`}
                  >
                    {entry.videos?.length ? (
                      <div className="inmu-day-video">
                        {entry.videos.map((item) => (
                          <figure key={item.id} className="inmu-video-card">
                            <div className={`inmu-video-frame${item.src ? " is-wide" : ""}`}>
                              {item.src ? (
                                <video
                                  src={item.src}
                                  poster={item.poster}
                                  controls
                                  playsInline
                                  preload="metadata"
                                  aria-label={entry.title?.[lang] || t("inmuGalleryTitle")}
                                />
                              ) : (
                                <iframe
                                  src={`https://www.youtube.com/embed/${item.youtube}`}
                                  title={entry.title?.[lang] || t("inmuGalleryTitle")}
                                  loading="lazy"
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                  referrerPolicy="strict-origin-when-cross-origin"
                                  allowFullScreen
                                />
                              )}
                            </div>
                          </figure>
                        ))}
                      </div>
                    ) : null}

                    {entry.photos?.length ? (
                      <ul className="inmu-photo-grid">
                        {entry.photos.map((item, i) => (
                          <li key={item.id}>
                            <button
                              type="button"
                              className="inmu-photo"
                              onClick={() => setBox({ photos: entry.photos, when, index: i })}
                              aria-label={t("inmuGalleryPhotoAlt")(when, i + 1)}
                            >
                              <img
                                src={item.src}
                                alt={t("inmuGalleryPhotoAlt")(when, i + 1)}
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
                    ) : null}
                  </div>

                  {entry.videos?.length ? (
                    <div className="inmu-day-meta">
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
                  ) : null}
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <p className="inmu-gallery-empty">{t("inmuGalleryEmpty")}</p>
      )}

      {/* 아래로 내려온 사람의 다음 동작: 안내로 돌아가거나 바로 예약.
          날짜를 하나 고른 채로도 이 자리는 그대로다. */}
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

      {box ? (
        <div
          className="inmu-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t("inmuGalleryPhotosTitle")}
          onClick={() => setBox(null)}
        >
          <button
            type="button"
            className="inmu-lightbox-close"
            onClick={() => setBox(null)}
            aria-label={t("inmuGalleryClose")}
          >
            ×
          </button>
          <figure onClick={(event) => event.stopPropagation()}>
            <img
              src={box.photos[box.index].src}
              alt={t("inmuGalleryPhotoAlt")(box.when, box.index + 1)}
              width={box.photos[box.index].width}
              height={box.photos[box.index].height}
            />
            <figcaption>
              <span>{box.when}</span>
              <button type="button" onClick={() => step(-1)} aria-label={t("inmuGalleryPrev")}>
                ‹
              </button>
              <span>
                {box.index + 1} / {box.photos.length}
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

