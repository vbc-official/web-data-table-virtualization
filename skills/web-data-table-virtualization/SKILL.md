---
name: web-data-table-virtualization
description: >-
  Use when: Rendering tables with thousands of rows or dozens of columns where native DOM rendering freezes scrolling. Builds high-throughput enterprise data tables supporting 10,000+ rows using DOM virtualization, TanStack Table state management, server-side sorting/filtering, and accessible keyboard navigation. Produces: Memoized headless table configuration with stable `getRowId`. | Kích hoạt khi cần: Ảo hóa Bảng Dữ liệu Mật độ Cao, Sắp xếp và Lọc Dữ liệu - Xây dựng bảng dữ liệu doanh nghiệp xử lý hơn 10.000 dòng mượt mà nhờ DOM virtualization, TanStack Table, sắp xếp/lọc phía server và điều hướng bàn phím chuẩn accessibility..
---

# Virtualized High-Density Data Tables, Sorting, and Filtering (Ảo hóa Bảng Dữ liệu Mật độ Cao, Sắp xếp và Lọc Dữ liệu)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-data-table-virtualization`
> **VI Summary:** Xây dựng bảng dữ liệu doanh nghiệp xử lý hơn 10.000 dòng mượt mà nhờ DOM virtualization, TanStack Table, sắp xếp/lọc phía server và điều hướng bàn phím chuẩn accessibility.

## 1. When to Use / Khi nào kích hoạt
- Rendering tables with thousands of rows or dozens of columns where native DOM rendering freezes scrolling.
- Implementing multi-column sorting, faceted filtering, column resizing/pinning, and bulk row selection.
- Connecting table state (page, sort, filters) to URL search parameters and server-side pagination APIs.
- Making dense data grids keyboard-accessible and screen-reader friendly.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Virtualize rows (and columns when wide) so the DOM contains only visible viewport rows plus a small overscan buffer.
- Keep table model logic headless (e.g., TanStack Table) and separate from presentation, supporting either client-side or manual server-side execution.
- Sync filter, sort, and pagination state to URL search params so views are bookmarkable and shareable.
- Debounce free-text search inputs (200-350ms) and cancel stale in-flight requests via `AbortController`.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Dataset Scale & Shape** | Expected row count, column count, variable vs. fixed row heights, and pinned column requirements. |
| **Execution Mode** | Client-side in-memory sorting/filtering vs. server-side cursor/offset pagination and query API. |
| **Interactive Features** | Row selection, inline editing, expandable sub-rows, CSV export, or column visibility toggles. |
| **Table & Virtualizer Stack** | Preferred libraries (e.g., `@tanstack/react-table` + `@tanstack/react-virtual`) or framework equivalents. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Define Column Definitions and Row Identity
  - Memoize column definitions (`useMemo`) with explicit accessor keys, formatting cells, and `minSize`/`size` constraints.
  - Configure `getRowId` using stable database primary keys rather than array indices so selection survives sorting and pagination.

### Step 2: Wire Virtualized Scroll Container
  - Mount `@tanstack/react-virtual` (or equivalent) on a fixed-height scrollable container with `overscan` set to 5-10 rows.
  - Use CSS `transform: translateY(...)` or padding spacers for virtual row positioning and `measureElement` only when variable row heights are strictly required.

### Step 3: Implement Server/Client Sorting and Filtering
  - Set `manualSorting`, `manualFiltering`, and `manualPagination` when backed by an API, resetting page index to 0 whenever filters change.
  - Sync normalized table state to URL query params and wire `AbortController` / TanStack Query keys to prevent out-of-order responses.

### Step 4: Add Accessible Semantics and Sticky Headers
  - Apply `aria-rowcount`, `aria-colcount`, `aria-rowindex`, and `aria-sort` attributes so screen readers understand virtualized subsets.
  - Implement sticky `<thead>` headers and keyboard focus restoration when rows are sorted or filtered.

### Step 5: Benchmark Scroll FPS and Memory
  - Test rapid scrolling through 50,000 rows in Chrome DevTools Performance panel to verify 60fps and bounded DOM node count.
  - Verify empty states, loading skeletons, and error banners inside the table viewport.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- DOM Node Cap: virtualized tables should keep active `<tr>` nodes under ~60-100 regardless of total dataset size.
- Stable Row Key Rule: never use `row.index` as the React `key` or selection ID when rows can be sorted, filtered, or deleted.
- Filter Reset Rule: changing any filter or search term must reset `pageIndex` back to `0` to avoid empty out-of-bounds pages.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Recreating the `columns` array or `data` reference on every render, causing TanStack Table to recompute sorting/filtering on every keystroke.
- [!] Measuring dynamic row heights synchronously on thousands of unmounted rows, negating virtualization benefits.
- [!] Using `position: sticky` inside an ancestor with `overflow: hidden`, silently breaking sticky table headers.

### Verification Checklist
- [ ] Memoized headless table configuration with stable `getRowId`.
- [ ] Virtualized row/column renderer maintaining 60fps on 10,000+ rows.
- [ ] URL-synced sorting, debounced filtering, and pagination/infinite loading.
- [ ] ARIA grid attributes (`aria-sort`, `aria-rowcount`) and empty/loading/error states.
