import { fetchPrivateBooked } from "@/lib/privateBooked";

/** 개인레슨 달력에서 이미 신청된 시간을 비활성화하기 위한 목록.
 *  선생님·날짜·시간만 돌려주고 이름·연락처는 넣지 않는다. */
export async function GET() {
  const booked = await fetchPrivateBooked();
  return Response.json({ ok: true, booked }, { headers: { "Cache-Control": "no-store" } });
}
