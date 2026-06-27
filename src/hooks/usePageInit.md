# usePageInit Hook Documentation

## Overview
`usePageInit` consolidates common initialization logic for list/grid pages, reducing boilerplate code by combining `useTranslation`, `useForm`, `useMenuFilter`, `useLoadPanel`, and `useToolbarActions` into a single hook.

## Motivation
Previously, every page with a list/grid had ~15-20 lines of repetitive initialization code. This hook standardizes that pattern across 13+ pages.

## Basic Usage

### Simple Page (useTranslation)
```jsx
import { usePageInit } from "@/hooks/usePageInit";

export default function MyPage({ menuCd = "" }) {
    const gridRef = useRef(null);
    const ref = useRef(null);

    const pageInit = usePageInit({
        menuCd,
        defaultValues: { filter: {} },
        gridRef,
        formRef: ref,
    });
    const { t, i18n, methods, getValues, setValue, visibleColumn, processedButtons, withLoading } = pageInit;

    // Use as normal...
}
```

### Page with useT (Custom Translation - Default)
```jsx
const pageInit = usePageInit({
    menuCd,
    namespaces: [menuCd, "B001"], // Custom namespaces
    defaultValues: { filter: {} },
    gridRef,
    formRef: ref,
    // useCustomT: true by default, no need to specify
});
const { t, i18n, rootRef, methods, getValues, setValue, ... } = pageInit;
```

## Configuration Options

| Option | Type | Default | Required | Description |
|--------|------|---------|----------|-------------|
| `menuCd` | string | - | ✅ | Menu code for translations and menu filter |
| `defaultValues` | object | `{}` | ❌ | Default form values for search filter |
| `gridRef` | ref | - | ✅ | Ref to DxDataGrid |
| `formRef` | ref | - | ✅ | Ref to form (for toolbar add action) |
| `namespaces` | string\|string[] | `[menuCd, "SYS_COMMONCODE"]` | ❌ | Translation namespaces |
| `toolbarConfig` | object | `{}` | ❌ | Additional config for useToolbarActions |
| `useCustomT` | boolean | `true` | ❌ | Use custom useT hook instead of useTranslation (default true since most pages use useT) |

## Return Object

### Translation & UI
```javascript
{
    t,              // Translation function
    i18n,           // i18n object
    rootRef,        // (only with useCustomT=true) Root element ref
}
```

### Form Management
```javascript
{
    methods,        // react-hook-form methods
    getValues,      // Get form values
    setValue,       // Set form values
}
```

### Menu Filter
```javascript
{
    visibleColumn,  // Array of visible columns from menu config
    buttons: dbButtons,        // Array of buttons from menu config
    processedButtons,          // Buttons with onClick handlers assigned
    resetValue,     // Function to reset filter
    isReady,        // Whether menu filter is loaded
}
```

### Actions & Utilities
```javascript
{
    withLoading,    // Loading panel wrapper function
    toolbarActions, // Action handlers (search, refresh, add, clear)
}
```

## Complete Example

```jsx
import { usePageInit } from "@/hooks/usePageInit";
import { useCallback, useMemo, useRef } from "react";

export default function Department({ menuCd = "" }) {
    const gridRef = useRef(null);
    const ref = useRef(null);

    // Initialize all page logic in one call
    const pageInit = usePageInit({
        menuCd,
        namespaces: [menuCd, "B001"],
        defaultValues: { filter: {} },
        gridRef,
        formRef: ref,
        // useCustomT: true is default
    });

    // Destructure what you need
    const {
        t, i18n, rootRef,
        methods, getValues, setValue,
        visibleColumn, processedButtons, withLoading, resetValue,
        toolbarActions,
    } = pageInit;

    // Your custom mutations
    const { mutateAsync: saveDepartment } = useMutation({ ... });

    // Custom handlers
    const handleSave = useCallback(() => {
        ref.current?.submitForm(async (data) => {
            await withLoading(async () => {
                const res = await saveDepartment(data);
                if (res?.status === 200) {
                    showNotification(t("common:successful"), "success", 2500);
                    gridRef.current?.instance.refresh();
                }
            });
        }, () => {});
    }, []);

    // Use processedButtons directly
    const buttons = processedButtons;

    return (
        <div ref={rootRef} className="tab-main-GMPIT flex flex-col">
            <FilterForGMPIT
                buttons={buttons}
                visibleColumn={visibleColumn}
                t={t}
                onSubmit={toolbarActions.search}
                menuCd={menuCd}
                method={methods}
            >
                {/* filter content */}
            </FilterForGMPIT>
            <DxDataGrid
                ref={ref}
                dxRef={gridRef}
                columns={_columns}
                editing={_editing}
            />
        </div>
    );
}
```

## Migration Guide

### Before (Old Pattern)
```jsx
const { t, i18n } = useTranslation([menuCd, "B001"]);
const methods = useForm({ mode: "onChange", defaultValues: { filter: {} } });
const { getValues, setValue } = methods;
const { visibleColumn = [], buttons: dbButtons = [] } = useMenuFilter(menuCd, methods, getValues);
const { withLoading } = useLoadPanel();

const toolbarActions = useToolbarActions({ gridRef, formRef: ref, getValues, setValue, methods });
const buttons = useMemo(() => dbButtons.map(btn => ({
    ...btn,
    onClick: toolbarActions[btn.action] ?? toolbarActions.search,
})), [dbButtons, toolbarActions]);
```

### After (New Pattern)
```jsx
const pageInit = usePageInit({
    menuCd,
    namespaces: [menuCd, "B001"],
    defaultValues: { filter: {} },
    gridRef,
    formRef: ref,
    // useCustomT: true is default
});
const { t, i18n, rootRef, methods, getValues, setValue, visibleColumn, processedButtons, withLoading, toolbarActions } = pageInit;
const buttons = processedButtons;
```

**Reduction: ~15 lines → 1 hook call**

## Pages Using usePageInit

✅ **Grid Pages (13 total):**
- master-data: item-master, item-group, item-class, bom, process, work-center, department, business-partner, plant-master
- system: employee, languages, common, user-group-management

⏭️ **Special Cases:**
- menu-filter-config: Uses custom hook `useMenuFilterConfig` (already consolidated)

## Important Notes

1. **gridRef and formRef are required** - The hook needs these to initialize toolbar actions
2. **useCustomT vs useTranslation** - Use `useCustomT: true` for pages that need `rootRef` or custom translation handling
3. **rootRef only available with useCustomT** - If you need `rootRef`, enable `useCustomT: true`
4. **processedButtons already has onClick handlers** - Don't map over it again, use it directly
5. **Custom toolbarConfig** - If you need special toolbar behavior, pass via `toolbarConfig` object

## Advanced Usage: Custom Toolbar Config

```jsx
const pageInit = usePageInit({
    menuCd,
    defaultValues,
    gridRef,
    formRef: ref,
    toolbarConfig: {
        reset: true,              // Enable reset in toolbar
        defaultValues: myDefaults, // Custom reset values
        enable: {                 // Enable/disable specific actions
            search: true,
            refresh: true,
            add: true,
            clear: false,
        },
        extra: {                  // Add custom actions
            myCustomAction: () => { /* ... */ },
        },
    },
});
```

## Troubleshooting

### Issue: rootRef is undefined
**Solution:** Make sure `useCustomT: true` is set in config

### Issue: buttons don't have onClick
**Solution:** Use `processedButtons` from pageInit, don't map dbButtons

### Issue: Form values not updating
**Solution:** Make sure formRef and gridRef are passed correctly to usePageInit

### Issue: Menu filter not loading (isReady = false)
**Solution:** Check that menuCd is valid and the menu filter config exists in the system

## See Also
- [useMenuFilter](./useMenuFilter.jsx) - Menu filter configuration
- [useToolbarActions](./useToolbarActions.jsx) - Toolbar action handlers
- [useT](./useT.jsx) - Custom translation hook
