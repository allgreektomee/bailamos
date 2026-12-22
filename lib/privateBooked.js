/** 이미 신청된 개인레슨 시간만 시트에서 읽어 온다(개인정보 없음).
 *  Apps Script 웹 앱의 privateBooked 응답을 쓴다. 실패하면 빈 목록이라
 *  화면은 기존 그룹 일정 규칙만으로 동작한다. */
export async function fetchPrivateBooked() {
  const url = process.env.PRIVATE_APPLY_WEBAPP_URL || process.env.APPLY_WEBAPP_URL;
  if (!url) return [];
  try {
    const bookedUrl = new URL(url);
    bookedUrl.searchParams.set("privateBooked", "1");
    const response = await fetch(bookedUrl, { redirect: "follow", cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok !== true || !Array.isArray(data.booked)) return [];
    return data.booked.filter((item) =>
      item && /^\d{4}-\d{2}-\d{2}$/.test(item.date || "") &&
      /^\d{1,2}:\d{2}$/.test(item.startTime || ""));
  } catch {
    return [];
  }
}
