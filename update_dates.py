#!/usr/bin/env python3
"""Update the start date of the 150-day course.

Rewrites "startDate" in data/syllabus.json; the app recalculates all 150
lesson dates from it (weekends are skipped, the course runs Mon-Fri).

Usage:
    python3 update_dates.py --start 2026-09-01
    python3 update_dates.py --start 2026-09-01 --preview
    python3 update_dates.py --start 2026-09-01 --file path/to/data/syllabus.json
"""

import argparse
import json
import sys
from datetime import date, timedelta
from pathlib import Path

DAYS = 150
MILESTONES = (1, 10, 30, 60, 150)


def next_weekday(d: date) -> date:
    """The given date, or the following Monday when it falls on a weekend."""
    while d.weekday() >= 5:
        d += timedelta(days=1)
    return d


def schedule(start: date) -> list[date]:
    """The calendar date of each of the 150 curriculum days."""
    dates, current = [], next_weekday(start)
    for _ in range(DAYS):
        dates.append(current)
        current = next_weekday(current + timedelta(days=1))
    return dates


def describe(dates: list[date]) -> str:
    lines = [f"   Day {n:<3} -> {dates[n - 1]:%Y-%m-%d} ({dates[n - 1]:%A})" for n in MILESTONES]
    return "\n".join(lines) + f"\n   Course ends: {dates[-1]:%Y-%m-%d}"


def parse_args(argv):
    parser = argparse.ArgumentParser(description="Update the course start date.")
    parser.add_argument("--start", required=True, metavar="YYYY-MM-DD", help="date of Day 1")
    parser.add_argument("--file", default="data/syllabus.json", metavar="PATH", help="syllabus file")
    parser.add_argument("--preview", action="store_true", help="show the schedule, change nothing")
    return parser.parse_args(argv)


def main(argv=None) -> int:
    args = parse_args(argv)
    try:
        start = date.fromisoformat(args.start)
    except ValueError:
        print(f"Invalid date: '{args.start}'. Use YYYY-MM-DD.")
        return 1
    path = Path(args.file)
    if not path.exists():
        print(f"File not found: {path}. Run from the project root or pass --file.")
        return 1

    dates = schedule(start)
    if args.preview:
        print(f"Preview of the {DAYS}-day schedule:\n{describe(dates)}")
        return 0
    data = json.loads(path.read_text(encoding="utf-8"))
    data["startDate"] = f"{start:%Y-%m-%d}"
    path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"startDate set to {data['startDate']} in {path}\n{describe(dates)}")
    print("Refresh the app in your browser to see the new schedule.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
