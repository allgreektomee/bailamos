// 실제 개강 공지에 사용한 포스터. 날짜가 다른 새 기수에는 지난 기수의 공지를 표시하지 않는다.
const posters = {
  beginner: { "2027-01-30": "/posters/apply/beginner-2027-01-30.jpg" },
  "beginner-intermediate": { "2027-01-09": "/posters/apply/beginner-intermediate-2027-01-09.jpg" },
  "upper-intermediate": { "2027-01-03": "/posters/apply/upper-intermediate-2027-01-03.jpg" },
  advanced: { "2027-01-07": "/posters/apply/advanced-2027-01-07.jpg" },
  walk: { "2027-01-09": "/posters/apply/walk-2027-01-09.jpg" },
  "special-intermediate": { "2027-01-04": "/posters/apply/special-intermediate-2027-01-04.jpg" },
  competition: { "2027-01-07": "/posters/apply/competition-2027-01-07.jpg" },
  intensive: { "2026-11-03": "/posters/intensive.jpg" },
  intermediate: { "2026-07-13": "/posters/intermediate.jpg" },
  ocho: { "2026-11-07": "/posters/ocho.jpg" },
  milonga: { "2026-10-12": "/posters/milonga.jpg" },
};

export function applyPoster(id, start) {
  // 매주 일요일 상시 참여하는 가이드 쁘락띠까 공지는 개강일이 없다.
  if (id === "practica") return "/posters/apply/practica-2027-01.jpg";
  return posters[id]?.[start] || null;
}
