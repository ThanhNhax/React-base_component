import { useMemo } from "react";
import { GIRD_ENUM } from "utils/enum";
import {
    exportAllTreeListToExcel,
    exportAllPageToExcel,
    exportCurrentPageToExcel,
    exportSelectedRowsToExcel,
    exportTreeListToExcel,
} from "@/utils/exportExcelActions";

/**
 * @param {object} config
 * @param {object} config.gridRef - ref of DxDataGrid
 * @param {object} [config.formRef] - ref with addRow() for add
 * @param {function} [config.getValues] - react-hook-form getValues
 * @param {function} [config.setValue] - react-hook-form setValue
 * @param {function} [config.reset] - react-hook-form reset
 * @param {object} [config.defaultValues]
 * @param {object} [config.enable] - toggle actions, defaults to true
 */
const useToolbarActions = ({
    gridRef,
    formRef,
    getValues,
    setValue,
    reset,
    defaultValues = {},
    enable = {},
    extra = {},
    menuName
}) => {
    const {
        search: enableSearch = true,
        refresh: enableRefresh = true,
        add: enableAdd = true,
        clear: enableClear = true,
    } = enable;

    const generateFileName = (prefix = "") => {
        const today = new Date();
        const dateStr = today.toISOString().split('T')[0]; // yyyy-MM-dd
        const screenName = (menuName || prefix).replace(/\s+/g, "_");
        return `[${dateStr}]${screenName}`;
    };

    return useMemo(
        () => ({
            ...(enableSearch && {
                search: () => {
                    const searchData = getValues?.() ?? {};
                    delete searchData["filter"];
                    searchData.enableFilter = true;
                    setValue?.("filter", searchData);
                    requestAnimationFrame(() => {
                        const instance = gridRef.current?.instance;
                        if (instance) {
                            instance.clearSelection();
                            instance.option("paging.pageIndex", 0);
                            instance.cancelEditData();
                            instance.refresh();
                        }
                    });
                },
            }),
            ...(enableRefresh && {
                refresh: () => {
                    const instance = gridRef?.current?.instance;
                    if (!instance) return;
                    instance.option("paging.pageIndex", 0);
                    instance.option("paging.pageSize", GIRD_ENUM.PAGE_SIZE);
                    instance.clearFilter();
                    instance.refresh();
                },
            }),
            ...(enableAdd && {
                add: () => formRef?.current?.addRow(),
            }),
            ...(enableClear && {
                clear: async () => {
                    const instance = gridRef?.current?.instance;

                    instance?.cancelEditData();
                    instance?.clearSelection();
                    await instance?.clearFilter();
                    await reset?.(defaultValues);
                    await instance?.refresh();
                },
            }),
            exportSelected: () => exportSelectedRowsToExcel(gridRef,  generateFileName()),
            exportCurrentPage: () => exportCurrentPageToExcel(gridRef,  generateFileName()),
            exportAllPage: () => exportAllPageToExcel(gridRef,  generateFileName()),
            exportTreeList: () => exportTreeListToExcel(gridRef,  generateFileName()),
            exportAllTreeList: () => exportAllTreeListToExcel(gridRef,  generateFileName()),
            ...extra,
        }),
        [gridRef, formRef, getValues, setValue, reset, defaultValues, extra, menuName],
    );
};

export default useToolbarActions;
