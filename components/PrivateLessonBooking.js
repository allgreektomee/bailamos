"use client";

import { useMemo, useRef, useState } from "react";
import { useContactDialog } from "@/components/ContactDialog";
import { useI18n } from "@/components/Language";
import { lastCalendarMonthFor, monthEvents, monthIndex } from "@/lib/calendar";
import { calName, longDate, practicaName } from "@/lib/i18n";
import {
  privateAmounts,
  privateBlockingEvents,
  privateCounts,
  privateTeachers,
  privateTimeSlots,
  seoulNow,
} from "@/lib/privateLesson";
import { trackEvent } from "@/lib/analytics";

const LOCALES = { en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP", es: "es-ES" };
const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const boxOrder = ["together", "elly", "jiwoon"];

const labels = {
  ko: {
    count: "신청 횟수", time: "시간", oneHour: "1시간", fee: "수강료",
    feeBody: "선생님 1인 15만원 · 선생님 2인 25만원 · 대관료(스튜디오 엘리 사용 시 1만원) 별도",
    who: "수강 대상", whoBody: "1인 혹은 커플, 빠른 시간에 레벨업을 하고 싶은 모든 분",
    place: "장소", placeBody: "스튜디오 엘리(대관료 1만원) 또는 홍대 인근 연습실 대관(수강생이 예약, 대관 시)",
    apply: "신청하기", teacher: "선생님", sessions: (n) => `${n}회`,
    guide: "횟수와 시간(선택)을 정해 신청하시면 선생님이 연락 하고 일정 상의, 확정 후 입금, 신청 완료 됩니다.",
    boxes: { together: "엘리&지운 개인레슨", elly: "엘리 개인레슨", jiwoon: "지운 개인레슨" },
    dropdown: { jiwoon: "지운", elly: "엘리", together: "지운&엘리" },
    perSession: (price) => `1회 ${price}`, calendar: "희망 날짜 선택", prevMonth: "이전 달", nextMonth: "다음 달",
    beforeNoon: "12시 이전에 원하실 경우 문의 바랍니다.",
    groupSchedule: "그룹 수업 일정", noSchedule: "그룹 수업 일정이 없습니다.",
    pickDate: "날짜를 누르면 선택할 수 있는 시간이 나옵니다.", pickTime: "희망 시간",
    available: "신청 가능", past: "지난 시간", schedule: "일정과 겹침", away: "해외 일정",
    selected: "희망 일시", notSelected: "아직 고르지 않았습니다.",
    placeChoice: "장소 선택", studio: "스튜디오 엘리", studioNote: "대관료 1회 1만원 별도",
    hongdae: "홍대 인근 연습실", hongdaeNote: "수강생이 직접 예약",
    name: "이름(닉네임)", phone: "휴대폰 번호", note: "남기고 싶은 말", optional: "선택",
    tuition: "수강료", rental: "대관료", total: "합계", rentalNone: "없음",
    privacyTitle: "개인정보 수집·이용 동의",
    privacyBody: "수집 항목: 선생님·횟수·희망 날짜와 시간·장소·이름(닉네임)·휴대폰 번호·남기고 싶은 말 · 목적: 개인레슨 신청 접수와 일정 안내 · 보유 기간: 신청·안내에 필요한 기간",
    agree: "위 내용에 동의합니다.", submit: "개인레슨 신청하기", sending: "보내는 중",
    required: "선생님, 횟수, 희망 날짜·시간, 장소, 이름, 휴대폰 번호와 개인정보 동의를 확인해 주세요.",
    fail: "접수가 전달되지 않았습니다. 잠시 후 다시 보내 주세요.",
    unconfigured: "개인레슨 신청 시트 연결을 마무리 중입니다. 문의로 남겨 주세요.",
    inquire: "문의하기",
    done: "신청이 접수됐습니다. 선생님이 연락해 일정을 상의하고, 확정 후 입금하시면 신청이 완료됩니다.",
    money: (n) => (n % 10000 === 0 ? `${n / 10000}만원` : `${n.toLocaleString("ko-KR")}원`),
  },
  en: {
    count: "Sessions", time: "Duration", oneHour: "1 hour", fee: "Fee",
    feeBody: "One teacher 150,000 won · Two teachers 250,000 won · Studio Elly rental 10,000 won extra",
    who: "Who it is for", whoBody: "One person or a couple who wants to level up quickly",
    place: "Place", placeBody: "Studio Elly (10,000 won rental) or a practice room near Hongdae booked by the student",
    apply: "Apply", teacher: "Teacher", sessions: (n) => `${n} session${n > 1 ? "s" : ""}`,
    guide: "Choose the number of sessions and a preferred time. The teacher will contact you to agree on the schedule; payment after confirmation completes your application.",
    boxes: { together: "Elly & Jiwoon private lesson", elly: "Elly private lesson", jiwoon: "Jiwoon private lesson" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `${price} per session`, calendar: "Choose a date", prevMonth: "Previous month", nextMonth: "Next month",
    beforeNoon: "Please contact us if you would like a time before noon.",
    groupSchedule: "Group class schedule", noSchedule: "No group class is scheduled.",
    pickDate: "Tap a date to see available times.", pickTime: "Preferred time",
    available: "Available", past: "Past time", schedule: "Conflicts with schedule", away: "Away schedule",
    selected: "Preferred date and time", notSelected: "Not selected yet.",
    placeChoice: "Place", studio: "Studio Elly", studioNote: "10,000 won rental per session extra",
    hongdae: "Practice room near Hongdae", hongdaeNote: "Booked by the student",
    name: "Name (nickname)", phone: "Mobile number", note: "Anything you want to tell us", optional: "optional",
    tuition: "Tuition", rental: "Rental", total: "Total", rentalNone: "None",
    privacyTitle: "Consent to collect and use personal information",
    privacyBody: "Items: teacher, sessions, preferred date and time, place, name (nickname), mobile number and note · Purpose: receiving your private-lesson application and arranging the schedule · Retention: as long as needed for the application and guidance",
    agree: "I agree to the above.", submit: "Apply for a private lesson", sending: "Sending",
    required: "Please check the teacher, sessions, preferred date and time, place, name, mobile number and privacy consent.",
    fail: "Your application was not delivered. Please try again shortly.",
    unconfigured: "The private-lesson sheet connection is being finished. Please contact us instead.",
    inquire: "Contact us",
    done: "Your application has been received. The teacher will contact you to agree on the schedule; payment after confirmation completes your application.",
    money: (n) => `${n.toLocaleString("en-US")} won`,
  },
  zh: {
    count: "申请次数", time: "时间", oneHour: "1小时", fee: "学费",
    feeBody: "一位老师15万韩元 · 两位老师25万韩元 · 使用 Studio Elly 时场地费1万韩元另计",
    who: "适合对象", whoBody: "一个人或情侣，希望在短时间内提升水平的所有人",
    place: "地点", placeBody: "Studio Elly（场地费1万韩元）或弘大附近练习室（由学员预订）",
    apply: "申请", teacher: "老师", sessions: (n) => `${n}次`,
    guide: "选好次数和希望时间后申请，老师会联系您商量日程；确认后付款，申请即完成。",
    boxes: { together: "Elly & Jiwoon 私教课", elly: "Elly 私教课", jiwoon: "Jiwoon 私教课" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `每次 ${price}`, calendar: "选择希望日期", prevMonth: "上个月", nextMonth: "下个月",
    beforeNoon: "如希望在中午12点之前上课，请咨询我们。",
    groupSchedule: "团体课日程", noSchedule: "没有团体课日程。",
    pickDate: "点击日期即可查看可选择的时间。", pickTime: "希望时间",
    available: "可申请", past: "已过时间", schedule: "与日程冲突", away: "海外日程",
    selected: "希望日期和时间", notSelected: "尚未选择。",
    placeChoice: "选择地点", studio: "Studio Elly", studioNote: "每次场地费1万韩元另计",
    hongdae: "弘大附近练习室", hongdaeNote: "由学员自行预订",
    name: "姓名（昵称）", phone: "手机号码", note: "想说的话", optional: "选填",
    tuition: "学费", rental: "场地费", total: "合计", rentalNone: "无",
    privacyTitle: "同意收集和使用个人信息",
    privacyBody: "收集项目：老师、次数、希望日期和时间、地点、姓名（昵称）、手机号码、留言 · 目的：受理私教申请并安排日程 · 保存期间：申请和指导所需期间",
    agree: "我同意以上内容。", submit: "申请私教课", sending: "发送中",
    required: "请确认老师、次数、希望日期和时间、地点、姓名、手机号码及个人信息同意。",
    fail: "申请未送达。请稍后再试。",
    unconfigured: "私教申请表连接正在完成中。请改用联系方式留言。",
    inquire: "咨询",
    done: "申请已收到。老师会联系您商量日程；确认后付款，申请即完成。",
    money: (n) => `${n / 10000}万韩元`,
  },
  ja: {
    count: "申込回数", time: "時間", oneHour: "1時間", fee: "受講料",
    feeBody: "先生1人 15万ウォン · 先生2人 25万ウォン · Studio Elly 使用時の会場費1万ウォンは別途",
    who: "対象", whoBody: "1人またはカップルで、短期間にレベルアップしたいすべての方",
    place: "場所", placeBody: "Studio Elly（会場費1万ウォン）または弘大近くの練習室（受講生が予約）",
    apply: "申し込む", teacher: "先生", sessions: (n) => `${n}回`,
    guide: "回数と希望時間を選んで申し込むと、先生から連絡して日程を相談します。確定後の入金で申込完了です。",
    boxes: { together: "Elly & Jiwoon 個人レッスン", elly: "Elly 個人レッスン", jiwoon: "Jiwoon 個人レッスン" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `1回 ${price}`, calendar: "希望日を選ぶ", prevMonth: "前の月", nextMonth: "次の月",
    beforeNoon: "12時より前をご希望の場合はお問い合わせください。",
    groupSchedule: "グループ授業の日程", noSchedule: "グループ授業の日程はありません。",
    pickDate: "日付を押すと選べる時間が表示されます。", pickTime: "希望時間",
    available: "申込可能", past: "過ぎた時間", schedule: "日程と重なります", away: "海外日程",
    selected: "希望日時", notSelected: "まだ選んでいません。",
    placeChoice: "場所", studio: "Studio Elly", studioNote: "会場費1回1万ウォン別途",
    hongdae: "弘大近くの練習室", hongdaeNote: "受講生が予約",
    name: "お名前（ニックネーム）", phone: "携帯電話番号", note: "伝えたいこと", optional: "任意",
    tuition: "受講料", rental: "会場費", total: "合計", rentalNone: "なし",
    privacyTitle: "個人情報の収集・利用への同意",
    privacyBody: "収集項目：先生・回数・希望日時・場所・お名前（ニックネーム）・携帯電話番号・ご要望 · 目的：個人レッスンの申込受付と日程案内 · 保有期間：申込・案内に必要な期間",
    agree: "上記に同意します。", submit: "個人レッスンを申し込む", sending: "送信中",
    required: "先生、回数、希望日時、場所、お名前、携帯電話番号、個人情報への同意をご確認ください。",
    fail: "申込が届きませんでした。少し待ってからもう一度お送りください。",
    unconfigured: "個人レッスン申込シートの接続を仕上げています。お問い合わせからご連絡ください。",
    inquire: "問い合わせる",
    done: "申込を受け付けました。先生から連絡して日程を相談し、確定後の入金で申込完了です。",
    money: (n) => `${n / 10000}万ウォン`,
  },
  es: {
    count: "Sesiones", time: "Duración", oneHour: "1 hora", fee: "Precio",
    feeBody: "Un profesor 150.000 wones · Dos profesores 250.000 wones · Alquiler de Studio Elly 10.000 wones aparte",
    who: "Para quién", whoBody: "Una persona o una pareja que quiera subir de nivel rápidamente",
    place: "Lugar", placeBody: "Studio Elly (alquiler 10.000 wones) o una sala de práctica cerca de Hongdae reservada por el alumno",
    apply: "Inscribirse", teacher: "Profesor", sessions: (n) => (n === 1 ? "1 sesión" : `${n} sesiones`),
    guide: "Elige el número de sesiones y un horario preferido. El profesor te contactará para acordar el horario; el pago tras la confirmación completa la inscripción.",
    boxes: { together: "Clase particular con Elly y Jiwoon", elly: "Clase particular con Elly", jiwoon: "Clase particular con Jiwoon" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon y Elly" },
    perSession: (price) => `${price} por sesión`, calendar: "Elige una fecha", prevMonth: "Mes anterior", nextMonth: "Mes siguiente",
    beforeNoon: "Consúltanos si quieres un horario antes de las 12:00.",
    groupSchedule: "Horario de clases grupales", noSchedule: "No hay clase grupal programada.",
    pickDate: "Toca una fecha para ver los horarios disponibles.", pickTime: "Horario preferido",
    available: "Disponible", past: "Hora pasada", schedule: "Choca con el horario", away: "Horario fuera",
    selected: "Fecha y hora preferidas", notSelected: "Aún no elegido.",
    placeChoice: "Lugar", studio: "Studio Elly", studioNote: "Alquiler de 10.000 wones por sesión aparte",
    hongdae: "Sala de práctica cerca de Hongdae", hongdaeNote: "Reservada por el alumno",
    name: "Nombre (apodo)", phone: "Número de móvil", note: "Algo que quieras decirnos", optional: "opcional",
    tuition: "Precio", rental: "Alquiler", total: "Total", rentalNone: "Ninguno",
    privacyTitle: "Consentimiento para recopilar y usar datos personales",
    privacyBody: "Datos: profesor, sesiones, fecha y hora preferidas, lugar, nombre (apodo), móvil y mensaje · Finalidad: recibir tu solicitud de clase particular y acordar el horario · Conservación: el tiempo necesario para la solicitud y la orientación",
    agree: "Acepto lo anterior.", submit: "Solicitar clase particular", sending: "Enviando",
    required: "Revisa el profesor, las sesiones, la fecha y hora, el lugar, el nombre, el móvil y el consentimiento.",
    fail: "La solicitud no se entregó. Inténtalo de nuevo en un momento.",
    unconfigured: "Estamos terminando la conexión con la hoja de clases particulares. Escríbenos por contacto.",
    inquire: "Contactar",
    done: "Hemos recibido tu solicitud. El profesor te contactará para acordar el horario; el pago tras la confirmación completa la inscripción.",
    money: (n) => `${n.toLocaleString("es-ES")} wones`,
  },
};

function isoOf(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function eventLabel(event, lang) {
  const name = event.key === "practica" ? practicaName(event.season, lang) : calName(event.key, lang);
  return event.weekNo ? `${name} · ${event.weekNo}` : name;
}

export default function PrivateLessonBooking() {
  const { lang } = useI18n();
  const { openContact } = useContactDialog();
  const L = labels[lang] || labels.ko;
  const [now] = useState(() => seoulNow());
  const [teacher, setTeacher] = useState("together");
  const [count, setCount] = useState(1);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [monthCursor, setMonthCursor] = useState(() => {
    const [year, month] = now.date.split("-").map(Number);
    return { year, month };
  });
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [place, setPlace] = useState("studio");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const calendarRef = useRef(null);

  const amounts = privateAmounts(teacher, count, place);
  const eventsByDate = useMemo(() => {
    const map = new Map();
    for (const event of monthEvents(monthCursor.year, monthCursor.month)) {
      if (!["class", "intensive", "special", "practica", "milonga", "event"].includes(event.kind)) continue;
      if (event.kind === "event" && !event.time && !["singapore", "beijing", "hongkong"].includes(event.key)) continue;
      const rows = map.get(event.date) || [];
      rows.push(event);
      map.set(event.date, rows);
    }
    return map;
  }, [monthCursor]);
  const selectedEvents = date ? privateBlockingEvents(date) : [];
  const slots = date ? privateTimeSlots(date, now) : [];
  const firstMonth = monthIndex(Number(now.date.slice(0, 4)), Number(now.date.slice(5, 7)));
  const cursorIndex = monthIndex(monthCursor.year, monthCursor.month);
  const lastMonth = lastCalendarMonthFor(now.date);
  const firstDow = new Date(monthCursor.year, monthCursor.month - 1, 1).getDay();
  const daysInMonth = new Date(monthCursor.year, monthCursor.month, 0).getDate();
  const cells = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7) cells.push(null);
  const monthTitle = new Intl.DateTimeFormat(LOCALES[lang] || "ko-KR", { year: "numeric", month: "long" })
    .format(new Date(monthCursor.year, monthCursor.month - 1, 1));

  function moveMonth(delta) {
    setMonthCursor((current) => {
      const next = new Date(current.year, current.month - 1 + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() + 1 };
    });
  }

  function chooseTeacher(id, openCalendar) {
    setTeacher(id);
    if (openCalendar) {
      setCalendarOpen(true);
      requestAnimationFrame(() => calendarRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!teacher || !count || !date || !startTime || !place || !name.trim() || !phone.trim() || !consent) {
      setError(L.required);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/private-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacher, count, date, startTime, place, name: name.trim(), phone: phone.trim(), note: note.trim(), consent }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) {
        setStatus("idle");
        setError(data.error === "sheet_unconfigured" || data.error === "unconfigured" ? L.unconfigured : L.fail);
        return;
      }
      setStatus("sent");
      trackEvent("generate_lead", { course: "private", lead_source: "private_lesson" });
    } catch {
      setStatus("idle");
      setError(L.fail);
    }
  }

  if (status === "sent") {
    return (
      <section className="card private-booking">
        <p className="private-done" role="status">{L.done}</p>
        <p className="private-selected">{L.selected}: {longDate(lang, date)} {startTime} · {L.boxes[teacher]} · {L.sessions(count)}</p>
      </section>
    );
  }

  return (
    <section className="card private-booking">
      <dl className="meta private-meta">
        <dt>{L.count}</dt><dd>{privateCounts.map((n) => L.sessions(n)).join(" · ")}</dd>
        <dt>{L.time}</dt><dd>{L.oneHour}</dd>
        <dt>{L.fee}</dt><dd>{L.feeBody}</dd>
        <dt>{L.who}</dt><dd>{L.whoBody}</dd>
        <dt>{L.place}</dt><dd>{L.placeBody}</dd>
      </dl>

      <form className="apply-form private-form" onSubmit={onSubmit} noValidate>
        <div className="apply-pair">
          <label className="apply-field">
            <span>{L.apply} · {L.teacher} <em className="apply-req">*</em></span>
            <select value={teacher} onChange={(event) => chooseTeacher(event.target.value, false)} required>
              {privateTeachers.map((item) => (
                <option key={item.id} value={item.id}>{L.dropdown[item.id]}</option>
              ))}
            </select>
          </label>
          <fieldset className="apply-field">
            <legend>{L.count} <em className="apply-req">*</em></legend>
            <div className="apply-choices apply-split apply-split-3">
              {privateCounts.map((n) => (
                <label key={n} className={count === n ? "apply-choice is-on" : "apply-choice"}>
                  <input type="radio" name="privateCount" value={n} checked={count === n} onChange={() => setCount(n)} />
                  {L.sessions(n)}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <p className="private-guide">{L.guide}</p>

        <ul className="lesson-grid private-teacher-grid">
          {boxOrder.map((id) => {
            const item = privateTeachers.find((row) => row.id === id);
            const open = teacher === id && calendarOpen;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`lesson-card private-teacher-card${teacher === id ? " open is-selected" : ""}`}
                  aria-expanded={open}
                  onClick={() => chooseTeacher(id, true)}
                >
                  <h3>{L.boxes[id]}</h3>
                  <p className="lesson-count">{L.perSession(L.money(item.price))} · {L.oneHour}</p>
                  <p className="teacher-more">{L.calendar} ▾</p>
                </button>
              </li>
            );
          })}
        </ul>

        {calendarOpen ? (
          <div className="private-calendar" ref={calendarRef}>
            <div className="private-calendar-head">
              <button type="button" onClick={() => moveMonth(-1)} disabled={cursorIndex <= firstMonth} aria-label={L.prevMonth}>‹</button>
              <h3>{monthTitle}</h3>
              <button type="button" onClick={() => moveMonth(1)} disabled={cursorIndex >= lastMonth} aria-label={L.nextMonth}>›</button>
            </div>
            <p className="private-calendar-note">{L.beforeNoon}</p>
            <div className="private-calendar-grid" role="grid" aria-label={L.calendar}>
              {DOW.map((day) => <div key={day} className="private-calendar-dow">{day}</div>)}
              {cells.map((day, index) => {
                if (!day) return <div key={`empty-${index}`} className="private-calendar-cell is-empty" />;
                const iso = isoOf(monthCursor.year, monthCursor.month, day);
                const dayEvents = eventsByDate.get(iso) || [];
                const past = iso < now.date;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={past}
                    className={`private-calendar-cell${date === iso ? " is-selected" : ""}${iso === now.date ? " is-today" : ""}`}
                    aria-pressed={date === iso}
                    onClick={() => { setDate(iso); setStartTime(""); }}
                  >
                    <strong>{day}</strong>
                    {dayEvents.slice(0, 2).map((item, eventIndex) => (
                      <span key={`${item.key}-${item.time}-${eventIndex}`} className={`private-calendar-event ${item.kind}`}>
                        {item.time ? `${item.time.split("–")[0]} ` : ""}{eventLabel(item, lang)}
                      </span>
                    ))}
                    {dayEvents.length > 2 ? <span className="private-calendar-more">+{dayEvents.length - 2}</span> : null}
                  </button>
                );
              })}
            </div>

            {date ? (
              <div className="private-day">
                <h4>{longDate(lang, date)}</h4>
                <p className="private-day-label">{L.groupSchedule}</p>
                {selectedEvents.length ? (
                  <ul className="private-day-events">
                    {selectedEvents.map((item, index) => (
                      <li key={`${item.key}-${item.time}-${index}`}>
                        <span>{item.allDay ? "" : item.time}</span> {eventLabel(item, lang)}
                      </li>
                    ))}
                  </ul>
                ) : <p className="private-day-empty">{L.noSchedule}</p>}
                <p className="private-day-label">{L.pickTime} <em className="apply-req">*</em></p>
                <div className="private-time-grid">
                  {slots.map((slot) => (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available}
                      className={startTime === slot.startTime ? "is-selected" : ""}
                      title={slot.available ? L.available : L[slot.reason] || L.schedule}
                      onClick={() => setStartTime(slot.startTime)}
                    >
                      <strong>{slot.startTime}–{slot.endTime}</strong>
                      <span>{slot.available ? L.available : L[slot.reason] || L.schedule}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : <p className="private-pick-date">{L.pickDate}</p>}
          </div>
        ) : null}

        <p className="private-selected">
          {L.selected}: {date && startTime ? `${longDate(lang, date)} ${startTime}–${slots.find((slot) => slot.startTime === startTime)?.endTime || ""}` : L.notSelected}
        </p>

        <fieldset className="apply-field">
          <legend>{L.placeChoice} <em className="apply-req">*</em></legend>
          <div className="apply-choices private-place-choices">
            <label className={place === "studio" ? "apply-choice is-on" : "apply-choice"}>
              <input type="radio" name="privatePlace" value="studio" checked={place === "studio"} onChange={() => setPlace("studio")} />
              <span>{L.studio}<small>{L.studioNote}</small></span>
            </label>
            <label className={place === "hongdae" ? "apply-choice is-on" : "apply-choice"}>
              <input type="radio" name="privatePlace" value="hongdae" checked={place === "hongdae"} onChange={() => setPlace("hongdae")} />
              <span>{L.hongdae}<small>{L.hongdaeNote}</small></span>
            </label>
          </div>
        </fieldset>

        <div className="apply-pair">
          <label className="apply-field">
            <span>{L.name} <em className="apply-req">*</em></span>
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
          </label>
          <label className="apply-field">
            <span>{L.phone} <em className="apply-req">*</em></span>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" required />
          </label>
        </div>

        <label className="apply-field">
          <span>{L.note} <small>{L.optional}</small></span>
          <textarea value={note} onChange={(event) => setNote(event.target.value)} />
        </label>

        {amounts ? (
          <dl className="private-amounts">
            <div><dt>{L.tuition}</dt><dd>{L.money(amounts.tuition)}</dd></div>
            <div><dt>{L.rental}</dt><dd>{amounts.rental ? L.money(amounts.rental) : L.rentalNone}</dd></div>
            <div className="is-total"><dt>{L.total}</dt><dd>{L.money(amounts.total)}</dd></div>
          </dl>
        ) : null}

        <fieldset className="apply-field private-privacy">
          <legend>{L.privacyTitle} <em className="apply-req">*</em></legend>
          <p>{L.privacyBody}</p>
          <label>
            <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
            {L.agree}
          </label>
        </fieldset>

        {error ? (
          <div className="private-error" role="alert">
            <p>{error}</p>
            <button type="button" className="inquire-btn inquire-line" onClick={openContact}>{L.inquire}</button>
          </div>
        ) : null}
        <button type="submit" className="inquire-btn private-submit" disabled={status === "sending"}>
          {status === "sending" ? L.sending : L.submit}
        </button>
      </form>
    </section>
  );
}
