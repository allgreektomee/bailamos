"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useContactDialog } from "@/components/ContactDialog";
import { useI18n } from "@/components/Language";
import { lastCalendarMonthFor, monthEvents, monthIndex } from "@/lib/calendar";
import { calName, longDate, practicaName } from "@/lib/i18n";
import {
  privateAmounts,
  privateBlockingEvents,
  privateCountsForTeacher,
  privatePlansForTeacher,
  privateRentalPerSession,
  privateTimeSlots,
  seoulNow,
} from "@/lib/privateLesson";
import { trackEvent } from "@/lib/analytics";
import { teachers } from "@/lib/teachers";

const LOCALES = { en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP", es: "es-ES" };
const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const boxOrder = ["together", "elly", "jiwoon"];

const labels = {
  ko: {
    contactIntro: "개인 레슨 신청 과정이 복잡 하신분은 바로 문의 하셔도 됩니다.", jiwoonKakao: "지운 카톡 문의", ellyKakao: "엘리 카톡 문의",
    count: "신청 횟수", time: "시간", oneHour: "1시간", fee: "수강료",
    togetherHead: "엘리&지운", soloHead: "엘리·지운 단독",
    countBody: "엘리&지운 1회·5회·10회\n엘리·지운 단독 1회·5회·10회\n5회-3개월 이내(5% 할인), 10회-6개월 이내(10% 할인)",
    feeBody: "엘리&지운\n1회 25만원\n5회 118만 7천 5백원(5% 할인)\n10회 225만원(10% 할인)\n엘리·지운 단독\n1회 15만원\n5회 71만 2천 5백원(5% 할인)\n10회 135만원(10% 할인)\n────────────\n※ 대관료 별도(회당 1만원)",
    who: "수강 대상", whoBody: "1인 혹은 커플, 빠른 시간에 레벨업을 하고 싶은 모든 분",
    place: "장소", placeBody: "스튜디오 엘리(대관료 1만원) 또는 홍대 인근 연습실 대관(수강생이 예약, 대관 시)",
    apply: "신청하기", teacher: "선생님", teacherChoice: "선생님 선택 (고민중이실 경우 지운 선택 후 상담 받으세요)", countScheduleChoice: "신청 횟수·일정 선택 (고민 중이실 경우 선택 하지마시고 상담부터 받으셔도 됩니다.)", teacherPlaceholder: "선생님을 골라 주세요", sessions: (n) => `${n}회`,
    guide: "횟수와 시간(선택)을 정해 신청하시면 선생님이 연락 하고 일정 상의, 확정 후 입금, 신청 완료 됩니다.",
    boxes: { together: "엘리&지운 개인레슨", elly: "엘리 개인레슨", jiwoon: "지운 개인레슨" },
    dropdown: { jiwoon: "지운", elly: "엘리", together: "지운&엘리" },
    perSession: (price) => `1회 ${price}`, calendar: "희망 날짜 선택", prevMonth: "이전 달", nextMonth: "다음 달",
    beforeNoon: "오후 12시 이전과 오전 12시 이후 시간을 원하실때는 문의 바랍니다.",
    calendarConsult: "아래 일정은 상담 후 결정 하셔도 됩니다.",
    wednesdayLimit: "수요일은 18:00 시작이 마지막입니다. 매월 첫째 수요일은 밤 12시까지 가능하고, 19:00부터는 본인 대관으로만 신청할 수 있습니다.", ownRentalOnly: "본인 대관만", ownRentalNote: "첫째 수요일 19:00부터는 본인 대관으로만 신청할 수 있어 스튜디오 엘리는 고를 수 없습니다.",
    groupSchedule: "그룹 수업 일정", noSchedule: "그룹 수업 일정이 없습니다.",
    pickDate: "날짜를 누르면 선택할 수 있는 시간이 나옵니다. 시간은 최대 10개까지 복수로 고를 수 있습니다.", pickTime: "희망 시간",
    available: "신청 가능", past: "지난 시간", schedule: "일정과 겹침", away: "해외 일정", wednesday: "수요일 18:00 마지막", booked: "이미 신청됨",
    selected: "희망 일시", notSelected: "아직 고르지 않았습니다.", selectedSchedules: "고른 일정", removeSchedule: "일정 지우기", maxSchedules: "일정은 최대 10개까지 고를 수 있습니다.",
    placeChoice: "장소 선택", studio: "스튜디오 엘리", studioNote: "대관료 1회 1만원 별도",
    hongdae: "홍대 인근 연습실", hongdaeNote: "수강생이 직접 예약",
    name: "이름(닉네임)", phone: "휴대폰 번호", note: "남기고 싶은 말", optional: "선택",
    tuition: "수강료", rental: "대관료", total: "합계", rentalNone: "없음",
    privacyTitle: "개인정보 수집·이용 동의",
    privacyBody: "수집 항목: 선생님·횟수·희망 날짜와 시간·장소·이름(닉네임)·휴대폰 번호·남기고 싶은 말 · 목적: 개인레슨 신청 접수와 일정 안내 · 보유 기간: 신청·안내에 필요한 기간",
    agree: "위 내용에 동의합니다.", submitNote: "신청완료시 곧 연락 드립니다.", submit: "개인레슨 신청하기", sending: "보내는 중",
    required: "선생님, 이름, 휴대폰 번호와 개인정보 동의를 확인해 주세요.",
    fail: "접수가 전달되지 않았습니다. 잠시 후 다시 보내 주세요.",
    unconfigured: "개인레슨 신청 시트 연결을 마무리 중입니다. 문의로 남겨 주세요.",
    inquire: "문의하기",
    done: "신청이 접수됐습니다. 선생님이 연락해 일정을 상의하고, 확정 후 입금하시면 신청이 완료됩니다.",
    money: (n) => {
      if (n % 10000 === 0) return `${n / 10000}만원`;
      if (n > 10000 && n % 100 === 0) {
        const man = Math.floor(n / 10000), rest = n % 10000;
        const cheon = Math.floor(rest / 1000), baek = Math.floor((rest % 1000) / 100);
        return `${man}만${cheon ? ` ${cheon}천` : ""}${baek ? ` ${baek}백` : ""}원`;
      }
      return `${n.toLocaleString("ko-KR")}원`;
    },
    withinMonths: (n) => `${n}개월 이내`, discount: (n) => `${n}% 할인`,
    rentalSeparate: "대관료 별도", notChosen: "선택 안 함", chooseTeacherFirst: "선생님을 먼저 골라 주세요.", selectedTeacher: "선택됨",
  },
  en: {
    contactIntro: "If the private-lesson application process feels complicated, feel free to contact us directly.", jiwoonKakao: "Ask Jiwoon on KakaoTalk", ellyKakao: "Ask Elly on KakaoTalk",
    count: "Sessions", time: "Duration", oneHour: "1 hour", fee: "Fee",
    togetherHead: "Elly & Jiwoon", soloHead: "Elly or Jiwoon alone",
    countBody: "Elly & Jiwoon: 1, 5, 10 sessions\nElly or Jiwoon alone: 1, 5, 10 sessions\n5 sessions-within 3 months (5% off), 10 sessions-within 6 months (10% off)",
    feeBody: "Elly & Jiwoon\n1 session: 250,000 won\n5 sessions: 1,187,500 won (5% off)\n10 sessions: 2,250,000 won (10% off)\nElly or Jiwoon alone\n1 session: 150,000 won\n5 sessions: 712,500 won (5% off)\n10 sessions: 1,350,000 won (10% off)\n────────────\n※ Rental extra: 10,000 won/session",
    who: "Who it is for", whoBody: "One person or a couple who wants to level up quickly",
    place: "Place", placeBody: "Studio Elly (10,000 won rental) or a practice room near Hongdae booked by the student",
    apply: "Apply", teacher: "Teacher", teacherChoice: "Choose a teacher (if unsure, choose Jiwoon and consult first)", countScheduleChoice: "Choose sessions and schedule (if unsure, leave them unselected and consult first.)", teacherPlaceholder: "Choose a teacher", sessions: (n) => `${n} session${n > 1 ? "s" : ""}`,
    guide: "Choose the number of sessions and a preferred time. The teacher will contact you to agree on the schedule; payment after confirmation completes your application.",
    boxes: { together: "Elly & Jiwoon private lesson", elly: "Elly private lesson", jiwoon: "Jiwoon private lesson" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `${price} per session`, calendar: "Choose a date", prevMonth: "Previous month", nextMonth: "Next month",
    beforeNoon: "Please contact us if you would like a time before noon or after midnight.",
    calendarConsult: "You may also decide on the schedule below after a consultation.",
    wednesdayLimit: "On Wednesdays, the last lesson starts at 18:00. On the first Wednesday of each month, lessons run until midnight, and from 19:00 only with your own rental.", ownRentalOnly: "Own rental only", ownRentalNote: "From 19:00 on the first Wednesday, only your own rental is available, so Studio Elly cannot be selected.",
    groupSchedule: "Group class schedule", noSchedule: "No group class is scheduled.",
    pickDate: "Tap a date to see available times. You can choose up to 10 times.", pickTime: "Preferred time",
    available: "Available", past: "Past time", schedule: "Conflicts with schedule", away: "Away schedule", wednesday: "Wed last start 18:00", booked: "Already booked",
    selected: "Preferred date and time", notSelected: "Not selected yet.", selectedSchedules: "Selected schedules", removeSchedule: "Remove schedule", maxSchedules: "You can choose up to 10 schedules.",
    placeChoice: "Place", studio: "Studio Elly", studioNote: "10,000 won rental per session extra",
    hongdae: "Practice room near Hongdae", hongdaeNote: "Booked by the student",
    name: "Name (nickname)", phone: "Mobile number", note: "Anything you want to tell us", optional: "optional",
    tuition: "Tuition", rental: "Rental", total: "Total", rentalNone: "None",
    privacyTitle: "Consent to collect and use personal information",
    privacyBody: "Items: teacher, sessions, preferred date and time, place, name (nickname), mobile number and note · Purpose: receiving your private-lesson application and arranging the schedule · Retention: as long as needed for the application and guidance",
    agree: "I agree to the above.", submitNote: "We will contact you shortly after your application is completed.", submit: "Apply for a private lesson", sending: "Sending",
    required: "Please check the teacher, your name, mobile number and privacy consent.",
    fail: "Your application was not delivered. Please try again shortly.",
    unconfigured: "The private-lesson sheet connection is being finished. Please contact us instead.",
    inquire: "Contact us",
    done: "Your application has been received. The teacher will contact you to agree on the schedule; payment after confirmation completes your application.",
    money: (n) => `${n.toLocaleString("en-US")} won`,
    withinMonths: (n) => `within ${n} months`, discount: (n) => `${n}% off`,
    rentalSeparate: "Studio rental extra", notChosen: "Not chosen", chooseTeacherFirst: "Please choose a teacher first.", selectedTeacher: "Selected",
  },
  zh: {
    contactIntro: "如果私教申请流程太复杂，可以直接咨询我们。", jiwoonKakao: "Jiwoon KakaoTalk 咨询", ellyKakao: "Elly KakaoTalk 咨询",
    count: "申请次数", time: "时间", oneHour: "1小时", fee: "学费",
    togetherHead: "Elly & Jiwoon", soloHead: "Elly 或 Jiwoon 单独",
    countBody: "Elly & Jiwoon：1次·5次·10次\nElly 或 Jiwoon 单独：1次·5次·10次\n5次-3个月内（95折），10次-6个月内（9折）",
    feeBody: "Elly & Jiwoon\n1次 25万韩元\n5次 118.75万韩元（95折）\n10次 225万韩元（9折）\nElly 或 Jiwoon 单独\n1次 15万韩元\n5次 71.25万韩元（95折）\n10次 135万韩元（9折）\n────────────\n※ 场地费另计（每次1万韩元）",
    who: "适合对象", whoBody: "一个人或情侣，希望在短时间内提升水平的所有人",
    place: "地点", placeBody: "Studio Elly（场地费1万韩元）或弘大附近练习室（由学员预订）",
    apply: "申请", teacher: "老师", teacherChoice: "选择老师（如不确定，请选择 Jiwoon 后先咨询）", countScheduleChoice: "选择次数和日程（如不确定，可不选择，先咨询。）", teacherPlaceholder: "请选择老师", sessions: (n) => `${n}次`,
    guide: "选好次数和希望时间后申请，老师会联系您商量日程；确认后付款，申请即完成。",
    boxes: { together: "Elly & Jiwoon 私教课", elly: "Elly 私教课", jiwoon: "Jiwoon 私教课" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `每次 ${price}`, calendar: "选择希望日期", prevMonth: "上个月", nextMonth: "下个月",
    beforeNoon: "如希望在中午12点之前或午夜12点之后上课，请咨询我们。",
    calendarConsult: "下面的日程也可以在咨询后决定。",
    wednesdayLimit: "周三最后一节18:00开始。每月第一个周三可至午夜，19:00起仅限自行预订场地。", ownRentalOnly: "仅限自行预订", ownRentalNote: "每月第一个周三19:00起仅限自行预订场地，不能选择Studio Elly。",
    groupSchedule: "团体课日程", noSchedule: "没有团体课日程。",
    pickDate: "点击日期即可查看可选择的时间。最多可选择10个时间。", pickTime: "希望时间",
    available: "可申请", past: "已过时间", schedule: "与日程冲突", away: "海外日程", wednesday: "周三最后18:00", booked: "已被申请",
    selected: "希望日期和时间", notSelected: "尚未选择。", selectedSchedules: "已选日程", removeSchedule: "删除日程", maxSchedules: "最多可选择10个日程。",
    placeChoice: "选择地点", studio: "Studio Elly", studioNote: "每次场地费1万韩元另计",
    hongdae: "弘大附近练习室", hongdaeNote: "由学员自行预订",
    name: "姓名（昵称）", phone: "手机号码", note: "想说的话", optional: "选填",
    tuition: "学费", rental: "场地费", total: "合计", rentalNone: "无",
    privacyTitle: "同意收集和使用个人信息",
    privacyBody: "收集项目：老师、次数、希望日期和时间、地点、姓名（昵称）、手机号码、留言 · 目的：受理私教申请并安排日程 · 保存期间：申请和指导所需期间",
    agree: "我同意以上内容。", submitNote: "申请完成后，我们会尽快与您联系。", submit: "申请私教课", sending: "发送中",
    required: "请确认老师、姓名、手机号码及个人信息同意。",
    fail: "申请未送达。请稍后再试。",
    unconfigured: "私教申请表连接正在完成中。请改用联系方式留言。",
    inquire: "咨询",
    done: "申请已收到。老师会联系您商量日程；确认后付款，申请即完成。",
    money: (n) => `${n / 10000}万韩元`,
    withinMonths: (n) => `${n}个月内`, discount: (n) => (n === 5 ? "95折" : n === 10 ? "9折" : n === 20 ? "8折" : `${n}%`),
    rentalSeparate: "场地费另计", notChosen: "未选择", chooseTeacherFirst: "请先选择老师。", selectedTeacher: "已选择",
  },
  ja: {
    contactIntro: "個人レッスンの申込手続きが複雑に感じる方は、直接お問い合わせいただいても構いません。", jiwoonKakao: "Jiwoon KakaoTalkで相談", ellyKakao: "Elly KakaoTalkで相談",
    count: "申込回数", time: "時間", oneHour: "1時間", fee: "受講料",
    togetherHead: "Elly & Jiwoon", soloHead: "Elly・Jiwoon 単独",
    countBody: "Elly & Jiwoon：1回·5回·10回\nElly・Jiwoon 単独：1回·5回·10回\n5回-3か月以内（5%割引）、10回-6か月以内（10%割引）",
    feeBody: "Elly & Jiwoon\n1回 25万ウォン\n5回 118.75万ウォン（5%割引）\n10回 225万ウォン（10%割引）\nElly・Jiwoon 単独\n1回 15万ウォン\n5回 71.25万ウォン（5%割引）\n10回 135万ウォン（10%割引）\n────────────\n※ 会場費別途（1回1万ウォン）",
    who: "対象", whoBody: "1人またはカップルで、短期間にレベルアップしたいすべての方",
    place: "場所", placeBody: "Studio Elly（会場費1万ウォン）または弘大近くの練習室（受講生が予約）",
    apply: "申し込む", teacher: "先生", teacherChoice: "先生を選ぶ（迷っている場合は Jiwoon を選んで、まず相談してください）", countScheduleChoice: "回数・日程を選ぶ（迷っている場合は選ばず、まず相談してください。）", teacherPlaceholder: "先生を選んでください", sessions: (n) => `${n}回`,
    guide: "回数と希望時間を選んで申し込むと、先生から連絡して日程を相談します。確定後の入金で申込完了です。",
    boxes: { together: "Elly & Jiwoon 個人レッスン", elly: "Elly 個人レッスン", jiwoon: "Jiwoon 個人レッスン" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon & Elly" },
    perSession: (price) => `1回 ${price}`, calendar: "希望日を選ぶ", prevMonth: "前の月", nextMonth: "次の月",
    beforeNoon: "12時より前、または午前0時以降をご希望の場合はお問い合わせください。",
    calendarConsult: "下記の日程は相談後に決めていただいても構いません。",
    wednesdayLimit: "水曜日は18:00開始が最後です。毎月第1水曜日は24時まで可能で、19:00からはご自身での会場予約のみです。", ownRentalOnly: "自己予約のみ", ownRentalNote: "第1水曜日19:00からは自己予約のみのため、Studio Ellyは選べません。",
    groupSchedule: "グループ授業の日程", noSchedule: "グループ授業の日程はありません。",
    pickDate: "日付を押すと選べる時間が表示されます。時間は最大10個まで選べます。", pickTime: "希望時間",
    available: "申込可能", past: "過ぎた時間", schedule: "日程と重なります", away: "海外日程", wednesday: "水曜最後18:00", booked: "申込済み",
    selected: "希望日時", notSelected: "まだ選んでいません。", selectedSchedules: "選んだ日程", removeSchedule: "日程を削除", maxSchedules: "日程は最大10個まで選べます。",
    placeChoice: "場所", studio: "Studio Elly", studioNote: "会場費1回1万ウォン別途",
    hongdae: "弘大近くの練習室", hongdaeNote: "受講生が予約",
    name: "お名前（ニックネーム）", phone: "携帯電話番号", note: "伝えたいこと", optional: "任意",
    tuition: "受講料", rental: "会場費", total: "合計", rentalNone: "なし",
    privacyTitle: "個人情報の収集・利用への同意",
    privacyBody: "収集項目：先生・回数・希望日時・場所・お名前（ニックネーム）・携帯電話番号・ご要望 · 目的：個人レッスンの申込受付と日程案内 · 保有期間：申込・案内に必要な期間",
    agree: "上記に同意します。", submitNote: "申込完了後、すぐにご連絡いたします。", submit: "個人レッスンを申し込む", sending: "送信中",
    required: "先生、お名前、携帯電話番号、個人情報への同意をご確認ください。",
    fail: "申込が届きませんでした。少し待ってからもう一度お送りください。",
    unconfigured: "個人レッスン申込シートの接続を仕上げています。お問い合わせからご連絡ください。",
    inquire: "問い合わせる",
    done: "申込を受け付けました。先生から連絡して日程を相談し、確定後の入金で申込完了です。",
    money: (n) => `${n / 10000}万ウォン`,
    withinMonths: (n) => `${n}か月以内`, discount: (n) => `${n}%割引`,
    rentalSeparate: "会場費別途", notChosen: "未選択", chooseTeacherFirst: "まず先生を選んでください。", selectedTeacher: "選択中",
  },
  es: {
    contactIntro: "Si el proceso de inscripción a la clase particular te resulta complicado, puedes consultarnos directamente.", jiwoonKakao: "Consultar a Jiwoon por KakaoTalk", ellyKakao: "Consultar a Elly por KakaoTalk",
    count: "Sesiones", time: "Duración", oneHour: "1 hora", fee: "Precio",
    togetherHead: "Elly y Jiwoon", soloHead: "Elly o Jiwoon en solitario",
    countBody: "Elly y Jiwoon: 1, 5, 10 sesiones\nElly o Jiwoon en solitario: 1, 5, 10 sesiones\n5 sesiones-en 3 meses (5% de descuento), 10 sesiones-en 6 meses (10% de descuento)",
    feeBody: "Elly y Jiwoon\n1 sesión: 250.000 wones\n5 sesiones: 1.187.500 wones (5% de descuento)\n10 sesiones: 2.250.000 wones (10% de descuento)\nElly o Jiwoon en solitario\n1 sesión: 150.000 wones\n5 sesiones: 712.500 wones (5% de descuento)\n10 sesiones: 1.350.000 wones (10% de descuento)\n────────────\n※ Alquiler aparte: 10.000 wones/sesión",
    who: "Para quién", whoBody: "Una persona o una pareja que quiera subir de nivel rápidamente",
    place: "Lugar", placeBody: "Studio Elly (alquiler 10.000 wones) o una sala de práctica cerca de Hongdae reservada por el alumno",
    apply: "Inscribirse", teacher: "Profesor", teacherChoice: "Elige profesor (si no estás seguro, elige a Jiwoon y consúltanos primero)", countScheduleChoice: "Elige sesiones y horario (si no estás seguro, déjalos sin elegir y consúltanos primero.)", teacherPlaceholder: "Elige un profesor", sessions: (n) => (n === 1 ? "1 sesión" : `${n} sesiones`),
    guide: "Elige el número de sesiones y un horario preferido. El profesor te contactará para acordar el horario; el pago tras la confirmación completa la inscripción.",
    boxes: { together: "Clase particular con Elly y Jiwoon", elly: "Clase particular con Elly", jiwoon: "Clase particular con Jiwoon" },
    dropdown: { jiwoon: "Jiwoon", elly: "Elly", together: "Jiwoon y Elly" },
    perSession: (price) => `${price} por sesión`, calendar: "Elige una fecha", prevMonth: "Mes anterior", nextMonth: "Mes siguiente",
    beforeNoon: "Consúltanos si quieres un horario antes de las 12:00 o después de medianoche.",
    calendarConsult: "También puedes decidir el horario siguiente después de una consulta.",
    wednesdayLimit: "Los miércoles la última clase empieza a las 18:00. El primer miércoles de cada mes hay clases hasta medianoche, y desde las 19:00 solo con alquiler propio.", ownRentalOnly: "Solo alquiler propio", ownRentalNote: "Desde las 19:00 del primer miércoles solo se puede con alquiler propio, por lo que Studio Elly no está disponible.",
    groupSchedule: "Horario de clases grupales", noSchedule: "No hay clase grupal programada.",
    pickDate: "Toca una fecha para ver los horarios disponibles. Puedes elegir hasta 10 horarios.", pickTime: "Horario preferido",
    available: "Disponible", past: "Hora pasada", schedule: "Choca con el horario", away: "Horario fuera", wednesday: "Mié última 18:00", booked: "Ya reservado",
    selected: "Fecha y hora preferidas", notSelected: "Aún no elegido.", selectedSchedules: "Horarios elegidos", removeSchedule: "Eliminar horario", maxSchedules: "Puedes elegir hasta 10 horarios.",
    placeChoice: "Lugar", studio: "Studio Elly", studioNote: "Alquiler de 10.000 wones por sesión aparte",
    hongdae: "Sala de práctica cerca de Hongdae", hongdaeNote: "Reservada por el alumno",
    name: "Nombre (apodo)", phone: "Número de móvil", note: "Algo que quieras decirnos", optional: "opcional",
    tuition: "Precio", rental: "Alquiler", total: "Total", rentalNone: "Ninguno",
    privacyTitle: "Consentimiento para recopilar y usar datos personales",
    privacyBody: "Datos: profesor, sesiones, fecha y hora preferidas, lugar, nombre (apodo), móvil y mensaje · Finalidad: recibir tu solicitud de clase particular y acordar el horario · Conservación: el tiempo necesario para la solicitud y la orientación",
    agree: "Acepto lo anterior.", submitNote: "Te contactaremos pronto cuando completes la solicitud.", submit: "Solicitar clase particular", sending: "Enviando",
    required: "Revisa el profesor, tu nombre, tu móvil y el consentimiento.",
    fail: "La solicitud no se entregó. Inténtalo de nuevo en un momento.",
    unconfigured: "Estamos terminando la conexión con la hoja de clases particulares. Escríbenos por contacto.",
    inquire: "Contactar",
    done: "Hemos recibido tu solicitud. El profesor te contactará para acordar el horario; el pago tras la confirmación completa la inscripción.",
    money: (n) => `${n.toLocaleString("es-ES")} wones`,
    withinMonths: (n) => `en ${n} meses`, discount: (n) => `${n}% de descuento`,
    rentalSeparate: "Alquiler aparte", notChosen: "Sin elegir", chooseTeacherFirst: "Elige primero un profesor.", selectedTeacher: "Seleccionado",
  },
};

function isoOf(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function eventLabel(event, lang) {
  const name = event.key === "practica" ? practicaName(event.season, lang) : calName(event.key, lang);
  return event.weekNo ? `${name} · ${event.weekNo}` : name;
}


function metaBody(body, L) {
  return body.split("\n").map((line, index) => {
    const head = line.startsWith(L.togetherHead) ? [L.togetherHead, "is-together"] : line.startsWith(L.soloHead) ? [L.soloHead, "is-solo"] : null;
    return (
      <span key={index} className="private-meta-line">
        {head ? <><strong className={`private-meta-head ${head[1]}`}>{head[0]}</strong>{line.slice(head[0].length)}</> : line}
      </span>
    );
  });
}

export default function PrivateLessonBooking() {
  const { lang } = useI18n();
  const { openContact } = useContactDialog();
  const L = labels[lang] || labels.ko;
  const jiwoonKakaoHref = teachers.find((teacher) => teacher.id === "jiwoon")?.kakao;
  const ellyKakaoHref = teachers.find((teacher) => teacher.id === "elly")?.kakao;
  const [now] = useState(() => seoulNow());
  const [teacher, setTeacher] = useState("");
  const [count, setCount] = useState("");
  const [boxesOpen, setBoxesOpen] = useState(false);
  const [monthCursor, setMonthCursor] = useState(() => {
    const [year, month] = now.date.split("-").map(Number);
    return { year, month };
  });
  const [date, setDate] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [scheduleError, setScheduleError] = useState("");
  const [place, setPlace] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("idle");
  const [booked, setBooked] = useState([]);
  const [error, setError] = useState("");
  const countRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/private-booked")
      .then((response) => response.json())
      .then((data) => { if (alive && data?.ok && Array.isArray(data.booked)) setBooked(data.booked); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const amounts = teacher && count ? privateAmounts(teacher, count, place) : null;
  const countOptions = privateCountsForTeacher(teacher);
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
  const slots = date ? privateTimeSlots(date, now, booked, teacher) : [];
  const needsOwnRental = schedules.some((item) => item.ownRentalOnly);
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

  function chooseTeacher(id) {
    setTeacher(id);
    if (count && !privateCountsForTeacher(id).includes(count)) setCount("");
    setBoxesOpen(false);
    requestAnimationFrame(() => countRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }


  function toggleSchedule(slot) {
    const exists = schedules.some((item) => item.date === date && item.startTime === slot.startTime);
    if (exists) {
      setSchedules(schedules.filter((item) => !(item.date === date && item.startTime === slot.startTime)));
      setScheduleError("");
      return;
    }
    if (schedules.length >= 10) {
      setScheduleError(L.maxSchedules);
      return;
    }
    setScheduleError("");
    setSchedules([...schedules, { date, startTime: slot.startTime, endTime: slot.endTime, ownRentalOnly: Boolean(slot.ownRentalOnly) }]);
    if (slot.ownRentalOnly) setPlace("hongdae");
  }

  function removeSchedule(index) {
    setSchedules(schedules.filter((_, itemIndex) => itemIndex !== index));
    setScheduleError("");
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!teacher || !name.trim() || !phone.trim() || !consent) {
      setError(L.required);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/private-apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacher, count, schedules, place, name: name.trim(), phone: phone.trim(), note: note.trim(), consent }),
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
        <p className="private-selected">{[teacher ? L.boxes[teacher] : "", count ? L.sessions(count) : ""].filter(Boolean).join(" · ")}</p>
        {schedules.length ? (
          <ol className="private-schedule-list">
            {schedules.map((item, index) => (
              <li key={`${item.date}-${item.startTime}`}><span className="private-schedule-order">{index + 1}</span>{longDate(lang, item.date)} {item.startTime}–{item.endTime}</li>
            ))}
          </ol>
        ) : null}
      </section>
    );
  }

  return (
    <section className="card private-booking">
      <div className="private-contact-box">
        <p>{L.contactIntro}</p>
        <div className="private-contact-actions">
          <a href={jiwoonKakaoHref}>{L.jiwoonKakao}</a>
          <a href={ellyKakaoHref}>{L.ellyKakao}</a>
        </div>
      </div>
      <dl className="meta private-meta">
        <dt>{L.count}</dt><dd>{metaBody(L.countBody, L)}</dd>
        <dt>{L.time}</dt><dd>{L.oneHour}</dd>
        <dt>{L.fee}</dt><dd>{metaBody(L.feeBody, L)}</dd>
        <dt>{L.who}</dt><dd>{L.whoBody}</dd>
        <dt>{L.place}</dt><dd>{L.placeBody}</dd>
      </dl>

      <form className="apply-form private-form" onSubmit={onSubmit} noValidate>
        <div className="apply-field">
          <span>{L.teacherChoice} <em className="apply-req">*</em></span>
          <button
            type="button"
            className={`private-teacher-toggle${teacher ? " is-selected" : ""}`}
            aria-expanded={boxesOpen}
            aria-required="true"
            onClick={() => setBoxesOpen((open) => !open)}
          >
            <strong>{teacher ? `✓ ${L.boxes[teacher]}` : L.teacherPlaceholder}</strong>
            <span aria-hidden="true">{boxesOpen ? "▴" : "▾"}</span>
          </button>
        </div>

        {boxesOpen ? (
          <ul className="lesson-grid private-teacher-grid">
            {boxOrder.map((id) => {
              const plans = privatePlansForTeacher(id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`lesson-card private-teacher-card${teacher === id ? " open is-selected" : ""}`}
                    aria-pressed={teacher === id}
                    onClick={() => chooseTeacher(id)}
                  >
                    <h3>{L.boxes[id]}</h3>
                    <ul className="private-price-lines">
                      {plans.map((plan) => (
                        <li key={plan.count}>
                          {L.sessions(plan.count)}{plan.months ? `(${L.withinMonths(plan.months)})` : ""} {L.money(plan.tuition)}{plan.discount ? `(${L.discount(plan.discount)})` : ""}
                        </li>
                      ))}
                      <li>{L.rentalSeparate}({plans.map((plan) => `${L.sessions(plan.count)} ${L.money(privateRentalPerSession * plan.count)}`).join(" · ")})</li>
                    </ul>
                    {teacher === id ? <p className="teacher-more">✓ {L.selectedTeacher}</p> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}

        {teacher ? (
          <>
            <fieldset className="apply-field private-count-schedule" ref={countRef}>
              <legend>{L.countScheduleChoice} <small>{L.optional}</small></legend>
              <div className={`apply-choices apply-split${countOptions.length === 3 ? " apply-split-3" : ""}`}>
                {countOptions.map((n) => (
                  <label key={n} className={count === n ? "apply-choice is-on" : "apply-choice"}>
                    <input type="radio" name="privateCount" value={n} checked={count === n} onChange={() => setCount(n)} />
                    {L.sessions(n)}
                  </label>
                ))}
              </div>
            </fieldset>

            <p className="private-guide">{L.guide}</p>

            <div className="private-calendar">
              <div className="private-calendar-head">
              <button type="button" onClick={() => moveMonth(-1)} disabled={cursorIndex <= firstMonth} aria-label={L.prevMonth}>‹</button>
              <h3>{monthTitle} <small>{L.optional}</small></h3>
              <button type="button" onClick={() => moveMonth(1)} disabled={cursorIndex >= lastMonth} aria-label={L.nextMonth}>›</button>
            </div>
            <p className="private-calendar-note">{L.beforeNoon}<br />{L.wednesdayLimit}<br />{L.calendarConsult}</p>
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
                    onClick={() => setDate(iso)}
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
                <p className="private-day-label">{L.pickTime} <small>{L.optional}</small></p>
                <div className="private-time-grid">
                  {slots.map((slot) => {
                    const order = schedules.findIndex((item) => item.date === date && item.startTime === slot.startTime);
                    return (
                    <button
                      key={slot.startTime}
                      type="button"
                      disabled={!slot.available && order < 0}
                      className={order >= 0 ? "is-selected" : ""}
                      aria-pressed={order >= 0}
                      title={slot.available ? L.available : L[slot.reason] || L.schedule}
                      onClick={() => toggleSchedule(slot)}
                    >
                      {order >= 0 ? <span className="private-slot-order">{order + 1}</span> : null}
                      <strong>{slot.startTime}–{slot.endTime}</strong>
                      <span>{slot.available ? (slot.ownRentalOnly ? L.ownRentalOnly : L.available) : L[slot.reason] || L.schedule}</span>
                    </button>
                    );
                  })}
                </div>
              </div>
            ) : <p className="private-pick-date">{L.pickDate}</p>}
            </div>
            {scheduleError ? <p className="private-schedule-error" role="alert">{scheduleError}</p> : null}
            {schedules.length ? (
              <div className="private-schedules">
                <p className="private-day-label">{L.selectedSchedules} ({schedules.length}/10)</p>
                <ol className="private-schedule-list">
                  {schedules.map((item, index) => (
                    <li key={`${item.date}-${item.startTime}`}>
                      <span className="private-schedule-order">{index + 1}</span>
                      <span>{longDate(lang, item.date)} {item.startTime}–{item.endTime}</span>
                      <button type="button" aria-label={`${index + 1}. ${L.removeSchedule}`} onClick={() => removeSchedule(index)}>×</button>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </>
        ) : null}

        {teacher ? (
        <>
        <p className="private-selected">
          {L.selected}: {schedules.length ? schedules.map((item, index) => `${index + 1}. ${longDate(lang, item.date)} ${item.startTime}–${item.endTime}`).join(" · ") : L.notSelected}
        </p>

        <fieldset className="apply-field">
          <legend>{L.placeChoice} <small>{L.optional}</small></legend>
          <div className="apply-choices private-place-choices">
            <label className={needsOwnRental ? "apply-choice is-locked" : place === "studio" ? "apply-choice is-on" : "apply-choice"}>
              <input type="radio" name="privatePlace" value="studio" checked={place === "studio"} disabled={needsOwnRental} onChange={() => setPlace("studio")} />
              <span>{L.studio}<small>{L.studioNote}</small></span>
            </label>
            <label className={place === "hongdae" ? "apply-choice is-on" : "apply-choice"}>
              <input type="radio" name="privatePlace" value="hongdae" checked={place === "hongdae"} onChange={() => setPlace("hongdae")} />
              <span>{L.hongdae}<small>{L.hongdaeNote}</small></span>
            </label>
            <label className={needsOwnRental ? "apply-choice is-locked" : place === "" ? "apply-choice is-on" : "apply-choice"}>
              <input type="radio" name="privatePlace" value="" checked={place === ""} disabled={needsOwnRental} onChange={() => setPlace("")} />
              <span>{L.notChosen}</span>
            </label>
          </div>
          {needsOwnRental ? <p className="private-schedule-error" role="note">{L.ownRentalNote}</p> : null}
        </fieldset>
        </>
        ) : null}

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
          <legend>{L.privacyTitle}</legend>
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
        <p className="private-submit-note">{L.submitNote}</p>
        <button type="submit" className="inquire-btn apply-submit-btn private-submit" disabled={status === "sending"}>
          {status !== "sending" ? (
            <span className="apply-arrows apply-arrows-left" aria-hidden="true"><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i><i>›</i></span>
          ) : null}
          <span>{status === "sending" ? L.sending : L.submit}</span>
          {status !== "sending" ? (
            <span className="apply-arrows apply-arrows-right" aria-hidden="true"><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i><i>‹</i></span>
          ) : null}
        </button>
      </form>
    </section>
  );
}
