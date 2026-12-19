"use client";

import { useI18n } from "@/components/Language";

const labels = { ko: "공연·행사 소식", en: "Events & performances", zh: "演出与活动", ja: "公演・イベント", es: "Eventos y actuaciones" };

const events = [
  {
    id: "loca-2027",
    poster: "/images/loca-2027.webp",
    title: "Goodbye 2026 · Welcome 2027 with LOCA",
    until: "2026-12-27T00:00:00+09:00",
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
    until: "2026-12-14T00:00:00+09:00",
  },
  {
    id: "una-vez-mas-onada-2026",
    poster: "/images/una-vez-mas-onada-2026.svg",
    title: "Una vez más, contigo, en O nada · Taeyang & Elly",
    until: "2026-12-31T02:00:00+09:00",
    info: {
      ko: "2026년 12월 30일(수) 밤 8시–새벽 1시 · Tango O nada · Taeyang & Elly",
      en: "Wed, 30 Dec 2026, 8pm–1am · Tango O nada · Taeyang & Elly",
      zh: "2026年12月30日(周三) 晚上8点–凌晨1点 · Tango O nada · Taeyang & Elly",
      ja: "2026年12月30日(水) 20:00–25:00 · Tango O nada · Taeyang & Elly",
      es: "Miércoles 30 de diciembre de 2026, 20:00–1:00 · Tango O nada · Taeyang & Elly",
    },
  },
];


export default function EventAnnouncement({ nowIso }) {
  const { lang, t } = useI18n();
  const list = events.filter((event) => Date.parse(nowIso) < Date.parse(event.until));
  if (!list.length) return null;
  return (
    <section className="event-announcement" aria-label={labels[lang] || labels.ko}>
      <p className="event-announcement-label">{labels[lang] || labels.ko}</p>
      <ul>
        {list.map((event) => (
          <li key={event.id}>
            <a href={event.link || event.poster} target="_blank" rel="noopener noreferrer" aria-label={`${event.title} · ${t("popupMore")}`}>
              <strong>{event.title} <span aria-hidden="true">↗</span></strong>
              {event.info ? <span>{event.info[lang] || event.info.ko}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
