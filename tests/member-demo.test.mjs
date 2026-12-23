import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL, demoApply, duplicate, calendarText, DEMO_COURSES } from "../lib/memberDemo.mjs";
test("home application already visible; duplicate full/day blocked",()=>{assert(duplicate(INITIAL.applications,"upper","day",["2027-01-03"]));assert.equal(demoApply(INITIAL,"upper","full",[],"리더","가상").ok,false)});
test("day application computes fee, remembers role and payer, blocks overlapping dates",()=>{const r=demoApply(INITIAL,"practica","day",["2027-01-03","2027-01-10"],"팔로워","체험명");assert(r.ok);assert.equal(r.state.applications.at(-1).fee,28000);assert.equal(r.state.profile.role,"팔로워");assert.equal(r.state.profile.depositor,"체험명");assert(duplicate(r.state.applications,"practica","day",["2027-01-10"]));assert(!duplicate(r.state.applications,"practica","day",["2027-01-17"]));assert(duplicate(r.state.applications,"practica","full",[]));});
test("calendar file converts Seoul to UTC and identifies demo",()=>{const result=calendarText(DEMO_COURSES[0],["2027-01-03"]);assert.match(result,/DTSTART:20270103T053000Z/);assert.match(result,/DTEND:20270103T065000Z/);assert.match(result,/\[시험\]/);});
test("invalid dates and role rejected",()=>{assert.equal(demoApply(INITIAL,"practica","day",["2027-09-01"],"리더","체험명").ok,false);assert.equal(demoApply(INITIAL,"practica","full",[],"x","체험명").ok,false)});
