import { notFound } from "next/navigation";
import TeacherArticle from "@/components/TeacherArticle";
import { getTeacher, performances, teachers } from "@/lib/teachers";
import { graphJson, teacherPersonLd } from "@/lib/seo";
import { shareMetadata } from "@/lib/shareMeta";

export function generateStaticParams() {
  return teachers.map((teacher) => ({ id: teacher.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const teacher = getTeacher(id);
  if (!teacher) return { title: "대표강사 소개" };
  return shareMetadata({
    title: `${teacher.name} · BAILAMOS TANGO`,
    description:
      teacher.summary ||
      `아르헨티나 탱고 강사 ${teacher.name}. 홍대·연남동 스튜디오 엘리 Bailamos Tango에서 가르칩니다.`,
    path: `/teachers/${teacher.id}`,
    image: teacher.image || undefined,
    imageAlt: teacher.name,
  });
}

export default async function Page({ params }) {
  const { id } = await params;
  const teacher = getTeacher(id);
  if (!teacher) notFound();
  const person = teacherPersonLd(teacher);
  return (
    <>
      {person && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graphJson([person]) }} />}
      <TeacherArticle teacher={teacher} performances={performances} />
    </>
  );
}
