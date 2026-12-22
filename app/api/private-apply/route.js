import { fetchPrivateBooked } from "@/lib/privateBooked";
import {
  isBookedSlot,
  isOwnRentalOnlySlot,
  isPrivateSlotAvailable,
  minutesOf,
  privateAmounts,
  privateCounts,
  privatePlaces,
  privatePlan,
  privateTeacherById,
  seoulNow,
  timeOf,
} from "@/lib/privateLesson";

/** 개인레슨 신청 전용 접수(2026-12-22 지운 님 지시).
 *  일반 수업 신청(/api/apply)과 분리해, 시트의 '개인레슨 일정' 탭에만 적는다.
 *  피클 자동분배가 읽는 '신청' 탭에는 넣지 않는다.
 *  배포된 Apps Script가 개인레슨을 지원하는지 먼저 확인하고,
 *  지원하지 않으면 일반 신청 탭에 섞이지 않게 접수하지 않는다. */
export async function POST(request) {
  const url = process.env.PRIVATE_APPLY_WEBAPP_URL || process.env.APPLY_WEBAPP_URL;
  if (!url) {
    return Response.json({ ok: false, error: "unconfigured" }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const teacher = body.teacher ? privateTeacherById(body.teacher) : null;
  const count = body.count === "" || body.count == null ? "" : Number(body.count);
  const rawSchedules = Array.isArray(body.schedules)
    ? body.schedules
    : body.date && body.startTime
      ? [{ date: body.date, startTime: body.startTime }]
      : [];
  const schedules = [];
  const seenSchedules = new Set();
  for (const item of rawSchedules.slice(0, 11)) {
    const itemDate = String(item?.date || "");
    const itemStart = String(item?.startTime || "");
    const key = `${itemDate} ${itemStart}`;
    if (seenSchedules.has(key)) continue;
    seenSchedules.add(key);
    schedules.push({ date: itemDate, startTime: itemStart });
  }
  const place = String(body.place || "");
  const name = clip(body.name, 80);
  const phone = clip(body.phone, 30);
  const note = clip(body.note, 2000);
  // 선생님·이름·휴대폰·개인정보 동의는 필수. 횟수·날짜·시간·장소는 선택이다.
  const teacherInvalid = !teacher;
  const countInvalid = count !== "" && (!privateCounts.includes(count) || (teacher && !privatePlan(teacher.id, count)));
  const schedulesInvalid = rawSchedules.length > 10 || schedules.some((item) =>
    !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
    minutesOf(item.startTime) == null ||
    !isPrivateSlotAvailable(item.date, item.startTime, seoulNow()));
  const placeInvalid = (Boolean(place) && !privatePlaces.includes(place)) ||
    (schedules.some((item) => isOwnRentalOnlySlot(item.date, item.startTime)) && place !== "hongdae");
  if (
    teacherInvalid ||
    countInvalid ||
    schedulesInvalid ||
    placeInvalid ||
    !name ||
    !phone ||
    body.consent !== true
  ) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const amounts = teacher && count ? privateAmounts(teacher.id, count, place) : null;
  const payload = {
    type: "private",
    status: "신청",
    teacher: teacher ? teacher.sheetName : "",
    count,
    date: schedules.map((item) => item.date).join("\n"),
    startTime: schedules.map((item) => item.startTime).join("\n"),
    endTime: schedules.map((item) => timeOf(minutesOf(item.startTime) + 60)).join("\n"),
    place: place === "studio" ? "스튜디오 엘리" : place === "hongdae" ? "홍대 인근 연습실" : "",
    name,
    phone,
    tuition: amounts ? amounts.tuition : "",
    rental: amounts ? amounts.rental : "",
    total: amounts ? amounts.total : "",
    note,
  };

  try {
    const booked = schedules.length ? await fetchPrivateBooked() : [];
    if (schedules.some((item) => isBookedSlot(item.date, item.startTime, booked, teacher?.id))) {
      return Response.json({ ok: false, error: "booked" }, { status: 409 });
    }
    if (!(await supportsPrivateSheet(url))) {
      return Response.json({ ok: false, error: "sheet_unconfigured" }, { status: 503 });
    }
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
    if (!result.ok || data.ok !== true || data.private !== true) {
      return Response.json({ ok: false, error: "upstream" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
}

async function supportsPrivateSheet(url) {
  try {
    const pingUrl = new URL(url);
    pingUrl.searchParams.set("privatePing", "1");
    const response = await fetch(pingUrl, { redirect: "follow" });
    const data = await response.json().catch(() => ({}));
    return response.ok && data.ok === true && data.private === true;
  } catch {
    return false;
  }
}

function clip(value, max) {
  return String(value || "").trim().slice(0, max);
}
