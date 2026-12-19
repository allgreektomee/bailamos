/**
 * 스프레드시트 → 확장 프로그램 → Apps Script 에 붙여 넣는다.
 * 배포 → 새 배포 → 웹 앱.
 *   실행: 나
 *   액세스: 모든 사용자
 * 나온 웹 앱 주소를 서버 환경변수 APPLY_WEBAPP_URL 에 넣는다.
 * 신청은 시트 하나에 쌓인다.
 * 과정 이름·필터·페이지 나누기는 모두 사이트(lib/apply.js, lib/adminFilter.js)가 한다.
 * 그래서 강좌를 추가·삭제해도 이 스크립트는 고칠 필요가 없다.
 * 관리자 화면이 시트를 읽으려면
 *   프로젝트 설정 → 스크립트 속성 → READ_KEY
 * 값을 서버의 APPLY_READ_KEY 와 같게 넣고, 웹 앱을 새 버전으로 다시 배포한다.
 */

function doGet(e) {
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
    if (data.action === "verifiedBeginnerIntake") return verifiedBeginnerIntake_(data);
    if (data.course === "1 초급" && PropertiesService.getScriptProperties().getProperty("RETAKE_REQUIRE_VERIFIED_BEGINNER") === "true") {
      return json_({ ok: false, error: "verified_intake_required" });
    }
    const sheet = sheet_();
    sheet.appendRow([
      Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss"),
      secureCell_(data.course),
      secureCell_(data.role),
      secureCell_(data.batch),
      secureCell_(data.name),
      secureCell_(data.depositor),
      secureCell_(data.phone),
      secureCell_(data.source),
      secureCell_(data.note),
    ]);
    return json_({ ok: true });
  } catch (error) {
    return json_({ ok: false, error: "intake_error" });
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

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Do not enable until private sheets are configured and distribution, deposits, and review are verified.
 * Script properties (not public): RETAKE_WRITE_ENABLED, RETAKE_ROSTER_ID, RETAKE_MASTER_ID.
 * Set RETAKE_REQUIRE_VERIFIED_BEGINNER only after the new website path is healthy.
 * K is server-owned verification only; J blocks every row of a held application.
 */
function verifiedBeginnerIntake_(data) {
  const props = PropertiesService.getScriptProperties();
  const auth = props.getProperty("READ_KEY");
  if (!auth || data.key !== auth) return json_({ ok: false, error: "unauthorized" });
  if (data.dryRun !== true && props.getProperty("RETAKE_WRITE_ENABLED") !== "true") return json_({ ok: false, error: "disabled" });
  const lines = data.lines;
  if (!Array.isArray(lines) || !lines.length || lines.length > 11 ||
      lines.some((row) => !row || typeof row.course !== "string" ||
        !Number.isSafeInteger(row.won) || row.won <= 0 || row.won > 10000000) ||
      new Set(lines.map((row) => row.course)).size !== lines.length) {
    return json_({ ok: false, error: "invalid" });
  }
  const beginner = lines.find((row) => row.course === "1 초급");
  if (!beginner || !beginner.name || !beginner.phone ||
      lines.some((row) => row.name !== beginner.name || row.phone !== beginner.phone || row.role !== beginner.role)) {
    return json_({ ok: false, error: "invalid" });
  }
  const rosterId = props.getProperty("RETAKE_ROSTER_ID");
  const masterId = props.getProperty("RETAKE_MASTER_ID");
  if (!rosterId || !masterId) return json_({ ok: false, error: "unconfigured" });
  const mapping = SpreadsheetApp.openById(masterId).getSheetByName("수업 매핑");
  if (!mapping || mapping.getLastRow() < 2) return json_({ ok: false, error: "unconfigured" });
  const active = mapping.getRange(2, 1, mapping.getLastRow() - 1, 8).getDisplayValues()
    .filter((row) => row[0].trim() === "1 초급" && row[7].trim().toUpperCase() === "Y");
  const current = active.length === 1 ? gradeNumber_(active[0][6]) : null;
  // A public selection must be mapped to the exact advertised cohort, not merely any active beginner row.
  if (!current || current !== data.currentGrade) return json_({ ok: false, error: "cohort_mismatch" });
  const roster = SpreadsheetApp.openById(rosterId).getSheets()[0];
  if (!roster) return json_({ ok: false, error: "unconfigured" });
  const rosterRows = roster.getLastRow() > 1 ? roster.getRange(2, 2, roster.getLastRow() - 1, 4).getDisplayValues() : [];
  const verdict = beginnerVerdict_(rosterRows, current, beginner.name, beginner.phone, beginner.role);
  const payable = verdict === "REVIEW" ? null : lines.reduce((total, row) => total + (row === beginner && verdict === "FREE" ? 0 : row.won), 0);
  const depositor = beginner.depositor || (payable ? beginner.name : "");
  if (data.dryRun === true) return json_({ ok: true, status: verdict, payable: payable, dryRun: true });
  const sheet = sheet_();
  const rowStart = sheet.getLastRow() + 1;
  const date = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");
  const multi = lines.length > 1 ? "[복수신청 " + lines.length + "개 수업 · " + lines.map((row) => row.course).join(" + ") +
    (payable ? " · 합계 " + wonLabel_(payable) : "") + "]" : "";
  const dataRows = lines.map((row) => {
    const status = verdict === "REVIEW" || row === beginner ? verdict : "PAID";
    const batch = status === "REVIEW" ? "확인 대기" : status === "FREE" ? "무료 재수강 (0원)" : row.batch;
    return [
      date, row.course, row.role, batch, secureCell_(row.name), secureCell_(depositor), "\'" + String(row.phone),
      secureCell_(row.source), secureCell_([multi, row.note].filter(Boolean).join("\n")),
      verdict === "REVIEW" ? "⏸ 무료 재수강 확인 필요" : "", status,
    ];
  });
  // One range write prevents an approved/free/pending subset from appearing before the rest.
  sheet.getRange(rowStart, 1, dataRows.length, 11).setValues(dataRows);
  SpreadsheetApp.flush();
  return json_({ ok: true, status: verdict, payable: payable, depositor: payable ? depositor : "" });
}

function gradeNumber_(value) {
  const match = String(value || "").trim().match(/^(?:초급\s*)?([1-9]\d{0,3})\s*기$/);
  return match ? Number(match[1]) : null;
}

function retakePhone_(value) {
  const raw = String(value || "").trim();
  if (!/^[+\d ().-]+$/.test(raw) || /(^|[^\d])\.|\.(?!\d)/.test(raw)) return "";
  let digits = raw.replace(/\D/g, "");
  if (/^82(?:0)?10\d{8}$/.test(digits)) digits = "0" + digits.replace(/^82(?:0)?/, "");
  if (/^10\d{8}$/.test(digits)) digits = "0" + digits;
  return /^010\d{8}$/.test(digits) ? digits : "";
}

function retakeNick_(value) {
  return String(value || "").trim().normalize("NFC");
}

function beginnerVerdict_(rows, current, nickname, phone, role) {
  const name = retakeNick_(nickname), number = retakePhone_(phone);
  if (!name || !number || role === "커플") return "REVIEW";
  let partial = false;
  for (const row of rows) {
    const grade = gradeNumber_(row[0]);
    if (!grade || grade >= current) continue;
    const samePhone = retakePhone_(row[3]) === number;
    const sameNickname = retakeNick_(row[1]) === name;
    if (samePhone && sameNickname) return "FREE";
    if (samePhone || sameNickname) partial = true;
  }
  return partial ? "REVIEW" : "PAID";
}

function wonLabel_(won) {
  const man = Math.floor(won / 10000), rest = won % 10000;
  return rest % 1000 ? won + "원" : (man ? man + "만" : "") + (rest ? rest / 1000 + "천" : "") + "원";
}

function secureCell_(value) {
  const text = String(value || "");
  return /^[=+@\-]/.test(text.trimStart()) ? "'" + text : text;
}
