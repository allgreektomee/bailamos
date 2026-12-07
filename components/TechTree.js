"use client";

import Link from "next/link";
import { useI18n } from "@/components/Language";
import { classes, getCourse } from "@/lib/curriculum";

/** 수업 테크트리 — 정규 수업 다섯 단계를 메인 줄기로 두고, 그 아래에 인텐시브(패스트트랙)와
 *  트레이닝·확장 가지, 실전 연습(쁘락띠까)을 한 장에 그린 로드맵.
 *
 *  · 홈 정규수업 섹션 맨 위(variant="home")와 수강 신청 페이지의 접는 상자(variant="apply")에 쓴다.
 *  · PC 는 가로 흐름도, 모바일은 세로 계단 흐름도로 바뀐다(CSS: .tt).
 *  · 각 과정을 누르면 그 과정 상세(/classes/{id})로 간다. 상태(진행중·모집중·준비중)는
 *    lib/curriculum.js 의 status 를 그대로 읽어 작은 배지로 붙인다.
 */

const TRUNK = ["beginner", "beginner-intermediate", "intermediate", "upper-intermediate", "advanced"];

/** 줄기에 이어 붙는 가지. 왼쪽은 초급·초중급 단계의 트레이닝 특강, 오른쪽은 중급 이후 확장 가지. */
const TRAIN = ["walk", "ocho"];
const EXPAND = ["milonga", "vals", "competition", "private"];

function courseOf(id) {
  return getCourse(id) || classes.find((item) => item.id === id) || null;
}

/** 장미 5송이 중 몇 송이가 피었는지. 채워진 송이는 보라, 나머지는 흐리게. */
function Roses({ filled }) {
  return (
    <span className="tt-roses" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= filled ? "on" : ""}>
          🌹
        </i>
      ))}
    </span>
  );
}

function StatusBadge({ status }) {
  const { t } = useI18n();
  if (!status) return null;
  return <span className={`tt-status tt-status-${status}`}>{t("statusLabels")[status]}</span>;
}

export default function TechTree({ variant = "home", dateQuery = "" }) {
  const { t } = useI18n();
  const names = t("ttNames") || {};
  const leads = t("stairLeads") || {};
  const nameOf = (id) => names[id] || courseOf(id)?.name || id;
  const statusOf = (id) => courseOf(id)?.status || "";
  const href = (id) => `/classes/${id}${dateQuery}`;

  const pill = (id) => (
    <li key={id}>
      <Link href={href(id)} className="tt-pill">
        <span className="tt-pill-name">{nameOf(id)}</span>
        <StatusBadge status={statusOf(id)} />
      </Link>
    </li>
  );

  return (
    <div className={`tt tt-${variant}`}>
      {variant === "home" ? (
        <div className="tt-head">
          <h3 className="tt-title">{t("ttTitle")}</h3>
          <p className="tt-sub">{t("ttLead")}</p>
        </div>
      ) : null}

      <p className="tt-kicker">{t("ttTrunk")}</p>

      <ol className="tt-trunk">
        {TRUNK.map((id, index) => (
          <li key={id} className="tt-step">
            <Link href={href(id)} className="tt-card">
              <Roses filled={index + 1} />
              <span className="tt-name">{nameOf(id)}</span>
              <span className="tt-lead">{leads[id] || ""}</span>
              <StatusBadge status={statusOf(id)} />
            </Link>
          </li>
        ))}
      </ol>

      <div className="tt-zones">
        <section className="tt-zone tt-zone-train">
          <p className="tt-zone-title">{t("ttBranchTrain")}</p>
          <p className="tt-zone-note">{t("ttBranchTrainNote")}</p>
          <ul className="tt-pills">{TRAIN.map(pill)}</ul>
        </section>
        <section className="tt-zone tt-zone-expand">
          <p className="tt-zone-title">{t("ttBranchExpand")}</p>
          <p className="tt-zone-note">{t("ttBranchExpandNote")}</p>
          <ul className="tt-pills">{EXPAND.map(pill)}</ul>
        </section>
      </div>

      <div className="tt-bands">
        <Link href={href("intensive")} className="tt-band tt-band-fast">
          <span className="tt-band-tag">{t("ttFastTag")}</span>
          <span className="tt-band-body">
            <b>{nameOf("intensive")}</b>
            <em>{t("ttFastNote")}</em>
          </span>
        </Link>
        <Link href={href("practica")} className="tt-band tt-band-practice">
          <span className="tt-band-tag">{t("ttPractice")}</span>
          <span className="tt-band-body">
            <b>{t("ttPracticaName")}</b>
            <em>{t("ttPracticeNote")}</em>
          </span>
        </Link>
      </div>

      {variant === "home" ? <p className="tt-hint">{t("ttHint")}</p> : null}
    </div>
  );
}
