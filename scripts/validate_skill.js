#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
