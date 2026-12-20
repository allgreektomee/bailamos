import HomePage from "@/components/HomePage";
import { getLatestPost } from "@/lib/blog";
import { resolveToday } from "@/lib/curriculum";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "BAILAMOS TANGO · 아르헨티나 탱고(땅고)",
  description:
    "땅고 처음이라면 초급 4기부터. 2027년 1월 30일 토요일 18:10 개강 · 8주 10만원 · 무제한 재수강 · 혼자 와도 괜찮아요. 홍대·연남동 스튜디오 엘리에서 아르헨티나 탱고(땅고)를 처음부터 배워요.",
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
