import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import { classes, classState, hasClassFrame, resolveCourse, resolveToday } from "@/lib/curriculum";

/** 진행 중인 수업 전용 페이지(/classes/[id]/ongoing).
 *  다음 기수 모집 공지를 올려 두면(lib/curriculum.js 의 nextCohort) 그 공지로 바뀌기 전
 *  기수를 상세와 같은 틀로 그대로 보여 주고, 신청 버튼은 일일수강 전용 모드로 보낸다.
 *  공지가 아직 없어도 지금 실제로 진행 중인 수업이면 열려 있다(버튼은 공지 전까지 잠금).
 *  2026-12-06 — 두 버튼 틀을 모든 정규수업·특강에 깔면서, 전용 페이지도 그 틀이 있는 과정
 *  전체(인텐시브·대회 준비반·개인레슨만 제외)를 받는다. */


function ongoingIds() {
  return classes.filter((course) => hasClassFrame(course)).map((course) => course.id);
}

export function generateStaticParams() {
  return ongoingIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const course = classes.find((item) => item.id === id);
  if (!course) return { title: "커리큘럼" };
  return {
    title: `${course.name} 진행 중 · BAILAMOS TANGO`,
    description: `지금 진행 중인 ${course.name} 수업 안내예요. 홍대·연남동 스튜디오 엘리의 아르헨티나 탱고(땅고) 수업 일정과 일일수강 신청을 확인하세요.`,
    alternates: { canonical: `/classes/${course.id}/ongoing` },
  };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const course = classes.find((item) => item.id === id);
  if (!course || !ongoingIds().includes(course.id)) notFound();

  const { date } = await searchParams;
  const raw = Array.isArray(date) ? date[0] : date;
  const today = resolveToday(raw);
  const dateQuery = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `?date=${raw}` : "";

  const view = resolveCourse(course.id, today);
  // 공지했거나 자동 전환된 다음 기수가 있어 바뀌기 전 기수가 남아 있거나, 지금 실제로 진행 중일 때만 연다.
  if (!view?.ongoingAvailable && classState(course, today) !== "ongoing") notFound();

  return <CourseDetail courseId={course.id} today={today} dateQuery={dateQuery} mode="ongoing" />;
}
