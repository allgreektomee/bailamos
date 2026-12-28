import HomePage from "@/components/HomePage";
import { getLatestPost } from "@/lib/blog";
import { resolveToday } from "@/lib/curriculum";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "BAILAMOS TANGO · 아르헨티나 탱고(땅고)",
  description:
    "홍대·연남동 스튜디오 엘리의 아르헨티나 탱고(땅고) 클래스 Bailamos Tango. 초급부터 상급 정규수업과 특강, 쁘락띠까, 수요 밀롱가까지. 처음이라면 2027년 1월 30일 개강하는 초급 4기부터 시작하세요.",
  path: "/",
});

export default async function Page({ searchParams }) {
  const { date } = await searchParams;
  const raw = Array.isArray(date) ? date[0] : date;
  const dateQuery = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `?date=${raw}` : "";

  // 가장 최근 블로그 글 하나 (주간일정과 문의 사이에 보여 준다)
  const latest = await getLatestPost();

  const today = resolveToday(raw);
  const nowIso = dateQuery ? `${today}T12:00:00+09:00` : new Date().toISOString();
  return <HomePage dateQuery={dateQuery} latestPost={latest} today={today} nowIso={nowIso} />;
}
