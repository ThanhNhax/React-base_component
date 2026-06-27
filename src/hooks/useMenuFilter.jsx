import { getFromCacheCommonCode } from "@/IndexedDB/masterDataCache";
import { CommonCode } from "@/utils/constant";
import { useCallback, useEffect, useMemo, useState } from "react";
import { clearMenuFilter, loadMenuFilter } from "utils/utlis";

export const useMenuFilter = (
    menuCd,
    method,
    getValues,
    attribute= null
) => {
    const [visibleColumn, setVisibleColumn] = useState([]);
    const [buttons, setButtons] = useState([]);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (!menuCd) return;
        loadMenuFilter({
            menuCd,
            method,
            getValues,
            setVisibleColumn,
            setIsReady,
            setButtons,
            ComponentType: getFromCacheCommonCode(CommonCode.GridColumnTypeCode) || [],
            attribute
        });
    }, [menuCd, setIsReady, method, setVisibleColumn]);

    const resetValue = useCallback((columnNoResetDefault = []) => {
        clearMenuFilter({
            menuCd,
            method,
            getValues,
            setVisibleColumn,
            setIsReady,
            columnNoResetDefault,
            ComponentType: getFromCacheCommonCode(CommonCode.GridColumnTypeCode) || []
        });
    }, [menuCd, setIsReady, method, setVisibleColumn]);

    return useMemo(() => ({
        visibleColumn,
        buttons,
        isReady,
        resetValue
    }), [visibleColumn, buttons, isReady, resetValue]);
};
