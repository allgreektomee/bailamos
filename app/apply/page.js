import ApplyForm from "@/components/ApplyForm";
import { beginnerRetakeEnabled } from "@/lib/beginnerRetakeRelease";

export const metadata = {
  title: "수업 신청 · BAILAMOS TANGO",
  description:
    "Bailamos Tango 수업 신청서. 과정과 역할(리더·팔로워·커플), 주차를 고르면 수업료와 계좌 안내가 나옵니다.",
  alternates: { canonical: "/apply" },
};

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const raw = Array.isArray(params.course) ? params.course[0] : params.course;
  const course = typeof raw === "string" ? raw : "";
  // 진행 중인 수업 전용 페이지에서 오면 mode=oneday — 일일수강만 고르는 모드다.
  const modeRaw = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const mode = typeof modeRaw === "string" ? modeRaw : "";
  // 서버가 화면을 그린 시각을 그대로 넘겨, 일일수강 신청 주차 목록이 서버와 화면에서 같게 나오도록 한다.
  return <ApplyForm initialCourse={course} initialMode={mode} nowIso={new Date().toISOString()} beginnerRetakeEnabled={beginnerRetakeEnabled()} />;
}
