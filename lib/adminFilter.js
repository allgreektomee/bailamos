import { applyCourses } from "@/lib/apply";
import { classes } from "@/lib/curriculum";

const nameByOption = new Map(
  applyCourses.map((course) => {
    if (course.id === "practica") return [course.option, "쁘락"];
    const found = classes.find((item) => item.id === course.id);
    return [course.option, found?.name || course.option];
  }),
);

/** 예전 신청 행에 남아 있는 옛 표기 → 현재 과정 이름 */
const legacyOptions = {
  // 2026-12-16 신청과정 한글 통일 전에 신청된 행 (영어 표기)
  "1 beginner": "beginner",
  "2 beginner-intermediate": "beginner-intermediate",
  "3 intermediate": "intermediate",
  "4 upper-intermediate": "upper-intermediate",
  "5 advanced": "advanced",
  "6 intensive": "intensive",
  "16 competition": "competition",
  "13 practica": "practica",
  "8 Axis · Pivot · Ocho": "ocho",
  "9 walk": "walk",
  "10 milonga": "milonga",
  "11 vals": "vals",
  "12 giro": "giro",
  "12 중상급 특강(히로 콤비네이션)": "giro", // 2026-12-07 이전 신청 행
  // 2026-12-08 이름 변경 전에 신청된 행
  "9 초급 트레이닝 특강(Caminata, Abrazo)": "walk",
  "8 초중급 트레이닝 특강(Eje, Pivot, Ocho)": "ocho",
  "14 중급 특강": "special-intermediate",
  "12 중상급 특강": "giro",
  "15 상급 특강": "special-advanced",
};

export function courseLabel(option) {
  const legacy = legacyOptions[option];
  if (legacy) {
    const found = applyCourses.find((course) => course.id === legacy);
    if (found) return nameByOption.get(found.option) || option;
  }
  return nameByOption.get(option) || option || "";
}

export const pageSize = 50;

export function courseOptions() {
  return applyCourses.map((course) => courseLabel(course.option));
}

export function filterApplications(rows, filters) {
  const query = String(filters.query || "").trim().toLowerCase();
  return rows.filter((row) => {
    const day = String(row.at || "").slice(0, 10);
    if (filters.course && courseLabel(row.course) !== filters.course) return false;
    if (filters.from && (!day || day < filters.from)) return false;
    if (filters.to && (!day || day > filters.to)) return false;
    if (filters.role && row.role !== filters.role) return false;
    // '일반 신청 + 쁘락 (29만6천원)'처럼 패키지·금액이 붙은 값도 같은 구분으로 걸러진다.
    const batch = String(row.batch || "")
      .replace(/ \([^)]*\)$/, "")
      .replace(/ \+ 쁘락$/, "");
    if (filters.batch === "일반" && batch !== "일반 신청") return false;
    if (filters.batch === "기수" && batch !== "B.T 기수 신청") return false;
    if (filters.batch === "재수강" && batch !== "재수강") return false;
    if (filters.batch === "일일수강" && batch !== "일일수강 신청") return false;
    if (query) {
      const hay = `${row.name || ""} ${row.phone || ""} ${row.depositor || ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function countRoles(rows) {
  return {
    leader: rows.filter((row) => row.role === "리더").length,
    follower: rows.filter((row) => row.role === "팔로워").length,
  };
}

export function pageApplications(rows, filters, page, limit = pageSize) {
  const matched = filterApplications(rows.slice().reverse(), filters);
  const size = Math.min(50, Math.max(1, Number(limit) || pageSize));
  const total = matched.length;
  const pages = Math.max(1, Math.ceil(total / size) || 1);
  const current = Math.min(pages, Math.max(1, Number(page) || 1));
  const start = (current - 1) * size;
  const counts = countRoles(matched);
  return {
    rows: matched.slice(start, start + size),
    total,
    page: current,
    pages,
    limit: size,
    leader: counts.leader,
    follower: counts.follower,
  };
}
