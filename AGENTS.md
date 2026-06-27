# AGENTS.md

## Scope
This file applies to everything under `src/`.

The codebase is a React + DevExtreme admin/dashboard app with:
- route auto-discovery from `src/pages/**/index.jsx`
- tab-based navigation and menu-driven page access
- Redux for app state
- React Query for server-cache queries
- `react-hook-form` for forms
- IndexedDB/in-memory caches for common code and init data

When implementing or refactoring under `src`, preserve existing repo patterns instead of introducing new ones.

---

## Canonical References

### Default page/module reference
Treat `src/pages/master-data/item-master` as the canonical reference for:
- page shell
- toolbar/header actions
- list page composition
- `DxDataGrid` setup
- right-side editing
- tabbed detail forms
- save/refresh interaction flow
- common-code usage inside master-data modules

### Important supporting references
Inspect these before changing page-level UI or master-data modules:
- `src/pages/master-data/item-master`
- `src/pages/master-data/plant-master`
- `src/components/PageCardLayout`
- `src/components/SectionLayout`
- `src/components/dxGrid/DxDataGrid`
- `src/components/tabs/tabs`
- `src/hooks/usePageInit.jsx`
- `src/hooks/useToolbarActions.jsx`
- `src/utils/dxHelper.jsx`
- `src/api/system/index.jsx`
- `src/api/queryKeys.jsx`

### Known exceptions
- `src/pages/master-data/plant-master` is the batch-grid exception, not the default list/detail pattern.
- `src/pages/system/employee` uses `SectionLayout` directly because it adds summary cards above the grid.
- `src/pages/dashboard` uses `usePageInit` and the filter toolbar, but is not a grid/detail page.

---

## Routing And Page Registration

- New routed pages should live under `src/pages/**/index.jsx`.
- Routes are auto-discovered in `src/app-routes.jsx` via `import.meta.glob("./pages/**/index.jsx")`.
- If a page needs a custom route path, add `route.js` beside `index.jsx`.
- Do not build a separate manual routing system for new pages.
- `menuCd` is injected through `PageProvider` in `src/app-routes.jsx`; page-level components receive it as a prop and nested components can read it with `usePageContext()`.
- Prefer `NoTemplate` fallback behavior over inventing placeholder routing logic.

---

## Primary Rules

### 1. Follow local patterns first
- Reuse existing page structure, wrappers, hooks, shared components, and styling conventions before creating anything new.
- Prefer consistency with nearby modules over isolated redesigns.
- Do not introduce a second design language inside one module.

### 2. Keep changes minimal and local
- Make the smallest reasonable change that fixes the problem.
- Do not refactor unrelated files unless required for correctness.
- Do not rename folders, move page modules, or change public component contracts unless explicitly requested.

### 3. Respect the repo's architecture split
- Use Redux slices for app-wide state.
- Use React Query hooks for server-read caching.
- Use `react-hook-form` for form state.
- Use local component state/refs for transient UI state.
- Do not add a parallel state-management pattern for a local feature.

### 4. Prefer existing utilities
- Use `showNotification`, `showSuccessMsg`, `showWarningMsg`, `showErrorMsg` from `src/utils/notification.jsx`.
- Use `showConfirmDialog` from `src/utils/dialogConfirm.jsx` for destructive confirmation flows.
- Use `validateRowSelected` and `validateAndCollectChanges` from `src/utils/dxHelper.jsx` instead of duplicating selection/duplicate/batch validation logic.

---

## Standard Page Shell

For normal master-data, inventory, and similar list/detail pages:

1. Initialize with `usePageInit({ menuCd, defaultValues, gridRef, formRef })`.
2. Build `headerRight` with:
   - `FilterForGMPIT`
   - `DynamicComponent_V2`
   - `processedButtons`
   - `visibleColumn`
   - `methods`
   - `menuCd`
   - `t`
   - `toolbarActions.search`
3. Wrap the page with `PageCardLayout`.
4. Render the main table with `DxDataGrid`.

Page shell components should stay thin. They should mostly contain:
- refs
- default values
- memoized columns
- memoized editing config
- memoized `headerRight`
- save/delete handlers
- `paramsRef` for data source state

Do not push heavy business reshaping into the page shell when it belongs in:
- `data.jsx`
- `helper.jsx`
- a dedicated hook
- the editing form

---

## Layout Rules

- Prefer `PageCardLayout` for standard pages.
- Use `SectionLayout` directly only when the page needs a more custom interior structure, such as extra summary panels or nested sections.
- Keep the standard shell style already used in the repo:
  - `tab-main-GMPIT`
  - white surface
  - light border/shadow
  - accent color from CSS variables like `var(--color-main)`
- Keep grid and tab containers on `flex flex-col h-full min-h-0`.
- When a grid lives inside tabs, side panels, or nested sections, preserve `min-h-0` and overflow rules or DevExtreme sizing will break.

Do not:
- introduce CSS-in-JS
- introduce CSS modules
- replace the current Tailwind utility + SCSS approach with a new styling system

---

## Shared Components First

Prefer existing shared components over raw HTML or one-off local UI:
- `PageCardLayout`
- `SectionLayout`
- `Tabs`
- `DxDataGrid`
- `PopupMaster`
- `ChooseFormListTextBox`
- form components under `@/components/form`
- toolbar components under `src/components/toolbarV2`

Do not create:
- raw forms when shared field wrappers already exist
- ad-hoc toolbar shells for standard list pages
- custom right-side editors outside the `DxDataGrid` editing flow

---

## Page Patterns By Type

### Standard list/detail module
Use the `item-master` pattern:
- `index.jsx`
- `data.jsx`
- `helper.jsx`
- `components/EditingForm.jsx`
- optional tab components under `components/`
- detail/read hooks under `hooks/`

Default editing mode:
- `editing.mode = "rightSide"`

Typical examples:
- `src/pages/master-data/item-master`
- `src/pages/master-data/business-partner`
- `src/pages/master-data/routing`
- `src/pages/master-data/work-center`
- `src/pages/inventory/stock-transfer`

### Batch maintenance module
Use the `plant-master` pattern only when the screen is truly grid-only and batch-edit friendly.

Typical traits:
- `editing.mode = "batch"`
- direct row creation inside grid
- `validateAndCollectChanges(instance, keyField)` before save

Typical examples:
- `src/pages/master-data/plant-master`
- `src/pages/master-data/item-class`
- `src/pages/system/common`

### List/detail with extra custom content
Use the nearest local example instead of forcing `PageCardLayout` if the page has structural exceptions.

Examples:
- `src/pages/system/employee` for stats + grid
- `src/pages/dashboard` for toolbar-driven KPI/chart page

---

## Module Structure Rules

Use this module structure by default for standard page modules:

```text
src/pages/<domain>/<module>/
  index.jsx
  data.jsx
  helper.jsx
  components/
    EditingForm.jsx
    <DomainTab>.jsx
  hooks/
    use<Module>DetailQuery.jsx
    useCreateOrUpdate.js
```

- Omit detail hooks or `EditingForm` only when the screen does not use a detail form.
- Keep names aligned with the module name.
- Prefer `@/` aliases for shared code and relative imports for local siblings.
- Do not churn import style across untouched files just to normalize formatting.

---

## Data Source Rules

### Grid data sources
- Build remote grid sources in `data.jsx` with `devextreme/data/custom_store`.
- Use `calGetDataParams`, `filterColumn`, and `filterOnSearch` from `src/utils/dxHelper.jsx`.
- Store live filter/menu/loading dependencies in `paramsRef.current`.
- Keep `dataSource` stable with `useMemo(() => createXStore(paramsRef), [])`.
- Set `key` in the `CustomStore` and match it with `keyExpr` in `DxDataGrid`.

Typical `paramsRef.current` shape:
- `filtering`
- `visibleColumn`
- `t`
- `withLoading`
- `menuCd`

### API access
- Prefer `MasterDataClient`, `SystemClient`, or `InventoryClientExport` from `src/api/system/index.jsx`.
- Prefer existing `APIClient`-based clients over raw ad-hoc axios calls.
- If a new query hook is added, add a key factory entry to `src/api/queryKeys.jsx` instead of hardcoding query keys inline.

---

## Save And Mutation Rules

- Use `useMutation` for save/update/delete flows.
- Use `FunctionCode` constants from `src/utils/constant.jsx`.
- Convert UI booleans to API string flags like `"Y"` / `"N"` only at the API boundary.
- Convert API flags back to booleans when loading detail data into forms.
- Use `stableRef.current` for save handlers that must stay stable but still read current dependencies.
- After successful save:
  - show a notification
  - refresh or reload the grid
  - close the right-side panel for create flows when appropriate

If the form includes uploads:
- shape `FormData` in the mutation hook or save handler
- keep upload handling localized to that module

---

## Form Rules

- Build edit forms with `react-hook-form`.
- Wrap with `FormDataWrapper`.
- Use `forwardRef` + `memo` for `EditingForm`.
- Expose imperative methods via `useImperativeHandle`.

Expected methods vary by module, but common ones include:
- `submitForm`
- `getFormData`
- `validateForm`
- `refreshDetail`
- `getIsEdit`

Use shared fields first:
- `TextField`
- `SelectField`
- `CheckBoxField`
- `DateBoxField`
- `DateRangeField`
- `TextAreaField`
- `NumberBoxField`
- `FormColorDevEx`

For selector/popup flows, prefer:
- `ChooseFormListTextBox`
- `PopupMaster`
- `CFLForm`
- `CFLCellFindTemplateSAP`

Validation:
- Prefer `yup` + `yupResolver`
- Keep schema close to the form

Tab forms:
- Use the shared `Tabs` component
- Keep each tab focused on one domain area
- Use `useWatch` for tab-level reactive data when needed

---

## `DxDataGrid` Rules

- Prefer the shared `DxDataGrid` wrapper instead of raw DevExtreme `DataGrid`.
- Let the shared grid own:
  - right-side editing
  - popup editing
  - paging
  - selection
  - filter row
  - context menu
  - column chooser

Default behavior:
- complex modules: `editing.mode = "rightSide"`
- simple batch tables: `editing.mode = "batch"`

Use `selectionOptions` when multi-select/delete is required.
Use `extraButtons` for row-level actions when the shared edit/delete buttons are not enough.

Do not re-implement:
- right-side panels
- grid popup editors
- batch duplicate validation
- row-selection validation

---

## Translation Rules

- Use `t(...)` for labels, captions, hints, button text, confirmation messages, and notifications.
- Follow nearby namespace usage; the repo commonly uses:
  - `[menuCd, "SYS_COMMONCODE"]`
  - `[menuCd, "B001"]`
- Do not mass-convert translation namespaces unless required.
- If a page or component relies on translation context behavior, preserve `rootRef` from `useT` / `usePageInit`.
- Use `usePageContext()` inside nested forms/components when `menuCd` is needed and already available from page context.

---

## Common Code And Init Data

- Prefer `useInit()` for preloaded init data.
- Prefer `getFromCacheCommonCode()` or `getCommonCode()` for common-code options.
- Do not re-fetch common-code lists if they already exist in IndexedDB/in-memory cache.
- Match `Signature`, `CommonCode`, `PathModule`, and `MenuCd` constants exactly.

---

## Styling Rules

- Preserve the repo's mixed styling approach:
  - Tailwind utility classes in JSX
  - local SCSS files for module-specific styling
  - global CSS variables from the active theme
- Prefer existing variables such as:
  - `var(--color-main)`
  - `var(--color-btn)`
  - `var(--color-selected)`
- For primary action buttons (like "Save" or "Submit"), use the `.btn-main` class defined in `dx-styles.scss` to automatically apply the main theme color (`var(--color-main)`) and consistent sizing, rather than hardcoding Tailwind colors or inline styles.
- Keep layouts intentional but consistent with the current product surface.
- Do not introduce a new font system, spacing scale, or theme layer inside `src`.

When touching existing SCSS-backed modules:
- extend local SCSS only if utilities are not enough
- keep selectors local to the feature when possible

---

## App-Level Architecture Notes

- `src/App.jsx` wires:
  - Redux store
  - React Query
  - `InitProvider`
  - `LoadPanelProvider`
  - router
- `src/Content.jsx` manages tab creation and selected tab sync.
- Pages render inside the side-nav layout and tab system, so avoid assumptions that a page is mounted once or full-screen alone.
- The app shell is already responsible for auth flow, tab state, loading overlays, and translation context menu.

Do not duplicate those responsibilities inside feature pages.

---

## Practical Do/Do Not

### Do
- Treat `item-master` as the default reference for new list/detail work.
- Treat `plant-master` as the exception for batch-only CRUD.
- Keep pages thin and move shaping logic into the right layer.
- Reuse `usePageInit` whenever the page fits the standard shell.
- Add new query keys to `src/api/queryKeys.jsx`.
- Use the existing notification/confirm/validation helpers.

### Do Not
- Do not bypass `usePageInit` for a normal list/detail page.
- Do not create raw DevExtreme grids or forms when shared wrappers already solve the problem.
- Do not add a separate routing or layout abstraction.
- Do not hardcode strings that should come from translation/common-code sources.
- Do not add new debug `console.log` calls unless they are temporary and necessary for the current task.
- Do not refactor unrelated modules just to make patterns "cleaner".
- Do not write complex inline functions (like `onCellPrepared`, `onRowPrepared`, etc.) directly inside JSX. Extract them using `useCallback` to maintain readability and performance.

---

## Delivery Checklist

Before finishing a change under `src`, check:
- The page still fits the surrounding module architecture.
- Toolbar, filter, and search behavior still flow through existing shared components.
- Grid sizing still works inside cards, tabs, and right-side panels.
- Save/update/delete behavior uses the existing API and notification patterns.
- Translation keys, menu-driven filters, and common-code lookups still work.
- Any deviation from the `item-master` pattern is intentional and justified by a nearby existing exception.
