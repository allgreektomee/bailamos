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
  const title = `${course.name} · BAILAMOS TANGO`;
  const description =
    course.id === "beginner"
      ? "땅고 처음이라면 초급 4기부터. 2027년 1월 30일 토요일 18:10 개강, 매주 토요일 8주, 수강료 10만원. 혼자 와도 괜찮아요. 홍대·연남동 스튜디오 엘리에서 아르헨티나 탱고(땅고)를 처음부터 배워요."
      : course.lead
        ? `${course.name} — ${when}${course.lead}. 홍대·연남동 스튜디오 엘리의 아르헨티나 탱고 수업.`
        : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/classes/${course.id}` },
    // 링크 공유 미리보기(카카오톡 등)도 페이지별 설명을 쓰게 한다.
    // 레이아웃의 공통 openGraph·twitter 설명이 그대로 남으면 초급 개강일·수강료가 공유 화면에 안 보인다.
    openGraph: {
      type: "website",
      url: `/classes/${course.id}`,
      siteName: "btstango.com",
      locale: "ko_KR",
      title,
      description,
      images: [{ url: "/og-wordmark.jpg", width: 1200, height: 630, alt: "BAILAMOS TANGO" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-wordmark.jpg"],
    },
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
