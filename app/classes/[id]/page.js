import { notFound } from "next/navigation";
import CourseDetail from "@/components/CourseDetail";
import { classes, getCourse, resolveCourse, resolveToday, seoulToday } from "@/lib/curriculum";
import { applyPrices } from "@/lib/apply";
import { shareMetadata } from "@/lib/shareMeta";

export function generateStaticParams() {
  return classes.map((course) => ({ id: course.id }));
}

const DOW_FULL = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

/** "2027-01-30" → "2027년 1월 30일 토요일" */
function koreanDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${DOW_FULL[d.getDay()]}`;
}

/** 공유 카드 설명에 넣을 수강료. 아직 정해지지 않은 "00만원"은 넣지 않는다. */
function feeText(course) {
  if (course.fee) return course.fee;
  const price = applyPrices[course.id];
  const amount = price?.once || price?.open || "";
  return amount && amount !== "00만원" ? `수강료 ${amount}` : "";
}

/** 수업 상세 공유 설명 — 개강일·요일·시간·기간·수강료를 실제 데이터에서 만든다.
 *  개강일이 없거나 지난 기수면 있는 정보만 쓴다. 사실을 지어내지 않는다. */
function courseDescription(course) {
  if (course.id === "beginner") {
    return "홍대 탱고 초급 수업, 초급 4기 모집 중. 2027년 1월 30일 토요일 18:10 개강, 매주 토요일 18:10–19:10, 8주 10만원, 정원 15커플, 신청 마감은 개강일, 무제한 재수강. 혼자 와도 괜찮아요. 연남동 스튜디오 엘리에서 아르헨티나 탱고(땅고)를 처음부터 배워요.";
  }
  const today = seoulToday();
  const parts = [];
  if (course.lead) parts.push(course.lead.replace(/\.$/, ""));
  const schedule = [];
  if (course.start && course.start >= today) schedule.push(`${koreanDate(course.start)} 개강`);
  else if (course.start && course.end && today <= course.end) schedule.push("진행 중");
  const dayText = course.day ? `${course.day.replaceAll(" 또는 ", "요일 또는 ")}요일` : "";
  if (course.day && course.time && course.time !== "회차마다 안내") {
    schedule.push(`매주 ${dayText} ${course.time}`);
  } else if (course.day) {
    schedule.push(dayText);
  }
  const duration =
    course.duration ||
    (course.weeksCount ? `${course.weeksCount}주` : course.sessions?.length ? `${course.sessions.length}주` : "");
  if (duration) schedule.push(duration);
  const fee = feeText(course);
  if (fee) schedule.push(fee);
  if (schedule.length) parts.push(schedule.join(" · "));
  parts.push("홍대·연남동 스튜디오 엘리의 아르헨티나 탱고(땅고) 수업");
  return `${parts.join(". ")}.`;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const base = getCourse(id);
  if (!base) return { title: "커리큘럼" };
  // 달력 기준 현재/다음 기수 정보(개강일·요일·시간)로 공유 카드를 만든다.
  const course = resolveCourse(id)?.course || base;
  return shareMetadata({
    title: `${course.name} · BAILAMOS TANGO`,
    description: courseDescription(course),
    path: `/classes/${course.id}`,
    image: course.image || undefined,
    imageAlt: course.name,
  });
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
