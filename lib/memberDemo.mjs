// Isolated, fictional member records for preview only. No production requests.
export const DEMO_COURSES = [
  { id: "upper", title: "중상급 정규반", date: "2027-01-03", time: "14:30–15:50", dates: ["2027-01-03","2027-01-10","2027-01-17","2027-01-24","2027-01-31","2027-02-14","2027-02-21","2027-02-28"], full: 240000, day: 35000 },
  { id: "practica", title: "가이드 쁘락띠까", date: "2027-01-03", time: "16:00–19:00", dates: ["2027-01-03","2027-01-10","2027-01-17","2027-01-24","2027-01-31","2027-02-14","2027-02-21","2027-02-28","2027-03-07","2027-03-21","2027-03-28","2027-04-11"], full: 130000, day: 14000 },
  { id: "advanced", title: "상급 정규반", date: "2027-01-07", time: "20:00–21:20", dates: ["2027-01-07","2027-01-14","2027-01-21","2027-01-28","2027-02-04","2027-02-11","2027-02-18","2027-02-25"], full: 280000, day: 40000 },
  { id: "beginner", title: "초급 4기", date: "2027-01-30", time: "18:10–19:10", dates: ["2027-01-30","2027-02-13","2027-02-20","2027-02-27","2027-03-06","2027-03-20","2027-03-27","2027-04-10"], full: 100000, day: null },
];
export const INITIAL = {
  profile: { nickname:"체험회원", phone:"010-0000-0000", role:"리더", depositor:"체험입금자" },
  applications: [
    { id:"demo-web", course:"upper", mode:"full", dates:[], fee:240000, paid:true, source:"홈페이지", request:null },
    { id:"demo-past", course:"past", title:"지난 시즌 초중급", mode:"full", dates:["2026-12-05","2026-12-12","2026-12-19"], fee:160000, paid:true, source:"홈페이지", attendance:["출석","출석","결석"], past:true, request:null },
  ],
  interests:["beginner"], settings:{ opening:true, openingDays:"7", sameDay:true, sameDayTime:"09:00", change:true, payment:true, application:true }, loggedIn:false, keep:false,
};
export const won = (value) => Number(value).toLocaleString("ko-KR")+"원";
export function duplicate(applications, course, mode, dates) {
  return applications.some(a => !a.past && a.course===course && (a.mode==="full" || mode==="full" || a.dates.some(d=>dates.includes(d))));
}
export function demoApply(state,courseId,mode,dates,role,depositor) {
  const course=DEMO_COURSES.find(c=>c.id===courseId);
  if(!course || !["full","day"].includes(mode) || !["리더","팔로워","커플"].includes(role) || !depositor.trim()) return {ok:false,error:"필수 항목을 확인하세요."};
  dates=[...new Set(dates)].sort();
  if(courseId==="beginner" && role==="커플") return {ok:false,error:"초급은 리더 또는 팔로워를 선택하세요."};
  if(mode==="day" && (!course.day || !dates.length || dates.some(d=>!course.dates.includes(d)))) return {ok:false,error:"일일수강 날짜를 선택하세요."};
  if(duplicate(state.applications,courseId,mode,dates)) return {ok:false,error:"이미 신청한 수업 또는 날짜입니다."};
  const fee=(mode==="full"?course.full:course.day*dates.length)*(role==="커플"?2:1);
  const row={id:"demo-"+(state.applications.length+1),course:courseId, mode,dates:mode==="full"?[]:dates,fee,paid:false,source:"앱",request:null};
  return {ok:true,state:{...state,profile:{...state.profile,role,depositor:depositor.trim()},applications:[...state.applications,row]}};
}
export function calendarText(course, dates) {
  const stamp = "20261223T000000Z";
  const clean = (s)=>String(s).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/[,;]/g,"\\$&");
  const [start,end]=course.time.split("–").map(x=>x.replace(":","")+"00");
  const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Bailamos Tango//Member Demo//KO","CALSCALE:GREGORIAN"];
  for(const date of dates){const d=date.replaceAll("-","");lines.push("BEGIN:VEVENT","UID:demo-"+course.id+"-"+d+"@btstango.com","DTSTAMP:"+stamp,"DTSTART:"+d+"T"+start+"+0900","DTEND:"+d+"T"+end+"+0900","SUMMARY:"+clean("[시험] "+course.title),"LOCATION:"+clean("스튜디오 엘리"),"DESCRIPTION:시험 일정입니다. 실제 수업 신청이 아닙니다.","END:VEVENT");}
  return [...lines,"END:VCALENDAR",""].join("\r\n").replace(/(DT(?:START|END):)(\d{8}T\d{4})\d{2}\+0900/g,(_,p,v)=>{const d=new Date(v.slice(0,4)+"-"+v.slice(4,6)+"-"+v.slice(6,8)+"T"+v.slice(9,11)+":"+v.slice(11,13)+":00+09:00"); return p+d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");});
}
