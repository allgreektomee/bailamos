/**
 * 특강 이름은 `초급 트레이닝 특강(Caminata, Abrazo)` 처럼 레벨명 + 괄호 안 주제로 되어 있고,
 * 괄호 안 주제가 회차마다 바뀌는 핵심 내용이다. 그래서 괄호 부분을 떼어 내 보라 알약 태그로 강조한다.
 * 괄호가 없으면 이름 그대로 보여 준다.
 */
const BRACKETS = [
  ["(", ")"],
  ["（", "）"],
  ["[", "]"],
  ["［", "］"],
];

/** 괄호 안이 기수 표시('4기', '4期', '4th', '4.ª')면 주제 알약이 아니라
 *  과정 이름의 일부로 본다 — '초급(4기)'를 '초급' + 알약 '4기'로 쪼개지 않는다(2026-12-08 지운 님 지시). */
const GENERATION = /^(?:제\s*)?\d+\s*(?:기|期|回|회|st|nd|rd|th)$|^\d+\.\s*ª$|^(?:n\.?\s*º\.?|no\.?)\s*\d+$/i;

export function splitCourseName(name = "") {
  // 괄호가 둘 이상일 때는 마지막 괄호만 알약으로 뗀다.
  // '초급(4기)(Principiante)' → 제목 '초급(4기)' + 알약 'Principiante' (2026-12-08 지운 님 지시).
  let last = null;
  for (const [open, close] of BRACKETS) {
    const end = name.lastIndexOf(close);
    if (end < 0) continue;
    const start = name.lastIndexOf(open, end - 1);
    if (start < 0) continue;
    if (!last || end > last.end) last = { start, end };
  }
  if (!last) return { base: name, topic: "" };
  const topic = name.slice(last.start + 1, last.end).trim();
  if (!topic || GENERATION.test(topic)) return { base: name, topic: "" };
  return {
    base: `${name.slice(0, last.start)}${name.slice(last.end + 1)}`.trim(),
    topic,
  };
}

export default function CourseName({ name = "" }) {
  const { base, topic } = splitCourseName(name);
  if (!topic) return <span className="course-name-base">{name}</span>;
  return (
    <>
      <span className="course-name-base">{base}</span>
      <span className="topic-tag">{topic}</span>
    </>
  );
}
