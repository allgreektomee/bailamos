import {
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
  const date = String(body.date || "");
  const startTime = String(body.startTime || "");
  const place = String(body.place || "");
  const name = clip(body.name, 80);
  const phone = clip(body.phone, 30);
  const depositor = clip(body.depositor, 80);
  const rawNote = clip(body.note, 2000);
  // 입금자명은 선택 항목. 시트에 남도록 남기고 싶은 말 앞에 붙여 보낸다.
  const note = depositor ? `[입금자명: ${depositor}]${rawNote ? ` ${rawNote}` : ""}` : rawNote;
  // 선생님·이름·휴대폰·개인정보 동의는 필수. 횟수·날짜·시간·장소는 선택이다.
  const teacherInvalid = !teacher;
  const countInvalid = count !== "" && (!privateCounts.includes(count) || (teacher && !privatePlan(teacher.id, count)));
  const dateInvalid = Boolean(date) && !/^\d{4}-\d{2}-\d{2}$/.test(date);
  const timeInvalid = Boolean(startTime) && minutesOf(startTime) == null;
  const placeInvalid = Boolean(place) && !privatePlaces.includes(place);
  const slotInvalid = Boolean(date && startTime) && !dateInvalid && !timeInvalid &&
    !isPrivateSlotAvailable(date, startTime, seoulNow());
  if (
    teacherInvalid ||
    countInvalid ||
    dateInvalid ||
    timeInvalid ||
    placeInvalid ||
    slotInvalid ||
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
    date,
    startTime,
    endTime: startTime ? timeOf(minutesOf(startTime) + 60) : "",
    place: place === "studio" ? "스튜디오 엘리" : place === "hongdae" ? "홍대 인근 연습실" : "",
    name,
    phone,
    tuition: amounts ? amounts.tuition : "",
    rental: amounts ? amounts.rental : "",
    total: amounts ? amounts.total : "",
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
