import { calendarEvents } from "@/lib/calendar";

/** 개인레슨 신청 규칙(2026-12-22 지운 님 지시).
 *  엘리&지운: 1회 25만원, 5회(3개월 이내) 112만5천원(10% 할인),
 *  10회(6개월 이내) 200만원(20% 할인). 엘리·지운 단독: 1회 15만원,
 *  10회(6개월 이내) 135만원(10% 할인). 스튜디오 엘리 대관료는 1회 1만원 별도.
 *  희망 시간은 낮 12시부터 30분 단위, 1시간 레슨이 밤 12시까지 끝나야 한다.
 *  그룹 일정 앞에서는 레슨이 일정 시작 30분 전까지 끝나야 하고,
 *  일정이 끝난 뒤부터는 다시 신청할 수 있다.
 *  매주 수요일은 17:30까지만 가능해 마지막 시작은 16:30이다. */

export const privateTeachers = [
  { id: "jiwoon", sheetName: "지운", plans: [
    { count: 1, tuition: 150000 },
    { count: 10, tuition: 1350000, months: 6, discount: 10 },
  ] },
  { id: "elly", sheetName: "엘리", plans: [
    { count: 1, tuition: 150000 },
    { count: 10, tuition: 1350000, months: 6, discount: 10 },
  ] },
  { id: "together", sheetName: "지운&엘리", plans: [
    { count: 1, tuition: 250000 },
    { count: 5, tuition: 1125000, months: 3, discount: 10 },
    { count: 10, tuition: 2000000, months: 6, discount: 20 },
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
export function privateTimeSlots(date, now) {
  const events = privateBlockingEvents(date);
  const isWednesday = new Date(`${date}T00:00:00Z`).getUTCDay() === 3;
  const slots = [];
  for (let start = 12 * 60; start <= 23 * 60; start += 30) {
    const end = start + 60;
    let reason = "";
    let blockedBy = null;
    if (date < now.date || (date === now.date && start <= now.minutes)) {
      reason = "past";
    } else if (isWednesday && end > 17 * 60 + 30) {
      reason = "wednesday";
    } else {
      blockedBy = events.find((event) => start < event.endMin && end > event.startMin - 30) || null;
      if (blockedBy) reason = blockedBy.allDay ? "away" : "schedule";
    }
    slots.push({ start, end, startTime: timeOf(start), endTime: timeOf(end), available: !reason, reason, blockedBy });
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
