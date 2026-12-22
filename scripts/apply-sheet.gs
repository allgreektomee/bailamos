/**
 * 스프레드시트 → 확장 프로그램 → Apps Script 에 붙여 넣는다.
 * 배포 → 새 배포 → 웹 앱.
 *   실행: 나
 *   액세스: 모든 사용자
 * 나온 웹 앱 주소를 서버 환경변수 APPLY_WEBAPP_URL 에 넣는다.
 * 신청은 시트 하나에 쌓인다.
 * 과정 이름·필터·페이지 나누기는 모두 사이트(lib/apply.js, lib/adminFilter.js)가 한다.
 * 그래서 강좌를 추가·삭제해도 이 스크립트는 고칠 필요가 없다.
 * 개인레슨 신청(type=private)은 같은 시트의 '개인레슨 일정' 탭에만 적는다.
 * 이 파일을 고친 뒤에는 웹 앱을 새 버전으로 다시 배포해야 개인레슨 접수가 열린다.
 * 관리자 화면이 시트를 읽으려면
 *   프로젝트 설정 → 스크립트 속성 → READ_KEY
 * 값을 서버의 APPLY_READ_KEY 와 같게 넣고, 웹 앱을 새 버전으로 다시 배포한다.
 */

function doGet(e) {
  // 개인레슨 접수 가능 여부 확인. 개인정보를 돌려주지 않는다.
  if (e && e.parameter && String(e.parameter.privatePing || "") === "1") {
    return json_({ ok: true, private: true });
  }
  // 이미 신청된 개인레슨 시간만 돌려준다(달력 비활성화용, 개인정보 없음).
  if (e && e.parameter && String(e.parameter.privateBooked || "") === "1") {
    const values = privateSheet_().getDataRange().getValues();
    const booked = [];
    for (let index = 1; index < values.length; index += 1) {
      const row = values[index];
      const status = cell_(row[1]);
      if (status === "취소") continue;
      const dates = dateCell_(row[4]).split("\n");
      const starts = timeCell_(row[5]).split("\n");
      const ends = timeCell_(row[6]).split("\n");
      for (let slot = 0; slot < dates.length; slot += 1) {
        const date = dates[slot].trim().slice(0, 10);
        const startTime = (starts[slot] || "").trim().slice(0, 5);
        if (!date || !startTime) continue;
        booked.push({
          teacher: cell_(row[2]),
          date: date,
          startTime: startTime,
          endTime: (ends[slot] || "").trim().slice(0, 5),
        });
      }
    }
    return json_({ ok: true, private: true, booked: booked });
  }
  const key = e && e.parameter ? String(e.parameter.key || "") : "";
  const expected = PropertiesService.getScriptProperties().getProperty("READ_KEY");
  if (!expected || key !== expected) {
    return json_({ ok: false, error: "unauthorized" });
  }
  // 시트 행을 오래된 것부터 전부 돌려준다. 거르기·나누기는 사이트에서 한다.
  const values = sheet_().getDataRange().getValues();
  const rows = [];
  for (let index = 1; index < values.length; index += 1) {
    rows.push(record_(values[index]));
  }
  return json_({ ok: true, rows: rows });
}

function dateCell_(value) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return Utilities.formatDate(value, "Asia/Seoul", "yyyy-MM-dd");
  }
  return value == null ? "" : String(value);
}

function timeCell_(value) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return Utilities.formatDate(value, "Asia/Seoul", "HH:mm");
  }
  return value == null ? "" : String(value);
}

function record_(row) {
  return {
    at: cell_(row[0]),
    course: cell_(row[1]),
    role: cell_(row[2]),
    batch: cell_(row[3]),
    name: cell_(row[4]),
    depositor: cell_(row[5]),
    phone: cell_(row[6]),
    source: cell_(row[7]),
    note: cell_(row[8]),
  };
}

function cell_(value) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return Utilities.formatDate(value, "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");
  }
  return value == null ? "" : String(value);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.type === "private") {
      privateSheet_().appendRow([
        Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss"),
        data.status || "신청",
        data.teacher || "",
        data.count || "",
        data.date || "",
        data.startTime || "",
        data.endTime || "",
        data.place || "",
        data.name || "",
        data.phone || "",
        data.tuition ?? "",
        data.rental ?? "",
        data.total ?? "",
        data.note || "",
        "",
        "입금 전",
      ]);
      return json_({ ok: true, private: true });
    }
    const sheet = sheet_();
    sheet.appendRow([
      Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss"),
      data.course || "",
      data.role || "",
      data.batch || "",
      data.name || "",
      data.depositor || "",
      data.phone || "",
      data.source || "",
      data.note || "",
    ]);
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

function sheet_() {
  const book = SpreadsheetApp.getActive();
  let sheet = book.getSheetByName("신청");
  if (!sheet) {
    sheet = book.insertSheet("신청");
    sheet.appendRow(["접수시각", "신청과정", "포지션", "신청구분", "이름", "입금자명", "휴대폰", "알게된곳", "하고싶은말"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function privateSheet_() {
  const book = SpreadsheetApp.getActive();
  let sheet = book.getSheetByName("개인레슨 일정");
  if (!sheet) {
    sheet = book.insertSheet("개인레슨 일정");
    sheet.appendRow(["접수시각", "상태", "선생님", "횟수", "희망 날짜", "시작 시간", "종료 시간", "장소", "이름(닉네임)", "휴대폰 번호", "수강료", "대관료", "합계", "남기고 싶은 말", "확정 일정", "입금 확인"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
