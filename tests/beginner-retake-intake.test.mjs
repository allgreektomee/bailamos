import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../scripts/apply-sheet.gs", import.meta.url), "utf8");
const previous = ["1기", "ALUM", "리더", "010-0000-0000"];
const current = ["4기", "CURRENT", "리더", "010-9999-9999"];

function setup({ enabled = true, requireVerified = false, roster = [previous, current], mapping, noRoster = false } = {}) {
  const writes = [], appends = [];
  let intakeReads = 0, privateReads = 0;
  const intake = {
    getLastRow: () => 3,
    getRange: (start, column, length, width) => ({ setValues: (values) => writes.push({ start, column, length, width, values }) }),
    appendRow: (row) => appends.push(row),
  };
  const mappings = mapping || [["1 초급", "", "", "", "", "", "4기", "Y"]];
  const props = { READ_KEY: "synthetic-test-key", RETAKE_WRITE_ENABLED: String(enabled), RETAKE_REQUIRE_VERIFIED_BEGINNER: String(requireVerified), RETAKE_ROSTER_ID: "synthetic-roster", RETAKE_MASTER_ID: "synthetic-master" };
  const ctx = vm.createContext({
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: { formatDate: () => "synthetic-date" },
    ContentService: { createTextOutput: (text) => ({ setMimeType: () => JSON.parse(text) }), MimeType: { JSON: "json" } },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => props[key] }) },
    SpreadsheetApp: {
      getActive: () => { intakeReads++; return { getSheetByName: () => intake }; },
      openById: (id) => {
        privateReads++;
        if (id === "synthetic-master") return { getSheetByName: () => ({
          getLastRow: () => mappings.length + 1,
          getRange: () => ({ getDisplayValues: () => mappings }),
        }) };
        return { getSheets: () => noRoster ? [] : [{
          getLastRow: () => roster.length + 1,
          getRange: () => ({ getDisplayValues: () => roster }),
        }] };
      },
      flush() {},
    },
  });
  vm.runInContext(source, ctx);
  return { writes, appends, reads: () => ({ privateReads, intakeReads }), post: (data) => ctx.doPost({ postData: { contents: JSON.stringify(data) } }) };
}

const student = { course: "1 초급", batch: "(10만원)", won: 100000, role: "리더", name: "ALUM", phone: "+82 10 0000 0000" };
const other = { ...student, course: "2 초중급", batch: "일반 신청 (16만원)", won: 160000 };
function request(lines, extra = {}) {
  return { action: "verifiedBeginnerIntake", key: "synthetic-test-key", currentGrade: 4, lines, ...extra };
}

test("normalized exact match wins over partial and authenticates one zero-won row", () => {
  const run = setup({ roster: [["2기", "OTHER", "", previous[3]], previous, current] });
  const result = run.post(request([student]));
  assert.equal(result.payable, 0);
  assert.equal(result.status, "FREE");
  assert.equal(run.writes.length, 1);
  const stored = run.writes[0].values[0];
  assert.equal(stored[3], "무료 재수강 (0원)");
  assert.equal(stored[9], "");
  assert.equal(stored[10], "FREE");
  assert.ok(stored.every((cell) => cell !== "1기"));
});

test("known current-cohort student and unknown nickname/phone are not prior matches", () => {
  const run = setup();
  for (const candidate of [{ name: "CURRENT", phone: "01099999999" }, { name: "NEW", phone: "01055555555" }]) {
    const result = run.post(request([{ ...student, ...candidate }]));
    assert.equal(result.payable, 100000);
    assert.equal(result.status, "PAID");
  }
});

test("a phone-only or nickname-only match, crossed exact fields, and a couple are held without payment", () => {
  const run = setup({ roster: [previous, ["2기", "NEXT", "", "010-1111-1111"]] });
  for (const c of [
    { name: "UNKNOWN", phone: student.phone },
    { name: "ALUM", phone: "010-5555-5555" },
    { name: "ALUM", phone: "010-1111-1111" },
    { name: "ALUM & NEXT", role: "커플" },
  ]) {
    const identity = { ...student, ...c };
    const result = run.post(request([identity, { ...identity, course: other.course, won: other.won }]));
    assert.equal(result.payable, null);
    assert.equal(result.status, "REVIEW");
    assert.equal(run.writes.at(-1).length, 2);
    for (const row of run.writes.at(-1).values) {
      assert.equal(row[9], "⏸ 무료 재수강 확인 필요");
      assert.equal(row[10], "REVIEW");
    }
  }
});

test("mixed free+paid order writes both together and only charges paid tuition", () => {
  const run = setup();
  const result = run.post(request([other, student]));
  assert.equal(result.payable, 160000);
  assert.equal(run.writes.length, 1);
  assert.equal(run.writes[0].length, 2);
  assert.match(run.writes[0].values[0][8], /합계 16만원/);
  assert.equal(run.writes[0].values[0][10], "PAID");
  assert.equal(run.writes[0].values[1][10], "FREE");
});

test("feature is closed without authorization, refuses stale mapping, and dry run never accesses intake", () => {
  let run = setup();
  assert.equal(run.post(request([student], { key: "bad" })).error, "unauthorized");
  assert.deepEqual(run.reads(), { privateReads: 0, intakeReads: 0 });
  assert.equal(run.post(request([student], { currentGrade: 3 })).error, "cohort_mismatch");
  assert.equal(run.post(request([student], { dryRun: true })).dryRun, true);
  assert.equal(run.reads().intakeReads, 0);
  assert.equal(run.writes.length, 0);
  run = setup({ enabled: false });
  assert.equal(run.post(request([student])).error, "disabled");
  assert.equal(run.reads().privateReads, 0);
  assert.equal(run.post(request([student], { dryRun: true })).dryRun, true);
  assert.equal(run.reads().intakeReads, 0);
});

test("legacy intake cannot add J and K controls or insert cell formulas", () => {
  const run = setup({ requireVerified: true });
  assert.equal(run.post(student).error, "verified_intake_required");
  const output = run.post({ ...other, name: "=spill()", status: "FREE", J: "review", K: "FREE" });
  assert.equal(output.ok, true);
  assert.equal(run.appends[0].length, 9);
  assert.match(run.appends[0][4], /^'=/);
});

const apiSource = readFileSync(new URL("../app/api/apply/route.js", import.meta.url), "utf8");
const releaseSource = readFileSync(new URL("../lib/beginnerRetakeRelease.js", import.meta.url), "utf8");
const apiBody = {
  course: "beginner", role: "리더", name: "ALUM", phone: "010-0000-0000",
  source: "synthetic", extras: [{ course: "beginner-intermediate", batch: "일반 신청" }],
};
function apiSetup({ enable, key = "synthetic-key", url = "https://script.google.com/macros/test/exec", result = { ok: true, status: "FREE", payable: 160000, depositor: "ALUM" } } = {}) {
  const actualCalls = [];
  const vmApi = vm.createContext({
    Request, Response, URL,
    process: { env: { APPLY_WEBAPP_URL: url, APPLY_READ_KEY: key, ...(enable === undefined ? {} : { APPLY_BEGINNER_RETAKE_ENABLED: String(enable) }) } },
    resolveCourse: () => ({ course: { cohortId: "beginner-4" } }),
    applyCourseById: (id) => ({ id, option: id === "beginner" ? "1 초급" : "2 초중급" }),
    applySources: ["synthetic"], hasBatch: (id) => id !== "beginner", applyBatchOptions: () => ["일반 신청"],
    isMultiExcluded: () => false, applyBatchesFor: () => ["일반 신청"], applyWindow: () => ({ open: true }),
    isCoupleOnly: () => false, applyRoles: ["리더"], hasDayOption: () => false, hasPackage: () => false,
    applyDayBatch: "일일수강", applyPrices: { beginner: { once: "10만원" } },
    applyExtraPrice: () => "16만원", applyBatchLabel: () => "", coupleTotal: (_id, amount) => amount,
    addWon: () => "26만원", wonValue: (value) => Number(value.replace("만원", "")) * 10000,
    fetch: async (url, opts) => {
      actualCalls.push({ url: String(url), opts });
      return opts?.method === "POST"
        ? new Response(null, { status: 302, headers: { location: "https://script.googleusercontent.com/synthetic-response" } })
        : new Response(JSON.stringify(result));
    },
  });
  vm.runInContext(releaseSource.replace(/^import .*\n/gm, "").replace("export function", "function"), vmApi);
  vm.runInContext(apiSource.replace(/^import .*\n/gm, "").replace("export async function POST", "async function POST"), vmApi);
  return { actualCalls, submit: (body) => vmApi.POST(new Request("https://synthetic.invalid/apply", { method: "POST", body: JSON.stringify(body) })) };
}

test("the site recomputes a mixed order privately, then exposes only final payment instructions", async () => {
  const api = apiSetup();
  const response = await api.submit({ ...apiBody, dryRun: true, payable: 1, status: "FREE", key: "fake" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, payment: { review: false, payable: 160000, depositor: "ALUM" } });
  assert.equal(api.actualCalls.length, 2);
  assert.ok(api.actualCalls.every((call) => !call.url.includes("ALUM") && !call.url.includes("010-")));
  const privatePayload = JSON.parse(api.actualCalls[0].opts.body);
  assert.deepEqual(privatePayload.lines.map((row) => row.won), [100000, 160000]);
  assert.equal(privatePayload.key, "synthetic-key");
  assert.equal(privatePayload.dryRun, undefined);
});

test("pending applications give no amount or bank copy instructions", async () => {
  const api = apiSetup({ result: { ok: true, status: "REVIEW", payable: null, depositor: "must not leak" } });
  assert.deepEqual(await (await api.submit(apiBody)).json(), { ok: true, payment: { review: true, payable: null, depositor: "" } });
});

test("disabling the feature retains the previous required depositor and POST shape", async () => {
  const api = apiSetup({ enable: false });
  assert.equal((await api.submit(apiBody)).status, 400);
  assert.equal(api.actualCalls.length, 0);
  assert.equal((await api.submit({ ...apiBody, depositor: "ALUM" })).status, 200);
  const payload = JSON.parse(api.actualCalls[0].opts.body);
  assert.equal(payload.action, undefined);
  assert.equal(payload.key, undefined);
});

test("verified writes can be enabled without cutting off legacy beginner registrations", () => {
  const staging = setup({ enabled: true, requireVerified: false });
  assert.equal(staging.post(student).ok, true);
  assert.equal(staging.appends.length, 1);
  assert.equal(staging.post(request([student])).status, "FREE");
  assert.equal(staging.writes.length, 1);
  const enforced = setup({ enabled: true, requireVerified: true });
  assert.equal(enforced.post(student).error, "verified_intake_required");
  assert.equal(enforced.post(request([student])).status, "FREE");
  assert.equal(enforced.appends.length, 0);
});

test("dot-separated phones match, a placeholder is not a phone, and nickname punctuation is identity", () => {
  const run = setup({ roster: [["1기", "A.LUM", "리더", "010.0000.0000"]] });
  assert.equal(run.post(request([{ ...student, name: "A.LUM", phone: "010.0000.0000" }])).status, "FREE");
  assert.equal(run.post(request([{ ...student, name: "A.LUM", phone: "." }])).status, "REVIEW");
  assert.equal(run.post(request([{ ...student, name: "A.LUM", phone: "010..0000.0000" }])).status, "REVIEW");
  assert.equal(run.post(request([{ ...student, name: "ALUM", phone: "010.0000.0000" }])).status, "REVIEW");
});

test("source release works without a new environment flag; missing key keeps legacy intake", async () => {
  const missing = apiSetup({ key: "" });
  assert.equal((await missing.submit(apiBody)).status, 400);
  assert.equal(missing.actualCalls.length, 0);
  assert.equal((await missing.submit({ ...apiBody, depositor: "ALUM" })).status, 200);
  assert.equal(JSON.parse(missing.actualCalls[0].opts.body).action, undefined);
  const noEndpoint = apiSetup({ url: "" });
  assert.equal((await noEndpoint.submit({ ...apiBody, depositor: "ALUM" })).status, 503);
  assert.equal(noEndpoint.actualCalls.length, 0);
  const released = apiSetup();
  assert.equal((await released.submit(apiBody)).status, 200);
  assert.equal(JSON.parse(released.actualCalls[0].opts.body).action, "verifiedBeginnerIntake");
});
