import ApplyForm from "@/components/ApplyForm";

export const metadata = {
  title: "수업 신청 · BAILAMOS TANGO",
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const raw = Array.isArray(params.course) ? params.course[0] : params.course;
  const course = typeof raw === "string" ? raw : "";
  // 서버가 화면을 그린 시각을 그대로 넘겨, 일일수강 신청 주차 목록이 서버와 화면에서 같게 나오도록 한다.
  return <ApplyForm initialCourse={course} nowIso={new Date().toISOString()} />;
}
