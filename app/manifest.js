/** 홈 화면 바로가기(앱처럼 설치)에 쓰는 이름과 아이콘. 메뉴의 '홈 바로가기 추가'가 이 파일을 읽는다. */
export default function manifest() {
  return {
    name: "BAILAMOS TANGO",
    short_name: "BAILAMOS",
    description: "홍대·연남동 아르헨티나 탱고(땅고) 스튜디오 엘리",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#4b34a3",
    lang: "ko",
    icons: [
      { src: "/icon.png?v=20261219", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "수업 일정", url: "/#week", icons: [{ src: "/icon.png?v=20261219", sizes: "192x192" }] },
      { name: "수업 신청", url: "/apply", icons: [{ src: "/icon.png?v=20261219", sizes: "192x192" }] },
      { name: "명랑만화", url: "/comics", icons: [{ src: "/icon.png?v=20261219", sizes: "192x192" }] },
    ],
  };
}
