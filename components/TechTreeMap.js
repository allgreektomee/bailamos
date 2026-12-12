"use client";

import Link from "next/link";
import { useI18n } from "@/components/Language";
import { getCourse } from "@/lib/curriculum";
import { localizeCourse } from "@/lib/i18n";

/** 수업 테크트리 그림(2026-12-07 지운 님 확정) 위에 수업별 클릭 영역을 얹는다.
 *
 *  · PC(768px 이상)는 가로형 그림, 모바일(767px 이하)은 세로형 그림을 쓴다.
 *  · 좌표는 그림을 만든 원본 좌표(design space) 그대로 적고, 화면에서는 %로 바꿔 쓴다.
 *    그림이 몇 픽셀로 줄어들든 칸 위치가 그림과 같이 따라간다.
 *    PC 좌표: work/techtree-v2/gen.py (2400×1275)
 *    모바일 좌표: work/techtree-v2-mobile/render.py (1080×1920)
 *    영어·중국어·일본어·스페인어 그림은 같은 좌표로 만든 work/techtree-i18n/
 *    (render_pc.py · render_mobile.py) 에서 뽑는다 — 칸 위치가 같아 이 좌표를 그대로 쓴다.
 *  · 각 수업을 누르면 그 수업 상세(/classes/{id})로 간다.
 */

const PC = {
  src: "/techtree-v2.webp",
  w: 2400,
  h: 1275,
  nodes: [
    // 패스트트랙 (윗줄 막대)
    { id: "intensive", x: 459, y: 219, w: 900, h: 98 },
    // 정규 과정 다섯 단계
    { id: "beginner", x: 79, y: 471, w: 310, h: 190 },
    { id: "beginner-intermediate", x: 453, y: 471, w: 310, h: 190 },
    { id: "intermediate", x: 827, y: 471, w: 310, h: 190 },
    { id: "upper-intermediate", x: 1429, y: 471, w: 310, h: 190 },
    { id: "advanced", x: 2011, y: 471, w: 310, h: 190 },
    // 단계마다 짝을 이루는 특강
    { id: "walk", x: 109, y: 719, w: 250, h: 150 },
    { id: "ocho", x: 483, y: 719, w: 250, h: 150 },
    { id: "special-intermediate", x: 857, y: 719, w: 250, h: 150 },
    { id: "giro", x: 1439, y: 719, w: 290, h: 150 },
    { id: "special-advanced", x: 2021, y: 719, w: 290, h: 150 },
    // 아래쪽 장르 특강 · 독립 과정
    { id: "milonga", x: 180, y: 985, w: 480, h: 150 },
    { id: "vals", x: 930, y: 985, w: 460, h: 150 },
    { id: "competition", x: 1760, y: 985, w: 570, h: 150 },
  ],
};

const MOBILE = {
  src: "/techtree-v2-mobile.webp",
  w: 1080,
  h: 1920,
  nodes: [
    // 패스트트랙 (맨 위 막대)
    { id: "intensive", x: 48, y: 196, w: 984, h: 104 },
    // 정규 과정 다섯 단계 (왼쪽 칸)
    { id: "beginner", x: 190, y: 366, w: 422, h: 146 },
    { id: "beginner-intermediate", x: 190, y: 542, w: 422, h: 146 },
    { id: "intermediate", x: 190, y: 718, w: 422, h: 146 },
    { id: "upper-intermediate", x: 190, y: 956, w: 422, h: 146 },
    { id: "advanced", x: 190, y: 1232, w: 422, h: 146 },
    // 단계마다 짝을 이루는 특강 (오른쪽 칸)
    { id: "walk", x: 672, y: 366, w: 340, h: 146 },
    { id: "ocho", x: 672, y: 542, w: 340, h: 146 },
    { id: "special-intermediate", x: 672, y: 718, w: 340, h: 146 },
    { id: "giro", x: 672, y: 956, w: 340, h: 146 },
    { id: "special-advanced", x: 672, y: 1232, w: 340, h: 146 },
    // 아래쪽 장르 특강 · 독립 과정
    { id: "milonga", x: 48, y: 1452, w: 472, h: 148 },
    { id: "vals", x: 552, y: 1452, w: 480, h: 148 },
    { id: "competition", x: 48, y: 1620, w: 984, h: 130 },
  ],
};

/** 원본 좌표 → 칸 위치(%). top·height 는 그림 위쪽 기준으로 맞춘다. */
function spot(node, layout) {
  const pct = (value, total) => `${((value / total) * 100).toFixed(4)}%`;
  return {
    left: pct(node.x, layout.w),
    top: pct(node.y, layout.h),
    width: pct(node.w, layout.w),
    height: pct(node.h, layout.h),
  };
}

function Chart({ layout, variant, dateQuery, lang, label }) {
  const { t } = useI18n();
  return (
    <div className={`techtree-shot techtree-shot-${variant}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={layout.src} alt={label} loading="lazy" decoding="async" />
      <div className="techtree-spots">
        {layout.nodes.map((node) => {
          const course = localizeCourse(getCourse(node.id), lang);
          const name = course?.name || node.id;
          return (
            <Link
              key={node.id}
              href={`/classes/${node.id}${dateQuery}`}
              className="techtree-spot"
              style={spot(node, layout)}
              aria-label={`${name} · ${t("courseDetails")}`}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function TechTreeMap({ dateQuery = "" }) {
  const { lang, t } = useI18n();
  const alt = t("techtreeAlt");
  // 한국어는 처음 만든 그림을 그대로 쓰고, 나머지 언어는 그 언어로 그린 그림을 쓴다(2026-12-12).
  const pc = lang === "ko" ? PC : { ...PC, src: `/techtree-v2-${lang}.webp` };
  const mobile = lang === "ko" ? MOBILE : { ...MOBILE, src: `/techtree-v2-mobile-${lang}.webp` };
  return (
    <div className="techtree-map">
      <Chart layout={pc} variant="pc" dateQuery={dateQuery} lang={lang} label={alt} />
      <Chart layout={mobile} variant="mobile" dateQuery={dateQuery} lang={lang} label={alt} />
      {/* 2026-12-08 지운 님 지시: 그림 아래 안내문은 없애고, 같은 문장을 위 소개글(techtreeLead) 셋째 줄로 올렸다. */}
    </div>
  );
}
