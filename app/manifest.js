export default function manifest() {
  return {
    id: "/",
    name: "Bailamos Tango",
    short_name: "Bailamos",
    description: "바일라모스 탱고 수업 일정, 신청, 이야기와 명랑만화",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "수업 일정", url: "/#week", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
      { name: "수업 신청", url: "/apply", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
      { name: "명랑만화", url: "/comics", icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
