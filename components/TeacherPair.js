"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/components/Language";
import { glossLine, localizeTeacher, teacherName } from "@/lib/i18n";
import { photoAlt } from "@/lib/photoAlts";
import { BrandIcon } from "@/components/ContactLinks";

function Block({ title, items }) {
  if (!items?.length) return null;
  return (
    <section className="profile-block">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function TeacherPair({ teachers, performances }) {
  const { lang, t } = useI18n();
  const [openId, setOpenId] = useState(null);
  const bodyRef = useRef(null);
  const ordered = ["elly", "jiwoon"].map((id) => teachers.find((teacher) => teacher.id === id)).filter(Boolean);

  useEffect(() => {
    if (!openId || !bodyRef.current) return;
    bodyRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openId]);

  return (
    <article className="detail profile">
      <Link href="/#teachers" className="back">
        ← {t("backHome")}
      </Link>
      <div className="profile-photo">
        <img src="/photos/back.jpg" alt={photoAlt("/photos/back.jpg", lang)} style={{ objectPosition: "center 18%" }} />
      </div>
      <p className="hero-kicker">Elly Chung · Ji Woon</p>
      <h1>{t("pairName")}</h1>
      <p className="lead">{t("profileLead")}</p>

      <style jsx global>{`
        .pair-list { grid-template-columns: 1fr !important; gap: 14px !important; max-width: 560px; }
        .name-card-top { flex-direction: row !important; gap: 16px; align-items: center; padding: 18px 20px 0; text-align: left; }
        .name-card-photo { width: 84px; height: 84px; flex-basis: 84px; }
        .name-card-text { flex: 1; }
        .name-card-text h2 { font-size: 26px; }
        .name-card-row { display: flex; align-items: center; gap: 14px; padding: 14px 20px 4px; }
        .name-card-fb { padding: 0; }
        .name-card-fb .pair-btn-facebook { width: 40px; height: 40px; padding: 0; border-radius: 50%; }
        .name-card-first { flex: 1; margin: 0; color: var(--muted); font-size: 13.5px; line-height: 1.5; }
        .name-card .name-card-kakao-row { padding: 10px 20px 4px; }
        .name-card-hint { padding: 8px 20px 14px; text-align: left; }
        @media (max-width: 640px) {
          .name-card-photo { width: 68px; height: 68px; flex-basis: 68px; }
          .name-card-top { padding: 14px 16px 0; gap: 12px; }
          .name-card-row { padding: 12px 16px 4px; }
        }
      `}</style>
      <ul className="pair-list">
        {ordered.map((teacher) => {
          const open = openId === teacher.id;
          const view = localizeTeacher(teacher, lang);
          return (
            <li key={teacher.id}>
              <div
                className={`lesson-card pair-card name-card${open ? " open" : ""}`}
                role="button"
                tabIndex={0}
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : teacher.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setOpenId(open ? null : teacher.id);
                  }
                }}
              >
                <div className="name-card-top">
                  <img
                    className="name-card-photo"
                    src={teacher.image}
                    alt={teacherName(teacher.id, lang)}
                    style={{ objectPosition: teacher.imagePosition || "center" }}
                  />
                  <div className="name-card-text">
                    <h2>{teacherName(teacher.id, lang)}</h2>
                    <p className="course-kicker">
                      {teacher.nameEn}
                      {teacher.aka ? ` · ${teacher.aka}` : ""}
                    </p>
                  </div>
                </div>
                <div className="name-card-row">
                  <span className="pair-actions name-card-fb" onClick={(event) => event.stopPropagation()}>
                    <a className="pair-btn pair-btn-facebook" href={teacher.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                      <BrandIcon name="facebook" />
                    </a>
                  </span>
                  {view.summary ? <p className="course-lead name-card-first">{view.summary.split(/(?<=[.!?。])\s+/)[0]}</p> : null}
                </div>
                {teacher.kakao ? (
                  <div className="pair-actions name-card-kakao-row" onClick={(event) => event.stopPropagation()}>
                    <a className="pair-btn pair-btn-kakao" href={teacher.kakao} target="_blank" rel="noreferrer">
                      <BrandIcon name="chat" /> {lang === "ko" ? "카톡 문의" : t("kakaoTalk")}
                    </a>
                  </div>
                ) : null}
                {open ? <p className="name-card-hint">{t("fold")}</p> : null}
              </div>
              {open ? (
                <div className="pair-body" ref={bodyRef}>
                  <p className="lead">{view.summary}</p>
                  {view.paragraphs?.map((paragraph) => (
                    <p key={paragraph} className="profile-copy">
                      {paragraph}
                    </p>
                  ))}
                  <Block title={t("edu")} items={view.education} />
                  <Block title={t("awards")} items={view.awards} />
                  <Block title={t("judging")} items={view.judging} />
                  <Block title={t("teaching")} items={view.teaching} />
                  <Block title={t("shows")} items={performances.map((item) => glossLine(item, lang))} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
