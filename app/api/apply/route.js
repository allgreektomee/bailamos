import { applyBatchOptions, applyBatchLabel, applyBatchPrice, applyCourseById, hasBatch, hasDayOption, hasPackage, hasMultiDay, practicaPackagePrice, addWon, coupleTotal, monthDay, applyDayBatch, applyRoles, applySources, isCoupleOnly, coupleName, isMultiExcluded, applyExtraPrice, applyBatchesFor, applyPrices, dayWeeksTotal } from "@/lib/apply";

export async function POST(request) {
  const url = process.env.APPLY_WEBAPP_URL;
  if (!url) {
    return Response.json({ ok: false, error: "unconfigured" }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const course = applyCourseById(body.course);
  const depositor = clip(body.depositor, 80);
  const phone = clip(body.phone, 30);
  const note = clip(body.note, 2000);
  const sourceOther = clip(body.sourceOther, 80);
  const batch = course && hasBatch(course.id) ? body.batch : "";
  if (!course || !applySources.includes(body.source)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (hasBatch(course.id) && !applyBatchOptions(course.id).includes(batch)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  // 복수신청 추가 과정(2026-12-16): 중상급·인텐시브·커플 전용은 별도 신청이라 함께 받지 않는다.
  const extras = readExtras(body.extras, course.id);
  if (!extras.ok) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  // 커플 전용 과정은 포지션 대신 두 사람 이름을 받아 포지션 '커플', 이름 '리더 & 팔로워'로 적는다.
  // 그 밖의 과정은 기존처럼 리더/팔로워 중 하나를 받는다.
  const couple = isCoupleOnly(course.id);
  const leaderName = clip(body.leader, 37);
  const followerName = clip(body.follower, 37);
  const role = couple ? "커플" : String(body.role || "");
  const name = couple ? coupleName(leaderName, followerName) : clip(body.name, 80);
  if (couple && (!leaderName || !followerName)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!couple && !applyRoles.includes(role)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  // 포지션 '커플'은 두 사람 수업료라 시트 금액도 두 배로 적는다(커플 전용 과정은 금액이 이미 커플 금액).
  const coupleRole = role === "커플" && !couple;
  // 인텐시브는 입금자명 칸 대신 수업료 안내가 있어 비워 두고 보낸다.
  if (!name || (!depositor && course.id !== "intensive") || !phone) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (body.source === "기타" && !sourceOther) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // 일일수강 신청은 신청 주차를 함께 받는다. 시트 '수업료' 칸은 그대로 두고 하고싶은말 앞에 주차를 적는다.
  // 대회 준비반은 여러 주차를 한 번에 신청할 수 있어 주차 목록과 합산 금액을 함께 검사·기록한다(2026-12-08).
  let weekLine = "";
  let dayCount = 1;
  if (batch === applyDayBatch && hasDayOption(course.id)) {
    if (hasMultiDay(course.id)) {
      const weeks = readWeeks(body.weeks);
      if (!weeks.ok) {
        return Response.json({ ok: false, error: "invalid" }, { status: 400 });
      }
      weekLine = `[신청 주차: ${weeks.label}]`;
      dayCount = weeks.count;
    } else {
      const week = readWeek(body.week);
      if (week && !week.ok) {
        return Response.json({ ok: false, error: "invalid" }, { status: 400 });
      }
      weekLine = week && week.ok ? `[신청 주차: ${week.label}]` : "";
    }
  }
  // 중상급에서 쁘락띠까 패키지를 함께 신청하면 수업료에 더해 합계를 서버에서 다시 계산한다.
  const withPackage = hasPackage(course.id) && body.package === true && !extras.rows.length;
  const basePrice = withPackage ? applyBatchPrice(course.id, batch) : "";
  const packageTotal = basePrice ? coupleTotal(course.id, addWon(basePrice, practicaPackagePrice), coupleRole) : "";
  // 복수신청 합계는 서버에서 다시 계산한다. 포지션 '커플'이면 과정마다 두 배다.
  const primaryAmount = primaryPrice(course.id, batch, withPackage, coupleRole, dayCount);
  const extraAmounts = extras.rows.map((row) => coupleTotal(row.course.id, applyExtraPrice(row.course.id, row.batch), coupleRole));
  const amounts = [primaryAmount, ...extraAmounts];
  const multiTotal =
    extras.rows.length && amounts.every((amount) => amount && !/^0+만원$/.test(amount)) ? addWon(...amounts) : "";
  const total = multiTotal || packageTotal;

  // 시트 자동분배는 신청과정 칸의 과정 문자열 하나로 갈라지므로, 복수신청은 과정마다 한 줄씩 나눠 보낸다.
  const multiLine = extras.rows.length
    ? `[복수신청 ${extras.rows.length + 1}개 수업 · ${[course, ...extras.rows.map((row) => row.course)].map((item) => item.option).join(" + ")}${multiTotal ? ` · 합계 ${multiTotal}` : ""}]`
    : "";
  const noteLines = [
    multiLine,
    withPackage ? `[쁘락띠까 패키지 함께 신청 · 합계 ${packageTotal}]` : "",
    weekLine,
    note,
  ].filter(Boolean);
  const shared = {
    role,
    package: withPackage ? "쁘락띠까 패키지 함께 신청" : "",
    total,
    name,
    depositor,
    phone,
    source: body.source === "기타" ? `기타: ${sourceOther}` : body.source,
    note: noteLines.join("\n"),
  };
  const payloads = [
    {
      ...shared,
      course: course.option,
      batch: applyBatchLabel(course.id, batch, withPackage, coupleRole, dayCount),
    },
    ...extras.rows.map((row) => ({
      ...shared,
      package: "",
      course: row.course.option,
      batch: applyBatchLabel(row.course.id, row.batch, false, coupleRole),
    })),
  ];

  try {
    for (const payload of payloads) {
      const posted = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        redirect: "manual",
      });
      const location = posted.headers.get("location");
      if (posted.status !== 302 || !location) {
        return Response.json({ ok: false, error: "upstream" }, { status: 502 });
      }
      const result = await fetch(location);
      const data = await result.json().catch(() => ({}));
      if (!result.ok || !data.ok) {
        return Response.json({ ok: false, error: "upstream" }, { status: 502 });
      }
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}

function clip(value, max) {
  return String(value || "").trim().slice(0, max);
}

/** 화면이 보낸 신청 주차({ weekNo, date })를 검사해 시트에 적을 글자로 바꾼다. */
function readWeek(value) {
  if (!value || typeof value !== "object") return { ok: false };
  const weekNo = Number(value.weekNo);
  const date = String(value.date || "");
  if (!Number.isInteger(weekNo) || weekNo < 1 || weekNo > 30) return { ok: false };
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false };
  const md = monthDay(date);
  return { ok: true, label: `${weekNo}주차${md ? ` (${md})` : ""}` };
}

/** 대회 준비반 일일수강의 여러 주차를 검사해 시트에 적을 글자('1주차 (1/7), 3주차 (1/21)')로 바꾼다. */
function readWeeks(value) {
  if (!Array.isArray(value) || !value.length || value.length > 30) return { ok: false };
  const labels = [];
  for (const item of value) {
    const week = readWeek(item);
    if (!week.ok) return { ok: false };
    if (!labels.includes(week.label)) labels.push(week.label);
  }
  return { ok: true, count: labels.length, label: labels.join(", ") };
}

/** 복수신청 추가 과정 목록을 검사한다. 제외 과정·중복·기본 과정과 같은 과정은 받지 않는다. */
function readExtras(value, primaryId) {
  if (value == null) return { ok: true, rows: [] };
  if (!Array.isArray(value) || value.length > 10) return { ok: false };
  if (value.length && isMultiExcluded(primaryId)) return { ok: false };
  const seen = new Set([primaryId]);
  const rows = [];
  for (const item of value) {
    const course = applyCourseById(item?.course);
    if (!course || seen.has(course.id) || isMultiExcluded(course.id)) return { ok: false };
    seen.add(course.id);
    const batch = hasBatch(course.id) ? String(item.batch || "") : "";
    // 추가 과정은 일일수강(주차 선택 필요)을 받지 않고 정규 신청구분만 받는다.
    if (hasBatch(course.id) && !applyBatchesFor(course.id).includes(batch)) return { ok: false };
    rows.push({ course, batch });
  }
  return { ok: true, rows };
}

/** 기본 과정 금액(합계 계산용). 화면 표시와 같은 규칙이다. */
function primaryPrice(id, batch, withPackage, coupleRole, dayCount) {
  if (isCoupleOnly(id)) {
    return batch === applyDayBatch ? dayWeeksTotal(id, Math.max(dayCount, 1)) : applyPrices[id]?.once || "";
  }
  if (applyPrices[id]?.once) return coupleTotal(id, applyPrices[id].once, coupleRole);
  const base = applyBatchPrice(id, batch);
  if (!base) return "";
  return coupleTotal(id, withPackage ? addWon(base, practicaPackagePrice) : base, coupleRole);
}
