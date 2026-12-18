#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="014"
SKILL_SLUG="web-data-table-virtualization"
REPO_URL="https://github.com/vbc-official/web-data-table-virtualization.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Dataset Scale & Shape" "Expected row count, column count, variable vs. fixed row heights, and pinned column requirements."
  printf '  - %s: %s\n' "Execution Mode" "Client-side in-memory sorting/filtering vs. server-side cursor/offset pagination and query API."
  printf '  - %s: %s\n' "Interactive Features" "Row selection, inline editing, expandable sub-rows, CSV export, or column visibility toggles."
  printf '  - %s: %s\n' "Table & Virtualizer Stack" "Preferred libraries (e.g., `@tanstack/react-table` + `@tanstack/react-virtual`) or framework equivalents."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Memoized headless table configuration with stable `getRowId`."
  printf '%s\n' "2. [ ] Virtualized row/column renderer maintaining 60fps on 10,000+ rows."
  printf '%s\n' "3. [ ] URL-synced sorting, debounced filtering, and pagination/infinite loading."
  printf '%s\n' "4. [ ] ARIA grid attributes (`aria-sort`, `aria-rowcount`) and empty/loading/error states."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Define Column Definitions and Row Identity"
  printf '   - %s\n' "Memoize column definitions (`useMemo`) with explicit accessor keys, formatting cells, and `minSize`/`size` constraints."
  printf '   - %s\n' "Configure `getRowId` using stable database primary keys rather than array indices so selection survives sorting and pagination."
  printf '%s\n' "2. Wire Virtualized Scroll Container"
  printf '   - %s\n' "Mount `@tanstack/react-virtual` (or equivalent) on a fixed-height scrollable container with `overscan` set to 5-10 rows."
  printf '   - %s\n' "Use CSS `transform: translateY(...)` or padding spacers for virtual row positioning and `measureElement` only when variable row heights are strictly required."
  printf '%s\n' "3. Implement Server/Client Sorting and Filtering"
  printf '   - %s\n' "Set `manualSorting`, `manualFiltering`, and `manualPagination` when backed by an API, resetting page index to 0 whenever filters change."
  printf '   - %s\n' "Sync normalized table state to URL query params and wire `AbortController` / TanStack Query keys to prevent out-of-order responses."
  printf '%s\n' "4. Add Accessible Semantics and Sticky Headers"
  printf '   - %s\n' "Apply `aria-rowcount`, `aria-colcount`, `aria-rowindex`, and `aria-sort` attributes so screen readers understand virtualized subsets."
  printf '   - %s\n' "Implement sticky `<thead>` headers and keyboard focus restoration when rows are sorted or filtered."
  printf '%s\n' "5. Benchmark Scroll FPS and Memory"
  printf '   - %s\n' "Test rapid scrolling through 50,000 rows in Chrome DevTools Performance panel to verify 60fps and bounded DOM node count."
  printf '   - %s\n' "Verify empty states, loading skeletons, and error banners inside the table viewport."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "DOM Node Cap: virtualized tables should keep active `<tr>` nodes under ~60-100 regardless of total dataset size."
  printf '  * %s\n' "Stable Row Key Rule: never use `row.index` as the React `key` or selection ID when rows can be sorted, filtered, or deleted."
  printf '  * %s\n' "Filter Reset Rule: changing any filter or search term must reset `pageIndex` back to `0` to avoid empty out-of-bounds pages."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
