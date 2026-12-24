/** 인무땅의 밤(/classes/inmudang/gallery) 날짜별 아카이브.
 *
 *  날짜 하나가 한 묶음이다 — 그날 찍은 영상과 사진을 한 카드에 같이 둔다.
 *    {
 *      id: "2026-11-25",              // 날짜 필터 칩이 쓰는 값
 *      date: "2026-11-25",            // 화면에 2026.11.25 (수) 로 표기
 *      title: { ko, en, zh, ja, es }, // 날짜 아래 한 줄 제목
 *      videos: [{ id, youtube }],     // 유튜브 영상 ID (9:16 숏폼)
 *              [{ id, src, poster }]  // public/videos mp4 (16:9 가로)
 *      photos: [{ id, src, width, height }], // src 는 public 기준 경로
 *    }
 *  배열 순서가 화면 순서다. 새 날짜는 배열 맨 앞(최신순)에 한 덩어리로 더한다.
 *  사진 id 는 파일 이름과 같은 번호(inmu-01 …)를 쓴다.
 *  2026-12-08: 지운 님 지시로 '영상 섹션 + 사진 섹션'에서 날짜별 타임라인으로 개편.
 *  오나다 소개 숏폼 1편 + 밀롱가 현장 사진 5장(초상권 위해 블러 처리)은 한 묶음이다.
 *  촬영일은 2026-11-25(수) — 원본 영상 creation_time 이 2026-11-25T10:44Z(19:44 KST),
 *  인무땅이 열리는 수요일 밤 20:00 직전이고, 영상 제목도 '수요일 밤, … 인무땅'이다. */

export const galleryEntries = [
  {
    id: "2026-12-23",
    date: "2026-12-23",
    title: {
      ko: "인무땅의 밤, 12월 23일",
      en: "A night at Inmutang, Dec 23",
      zh: "12月23日的 Inmutang 之夜",
      ja: "12月23日、インムタンの夜",
      es: "Una noche en Inmutang, 23 de diciembre",
    },
    videos: [
      {
        id: "inmudang-2026-12-23",
        src: "/videos/inmudang-2026-12-23.mp4",
        poster: "/videos/inmudang-2026-12-23.jpg",
      },
    ],
    photos: [],
  },
  {
    id: "2026-11-25",
    date: "2026-11-25",
    title: {
      ko: "오나다, 수요일 밤",
      en: "Onada, a Wednesday night",
      zh: "周三夜晚的 Onada",
      ja: "水曜の夜のオナダ",
      es: "Onada, una noche de miércoles",
    },
    videos: [{ id: "onada-short", youtube: "XsApZU-nQ3w" }],
    photos: [
      { id: "inmu-01", src: "/images/inmudang/gallery/inmu-01.webp", width: 1600, height: 1200 },
      { id: "inmu-02", src: "/images/inmudang/gallery/inmu-02.webp", width: 1600, height: 1200 },
      { id: "inmu-03", src: "/images/inmudang/gallery/inmu-03.webp", width: 1600, height: 1200 },
      { id: "inmu-04", src: "/images/inmudang/gallery/inmu-04.webp", width: 1600, height: 1200 },
      { id: "inmu-05", src: "/images/inmudang/gallery/inmu-05.webp", width: 1600, height: 1200 },
    ],
  },
];

/** 짧은 날짜 표기 — ko `2026.11.25 (수)` · en `Nov 25, 2026 (Wed)` ·
 *  zh `2026.11.25（周三）` · ja `2026.11.25（水）` · es `25.11.2026 (mié)`.
 *  Intl 을 쓰지 않는 이유는 서버가 만든 글자와 브라우저가 그린 글자가 달라지지 않게 하기 위해서다. */
const SHORT_DOW = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  zh: ["日", "一", "二", "三", "四", "五", "六"],
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  es: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"],
};
const SHORT_MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function galleryDateLabel(lang, iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return String(iso || "");
  const [y, m, d] = iso.split("-").map(Number);
  const w = new Date(`${iso}T00:00:00`).getDay();
  const dow = (SHORT_DOW[lang] || SHORT_DOW.ko)[w];
  if (lang === "en") return `${SHORT_MONTH_EN[m - 1]} ${d}, ${y} (${dow})`;
  if (lang === "es") return `${d}.${String(m).padStart(2, "0")}.${y} (${dow})`;
  if (lang === "zh") return `${y}.${m}.${d}（周${dow}）`;
  if (lang === "ja") return `${y}.${m}.${d}（${dow}）`;
  return `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")} (${dow})`;
}

/** 그날의 영상·사진 수를 '영상 1 · 사진 5' 꼴로 — t 는 useI18n 의 번역 함수. */
export function galleryCounts(entry, t) {
  const parts = [];
  if (entry.videos?.length) parts.push(t("inmuGalleryCountVideo")(entry.videos.length));
  if (entry.photos?.length) parts.push(t("inmuGalleryCountPhoto")(entry.photos.length));
  return parts.join(" · ");
}

