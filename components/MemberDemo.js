"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { DEMO_COURSES, INITIAL, demoApply, duplicate, calendarText, won } from "@/lib/memberDemo.mjs";
import styles from "./MemberDemo.module.css";

const KEY="bt-member-demo-v1";
const account="000-0000-0000 (시험용)";
const tabs=[["home","홈","⌂"],["courses","수업 신청","＋"],["mine","내 수업","▣"],["alerts","알림","♧"],["profile","내 정보","◎"]];
const dateLabel=d=>d.slice(5).replace("-","/");

function saveCalendar(course,dates){
 const blob=new Blob([calendarText(course,dates)],{type:"text/calendar;charset=utf-8"});
 const url=URL.createObjectURL(blob); const a=document.createElement("a");a.href=url;a.download="bailamos-demo.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export default function MemberDemo(){
 const [data,setData]=useState(INITIAL);
 const [ready,setReady]=useState(false);
 const [tab,setTab]=useState("home");
 const [courseId,setCourseId]=useState("practica");
 const [mode,setMode]=useState("full");
 const [dates,setDates]=useState([]);
 const [role,setRole]=useState("리더");
 const [depositor,setDepositor]=useState("체험입금자");
 const [message,setMessage]=useState("");
 const [calendar,setCalendar]=useState(false);
 const [editName,setEditName]=useState("");
 const [editPhone,setEditPhone]=useState("010-0000-0000");
 const [verified,setVerified]=useState(false);
 const [request,setRequest]=useState(null);
 const [requestText,setRequestText]=useState("");
 useEffect(()=>{const id=requestAnimationFrame(()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s?.profile&&Array.isArray(s.applications)){setData({...s,loggedIn:s.keep&&s.loggedIn});setRole(s.profile.role);setDepositor(s.profile.depositor);}}catch{}setReady(true);});return()=>cancelAnimationFrame(id)},[]);
 useEffect(()=>{if(ready){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}}},[data,ready]);
 const course=DEMO_COURSES.find(c=>c.id===courseId);
 const fee=(mode==="full"?course.full:(course.day||0)*dates.length)*(role==="커플"&&course.id!=="beginner"?2:1);
 const current=data.applications.filter(a=>!a.past);
 const paid=current.filter(a=>a.paid).length;
 const upcoming=current.flatMap(a=>{const c=DEMO_COURSES.find(c=>c.id===a.course);return (a.mode==="full"?c?.dates:a.dates)?.map(date=>({a,c,date}))||[]}).sort((a,b)=>a.date.localeCompare(b.date));
 const toggleDate=d=>setDates(old=>old.includes(d)?old.filter(x=>x!==d):[...old,d]);
 const go=(t)=>{setTab(t);setMessage("");setCalendar(false);setRequest(null);if(t==="courses"){setRole(data.profile.role);setDepositor(data.profile.depositor);}if(t==="profile"){setEditName(data.profile.nickname);setEditPhone(data.profile.phone);setVerified(false);}};
 const notify=s=>setMessage(s);
 const copy=async(value)=>{try{await navigator.clipboard.writeText(value);notify("시험용 정보가 복사됐어요.");}catch{notify("복사가 어려우면 직접 선택해 복사하세요.");}};
 const setSetting=(key,value)=>setData(d=>({...d,settings:{...d.settings,[key]:value}}));
 const toggleInterest=id=>setData(d=>({...d,interests:d.interests.includes(id)?d.interests.filter(x=>x!==id):[...d.interests,id]}));
 const apply=()=>{if(!data.loggedIn){go("profile");notify("시험 계정으로 로그인한 후 신청해 보세요.");return;}const result=demoApply(data,courseId,mode,dates,course.id==="beginner"&&role==="커플"?"리더":role,depositor);if(result.ok){setData(result.state);go("mine");notify("시험 신청 완료. 실제 신청·입금·문자는 전송하지 않았습니다.");}else notify(result.error);};
 return <main className={styles.shell}>
  <div className={styles.demoBanner}>시험판 · 예시 데이터만 표시 · 실제 신청·입금·문자·푸시 없음</div>
  <header className={styles.header}><div><p className={styles.eyebrow}>BAILAMOS TANGO</p><h1>나의 탱고</h1><p>수업과 연습, 한곳에서.</p></div><div className={styles.avatar}>BT</div></header>
  <nav className={styles.nav} aria-label="앱 메뉴">{tabs.map(([key,title,icon])=><button type="button" aria-current={tab===key?"page":undefined} key={key} onClick={()=>go(key)} className={tab===key?styles.active:""}><span aria-hidden="true">{icon}</span>{title}</button>)}</nav>
  {message&&<p className={styles.feedback} role="status">{message}</p>}
  {tab==="home"&&<>
   <section className={styles.hero}><small>수강생 전용</small><h2>{data.loggedIn?data.profile.nickname+"님, 반가워요.":"안녕하세요."}</h2><p>{data.loggedIn?"다음 수업을 확인하고 탱고를 즐겨요.":"시험 계정으로 수강생 기능을 둘러보세요."}</p><button onClick={()=>go(data.loggedIn?"mine":"profile")}>{data.loggedIn?"내 수업 보기":"로그인 체험하기"}</button></section>
   {data.loggedIn&&<div className={styles.stats}><div><strong>{current.length}</strong>신청 수업</div><div><strong>{paid}</strong>입금 확인 완료</div><div><strong>{data.interests.length}</strong>관심 수업</div></div>}
   <section className={styles.card}><h2>다가오는 개강</h2>{DEMO_COURSES.map(c=><div className={styles.list} key={c.id}><div><b>{c.title}</b><small>{dateLabel(c.date)} · {c.time}</small></div><button className={styles.light} onClick={()=>toggleInterest(c.id)}>{data.interests.includes(c.id)?"★ 관심 등록됨":"☆ 관심 등록"}</button></div>)}</section>
   <div className={styles.links}><Link href="/#visit">스튜디오 위치 · 지도 ↗</Link><Link href="/">공식 홈페이지 ↗</Link></div>
  </>}
  {tab==="courses"&&<section className={styles.card}><h2>수업 신청</h2><p className={styles.muted}>예시 수업입니다. 실제 신청은 공식 홈페이지에서만 가능합니다.</p>
   <label>수업 선택<select value={courseId} onChange={e=>{setCourseId(e.target.value);setMode("full");setDates([]);if(e.target.value==="beginner"&&role==="커플")setRole("리더");}}>{DEMO_COURSES.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
   <div className={styles.choice}><button className={mode==="full"?styles.selected:styles.light} onClick={()=>{setMode("full");setDates([])}}>전체 수강</button>{course.day&&<button className={mode==="day"?styles.selected:styles.light} onClick={()=>setMode("day")}>일일수강</button>}</div>
   {mode==="day"&&<div className={styles.choice}>{course.dates.map(d=><button disabled={duplicate(data.applications,course.id,"day",[d])} className={dates.includes(d)?styles.selected:styles.light} key={d} onClick={()=>toggleDate(d)}>{dateLabel(d)}</button>)}</div>}
   {data.loggedIn&&<><label>닉네임<input readOnly value={data.profile.nickname}/></label><label>전화번호<input readOnly value={data.profile.phone}/></label></>}
   <label>역할<select value={course.id==="beginner"&&role==="커플"?"리더":role} onChange={e=>setRole(e.target.value)}>{(course.id==="beginner"?["리더","팔로워"]:["리더","팔로워","커플"]).map(x=><option key={x}>{x}</option>)}</select></label>
   <label>입금자명 (가상)<input maxLength={30} value={depositor} onChange={e=>setDepositor(e.target.value)}/></label>
   <div className={styles.pay}><small>납부할 수강료 (예시)</small><strong>{won(fee)}</strong><div className={styles.choice}><button className={styles.light} onClick={()=>copy(String(fee))}>금액 복사</button><button className={styles.light} onClick={()=>copy(account)}>시험 계좌 복사</button></div></div>
   {data.loggedIn&&duplicate(data.applications,courseId,mode,dates)?<p className={styles.feedback}>이미 신청한 수업 또는 날짜입니다.</p>:<button className={styles.primary} onClick={apply}>시험 신청하기</button>}
   <p className={styles.muted}>실제 접수, 입금, 결제는 진행하지 않습니다. 실제 입금자 정보는 입력하지 마세요.</p></section>}
  {tab==="mine"&&(!data.loggedIn?<section className={styles.card}><h2>내 수업을 확인하려면</h2><button className={styles.primary} onClick={()=>go("profile")}>로그인 체험하기</button></section>:<>
   <section className={styles.card}><div className={styles.heading}><h2>내 수업</h2><button className={styles.light} onClick={()=>setCalendar(x=>!x)}>{calendar?"수강 목록":"내 수업 달력"}</button></div>
   {calendar?upcoming.map(({a,c,date})=><div className={styles.list} key={a.id+date}><div><b>{dateLabel(date)} · {c.title}</b><small>{c.time} · 스튜디오 엘리</small></div><button className={styles.light} onClick={()=>saveCalendar(c,[date])}>캘린더 추가</button></div>):current.map(a=>{const c=DEMO_COURSES.find(c=>c.id===a.course);return <article className={styles.enrollment} key={a.id}><div className={styles.heading}><h3>{c.title}</h3><span className={a.paid?styles.good:styles.pending}>{a.paid?"입금 확인 완료":"입금 확인 전"}</span></div><small>{a.source} 신청 · {a.mode==="full"?"전체 수강":"일일수강 "+a.dates.map(dateLabel).join(", ")}</small><p>납부할 수강료 <b>{won(a.fee)}</b></p><div className={styles.choice}><button className={styles.light} onClick={()=>copy(String(a.fee))}>금액 복사</button><button className={styles.light} onClick={()=>copy(account)}>시험 계좌 복사</button></div><details><summary>주차별 출석 현황</summary>{(a.mode==="full"?c.dates:a.dates).map((d,i)=><div className={styles.list} key={d}><span>{i+1}회 · {dateLabel(d)}</span><small>수업 예정</small></div>)}</details><div className={styles.choice}><Link className={styles.light} href="/#visit">장소·지도</Link><button className={styles.light} onClick={()=>saveCalendar(c,a.mode==="full"?c.dates:a.dates)}>캘린더 추가</button><button className={styles.light} onClick={()=>{setRequest(a.id);setRequestText("")}}>변경·취소 요청</button></div>{a.request&&<p className={styles.feedback}>시험 요청 기록: {a.request}</p>}{request===a.id&&<form onSubmit={e=>{e.preventDefault();setData(d=>({...d,applications:d.applications.map(x=>x.id===a.id?{...x,request:requestText}:x)}));setRequest(null);notify("시험 요청이 기록되었습니다. 외부로 전송하지 않았습니다.");}}><label>요청 내용<textarea required value={requestText} onChange={e=>setRequestText(e.target.value)} placeholder="예: 날짜를 바꾸고 싶어요"/></label><button className={styles.primary}>시험 요청 저장</button></form>}</article>})}
   </section><section className={styles.card}><h2>수강 이력</h2>{data.applications.filter(a=>a.past).map(a=><details key={a.id}><summary>{a.title} · 출석 {a.attendance.filter(x=>x==="출석").length}/{a.attendance.length}</summary>{a.dates.map((d,i)=><div className={styles.list} key={d}><span>{dateLabel(d)}</span><span>{a.attendance[i]}</span></div>)}</details>)}</section></>)}
  {tab==="alerts"&&<section className={styles.card}><h2>알림 설정</h2><p className={styles.muted}>선택 내용을 이 기기의 시험판에 저장합니다. 실제 알림은 발송하지 않습니다.</p>
   {[[ "opening","관심 수업 개강일"],["sameDay","수업 당일"],["change","휴강·일정 변경"],["application","신청 확인"],["payment","입금 확인"]].map(([key,title])=><label className={styles.switch} key={key}><span>{title}</span><input type="checkbox" checked={data.settings[key]} onChange={e=>setSetting(key,e.target.checked)}/></label>)}
   {data.settings.opening&&<label>개강 알림 시점<select value={data.settings.openingDays} onChange={e=>setSetting("openingDays",e.target.value)}><option value="0">개강 당일</option><option value="1">하루 전</option><option value="3">3일 전</option><option value="7">7일 전</option><option value="30">한 달 전</option></select></label>}
   {data.settings.sameDay&&<label>수업 당일 알림 시간<input type="time" value={data.settings.sameDayTime} onChange={e=>setSetting("sameDayTime",e.target.value)}/></label>}
   <h3>알림 받을 관심 수업</h3>{DEMO_COURSES.map(c=><label className={styles.switch} key={c.id}><span>{c.title}</span><input type="checkbox" checked={data.interests.includes(c.id)} onChange={()=>toggleInterest(c.id)}/></label>)}</section>}
  {tab==="profile"&&<section className={styles.card}><h2>{data.loggedIn?"내 정보 변경":"닉네임·전화번호 로그인"}</h2>
   {!data.loggedIn?<><p className={styles.muted}>실제 번호나 인증번호를 입력하지 않는 가상 계정입니다.</p><label>닉네임<input readOnly value="체험회원"/></label><label>전화번호<input readOnly value="010-0000-0000"/></label><label className={styles.switch}>로그인 유지<input type="checkbox" checked={data.keep} onChange={e=>setData(d=>({...d,keep:e.target.checked}))}/></label><button className={styles.primary} onClick={()=>{setData(d=>({...d,loggedIn:true}));go("home");notify("가상 본인 인증 완료. 실제 문자는 발송되지 않았습니다.");}}>시험 인증 및 로그인</button></>:<><p className={styles.muted}>가상 정보만 입력하세요. 실제 인증·정보 변경은 아직 연결되지 않았습니다.</p><label>닉네임<input value={editName} maxLength={30} onChange={e=>setEditName(e.target.value)}/></label><label>가상 전화번호<select value={editPhone} onChange={e=>{setEditPhone(e.target.value);setVerified(false)}}>{["010-0000-0000","010-0000-0001","010-0000-0002"].map(n=><option key={n}>{n}</option>)}</select></label>{editPhone!==data.profile.phone&&!verified&&<button className={styles.light} onClick={()=>{setVerified(true);notify("시험 번호 인증 완료");}}>새 번호 시험 인증</button>}<button className={styles.primary} disabled={!editName.trim()||(editPhone!==data.profile.phone&&!verified)} onClick={()=>{setData(d=>({...d,profile:{...d.profile,nickname:editName.trim(),phone:editPhone}}));notify("시험 정보 변경 완료. 기존 수강 기록은 유지됩니다.");}}>저장</button><label className={styles.switch}>로그인 유지<input type="checkbox" checked={data.keep} onChange={e=>setData(d=>({...d,keep:e.target.checked}))}/></label><button className={styles.light} onClick={()=>{setData(d=>({...d,loggedIn:false,keep:false}));go("home")}}>로그아웃</button></>}
   <hr/><button className={styles.light} onClick={()=>{setData(INITIAL);go("home");notify("시험 데이터를 초기화했습니다.");}}>시험 데이터 초기화</button></section>}
  <footer className={styles.footer}>바일라모스 탱고 · 수강생 앱 디자인 검토용<br/>수강생 전용 시연 영상은 추후 검토</footer>
 </main>
}
