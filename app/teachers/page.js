import TeacherPair from "@/components/TeacherPair";
import { performances, teachers } from "@/lib/teachers";

export const metadata = {
  title: "엘리 · 지운 · BAILAMOS TANGO",
  description:
    "아르헨티나 탱고 강사 엘리(정동은)와 지운(El Torito). 홍대·연남동 스튜디오 엘리에서 함께 가르칩니다.",
  alternates: { canonical: "/teachers" },
};

export default function Page() {
  return <TeacherPair teachers={teachers} performances={performances} />;
}
