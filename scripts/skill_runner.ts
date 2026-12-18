import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
