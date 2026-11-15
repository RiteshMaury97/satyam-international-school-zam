# Shared components

Before writing a new UI piece, check `shared/` first.

These components provide reusable presentation and interaction patterns. Keep page data, validation schemas, and domain-specific behavior in their owning feature.

## Folder tree

```text
shared/
|-- content/
|   `-- PageBlocks/
|-- form/
|   |-- FieldError/
|   |-- FileUpload/
|   |-- DateRangePicker/
|   |-- FilterBar/
|   |-- FilterSelect/
|   |-- FormField/
|   |-- FormSection/
|   `-- SearchInput/
|-- layout/
|   `-- Breadcrumb/
`-- ui/
    |-- DataTable/      # Responsive tables with loading, sorting, selection and row actions
    |-- ChartCard/      # Shared chart title, period, loading, empty and error states
    |-- Badge/
    |-- Button/
    |-- Dialog/
    |-- EmptyState/
    |-- InfoItem/
    |-- Pagination/
    |-- PrintButton/
    |-- Skeleton/
    |-- StatCard/
    |-- SectionNav/     # Responsive navigation among related dashboard sections
    `-- StatusBadge/
```

## Component API

| Component               | Props and purpose                                                                                                                                                                                                             |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PageBlocks`            | `blocks: PageBlock[]`, optional `className`; renders school content blocks with safe rich text links and emphasis.                                                                                                            |
| `FieldError`            | `message?: string`, `className?: string`; accessible field-level error.                                                                                                                                                       |
| `FileUpload`            | `folder`, `accept?`, `maxBytes?`, `compact?`, `onUploaded`; signed upload control with progress and errors.                                                                                                                   |
| `FilterBar`             | `children`, optional `className`; layout wrapper for search and filters.                                                                                                                                                      |
| `FilterSelect`          | `label`, `value`, `options`, `onChange`; optional `className`, `icon`, `srOnly`, `allLabel`.                                                                                                                                  |
| `DateRangePicker`       | `value: { range, from, to }`, `onChange`; presets for 7, 30, 90 days and custom dates.                                                                                                                                           |
| `FormField`             | `label`, `htmlFor`, `children`; optional `error`, `required`, `labelClassName`, `className`. Exports `controlClassName` and `inputClassName` for consistent controls.                                                         |
| `FormSection`           | `title`, `children`; optional `icon`, `className`, `headingClassName`; form section heading and grouping.                                                                                                                     |
| `SearchInput`           | `value`, `onChange`, `label`; optional `placeholder`, `className`, `icon`, `visibleLabel`, `onKeyDown`, `debounceMs` (defaults to 300 ms).                                                                                         |
| `DataTable`             | `rows`, `columns`; optional `loading`, `actions`, `selectedIds`, `onSelectionChange`, `sortKey`, `sortDirection`, `onSort`; renders skeleton rows and stacked cards on mobile.                                                     |
| `Breadcrumb` primitives | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`; composable accessible breadcrumb. `SiteBreadcrumb` adds the home item and accepts `items`. |
| `Badge`                 | `tone`, `children`; optional `icon`, `className`; small semantic label.                                                                                                                                                       |
| `Button`                | Native button props and `children`; optional `variant`, `size`, `loading`. `iconOnly` requires an `aria-label`.                                                                                                               |
| `Dialog`                | `open`, `onClose`, `title`, `children`; optional `size`; accessible modal with focus handling and Escape support.                                                                                                             |
| `EmptyState`            | `title`; optional `description`, `icon`, `action`; shared empty-result layout.                                                                                                                                                |
| `InfoItem`              | `label`, `value`; optional `icon`; compact label/value display.                                                                                                                                                               |
| `Pagination`            | `page`, `pageCount`, `onPageChange`, `ariaLabel`; optional `className`; numbered page navigation.                                                                                                                             |
| `PrintButton`           | No props; triggers browser printing.                                                                                                                                                                                          |
| `Skeleton`              | Optional `className`; presentational loading placeholder. `LoadingRows` accepts optional `rows` (default 4).                                                                                                                  |
| `StatCard`              | `label`, `value`, `icon`; optional `tone`, `trend`; summary metric card with previous-period comparison.                                                                                                                     |
| `StatusBadge`           | `tone`, `children`; status-specific wrapper around `Badge`.                                                                                                                                                                   |

Import from a feature folder's `index.ts` barrel when one exists, for example `@/components/shared/ui/Button`. Dashboard components without a barrel are imported directly: `@/components/shared/form/DateRangePicker/DateRangePicker`, `@/components/shared/ui/ChartCard/ChartCard`, and `@/components/shared/ui/SectionNav/SectionNav`.

Admin navigation shells: `components/admin/admin-console.tsx` and `components/admin/admin-profile-shell.tsx` are server wrappers. They filter `ADMIN_NAVIGATION` using the session permissions before passing visible items to their client views; keep interactive menu state in the corresponding `*-client.tsx` modules.

Dashboard additions: `DateRangePicker` supports 7, 30, and 90 day presets plus custom dates; `ChartCard` provides a title, period label, loading, error, and empty states; `SectionNav` links only to the authorized report sections. `StatCard` accepts `trend` for previous-period comparison.
