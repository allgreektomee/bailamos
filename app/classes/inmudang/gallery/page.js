import InmuGallery from "@/components/InmuGallery";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "花樣年華 · 인무땅 둘러보기 · BAILAMOS TANGO",
  description:
    "인무땅(수요일 밀롱가)의 사진과 영상 — 서울 마포구 동교로 193 오나다, 연남동 뽀르떼뇨스.",
  path: "/classes/inmudang/gallery",
  image: "/images/inmudang/gallery/inmu-01.webp",
  imageAlt: "인무땅 밀롱가",
});

/** 인무땅 둘러보기 — 사진·영상을 모아 보는 페이지(2026-12-08 신설).
 *  화면은 components/InmuGallery(클라이언트)로 그린다. 사진·영상 목록은 lib/inmudangGallery.js. */
export default function Page() {
  return <InmuGallery />;
}
