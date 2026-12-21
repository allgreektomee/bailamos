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

const kakaoCopiedNote = {
  ko: "카톡 아이디 Toro0423이 복사됐어요. 카카오톡에서 아이디로 검색해 주세요.",
  en: "KakaoTalk ID Toro0423 copied. Search by ID in KakaoTalk.",
  zh: "KakaoTalk ID Toro0423 已复制。请在 KakaoTalk 中按 ID 搜索。",
  ja: "KakaoTalk ID Toro0423 をコピーしました。KakaoTalkでID検索してください。",
  es: "ID de KakaoTalk Toro0423 copiado. Búscalo por ID en KakaoTalk.",
};

export default function TeacherPair({ teachers, performances }) {
  const { lang, t } = useI18n();
  const [openId, setOpenId] = useState(null);
  const [kakaoCopied, setKakaoCopied] = useState(false);

  async function copyKakaoId(id) {
    try {
      await navigator.clipboard.writeText(id);
    } catch {
      const area = document.createElement("textarea");
      area.value = id;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setKakaoCopied(true);
  }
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

      <ul className="pair-list">
        {ordered.map((teacher) => {
          const open = openId === teacher.id;
          const view = localizeTeacher(teacher, lang);
          return (
            <li key={teacher.id}>
              <div
                className={`lesson-card pair-card name-card name-card-${teacher.id}${open ? " open" : ""}`}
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
                    <h2>
                      {lang === "ko" ? `${teacherName(teacher.id, lang)} • ${teacher.id === "elly" ? "Elly" : "El Torito"}` : teacher.id === "elly" ? "Elly" : `${teacherName(teacher.id, lang)} • El Torito`}
                    </h2>
                    {teacher.id === "jiwoon" && lang === "ko" ? (
                      <p className="course-lead name-card-first">
                        2006년 입문.
                        <br />
                        부에노스 아이레스에서 3년간 유학
                      </p>
                    ) : view.summary ? (
                      <p className="course-lead name-card-first">{view.summary.split(/(?<=[.!?。])\s+/)[0]}</p>
                    ) : null}
                  </div>
                </div>
                <div className="pair-actions name-card-actions" onClick={(event) => event.stopPropagation()}>
                  {teacher.kakao ? (
                    <button type="button" className="pair-btn pair-btn-kakao" onClick={() => copyKakaoId(teacher.kakao)}>
                      <BrandIcon name="chat" /> {lang === "ko" ? "카톡 문의" : t("kakaoTalk")}
                    </button>
                  ) : null}
                  <a className="pair-btn pair-btn-facebook" href={teacher.facebook} target="_blank" rel="noreferrer">
                    <BrandIcon name="facebook" /> Facebook
                  </a>
                </div>
                {kakaoCopied && teacher.kakao ? <p className="kakao-copied-note" role="status">{kakaoCopiedNote[lang] || kakaoCopiedNote.ko}</p> : null}
                {open ? <p className="name-card-hint">{t("fold")}</p> : null}
              </div>
              <div className="pair-body" ref={open ? bodyRef : null} hidden={!open} aria-hidden={!open}>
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
            </li>
          );
        })}
      </ul>
    </article>
  );
}
