#!/usr/bin/env python3
"""달력 데이터(lib/calendar.js)와 공휴일표(components/ScheduleCalendar.js) 정합성 점검.

- 공휴일·연휴(대체공휴일 포함)에 걸린 수업·특강·쁘락띠까 회차
- 해외 일정(베이징·홍콩·싱가포르 등) 기간에 걸린 회차
- 같은 날 같은 시간대 중복
- 기수 길이: 정규 8주, 가이드 쁘락띠까 12주, 특강 2~6주(예외 표시)
"""
import re
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CAL = (ROOT / "lib" / "calendar.js").read_text(encoding="utf-8")
SCHED = (ROOT / "components" / "ScheduleCalendar.js").read_text(encoding="utf-8")

DATE_RE = re.compile(r'"(\d{4}-\d{2}-\d{2})"')

# ── 공휴일 ──────────────────────────────────────────────
hblock = SCHED.split("const KR_HOLIDAYS = {", 1)[1].split("\n};", 1)[0]
HOLIDAYS = {}
for m in re.finditer(r'"(\d{4}-\d{2}-\d{2})":\s*holiday\("([^"]+)"', hblock):
    HOLIDAYS[m.group(1)] = m.group(2)

# ── 프로그램·회차 ────────────────────────────────────────
pblock = CAL.split("const programs = [", 1)[1].split("\n];", 1)[0]
# 주석 제거(줄 단위)
lines = []
for line in pblock.split("\n"):
    stripped = line.strip()
    if stripped.startswith("//"):
        continue
    lines.append(line)
pblock = "\n".join(lines)

cycles = []  # dict(key, kind, time, place, no, season, dates)
cur = {}
pos = 0
key_re = re.compile(r'key:\s*"([^"]+)"')
kind_re = re.compile(r'kind:\s*"([^"]+)"')
time_re = re.compile(r'time:\s*"([^"]+)"')
place_re = re.compile(r'place:\s*([A-Z_]+|"[^"]+")')

dates_spans = []
for m in re.finditer(r"dates:\s*\[(.*?)\]", pblock, re.S):
    dates_spans.append(m)

pending = []  # (position, field, value) for key/kind/time/place
for m in key_re.finditer(pblock):
    pending.append((m.start(), "key", m.group(1)))
for m in kind_re.finditer(pblock):
    pending.append((m.start(), "kind", m.group(1)))
for m in time_re.finditer(pblock):
    pending.append((m.start(), "time", m.group(1)))
for m in place_re.finditer(pblock):
    pending.append((m.start(), "place", m.group(1).strip('"')))
pending.sort()

no_re = re.compile(r"no:\s*(null|\d+)")
season_re = re.compile(r"season:\s*(\d+)")
for m in dates_spans:
    head = pblock[max(0, m.start() - 200) : m.start()]
    # 사이클 헤더에서 no/season — 마지막 '{' 부터
    brace = head.rfind("{")
    header = head[brace:] if brace >= 0 else head
    none_m = no_re.search(header)
    season_m = season_re.search(header)
    fields = {}
    for p, f, v in pending:
        if p < m.start():
            fields[f] = v
    dates = DATE_RE.findall(m.group(1))
    cycles.append(
        {
            "key": fields.get("key"),
            "kind": fields.get("kind"),
            "time": fields.get("time"),
            "place": fields.get("place"),
            "no": None if (none_m and none_m.group(1) == "null") else (int(none_m.group(1)) if none_m else None),
            "season": int(season_m.group(1)) if season_m else None,
            "dates": dates,
        }
    )

# ── 행사·해외 일정 ──────────────────────────────────────
eblock = CAL.split("const events = [", 1)[1].split("\n];", 1)[0]
EVENTS = []
for m in re.finditer(r'key:\s*"([^"]+)".*?date:\s*"(\d{4}-\d{2}-\d{2})",\s*end:\s*"(\d{4}-\d{2}-\d{2})"', eblock, re.S):
    EVENTS.append({"key": m.group(1), "from": m.group(2), "to": m.group(3)})

def span(a, b):
    d0 = date.fromisoformat(a)
    d1 = date.fromisoformat(b)
    out = []
    while d0 <= d1:
        out.append(d0.isoformat())
        d0 += timedelta(days=1)
    return out

TRIP_DAYS = {}
for ev in EVENTS:
    if ev["key"] in ("beijing", "hongkong", "singapore"):
        for d in span(ev["from"], ev["to"]):
            TRIP_DAYS.setdefault(d, []).append(ev["key"])

DOW = ["일", "월", "화", "수", "목", "금", "토"]

def dow(iso):
    return DOW[date.fromisoformat(iso).isoweekday() % 7]

problems = []

# 1) 공휴일·연휴 겹침
print("== 1) 공휴일·연휴 겹침 ==")
hit = 0
for c in cycles:
    for d in c["dates"]:
        if d in HOLIDAYS:
            hit += 1
            print(f"  [공휴일] {d}({dow(d)}) {c['key']} {c['time']} — {HOLIDAYS[d]}")
            problems.append(("holiday", d, c["key"]))
print(f"  → {hit}건")

# 2) 해외 일정 겹침
print("== 2) 해외 일정 겹침 ==")
hit = 0
for c in cycles:
    for d in c["dates"]:
        if d in TRIP_DAYS:
            hit += 1
            print(f"  [해외] {d}({dow(d)}) {c['key']} — {','.join(TRIP_DAYS[d])}")
            problems.append(("trip", d, c["key"]))
print(f"  → {hit}건")

# 3) 같은 날 같은 시간대 중복
print("== 3) 같은 날 같은 시간대 중복 ==")
seen = {}
dups = 0
for c in cycles:
    for d in c["dates"]:
        slot = (d, c["time"])
        seen.setdefault(slot, []).append(c["key"])
for (d, t), keys in sorted(seen.items()):
    if len(keys) > 1:
        dups += 1
        print(f"  [중복] {d}({dow(d)}) {t} — {', '.join(keys)}")
        problems.append(("dup", d, ", ".join(keys)))
print(f"  → {dups}건")

# 4) 같은 날 같은 종류(수업) 중복 — 시간이 달라도 사람이 겹치는지 참고로
print("== 4) 하루 프로그램 수 (참고) ==")
byday = {}
for c in cycles:
    for d in c["dates"]:
        byday.setdefault(d, set()).add(c["key"])
heavy = {d: k for d, k in byday.items() if len(k) >= 3}
for d in sorted(heavy):
    print(f"  {d}({dow(d)}) {len(heavy[d])}개 — {', '.join(sorted(heavy[d]))}")
print(f"  → 3개 이상 겹친 날 {len(heavy)}일")

# 5) 기수 길이
print("== 5) 기수 길이 (정규 8 · 가이드 쁘락띠까 12 · 특강 2~6) ==")
EXPECT = {
    "beginner-3": 8, "beginner-4": 8, "beginner-5": 8, "beginner-6": 8, "beginner-7": 8,
    "beginner-intermediate": 8, "intermediate": 8, "upper-intermediate": 8, "advanced": 8,
    "intensive": 24, "competition": 8, "practica": 12,
}
# 지나갔거나 진행 중인 회차는 달력에 남은 회차만 적혀 있다(과거 기록).
PARTIAL_OK = {
    ("beginner-3", "2026-11-07"),
    ("upper-intermediate", "2026-11-01"),
    ("practica", "2026-11-01"),
    ("ocho", "2026-11-07"),
}
for c in cycles:
    n = len(c["dates"])
    exp = EXPECT.get(c["key"])
    tag = ""
    if exp and n != exp and (c["key"], c["dates"][0]) not in PARTIAL_OK:
        tag = f"  ← 기대 {exp}주"
        problems.append(("length", c["dates"][0], f"{c['key']} {n}주"))
    if c["key"] in ("walk", "solo", "special-intermediate", "special-advanced", "giro", "milonga"):
        if n < 2 or n > 6:
            tag += f"  ← 특강 2~6주 규칙 밖({n}주)"
            problems.append(("length", c["dates"][0], f"{c['key']} {n}주"))
    print(f"  {c['key']:<22} {c['dates'][0]} ~ {c['dates'][-1]}  {n}주{tag}")

# 6) 요일 고정 확인
print("== 6) 요일 확인 ==")
for c in cycles:
    if c["key"] in ("inmu", "inmu-year-end"):
        continue
    ds = {dow(d) for d in c["dates"]}
    if len(ds) > 1:
        print(f"  [요일] {c['key']} {c['dates'][0]}~{c['dates'][-1]} 요일 {sorted(ds)}")
        problems.append(("dow", c["dates"][0], c["key"]))
print("  (출력 없으면 모두 같은 요일)")

# 7) 날짜 간격 — 한 주씩 밀렸는지(휴강 주는 2주 간격)
print("== 7) 회차 간격 ==")
for c in cycles:
    if c["key"] in ("inmu", "inmu-year-end"):
        continue
    gaps = []
    for a, b in zip(c["dates"], c["dates"][1:]):
        gaps.append((date.fromisoformat(b) - date.fromisoformat(a)).days)
    odd = [(c["dates"][i], g) for i, g in enumerate(gaps) if g not in (7,)]
    if odd:
        print(f"  {c['key']:<22} {c['dates'][0]}: " + ", ".join(f"{d}→{g}일" for d, g in odd))

print()
if problems:
    print(f"문제 {len(problems)}건")
    sys.exit(1)
print("문제 없음")
