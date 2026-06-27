import i18n from "i18next";
import { getFromCacheCommonCode } from "@/IndexedDB/masterDataCache";
import { getAppDispatch } from "./dispatchHolder";
import { openDialog } from "@/store/slice/dialogSlice";
import { CommonCode, ENUM_TYPE_DIALOG, formatNumber } from "./constant";
import { showErrorMsg, showNotification } from "./notification";
import { getCurnentDateYYYMMDD } from "./utlis";
import isEmpty from "lodash/isEmpty";
import { _onRefreshGrid } from "./dxHelper";

/**
 * parseNumberFormat - Utility để format số theo DevExtreme format pattern
 * Hỗ trợ: #0.######, ,##0.##, #0.0000, etc.
 * @param {number} value - Giá trị số cần format
 * @param {string} format - Format pattern (e.g., ",##0.##")
 * @returns {string} Formatted string
 * @example
 * parseNumberFormat(1000.5, ",##0.##") // "1,000.50"
 * parseNumberFormat(3.14159, "#0.##") // "3.14"
 * parseNumberFormat(0.5, "#0.0000") // "0.5000"
 */
export const parseNumberFormat = (value, format = formatNumber()) => {
    if (value === null || value === undefined) return "-";

    const num = Number(value);
    if (isNaN(num)) return "-";

    // Xác định số chữ số thập phân từ format pattern
    const decimalMatch = format.match(/#*(\.#+)/);
    const decimals = decimalMatch ? decimalMatch[1].length - 1 : 0;

    // Format số với chữ số thập phân
    let formatted = num.toFixed(decimals);

    // Bỏ trailing zeros sau decimal point
    formatted = formatted.replace(/\.?0+$/, "");

    // Thêm thousand separator (,) nếu có trong pattern
    if (format.includes(",")) {
        const [intPart, decPart] = formatted.split(".");
        const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        formatted = decPart ? `${withCommas}.${decPart}` : withCommas;
    }

    // Thêm % nếu có trong pattern
    if (format.includes("%")) {
        formatted += "%";
    }

    return formatted;
};

export const formatDate = {
    dayMonthYear: "dd-MM-yyyy",
    yearMonthDay: "yyyy-MM-dd",
};

export const formatDateFilterInLine = (date, isEndDay) => {
    const today = new Date(date);
    let formatDate;
    if (today) {
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        formatDate = `${year}-${month.toString().padStart(2, "0")}-${day
            .toString()
            .padStart(2, "0")}`;
        if (isEndDay) {
            return `${formatDate} 23:59:59`;
        } else {
            return `${formatDate} 00:00:00`;
        }
    }
};

export const Animation_POPUP = {
    FADE_ON: {
        show: {
            type: "pop",
            duration: 300,
            from: {
                opacity: 0,
                scale: 1,
            },
            to: {
                opacity: 1,
                scale: 1,
            },
        },
        // hide: {
        //   type: "pop",
        //   duration: 300,
        //   to: {
        //     opacity: 1,
        //     scale: 1,
        //   },
        //   from: {
        //     opacity: 0,
        //     scale: 1,
        //   },
        // },
    },
};

export function getNameByCommonCode(list, code) {
    const language = i18n.language;

    const nameKey =
        language === "kr" ? "NameKr" : language === "vi" ? "NameVi" : "Name";

    return list?.find((item) => item?.Code === code)?.[nameKey] || "";
}

export function getDisplayExprCommonCode() {
    const lang = i18n.language;
    return lang === "kr" ? "NameKr" : lang === "vi" ? "NameVi" : "Name";
}

export function handleErrors(response, t) {
    const dispatch = getAppDispatch();
    if (response.status !== 200) {
        if (response.status === 401) {
            //code open popup
            if (response?.notRefreshToken) {
                //TOdo: mở popup login
                dispatch?.(openDialog({ languageCode: "", type: ENUM_TYPE_DIALOG.REFRESH_TOKEN }))
                showErrorMsg(response?.data?.error_description)
            }

        } else {
            if (t) {
                console.log(t(response?.data?.ReturnMessCode))
                showNotification(t(response?.data?.ReturnMessCode), "error", 2500);
                throw response?.data?.ReturnMessCode;
            }
            throw response?.data?.ReturnMess;
        }
    }
    return response;
}

export const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result;
            // loại bỏ phần "data:application/pdf;base64,"
            const base64Pure = result.split(",")[1];
            resolve(base64Pure);
        };
        reader.onerror = (error) => reject(error);
    });
}

export const getDataSourceYN = (t) => {
    return [{
        label: t("No Data"),
        value: ""
    },
    {
        label: t("Yes"),
        value: "1"
    }
        ,
    {
        label: t("No"),
        value: "0"
    }

    ]
}

export const getHandles = (line, scale) => {
    const { x, y, width, height } = line;
    const left = x * scale;
    const top = y * scale;
    const right = (x + width) * scale;
    const bottom = (y + height) * scale;
    const midX = (left + right) / 2;
    const midY = (top + bottom) / 2;

    return [
        { x: left, y: top, cursor: "nwse-resize", pos: "top-left" },
        { x: midX, y: top, cursor: "ns-resize", pos: "top" },
        { x: right, y: top, cursor: "nesw-resize", pos: "top-right" },
        { x: right, y: midY, cursor: "ew-resize", pos: "right" },
        { x: right, y: bottom, cursor: "nwse-resize", pos: "bottom-right" },
        { x: midX, y: bottom, cursor: "ns-resize", pos: "bottom" },
        { x: left, y: bottom, cursor: "nesw-resize", pos: "bottom-left" },
        { x: left, y: midY, cursor: "ew-resize", pos: "left" },
    ];
};

export const getStatusProdMain = (status) => {
    switch (status) {
        case "COMP":
            return "완료";
        case "HOLD":
            return "일시정지"
        case "PROG":
            return "진행중";
        case "WAIT":
            return "대기";
        default:
            return "대기";
    }
}

// 설비 상태 변환 함수 (ComEquipmentStatus 기반)
export const getStatusEquipment = (status) => {
    switch (status) {
        case "WAIT":
            return "준비";
        case "PROG":
            return "가동중";  // ⭐ 진행중 ❌ → 가동중 ✅
        case "HOLD":
            return "일시정지";
        case "COMP":
            return "완료";
        case "ERROR":
            return "오류";
        default:
            return "준비";
    }
}

export function addSearchIconToEditor(editorElement, onSearchClick) {
    if (!editorElement) {
        console.warn('Editor element is not provided');
        return null;
    }

    // ✅ Check và remove icon cũ nếu có
    const existingIcon = editorElement.querySelector('.search-icon');
    if (existingIcon) {
        existingIcon.remove();
    }

    // Add class (check để tránh duplicate)
    if (!editorElement.classList.contains("search-icon-grid")) {
        editorElement.classList.add("search-icon-grid");
    }

    // Create search icon
    const img = document.createElement("img");
    img.src = "/public/images/icon/icon_search.png";
    img.className = "search-icon";

    // Style the icon
    Object.assign(img.style, {
        position: "absolute",
        right: "8px",
        top: "50%",
        transform: "translateY(-50%)",
        zIndex: "999",
        cursor: "pointer",
        display: "none",
        filter: "var(--icon-filter)"
    });

    // Add click handler
    if (typeof onSearchClick === 'function') {
        img.addEventListener("click", onSearchClick);
    }

    // Style editor element
    editorElement.style.position = "relative";

    // Append icon to editor
    editorElement.appendChild(img);

    // Add hover effects
    const handleMouseEnter = () => {
        img.style.display = "block";
    };

    const handleMouseLeave = () => {
        img.style.display = "none";
    };

    editorElement.addEventListener("mouseenter", handleMouseEnter);
    editorElement.addEventListener("mouseleave", handleMouseLeave);

    // Return cleanup function
    return () => {
        img.remove();
        editorElement.removeEventListener("mouseenter", handleMouseEnter);
        editorElement.removeEventListener("mouseleave", handleMouseLeave);
        editorElement.classList.remove("search-icon-grid");
    };
}

export function secondsToHMS(totalSeconds) {
    totalSeconds = Math.floor(totalSeconds); // nếu là decimal thì làm tròn xuống

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0")
    );
}

const hexToRgba = (hex, alpha = 0.15) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return `rgba(107, 114, 128, ${alpha})`;
    return `rgba(${parseInt(result[1], 16)}, ${parseInt(
        result[2],
        16
    )}, ${parseInt(result[3], 16)}, ${alpha})`;
};

export const getCommonCodeStatusColumn = ({
    dataField,
    caption,
    commonCodeIndex,
    alignment = "left",
    allowEditing = null,
    variant = "light",
    width,
    displayColor = "Value5"
}) => {
    const codeList = getFromCacheCommonCode(commonCodeIndex) || [];
    console.log(codeList)
    return {
        dataField,
        caption,
        alignment,
        width,
        allowEditing,
        lookup: {
            dataSource: codeList,
            valueExpr: "Value1",
            displayExpr: "CommonName"
        },
        cellRender: (cellData) => {
            const codeInfo = codeList.find(
                (item) => item.Value1 === cellData.value
            );

            if (!codeInfo?.[displayColor]) {
                return <span>{codeInfo?.CommonName ?? cellData.value}</span>;
            }

            const styles = variant === "solid"
                ? {
                    backgroundColor: codeInfo[displayColor],
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "20px",
                    fontSize: "13px",
                    fontWeight: "600",
                    display: "inline-block",
                }
                : {
                    backgroundColor: hexToRgba(codeInfo[displayColor], 0.15),
                    color: codeInfo[displayColor],
                    padding: "4px 12px",
                    borderRadius: "12px",
                    fontSize: "13px",
                    fontWeight: "600",
                    display: "inline-block",
                };

            return <span style={styles}>{codeInfo.CommonName ?? cellData.value}</span>;
        },
    };
};

export const showValueForGrid = (code, name) => {
    return `${code ? `[${code}]` : ""}  ${name ?? ""}`;
};

export const showValueSelectBox = (data, valueExpr = "", displayExpr = "") => {
    const value = valueExpr ? data?.[valueExpr] : data?.value;
    const label = displayExpr ? data?.[displayExpr] : data?.label;

    return `${value ? `[${value}]` : ""} ${label ?? ""}`;
};

export const isCheckArrayNotEmpty = (data) => {
    if (Array.isArray(data) && data.length > 0) {
        return true
    }
    return false
}

export const roundDecimal = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d


// apply sau này

/**
 * Build filter defaults from column config (internal helper).
 * @param {Array} columns - Column config array (from getColumns or custom filter array)
 * @param {boolean} isDefaultFilter - If true, uses `columName` as key; otherwise uses `dataField` and requires `isFilter: true`
 * @returns {Object} - { [key]: { columName, valueDefault, dataValue, typeFilter } }
 */
const initFilterDefaultByColumns = (columns = [], isDefaultFilter = false) => {
    if (!isCheckArrayNotEmpty(columns)) return {};

    return columns.reduce((acc, col) => {
        const key = isDefaultFilter ? col.columName : col.dataField;

        // Skip columns without key, or columns not marked as filter (when using column config)
        if (!key || (!isDefaultFilter && !col.isFilter)) return acc;

        acc[key] = {
            columName: key,
            valueDefault: "",
            dataValue: col.dataType || "text",
            typeFilter: col.typeFilter || "contains",
        };
        return acc;
    }, {});
};

/**
 * Initialize filter defaults by merging column-based filters with custom filters and external values.
 * @param {Array} columns - Default filter config extracted from column definitions (isFilter: true)
 * @param {Object} [filterCustom] - Additional custom filters beyond those defined in columns (e.g. extra search fields)
 * @param {Object} [filterOpts] - Pre-filled filter values passed from another screen (e.g. navigating from a parent page)
 * @returns {Array} - Merged array of all filter configs
 */
export const initFilterDefaults = (columns = [], filterOpts, filterCustom = []) => {
    if (isCheckArrayNotEmpty(columns)) {
        const _filterByColumns = initFilterDefaultByColumns(columns)
        const _filterByColumnsCustom = initFilterDefaultByColumns(filterCustom, true)
        if (!isEmpty(filterOpts)) {
            Object.keys(filterOpts).forEach(f => {
                _filterByColumns[f].valueDefault = filterOpts[f]
            })
        }
        if (!isEmpty(_filterByColumns)) {
            const _filter = [
                ...Object.values(_filterByColumns),
                ...Object.values(_filterByColumnsCustom),
            ]
            return _filter
        }
    }
    return []
};

export const parseTypeFilter = (key) => {
    return (getFromCacheCommonCode(CommonCode.TYPE_FILTER) || [])?.find(i => i.value === key)?.Value1;
}
export const parseDisplayFormat = (key) => {
    // Check NUMBER_FORMAT first
    let result = (getFromCacheCommonCode(CommonCode.NUMBER_FORMAT) || [])?.find(i => i.value === key)?.Value1;
    if (result) return result;

    // If not found, check DATE_FORMAT
    result = (getFromCacheCommonCode(CommonCode.DATE_FORMAT) || [])?.find(i => i.value === key)?.Value1;
    return result;
}
export const parseTypeData = (key) => {
    return (getFromCacheCommonCode(CommonCode.DATA_TYPE) || [])?.find(i => i.value === key)?.Value1;
}
export const fallbackCopyTextToClipboard = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    // Make text area hidden to avoid screen flash
    textArea.style.position = "fixed";
    textArea.style.top = "-9999px";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);

    textArea.setSelectionRange(0, 999999);
    textArea.focus();
    textArea.select();


    try {
        const successful = document.execCommand("copy");
        console.log(successful ? "Copy successful" : "Copy unsuccessful");
    } catch (err) {
        console.error("Fallback copy failed", err);
    } finally {
        document.body.removeChild(textArea);
    }
};

const copyTextToClipboard = (text) => {
    // Ensure text is a string
    const safeText = String(text || "");
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(safeText).catch(err => {
            console.warn("Clipboard API failed, using fallback.", err);
            fallbackCopyTextToClipboard(safeText);
        });
    } else {
        fallbackCopyTextToClipboard(safeText);
    }
};

export const copyCell = (value) => copyTextToClipboard(value);

export const copyRow = (arr = []) => {
    const is2D = arr.length > 0 && Array.isArray(arr[0]);

    const processRow = (rowArr) => {
        const safeArr = Array.isArray(rowArr) ? rowArr : Object.values(rowArr);
        return safeArr.map(val => {
            if (typeof val === "object" && val !== null) {
                return typeof getCurnentDateYYYMMDD === "function" ? getCurnentDateYYYMMDD(val) : String(val);
            }
            if (val !== undefined && val !== null) {
                return String(val).replaceAll(/\r/g, "");
            }
            return val ?? "";
        }).join("\t");
    };

    const str = is2D ? arr.map(processRow).join("\n") : processRow(arr);
    copyTextToClipboard(str);
};

export const copyColumn = (e) => {
    const colIndex = e.columnIndex;
    const data = e.component.getVisibleRows();

    if (colIndex === undefined || colIndex < 0) return;

    const columnData = data.map(curr => {
        const val = curr.values[colIndex];
        if (typeof val === "object" && val !== null) {
            return getCurnentDateYYYMMDD(val);
        }
        if (val !== undefined && val !== null) {
            return String(val).replaceAll(/\r/g, "");
        }
        return val ?? "";
    });

    copyTextToClipboard(columnData.join("\n"));
};

export const copyTable = (e, columnList = []) => {
    const data = e.component.getVisibleRows();

    const header = columnList
        .filter((i) => i.isDisplay !== false && i.visible !== false)
        .flatMap((i) => i.Header);

    const rows = data.map(curr =>
        curr.values.map(val => {
            if (typeof val === "object" && val !== null) {
                // Return to generic helper exactly like original logic
                return typeof getCurnentDateYYYMMDD === "function" ? getCurnentDateYYYMMDD(val) : String(val);
            }
            if (val) {
                return String(val).replaceAll(/\r/g, "");
            }
            return val ?? "";
        }).join("\t")
    );

    const str = [header.join("\t"), ...rows].join("\n");
    copyTextToClipboard(str);
};

export const mapYNToBoolean = (arr) => {
    if (!isCheckArrayNotEmpty(arr)) return []
    return arr.map(i =>
        Object.fromEntries(
            Object.entries(i).map(([k, v]) => [k, v === "Y" ? true : v === "N" ? false : v])
        )
    );
}


// export const _onDeleteRowDyamic = (methodForm, refElement, onCallbackFunc, keyExpress = '') => {

//     const { getValues, setValue } = methodForm

//     const instance = refElement?.current?.instance

//     const selected = instance?.getSelectedRowsData() || [];

//     const _key = keyExpress || instance.option("keyExpr")

//     const _dataSource = getValues("Details") || [];

//     const selectedKeySet = new Set(selected.map((item) => item[_key]));
//     const _arrDelete = [];
//     const remaining = [];
//     _dataSource.forEach((item) => {
//         if (!selectedKeySet.has(item[_key])) {
//             remaining.push(item);
//         } else if (item.type !== "insert" || item.LineNum === 0 || item.DocEntry === 0 || item.LineNum2 === 0) {
//             _arrDelete.push({ ...item, UseYN: false });
//         }
//     });
//     if (typeof (onCallbackFunc) === "function") {
//         onCallbackFunc({ _arrDelete, remaining }, () => _onRefreshGrid(refElement))
//     } else {
//         setValue("Details", remaining);
//         setValue("DetailsDelete", _arrDelete);
//         if (!!refElement) _onRefreshGrid(refElement)

//     }

// }


export const _onDeleteRowDynamic = (methodForm, refElement, onCallbackFunc, keyExpress = '') => {

    try {
        const { getValues, setValue } = methodForm;

        const instance = refElement?.current?.instance;
        if (!instance) throw new Error('[_onDeleteRowDynamic] Grid instance not found');

        const selected = instance.getSelectedRowsData() ?? [];
        if (selected.length === 0) return;

        const _key = keyExpress || instance.option('keyExpr');
        if (!_key) throw new Error('[_onDeleteRowDynamic] keyExpr is undefined');

        const _dataSource = getValues('Details') ?? [];
        if (_dataSource.length === 0) return;

        const selectedKeySet = new Set(selected.map((item) => item[_key]));

        const _arrDelete = [];
        const remaining = [];

        for (const item of _dataSource) {
            if (!selectedKeySet.has(item[_key])) {
                remaining.push(item);
            } else if (
                item.type !== 'insert' ||
                item.LineNum === 0 ||
                item.DocEntry === 0 ||
                item.LineNum2 === 0
            ) {
                _arrDelete.push({ ...item, UseYN: false });
            }
        }

        if (typeof onCallbackFunc === 'function') {
            onCallbackFunc({ _arrDelete, remaining }, () => _onRefreshGrid(refElement));
        } else {
            setValue('Details', remaining);
            setValue('DetailsDelete', _arrDelete);
            if (refElement) _onRefreshGrid(refElement);
        }

    } catch (error) {
        console.error('[_onDeleteRowDynamic] Error:', error);
        throw error;
    }
};

export const getUserLocal = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    return user;
}

export const buildI18nAttr = (fullKey, menuCd) => {

    if (!fullKey) return {};

    const [ns, key] = fullKey.split(":");
    return {
        "data-i18n-key": key ? key : ns,
        "data-i18n-ns": key ? ns : menuCd,
        "data-i18n-fullkey": fullKey,
    };
};

export const isValidDate = (startDate, endDate) => {
    if (!startDate || !endDate) return false;
    const start = new Date(startDate);
    const end = new Date(endDate);
    // Compare only date part (year-month-day), ignore time
    const startDateOnly = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDateOnly = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    return startDateOnly <= endDateOnly;
};