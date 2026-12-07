import InmuGallery from "@/components/InmuGallery";

export const metadata = {
  title: "花樣年華 · 인무땅 둘러보기 · BAILAMOS TANGO",
  description:
    "인무땅(수요일 밀롱가)의 사진과 영상 — 서울 마포구 동교로 193 오나다, 연남동 뽀르떼뇨스.",
};

/** 인무땅 둘러보기 — 사진·영상을 모아 보는 페이지(2026-12-08 신설).
 *  화면은 components/InmuGallery(클라이언트)로 그린다. 사진·영상 목록은 lib/inmudangGallery.js. */
export default function Page() {
  return <InmuGallery />;
}
