import {
  isPrivateSlotAvailable,
  privateAmounts,
  privateCounts,
  privatePlaces,
  privateTeacherById,
  seoulNow,
  timeOf,
  minutesOf,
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

  const teacher = privateTeacherById(body.teacher);
  const count = Number(body.count);
  const date = String(body.date || "");
  const startTime = String(body.startTime || "");
  const place = String(body.place || "");
  const name = clip(body.name, 80);
  const phone = clip(body.phone, 30);
  const note = clip(body.note, 2000);
  if (
    !teacher ||
    !privateCounts.includes(count) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !privatePlaces.includes(place) ||
    !name ||
    !phone ||
    body.consent !== true ||
    !isPrivateSlotAvailable(date, startTime, seoulNow())
  ) {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  const amounts = privateAmounts(teacher.id, count, place);
  const payload = {
    type: "private",
    status: "신청",
    teacher: teacher.sheetName,
    count,
    date,
    startTime,
    endTime: timeOf(minutesOf(startTime) + 60),
    place: place === "studio" ? "스튜디오 엘리" : "홍대 인근 연습실",
    name,
    phone,
    tuition: amounts.tuition,
    rental: amounts.rental,
    total: amounts.total,
    note,
  };

  try {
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
