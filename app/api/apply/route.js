import { applyBatchOptions, applyBatchLabel, applyBatchPrice, applyCourseById, applyWindow, hasBatch, hasDayOption, hasPackage, remainingWeeks, practicaPackagePrice, addWon, coupleTotal, monthDay, applyDayBatch, applyRoles, applySources, isCoupleOnly, coupleName, isMultiExcluded, applyExtraPrice, applyBatchesFor, applyPrices, dayWeeksTotal } from "@/lib/apply";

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
  // 유입경로는 필수 항목(2026-12-20 지운 님 지시): 목록에 있는 값만 받고, 기타는 주관식까지 있어야 접수한다.
  const source = typeof body.source === "string" ? body.source : "";
  if (!course || !applySources.includes(source)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (hasBatch(course.id) && !applyBatchOptions(course.id).includes(batch)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  // 복수신청 추가 과정(2026-12-16, 2026-12-22 중상급 허용): 인텐시브·커플 전용은 별도 신청이라 함께 받지 않는다.
  const extras = readExtras(body.extras, course.id);
  const oneDayMode = body.mode === "oneday";
  if (oneDayMode && (!hasDayOption(course.id) || batch !== applyDayBatch || (extras.rows || []).length)) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!extras.ok || !applyWindow(course.id, undefined, oneDayMode ? "oneday" : "").open || extras.rows.some(({ course: extra }) => !applyWindow(extra.id).open)) {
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
  if (source === "기타" && !sourceOther) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // 일일수강의 모든 선택 날짜를 확인하고, 해당 회차의 정해진 요금으로 다시 계산한다.
  let weekLine = "";
  let dayCount = 1;
  if (batch === applyDayBatch && hasDayOption(course.id)) {
    const now = new Date();
    const allowed = remainingWeeks(course.id, now, body.mode === "oneday");
    const weeks = readWeeks(body.weeks ?? (body.week ? [body.week] : null), allowed);
    if (!weeks.ok) {
      return Response.json({ ok: false, error: "invalid" }, { status: 400 });
    }
    weekLine = `[신청 주차: ${weeks.label}]`;
    dayCount = weeks.count;
  }
  // 중상급(기본·추가 과정 모두)에서 쁘락띠까 패키지를 함께 신청하면 수업료에 더해 합계를 서버에서 다시 계산한다.
  // 기본 과정이 중상급 일일수강이면 패키지는 붙지 않는다.
  const packageOnPrimary = hasPackage(course.id) && batch !== applyDayBatch;
  const packageOnExtra = extras.rows.some((row) => hasPackage(row.course.id));
  const withPackage = body.package === true && (packageOnPrimary || packageOnExtra);
  const basePrice = withPackage && packageOnPrimary ? applyBatchPrice(course.id, batch) : "";
  const packageTotal = basePrice ? coupleTotal(course.id, addWon(basePrice, practicaPackagePrice), coupleRole) : "";
  // 복수신청 합계는 서버에서 다시 계산한다. 포지션 '커플'이면 과정마다 두 배다.
  const primaryAmount = primaryPrice(course.id, batch, withPackage && packageOnPrimary, coupleRole, dayCount);
  const extraAmounts = extras.rows.map((row) => {
    const base = applyExtraPrice(row.course.id, row.batch);
    const withPack = withPackage && hasPackage(row.course.id) && base && !/^0+만원$/.test(base);
    return coupleTotal(row.course.id, withPack ? addWon(base, practicaPackagePrice) : base, coupleRole);
  });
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
    withPackage ? `[쁘락띠까 패키지 함께 신청${total ? ` · 합계 ${total}` : ""}]` : "",
    weekLine,
    note,
  ].filter(Boolean);
  const shared = {
    role,
    package: "",
    total,
    name,
    depositor,
    phone,
    source: source === "기타" ? `기타: ${sourceOther}` : source,
    note: noteLines.join("\n"),
  };
  const payloads = [
    {
      ...shared,
      package: withPackage && packageOnPrimary ? "쁘락띠까 패키지 함께 신청" : "",
      course: course.option,
      batch: applyBatchLabel(course.id, batch, withPackage && packageOnPrimary, coupleRole, dayCount),
    },
    ...extras.rows.map((row) => ({
      ...shared,
      package: withPackage && hasPackage(row.course.id) ? "쁘락띠까 패키지 함께 신청" : "",
      course: row.course.option,
      batch: applyBatchLabel(row.course.id, row.batch, withPackage && hasPackage(row.course.id), coupleRole),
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

/** 선택한 회차는 현재 신청할 수 있는 날짜와 일치해야 한다. */
function readWeeks(value, allowed) {
  if (!Array.isArray(value) || !value.length || value.length > 30) return { ok: false };
  const found = new Set();
  for (const item of value) {
    const row = allowed.find(({ weekNo, date }) => weekNo === Number(item?.weekNo) && date === item?.date);
    if (!row) return { ok: false };
    found.add(row);
  }
  const labels = allowed.filter((row) => found.has(row))
    .map(({ weekNo, date }) => `${weekNo}주차 (${monthDay(date)})`);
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
  const base = batch === applyDayBatch ? dayWeeksTotal(id, dayCount) : applyBatchPrice(id, batch);
  if (!base) return "";
  return coupleTotal(id, withPackage ? addWon(base, practicaPackagePrice) : base, coupleRole);
}
