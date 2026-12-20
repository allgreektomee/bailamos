import InmuDetail from "@/components/InmuDetail";
import { resolveToday } from "@/lib/curriculum";
import { upcomingMilongas } from "@/lib/calendar";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "In the mood for tango · BAILAMOS TANGO",
  description:
    "매월 2·3·4·5번째 수요일 20:00–00:00, 서울 마포구 동교로 193 오나다에서 연남동 뽀르떼뇨스가 여는 밀롱가.",
  path: "/classes/inmudang",
  image: "/images/inmudang/gallery/inmu-01.webp",
  imageAlt: "In the mood for tango 밀롱가",
});

/** 인무땅(수요일 밀롱가) 전용 상세 페이지.
 *  수업이 아니라 과정 목록(classes)에 넣지 않고 따로 두었다 — 쁘락띠까처럼 CourseDetail 을
 *  쓰지 않고, 화양연화 무드의 자체 화면(components/InmuDetail)으로 그린다.
 *  '다음 인무땅' 날짜는 달력 데이터에서 오늘 이후 밀롱가를 그대로 가져온다. */
export default async function Page({ searchParams }) {
  const params = await searchParams;
  const { date } = params;
  const raw = Array.isArray(date) ? date[0] : date;
  const today = resolveToday(raw);
  const dates = upcomingMilongas(today, 4);

  return <InmuDetail dates={dates} />;
}
