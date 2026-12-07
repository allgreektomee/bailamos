/** 인무땅 둘러보기(/classes/inmudang/gallery)에 올리는 사진·영상 목록.
 *
 *  항목을 늘릴 때는 이 배열에 한 줄만 더하면 화면·필터·라이트박스가 그대로 따라온다.
 *  - 사진: { type: "photo", id, src, width, height }  → src 는 public 기준 경로
 *  - 영상: { type: "video", id, youtube }             → 유튜브 영상 ID (9:16 숏폼)
 *  순서가 그대로 화면 순서다. 사진은 파일 이름과 같은 번호(inmu-01 …)를 id 로 쓴다.
 *  2026-12-08: 지운 님이 주신 오나다 소개 숏폼 1편 + 밀롱가 현장 사진 5장(초상권 위해 블러 처리). */
export const galleryVideos = [
  { type: "video", id: "onada-short", youtube: "XsApZU-nQ3w" },
];

export const galleryPhotos = [
  { type: "photo", id: "inmu-01", src: "/images/inmudang/gallery/inmu-01.webp", width: 1600, height: 1200 },
  { type: "photo", id: "inmu-02", src: "/images/inmudang/gallery/inmu-02.webp", width: 1600, height: 1200 },
  { type: "photo", id: "inmu-03", src: "/images/inmudang/gallery/inmu-03.webp", width: 1600, height: 1200 },
  { type: "photo", id: "inmu-04", src: "/images/inmudang/gallery/inmu-04.webp", width: 1600, height: 1200 },
  { type: "photo", id: "inmu-05", src: "/images/inmudang/gallery/inmu-05.webp", width: 1600, height: 1200 },
];
