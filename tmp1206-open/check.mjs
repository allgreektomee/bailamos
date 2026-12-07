import { classes, practica, openingFor, resolveCourse, hasClassFrame } from "./curriculum.mjs";
import { nextCohortFromCalendar } from "./calendar.mjs";

const all = [...classes, practica];
for (const day of ["2026-10-20", "2026-11-20", "2026-12-06", "2027-01-15", "2027-03-01"]) {
  console.log(`\n=== today ${day} ===`);
  for (const c of all) {
    const v = resolveCourse(c.id, day);
    const op = openingFor(v.course, day, true);
    const opOng = v.ongoingCourse ? openingFor(v.ongoingCourse, day, false) : null;
    console.log(
      `${c.id.padEnd(22)} start ${String(c.start).padEnd(10)} w3 ${String(c.sessions?.[2]).padEnd(10)} end ${String(c.end).padEnd(10)}`,
      `| main.start ${String(v.course.start).padEnd(10)} auto ${v.autoCohort ? "Y" : "-"} ann ${v.announced ? "Y" : "-"} ong ${v.ongoingAvailable ? "Y" : "-"}`,
      `| opening ${op ?? "null(TBD)"} | ongoingOpening ${opOng ?? "-"}`
    );
  }
}
