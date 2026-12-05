import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import { classes, classState, resolveCourse, resolveToday } from "@/lib/curriculum";
import { hasDayOption } from "@/lib/apply";

/** 진행 중인 수업 전용 페이지(/classes/[id]/ongoing).
 *  다음 기수 모집 공지를 올려 두면(lib/curriculum.js 의 nextCohort) 그 공지로 바뀌기 전
 *  기수를 상세와 같은 틀로 그대로 보여 주고, 신청 버튼은 일일수강 전용 모드로 보낸다.
 *  공지가 아직 없어도 지금 실제로 진행 중인 수업이면열려 있다(버튼은 공지 전까지 잠금).
 *  일일수강이 없는 과정(초급·인텐시브·쁘락띠까·대회 준비반 등)은 이 페이지를 두지 않는다. */

function ongoingIds() {
  return classes.filter((course) => course.nextPreview && hasDayOption(course.id)).map((course) => course.id);
}

export function generateStaticParams() {
  return ongoingIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const course = classes.find((item) => item.id === id);
  if (!course) return { title: "커리큘럼" };
  return { title: `${course.name} · BAILAMOS TANGO` };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const course = classes.find((item) => item.id === id);
  if (!course || !ongoingIds().includes(course.id)) notFound();

  const { date } = await searchParams;
  const raw = Array.isArray(date) ? date[0] : date;
  const today = resolveToday(raw);
  const dateQuery = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `?date=${raw}` : "";

  const view = resolveCourse(course.id);
  // 공지가 올라와 바뀌기 전 기수가 남아 있거나, 지금 실제로 진행 중일 때만 연다.
  if (!view?.ongoingCourse && classState(course, today) !== "ongoing") notFound();

  return <CourseDetail courseId={course.id} today={today} dateQuery={dateQuery} mode="ongoing" />;
}
