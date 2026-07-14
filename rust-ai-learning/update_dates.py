#!/usr/bin/env python3
"""
update_dates.py — Rust + AI Learning Platform Schedule Updater
================================================================
Rewrites the START_DATE constant in data/syllabus.js so all 150
curriculum days are recalculated from a new starting date.

Usage:
    python3 update_dates.py --start 2026-09-01
    python3 update_dates.py --start 2026-09-01 --file data/syllabus.js
    python3 update_dates.py --preview --start 2026-09-01

Weekends are automatically skipped (curriculum runs Mon–Fri only).
"""

import argparse
import re
import sys
from datetime import date, timedelta
from pathlib import Path


def next_weekday(d: date) -> date:
    """Advance to the nearest weekday on or after `d`."""
    while d.weekday() >= 5:  # 5=Sat, 6=Sun
        d += timedelta(days=1)
    return d


def compute_dates(start: date) -> list[dict]:
    """Return list of {day, date_str, weekday} for 150 curriculum days."""
    entries = []
    curr = next_weekday(start)
    for day_num in range(1, 151):
        entries.append({
            "day": day_num,
            "date_str": curr.strftime("%Y-%m-%d"),
            "weekday": curr.strftime("%A"),
        })
        curr += timedelta(days=1)
        curr = next_weekday(curr)
    return entries


def rewrite_syllabus(syllabus_path: Path, start: date, preview: bool) -> None:
    original = syllabus_path.read_text(encoding="utf-8")

    # ── 1. Replace START_DATE constant ──────────────────────────────
    pat = r'export const START_DATE\s*=\s*new Date\(["\'][^"\']+["\']\);'
    if not re.search(pat, original):
        print(f"⚠️  Could not find START_DATE in {syllabus_path}. Check the file format.")
        sys.exit(1)

    new_start_str = start.strftime("%Y-%m-%d")
    updated = re.sub(
        pat,
        f'export const START_DATE = new Date("{new_start_str}");',
        original,
    )

    if preview:
        entries = compute_dates(start)
        print(f"\n📅 Preview — 150-day schedule starting {new_start_str}:")
        print(f"   Day 1  → {entries[0]['date_str']} ({entries[0]['weekday']})")
        print(f"   Day 10 → {entries[9]['date_str']} ({entries[9]['weekday']})")
        print(f"   Day 30 → {entries[29]['date_str']} ({entries[29]['weekday']})")
        print(f"   Day 60 → {entries[59]['date_str']} ({entries[59]['weekday']})")
        print(f"   Day 150 → {entries[149]['date_str']} ({entries[149]['weekday']})")
        course_end = entries[149]["date_str"]
        print(f"\n   Course ends: {course_end}")
        print("\nRun without --preview to apply these changes.\n")
        return

    syllabus_path.write_text(updated, encoding="utf-8")
    entries = compute_dates(start)
    course_end = entries[149]["date_str"]
    print(f"✅ START_DATE updated to {new_start_str} in {syllabus_path}")
    print(f"   Course spans {new_start_str} → {course_end} (weekdays only)")
    print(f"   Day 150 (Graduation): {entries[149]['date_str']} ({entries[149]['weekday']})")
    print("\n   Refresh the app in your browser to see the new schedule.")


def main():
    parser = argparse.ArgumentParser(
        description="Update the Rust+AI Learning Platform start date.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python3 update_dates.py --start 2026-09-01
  python3 update_dates.py --start 2026-09-01 --preview
  python3 update_dates.py --start 2026-09-01 --file path/to/data/syllabus.js
        """,
    )
    parser.add_argument(
        "--start",
        required=True,
        metavar="YYYY-MM-DD",
        help="New start date for Day 1 of the curriculum",
    )
    parser.add_argument(
        "--file",
        default="data/syllabus.js",
        metavar="PATH",
        help="Path to data/syllabus.js (default: data/syllabus.js)",
    )
    parser.add_argument(
        "--preview",
        action="store_true",
        help="Show what would change without writing any files",
    )
    args = parser.parse_args()

    # Validate date
    try:
        start = date.fromisoformat(args.start)
    except ValueError:
        print(f"❌ Invalid date format: '{args.start}'. Use YYYY-MM-DD.")
        sys.exit(1)

    if start < date.today():
        print(f"⚠️  Warning: {args.start} is in the past. Continuing anyway...")

    syllabus_path = Path(args.file)
    if not syllabus_path.exists():
        print(f"❌ File not found: {syllabus_path}")
        print("   Run this script from the project root, or pass --file with the correct path.")
        sys.exit(1)

    rewrite_syllabus(syllabus_path, start, args.preview)


if __name__ == "__main__":
    main()
