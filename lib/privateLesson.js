import { calendarEvents } from "@/lib/calendar";

/** 개인레슨 신청 규칙(2026-12-22 지운 님 지시).
 *  엘리&지운: 1회 25만원, 5회(3개월 이내, 5% 할인) 118만 7천 5백원,
 *  10회(6개월 이내, 10% 할인) 225만원. 엘리·지운 단독: 1회 15만원,
 *  5회(3개월 이내, 5% 할인) 71만 2천 5백원, 10회(6개월 이내, 10% 할인) 135만원.
 *  둘이 하는 것과 혼자 하는 것 모두 5회 5%, 10회 10%로 통일했다(2026-12-26 지운 님 지시). 스튜디오 엘리 대관료는 1회 1만원 별도.
 *  희망 시간은 낮 12시부터 30분 단위, 1시간 레슨이 밤 12시까지 끝나야 한다.
 *  그룹 일정 앞에서는 일정 시작 1시간 전까지만 시작할 수 있다
 *  (예: 그룹 20:00 시작이면 마지막 시작 19:00). 일정이 끝난 뒤부터는
 *  다시 신청할 수 있고, 마지막 레슨은 밤 12시에 끝난다.
 *  매주 수요일은 18:00 시작이 마지막이다(2026-12-22 지운 님 지시).
 *  예외로 매월 첫째 수요일은 밤 12시까지 가능하되, 19:00부터는
 *  본인 대관(홍대 인근 연습실)으로만 신청할 수 있다. */

export const privateTeachers = [
  { id: "jiwoon", sheetName: "지운", plans: [
    { count: 1, tuition: 150000 },
    { count: 5, tuition: 712500, months: 3, discount: 5 },
    { count: 10, tuition: 1350000, months: 6, discount: 10 },
  ] },
  { id: "elly", sheetName: "엘리", plans: [
    { count: 1, tuition: 150000 },
    { count: 5, tuition: 712500, months: 3, discount: 5 },
    { count: 10, tuition: 1350000, months: 6, discount: 10 },
  ] },
  { id: "together", sheetName: "지운&엘리", plans: [
    { count: 1, tuition: 250000 },
    { count: 5, tuition: 1187500, months: 3, discount: 5 },
    { count: 10, tuition: 2250000, months: 6, discount: 10 },
  ] },
];

export const privateCounts = [1, 5, 10];
export const privatePlaces = ["studio", "hongdae"];
export const privateRentalPerSession = 10000;

export function privateTeacherById(id) {
  return privateTeachers.find((teacher) => teacher.id === id) || null;
}

export function privatePlansForTeacher(teacherId) {
  return privateTeacherById(teacherId)?.plans || [];
}

export function privateCountsForTeacher(teacherId) {
  return privatePlansForTeacher(teacherId).map((plan) => plan.count);
}

export function privatePlan(teacherId, count) {
  const sessions = Number(count);
  return privatePlansForTeacher(teacherId).find((plan) => plan.count === sessions) || null;
}

export function privateAmounts(teacherId, count, place) {
  const plan = privatePlan(teacherId, count);
  if (!plan) return null;
  const tuition = plan.tuition;
  const rental = place === "hongdae" ? 0 : privateRentalPerSession * plan.count;
  return { tuition, rental, total: tuition + rental };
}

export function minutesOf(time) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function timeOf(minutes) {
  const value = ((minutes % 1440) + 1440) % 1440;
  if (minutes === 1440) return "24:00";
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

const AWAY_EVENT_KEYS = new Set(["singapore", "beijing", "hongkong"]);
const BLOCKING_KINDS = new Set(["class", "intensive", "special", "practica", "milonga", "event"]);

/** 달력 일정을 개인레슨을 막는 시간 구간으로 바꾼다.
 *  중급·사까다 뒤 쁘락(note=practica2130)은 21:30까지 이어지므로 끝을 늘린다.
 *  해외 일정은 그날 하루를 막고, 기념일처럼 시간 없는 행사는 막지 않는다. */
export function privateBlockingEvents(date) {
  return calendarEvents
    .filter((event) => event.date <= date && date <= (event.end || event.date) && BLOCKING_KINDS.has(event.kind))
    .map((event) => {
      if (AWAY_EVENT_KEYS.has(event.key)) {
        return { ...event, startMin: 0, endMin: 1440, allDay: true };
      }
      const range = String(event.time || "").match(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
      if (!range) return null;
      const startMin = minutesOf(range[1]);
      let endMin = minutesOf(range[2]);
      if (endMin != null && endMin <= startMin) endMin += 1440;
      if (event.note === "practica2130") endMin = Math.max(endMin, minutesOf("21:30"));
      return { ...event, startMin, endMin, allDay: false };
    })
    .filter(Boolean)
    .sort((a, b) => a.startMin - b.startMin);
}

/** 날짜별 시작 가능 시간. now는 한국 시각 기준 {date, minutes}로 받는다. */
/** 매월 첫째 수요일 19:00부터는 본인 대관으로만 신청할 수 있다. */
export function isOwnRentalOnlySlot(date, startTime) {
  const start = minutesOf(startTime);
  return isFirstWednesday(date) && start != null && start >= 19 * 60;
}

function isFirstWednesday(date) {
  const day = Number(String(date).slice(8, 10));
  return new Date(`${date}T00:00:00Z`).getUTCDay() === 3 && day <= 7;
}

const BOOKED_TEACHERS = {
  jiwoon: ["지운", "지운&엘리"],
  elly: ["엘리", "지운&엘리"],
  together: ["지운", "엘리", "지운&엘리"],
};

/** 이미 신청된 개인레슨과 겹치는지. booked는 {teacher, date, startTime, endTime} 목록이다.
 *  지운 신청은 지운·엘리&지운을, 엘리 신청은 엘리·엘리&지운을, 함께 신청은 모두를 막는다. */
export function isBookedSlot(date, startTime, booked = [], teacherId = "") {
  const start = minutesOf(startTime);
  if (start == null) return false;
  const end = start + 60;
  const teachers = BOOKED_TEACHERS[teacherId] || BOOKED_TEACHERS.together;
  return (booked || []).some((item) => {
    if (!item || item.date !== date || !teachers.includes(item.teacher)) return false;
    const bookedStart = minutesOf(item.startTime);
    const bookedEnd = minutesOf(item.endTime) ?? (bookedStart == null ? null : bookedStart + 60);
    return bookedStart != null && bookedEnd != null && start < bookedEnd && bookedStart < end;
  });
}

export function privateTimeSlots(date, now, booked = [], teacherId = "") {
  const events = privateBlockingEvents(date);
  const isWednesday = new Date(`${date}T00:00:00Z`).getUTCDay() === 3;
  const firstWednesday = isFirstWednesday(date);
  const slots = [];
  for (let start = 12 * 60; start <= 23 * 60; start += 30) {
    const end = start + 60;
    let reason = "";
    let blockedBy = null;
    if (date < now.date || (date === now.date && start <= now.minutes)) {
      reason = "past";
    } else if (isWednesday && !firstWednesday && start > 18 * 60) {
      reason = "wednesday";
    } else if (isBookedSlot(date, timeOf(start), booked, teacherId)) {
      reason = "booked";
    } else {
      blockedBy = events.find((event) => start < event.endMin && start > event.startMin - 60) || null;
      if (blockedBy) reason = blockedBy.allDay ? "away" : "schedule";
    }
    slots.push({ start, end, startTime: timeOf(start), endTime: timeOf(end), available: !reason, reason, blockedBy, ownRentalOnly: firstWednesday && start >= 19 * 60 });
  }
  return slots;
}

export function isPrivateSlotAvailable(date, startTime, now) {
  return privateTimeSlots(date, now).some((slot) => slot.startTime === startTime && slot.available);
}

/** 서버·화면 공통 한국 현재 시각. */
export function seoulNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: `${value.year}-${value.month}-${value.day}`,
    minutes: Number(value.hour) * 60 + Number(value.minute),
  };
}
