import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { applyPoster } from "../lib/applyPosters.js";
import { applyCourseRows } from "../lib/apply.js";
import { resolveCourse } from "../lib/curriculum.js";

test("all eight Jan 2027 open courses use real notice posters", () => {
  const today = "2027-01-02";
  const open = applyCourseRows(today).filter(c => c.open);
  assert.equal(open.length, 8);
  for (const { id } of open) {
    const path = applyPoster(id, resolveCourse(id, today)?.course?.start);
    assert.ok(path, id);
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)), path);
  }
});
test("a different cohort never gets an old dated poster", () => {
  assert.equal(applyPoster("beginner", "2027-03-01"), null);
  assert.equal(applyPoster("beginner-intermediate", "2026-08-22"), null);
  assert.equal(applyPoster("intermediate", "2027-03-22"), null);
  assert.equal(applyPoster("ocho", "2027-03-20"), null);
  assert.equal(applyPoster("milonga", "2027-02-01"), null);
  assert.equal(applyPoster("intensive", "2026-11-03"), "/posters/intensive.jpg");
});
