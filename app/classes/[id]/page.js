import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import { classes, getCourse, resolveToday } from "@/lib/curriculum";

export function generateStaticParams() {
  return classes.map((course) => ({ id: course.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const course = getCourse(id);
  if (!course) return { title: "커리큘럼" };
  const when = course.day && course.time ? `${course.day} ${course.time} · ` : "";
  return {
    title: `${course.name} · BAILAMOS TANGO`,
    description:
      course.id === "beginner"
        ? "땅고 처음이라면 초급 4기부터. 2027년 1월 30일 개강, 매주 토요일 18:10, 8주 10만원. 혼자 와도 괜찮아요. 홍대·연남동 스튜디오 엘리의 아르헨티나 탱고(땅고) 수업 Bailamos Tango."
        : course.lead
          ? `${course.name} — ${when}${course.lead}. 홍대·연남동 스튜디오 엘리의 아르헨티나 탱고 수업.`
          : undefined,
    alternates: { canonical: `/classes/${course.id}` },
  };
}

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const course = getCourse(id);
  if (!course) notFound();

  const { date } = await searchParams;
  const raw = Array.isArray(date) ? date[0] : date;
  const today = resolveToday(raw);
  const dateQuery = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `?date=${raw}` : "";

  return <CourseDetail courseId={course.id} today={today} dateQuery={dateQuery} />;
}
