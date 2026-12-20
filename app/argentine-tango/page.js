import AboutTango from "@/components/AboutTango";
import { aboutTango } from "@/lib/about";
import { faqLd, graphJson } from "@/lib/seo";
import { shareMetadata } from "@/lib/shareMeta";

export const metadata = shareMetadata({
  title: "아르헨티나 탱고(땅고)란? · BAILAMOS TANGO",
  description:
    "아르헨티나 탱고(땅고)는 어디서 왔고 어떤 춤인지, 음악과 밀롱가는 무엇인지, 처음 배우는 분을 위해 쉽게 정리했어요.",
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
