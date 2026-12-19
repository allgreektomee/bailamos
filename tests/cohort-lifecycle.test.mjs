import { test } from "node:test";
import assert from "node:assert/strict";
import { courseLifecycle, resolveCourse } from "../lib/curriculum.js";
import { applyWindow, noticeCourses, noticeSoonCourses, remainingWeeks } from "../lib/apply.js";
import { lifecycleCohorts } from "../lib/calendar.js";

const pre = "beginner-intermediate";
const listed = (date) => noticeCourses(date).find(({ id }) => id === pre);
const preparing = (date) => noticeSoonCourses(date).find(({ id }) => id === pre);

test("approved class remains listed through first actual session, drops on actual second", () => {
  assert.equal(listed("2026-12-19").opening, "2027-01-09");
  assert.equal(listed("2027-01-15").opening, "2027-01-09");
  assert.equal(listed("2027-01-16"), undefined);
  assert.equal(courseLifecycle(pre, "2027-01-16").card.status, "ongoing");
});

test("missed holiday does not count and actual week six moves the old cohort", () => {
  assert.equal(resolveCourse(pre, "2027-02-19").course.start, "2027-01-09");
  const { course, ongoingCourse, ongoingAvailable } = resolveCourse(pre, "2027-02-20");
  assert.equal(course.start, "2027-04-17");
  assert.equal(course.status, "soon");
  assert.equal(course.curriculumPending, true);
  assert.equal(course.nextPreview.opening, "2027-07-24");
  assert.equal(ongoingCourse.start, "2027-01-09");
  assert.equal(ongoingAvailable, true);
  assert.equal(applyWindow(pre, "2027-02-20").open, false);
  assert.equal(applyWindow(pre, "2027-02-20", "oneday").open, true);
  assert.deepEqual(remainingWeeks(pre, new Date("2027-02-20T10:00:00Z"), true).map((week) => week.date), ["2027-02-27", "2027-03-06"]);
});

test("new cohort enters the disabled listing exactly four weeks before starting", () => {
  assert.equal(preparing("2027-03-19"), undefined);
  assert.equal(preparing("2027-03-20").opening, "2027-04-17");
  assert.equal(listed("2027-03-20"), undefined);
  assert.equal(applyWindow(pre, "2027-03-20").open, false);
  assert.equal(lifecycleCohorts(pre)[0].approved, true);
  assert.equal(lifecycleCohorts(pre)[1].approved, false);
});

test("short courses do not gain fictitious week six and keep prepared content", () => {
  assert.equal(resolveCourse("walk", "2027-01-23").course.start, "2027-01-09");
  const walk = resolveCourse("walk", "2027-01-24");
  assert.equal(walk.course.start, "2027-04-17");
  assert.equal(walk.course.weeks.length, 4);
  assert.equal(applyWindow("walk", "2027-01-24").open, false);
});

test("next-cohort curriculum is published only when present", () => {
  assert.equal(resolveCourse("intermediate", "2026-12-07").course.weeks.length, 8);
  assert.equal(resolveCourse("upper-intermediate", "2027-01-03").course.curriculumPending, true);
  assert.equal(resolveCourse("upper-intermediate", "2027-01-03").course.weeks.length, 0);
});

test("fixed competition dates and after-week-two badge do not create an ongoing route", () => {
  assert.equal(resolveCourse("competition", "2027-01-14").course.status, "ongoing");
  assert.equal(resolveCourse("competition", "2027-02-11").ongoingAvailable, false);
  assert.equal(applyWindow("competition", "2027-02-11").open, true);
  assert.equal(applyWindow("competition", "2027-02-26").open, false);
});

test("an unapproved calendar date does not open intake even once it passes", () => {
  assert.equal(applyWindow(pre, "2027-04-17").open, false);
  assert.equal(applyWindow(pre, "2027-04-24").open, false);
});
