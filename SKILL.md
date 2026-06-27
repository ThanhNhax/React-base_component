---
name: design-system-kugil
description: Implement or refactor Kugil FE UI so it matches the current `src` design system and page architecture. Use when creating or updating `src/pages/master-data/*` modules, list/detail screens, right-side editing forms, tabbed forms, grid columns, or related shared UI guidance. Treat `src/pages/master-data/item-master` as the canonical reference for layout, toolbar, grid, form, and interaction patterns.
---

# Kugil FE Module Standard

## Canonical Reference
- Treat `src/pages/master-data/item-master` as the primary reference for new grid/form modules.
- Treat `src/pages/master-data/plant-master` as a batch-grid exception, not the default pattern.
- Inspect `src/components/PageCardLayout`, `src/components/SectionLayout`, `src/components/dxGrid/DxDataGrid`, `src/components/tabs/tabs`, and `src/hooks/usePageInit.jsx` before changing page-level UI guidance.
- Reuse shared wrappers and field components before inventing new layout or styling.

## Build the Page Shell Like `item-master`
- Initialize list pages with `usePageInit({ menuCd, defaultValues, gridRef, formRef })`.
- Build `headerRight` with `FilterForGMPIT` and `DynamicComponent_V2`, passing `processedButtons`, `visibleColumn`, `methods`, `menuCd`, `t`, and `toolbarActions.search`.
- Wrap the page with `PageCardLayout` instead of custom cards or loose containers.
- Render the main table with `DxDataGrid`.
- Keep page components thin: refs, default values, memoized columns/editing config/headerRight, and save handlers only.
- Use the existing notification helpers on save success or failure, then refresh the grid.
- When a save handler must stay stable across renders but still read live values, keep the mutable dependencies in `stableRef.current`.

## Follow This Module Structure

```text
src/pages/master-data/<module>/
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

- Omit `EditingForm` and detail hooks only when the module is truly batch-only.
- Keep naming explicit and aligned with the module name.
- Prefer `@/` aliases for shared code and relative imports only for sibling files inside the same module.

## Use the Current Visual System From `src`
- Prefer `PageCardLayout`, `SectionLayout`, `Tabs`, `DxDataGrid`, `PopupMaster`, and the field components in `@/components/form`.
- Keep the standard surface: `tab-main-GMPIT` outer page, white card, rounded corners, light border, subtle shadow, accent color through `var(--color-main)`.
- Keep layouts `flex flex-col h-full min-h-0` so DevExtreme grids and tabs can size correctly.
- Use the same 12-column form rhythm as `item-master`: `grid grid-cols-12 gap-6`, text/select fields mostly `col-md-6`, boolean rows mostly `col-md-3`.
- Prefer utility classes already used in the repo. Add new SCSS only when a module has a real local styling need.
- Let shared wrappers own most visual treatment. Avoid one-off card headers, ad-hoc gradients, or a second design language.

## Build Forms the `item-master` Way
- Put edit UI in `components/EditingForm.jsx`.
- Wrap `EditingForm` with `forwardRef` and `memo`.
- Use `useForm` plus `FormDataWrapper` for form state and context.
- Expose the imperative methods needed by `DxDataGrid`: `getFormData`, `validateForm`, `submitForm`, and any explicit refresh method.
- Split large forms into tabs with the shared `Tabs` component.
- Use shared form fields such as `TextField`, `SelectField`, `CheckBoxField`, `DateBoxField`, `TextAreaField`, `NumberBoxField`, and `FormColorDevEx` instead of raw inputs.
- Keep business-specific reshaping inside `EditingForm` or dedicated hooks, not inside presentational tab markup.

## Keep Data Flow and Normalization at the Boundaries
- Build remote data sources in `data.jsx` with `CustomStore`.
- Read filter state from `paramsRef.current` and keep `filtering`, `visibleColumn`, `withLoading`, and `menuCd` there.
- Define grid columns in `helper.jsx`; keep renderers and lookups close to the column definitions.
- Fetch detail data in dedicated `react-query` hooks under `hooks/`.
- Save through `useMutation` hooks instead of inline request code inside tabs.
- Convert backend flags like `"Y"` and `"N"` to booleans when loading detail data, then convert them back right before save.
- Keep file upload and attachment shaping inside the editing form or save hook, not scattered across tabs.

## Use `DxDataGrid` in Repo Style
- Default to `editing.mode = "rightSide"` for complex master-data modules with multi-section forms.
- Use `editing.mode = "batch"` only for simple maintenance tables like `plant-master`.
- Memoize `columns`, `editing`, `headerRight`, and `dataSource`.
- Use `onCellPrepared` or grid editing options for immutable key fields instead of custom disabled-row hacks elsewhere.
- Let the shared grid own paging, selection, filter row, right-side editor, popup editor, and column chooser behavior.

## Translation and Common-Code Rules
- Use `t(...)` for labels, titles, hints, button text, notifications, and captions.
- Use `useT([menuCd, "SYS_COMMONCODE"])` or `usePageInit` instead of ad-hoc translation wiring.
- Read common-code options from `useInit()`, `getFromCacheCommonCode()`, or `getCommonCode()` as existing modules do.
- Match backend-facing property names and menu-based config keys exactly.

## Do Not
- Do not create raw HTML forms or toolbar buttons when shared components already exist.
- Do not bypass `usePageInit` for a normal list/detail module.
- Do not invent new page shells, dark themes, or color systems for a single module.
- Do not spread API normalization logic across multiple tabs or grid cell renderers.
- Do not hardcode strings that should come from translation or common-code sources.

## Delivery Checklist
- The page looks and behaves like it belongs beside `item-master`.
- The search/filter toolbar works through `FilterForGMPIT` and `DynamicComponent_V2`.
- The grid fills the card correctly and does not break inside tabs or right-side panels.
- Add, edit, and save flows go through shared grid/form contracts.
- Common-code lookups, translations, and menu-based visible columns still work.
- Any exception to the `item-master` pattern is deliberate and documented in the changed module.
