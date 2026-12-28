import AboutTango from "@/components/AboutTango";
import { aboutTango } from "@/lib/about";
import { faqLd, graphJson } from "@/lib/seo";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "아르헨티나 탱고(땅고)란? · BAILAMOS TANGO",
  description:
    "아르헨티나 탱고(땅고)는 어떤 춤인지, 혼자 가도 되는지, 신발과 복장, 결석과 환불까지. 처음 배우는 분이 자주 묻는 질문을 홍대·연남동 스튜디오 엘리 기준으로 쉽게 정리했어요.",
  path: "/argentine-tango",
  image: "/about-tango.jpg",
  imageAlt: "아르헨티나 탱고(땅고)",
});

/** 화면(components/AboutTango)에 보이는 '자주 묻는 질문'과 같은 내용을 구조화 데이터로도 찍는다.
 *  기본 언어(한국어) 화면과 1:1로 맞춘다 — 질문·답을 고치면 lib/about.js 한곳만 고치면 된다. */
const faqJsonLd = graphJson([faqLd(aboutTango.ko.faq || [])]);

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <AboutTango />
    </>
  );
}
