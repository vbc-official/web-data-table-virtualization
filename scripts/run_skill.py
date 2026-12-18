#!/usr/bin/env python3
"""Python runner and input validator for web-data-table-virtualization."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "014",
  "slug": "web-data-table-virtualization",
  "title": "Virtualized High-Density Data Tables, Sorting, and Filtering",
  "description": "Builds high-throughput enterprise data tables supporting 10,000+ rows using DOM virtualization, TanStack Table state management, server-side sorting/filtering, and accessible keyboard navigation.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Dataset Scale & Shape",
      "detail": "Expected row count, column count, variable vs. fixed row heights, and pinned column requirements."
    },
    {
      "field": "Execution Mode",
      "detail": "Client-side in-memory sorting/filtering vs. server-side cursor/offset pagination and query API."
    },
    {
      "field": "Interactive Features",
      "detail": "Row selection, inline editing, expandable sub-rows, CSV export, or column visibility toggles."
    },
    {
      "field": "Table & Virtualizer Stack",
      "detail": "Preferred libraries (e.g., `@tanstack/react-table` + `@tanstack/react-virtual`) or framework equivalents."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Define Column Definitions and Row Identity",
      "actions": [
        "Memoize column definitions (`useMemo`) with explicit accessor keys, formatting cells, and `minSize`/`size` constraints.",
        "Configure `getRowId` using stable database primary keys rather than array indices so selection survives sorting and pagination."
      ]
    },
    {
      "stepTitle": "Wire Virtualized Scroll Container",
      "actions": [
        "Mount `@tanstack/react-virtual` (or equivalent) on a fixed-height scrollable container with `overscan` set to 5-10 rows.",
        "Use CSS `transform: translateY(...)` or padding spacers for virtual row positioning and `measureElement` only when variable row heights are strictly required."
      ]
    },
    {
      "stepTitle": "Implement Server/Client Sorting and Filtering",
      "actions": [
        "Set `manualSorting`, `manualFiltering`, and `manualPagination` when backed by an API, resetting page index to 0 whenever filters change.",
        "Sync normalized table state to URL query params and wire `AbortController` / TanStack Query keys to prevent out-of-order responses."
      ]
    },
    {
      "stepTitle": "Add Accessible Semantics and Sticky Headers",
      "actions": [
        "Apply `aria-rowcount`, `aria-colcount`, `aria-rowindex`, and `aria-sort` attributes so screen readers understand virtualized subsets.",
        "Implement sticky `<thead>` headers and keyboard focus restoration when rows are sorted or filtered."
      ]
    },
    {
      "stepTitle": "Benchmark Scroll FPS and Memory",
      "actions": [
        "Test rapid scrolling through 50,000 rows in Chrome DevTools Performance panel to verify 60fps and bounded DOM node count.",
        "Verify empty states, loading skeletons, and error banners inside the table viewport."
      ]
    }
  ],
  "rules": [
    "DOM Node Cap: virtualized tables should keep active `<tr>` nodes under ~60-100 regardless of total dataset size.",
    "Stable Row Key Rule: never use `row.index` as the React `key` or selection ID when rows can be sorted, filtered, or deleted.",
    "Filter Reset Rule: changing any filter or search term must reset `pageIndex` back to `0` to avoid empty out-of-bounds pages."
  ],
  "pitfalls": [
    "Recreating the `columns` array or `data` reference on every render, causing TanStack Table to recompute sorting/filtering on every keystroke.",
    "Measuring dynamic row heights synchronously on thousands of unmounted rows, negating virtualization benefits.",
    "Using `position: sticky` inside an ancestor with `overflow: hidden`, silently breaking sticky table headers."
  ],
  "checklist": [
    "Memoized headless table configuration with stable `getRowId`.",
    "Virtualized row/column renderer maintaining 60fps on 10,000+ rows.",
    "URL-synced sorting, debounced filtering, and pagination/infinite loading.",
    "ARIA grid attributes (`aria-sort`, `aria-rowcount`) and empty/loading/error states."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
