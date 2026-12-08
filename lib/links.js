/** 링크트리(linkfly.to/71213aiVH8XDf)에 공개된 주소. 문의는 카카오톡부터. */

export const contacts = [
  {
    name: "카카오톡",
    labelKey: "kakaoTalk",
    icon: "chat",
    href: "https://qr.kakao.com/talk/uLroCavPvprw_tMvOY_4z9XNErc-",
  },
  { name: "오픈채팅", icon: "chat", href: "https://open.kakao.com/o/gLyXC1Uc", note: "6589" },
  { name: "WeChat", icon: "wechat", href: "https://u.wechat.com/kC2y6kLstAvVQPrQ1bPtXFc?s=3" },
  { name: "WhatsApp", icon: "whatsapp", href: "https://wa.me/821044290315" },
];

export const blog = {
  href: "https://blog.naver.com/pjw810722",
  phoneHref: "https://m.blog.naver.com/pjw810722",
};

export const channels = [
  {
    name: "네이버 블로그",
    icon: "naver",
    labelKey: "naverBlog",
    href: blog.href,
    phoneHref: blog.phoneHref,
  },
  {
    name: "티스토리",
    icon: "tistory",
    labelKey: "tistory",
    href: "https://btstango.tistory.com",
  },
  { name: "YouTube · Bailamos", icon: "youtube", href: "https://www.youtube.com/@bailamostangoseoul" },
  {
    name: "네이버 클립",
    icon: "naver",
    labelKey: "naverClip",
    href: "https://clip.naver.com/@bailamostango",
  },
  { name: "Instagram", icon: "instagram", href: "https://www.instagram.com/btstango_seoul/" },
  { name: "X", icon: "x", labelKey: "x", href: "https://x.com/btstango_seoul" },
  { name: "네이버 카페", icon: "naver", labelKey: "naverCafe", href: "https://cafe.naver.com/bailamostango" },
  {
    name: "Facebook",
    icon: "facebook",
    href: "https://www.facebook.com/bailamostangoseoul",
    phoneHref: "https://m.facebook.com/bailamostangoseoul",
  },
  { name: "YouTube · Elly", icon: "youtube", href: "https://www.youtube.com/@ellytango77" },
];

export const inmuFacebook = "https://www.facebook.com/groups/418752420053042";
export const inmuFacebookPhone = "https://m.facebook.com/groups/418752420053042";

/** 인무땅 테이블 예약 담당 샤인 님의 페이스북 메신저(m.me).
 *  열면 "안녕하세요, 인무땅 테이블 예약 문의드립니다"가 미리 적혀 있다(2026-12-08 지운 님 지시). */
export const inmuShineMessenger =
  "https://m.me/shine.lee.165033?text=%EC%95%88%EB%85%95%ED%95%98%EC%84%B8%EC%9A%94%2C%20%EC%9D%B8%EB%AC%B4%EB%95%85%20%ED%85%8C%EC%9D%B4%EB%B8%94%20%EC%98%88%EC%95%BD%20%EB%AC%B8%EC%9D%98%EB%93%9C%EB%A6%BD%EB%8B%88%EB%8B%A4";

export const studioAddress = "서울특별시 마포구 연남로3길 72";
// 스튜디오 좌표(카카오 지도 기준, 연남로3길 72). 상세 페이지 지도 임베드에 쓴다.
export const studioLat = 37.559724;
export const studioLng = 126.919058;

const mapQuery = encodeURIComponent(studioAddress);

/** 카카오맵 장소 — 스튜디오엘리(서울 마포구 연남로3길 72 지하층). */
export const kakaoPlaceId = "315365181";
export const studioKakaoMap = `https://place.map.kakao.com/${kakaoPlaceId}`;

/** 네이버맵 — 주소로 검색해 연다. 대문 '찾아오는 길' 지도 카드가 이 링크로 이동한다. */
export const studioNaverMap = `https://map.naver.com/p/search/${mapQuery}`;

export const maps = [
  {
    name: "구글맵",
    icon: "google",
    labelKey: "googleMap",
    href: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
  },
  {
    name: "카카오맵",
    icon: "kakao",
    labelKey: "kakaoMap",
    href: studioKakaoMap,
  },
  {
    name: "네이버맵",
    icon: "naver",
    labelKey: "naverMap",
    href: studioNaverMap,
  },
];

export const privateApply = {
  href: "https://cafe.naver.com/bailamostango/15",
  label: "개인레슨 신청",
};

export { applyHref } from "@/lib/apply";
