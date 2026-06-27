import { IndexedDBQueryService } from "@/IndexedDB/IndexedDBQueryService";
import { getFromTable, loadDataToMemory } from "@/IndexedDB/masterDataCache";
import { SystemClient } from "api/system";
import { format, parse } from "date-fns";
import isEmpty from "lodash/isEmpty";
import pickBy from "lodash/pickBy";
import moment from "moment";
import { stringify } from "qs";
import { ComponentType, ConditionTypeDate, formatDateTimeMoment, Signature } from "utils/constant";
import {
    DATE_FORMAT,
    DATETIME_FORMAT,
    DATETIME_FORMAT_MIMUTES,
    SVR_DATETIME_FORMAT,
    SVR_DATETIME_FORMAT_MILI_SECOND,
    TIME_FORMAT,
} from "utils/enum";
import { parseDisplayFormat, parseTypeData, parseTypeFilter } from "./common";

export const buildQueryString = (params) => {
    if (isEmpty(params)) return "";

    const query = stringify(
        pickBy(params, function (value, key) {
            return value !== null && value !== undefined && value !== "";
        }),
    );
    return `?${query}`;
};

export const parseDateTime = (dateString, inputFormat, outputFormat) => {
    if (!dateString) return "";
    if (!inputFormat) {
        inputFormat = containsDot(dateString)
            ? SVR_DATETIME_FORMAT_MILI_SECOND
            : SVR_DATETIME_FORMAT;
    }
    if (!outputFormat) outputFormat = DATETIME_FORMAT;
    try {
        const parsedDate = parse(dateString, inputFormat, new Date());
        return format(parsedDate, outputFormat);
    } catch (error) {
        console.error("Error parsing date:", error);
        return dateString;
    }
};
export const parseDate = (dateString, inputFormat, outputFormat) => {
    if (!dateString) return "";
    if (!inputFormat) {
        inputFormat = containsDot(dateString)
            ? SVR_DATETIME_FORMAT_MILI_SECOND
            : SVR_DATETIME_FORMAT;
    }
    if (!outputFormat) outputFormat = DATE_FORMAT;

    try {
        const parsedDate = parse(dateString, inputFormat, new Date());
        return format(parsedDate, outputFormat);
    } catch (error) {
        console.error("Error parsing date:", error);
        return dateString;
    }
};
export const parseDateYYYYMMDDHHMM = (dateString, inputFormat) => {
    if (!dateString) return "";
    if (!inputFormat) {
        inputFormat = containsDot(dateString)
            ? SVR_DATETIME_FORMAT_MILI_SECOND
            : SVR_DATETIME_FORMAT;
    }
    try {
        const parsedDate = parse(dateString, inputFormat, new Date());
        return format(parsedDate, DATETIME_FORMAT_MIMUTES);
    } catch (error) {
        console.error("Error parsing date:", error);
        return dateString;
    }
};
export const parseTime = (dateString, inputFormat, outputFormat) => {
    if (!dateString) return "";
    if (!inputFormat) {
        inputFormat = containsDot(dateString)
            ? SVR_DATETIME_FORMAT_MILI_SECOND
            : SVR_DATETIME_FORMAT;
    }
    if (!outputFormat) outputFormat = TIME_FORMAT;

    try {
        const parsedDate = parse(dateString, inputFormat, new Date());
        return format(parsedDate, outputFormat);
    } catch (error) {
        console.error("Error parsing date:", error);
        return dateString;
    }
};

export const getFullDateTime = (date) => {
    try {

        let d = typeof (date) === 'string' ? new Date(date ?? null) : date,
            month = '' + (d.getMonth() + 1),
            day = '' + d.getDate(),
            year = d.getFullYear(),
            hh = '' + d.getHours(),
            mm = '' + d.getMinutes(),
            ss = '' + d.getSeconds();

        if (month.length < 2)
            month = '0' + month;
        if (day.length < 2)
            day = '0' + day;
        if (hh.length < 2)
            hh = '0' + hh;
        if (mm.length < 2)
            mm = '0' + mm;
        if (ss.length < 2)
            ss = '0' + ss;
        return [year, month, day].join('-') + " " + [hh, mm, ss].join(':');
    } catch (e) {
        return null
    }

}

export const getCurnentDateYYYMMDD = (date) => {
    try {
        let d;
        if (date === undefined || date === null) d = new Date();
        else if (typeof (date) === 'string') d = new Date(date);
        else d = date;
        let month = '' + (d.getMonth() + 1),
            day = '' + d.getDate(),
            year = d.getFullYear();

        if (month.length < 2)
            month = '0' + month;
        if (day.length < 2)
            day = '0' + day;

        return [year, month, day].join('-');
    } catch (e) {
        console.error("getCurnentDateYYYMMDD say: date parse error")
    }
}

export const calcFileSize = (byteSize) => {
    if (!byteSize || byteSize === "") byteSize = 0;
    if (byteSize === 0) {
        return "0 B";
    }
    if (byteSize >= 1024) {
        if (byteSize >= 1024 * 1024) {
            return (
                (byteSize / (1024 * 1024))
                    .toFixed(2)
                    .replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " MB"
            );
        }
        return (
            (byteSize / 1024).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " KB"
        );
    }
    return byteSize.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " B";
};

// Local function
function containsDot(str) {
    if (!str) return false;
    for (let i = 0; i < str.length; i++) {
        if (str[i] === ".") return true;
    }
    return false;
}

export const parseDateTimeUTC = (dateUTC) => {
    const date = new Date(dateUTC);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    const formatted = `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
    return formatted;
};

export const getCommonCode = (data = [], commonCode = "") => {
    // If data is an object, default to getting the common code list from Signature.CommonCodeDetail
    if (!Array.isArray(data)) {
        return data?.[Signature.CommonCodeDetail]?.filter((i) => i.GroupCode === commonCode).sort((a, b) => Number(a.Value15 ?? 0) - Number(b.Value15 ?? 0)) || [];
    };
    return data?.filter((i) => i.GroupCode === commonCode && i.UseYN) || [];
};

export const getCommonData = (data = {}, commonData = "") => {
    if (!data) return [];
    if (commonData === "GetDeparment") {
        console.log(data)
        const dataDept = data[commonData];
        return dataDept?.filter(i => i.SAP_MDP === "Y");
        // console.log(data[commonData])
    }
    return data[commonData];
};

export const DATA_SOURCE_REGISTRY = {
    COMMON_CODE: (data) => data,
    COMMON_DATA: (params) => getCommonData(params.data, params.code),
    COMMON_BOOL: ({ t }) => {
        if (typeof t !== "function") return [];

        return [
            { value: null, label: t("ALL") },
            { value: "false", label: t("No") },
            { value: "true", label: t("Yes") },
        ];
    },
    COMMON_BOOL_YN: ({ t }) => {
        if (typeof t !== "function") return [];

        return [
            { value: null, label: t("ALL") },
            { value: "N", label: t("No") },
            { value: "Y", label: t("Yes") },
        ];
    },
    COMMON_REPAIR_STATUS: ({ t }) => {
        if (typeof t !== "function") return [];
        return [
            { value: null, label: t("ALL") },
            { value: "W", label: t("Pending") },
            { value: "Y", label: t("Aprroved") },
        ];
    },
    COMMON_DATA_ONHAND: ({ t }) => {
        if (typeof t !== "function") return [];
        return [
            { value: null, label: t("ALL") },
            { value: "0", label: t("greaterThan0") },
        ];
    },
    COMMON_BOMSTATUS: ({ data, t }) => {
        return data?.map(item => ({ ...item, label: t(item.label) }))
    },
    COMMON_MENU_CODE: ({ data = {} }) => {
        const seen = new Set();

        return Object.entries(data).reduce((acc, [label, value]) => {
            if (seen.has(value)) return acc;
            seen.add(value);
            acc.push({ label, value });
            return acc;
        }, []);
    },
    CONSTANTS_CARD_TYPE: ({ data }) => data,
};

export const DATE_BOX_REGISTRY = {
    LAST_7_DAYS: () => moment().subtract(7, "days").toDate(),
    LAST_30_DAYS: () => moment().subtract(30, "days").toDate(),
    LAST_3_MONTHS: () => moment().subtract(3, "months").toDate(),
    CURRENT_YEAR: () => {
        console.log("get current year", moment().startOf("year").toDate(), moment().year());
        return moment().endOf("day").format(formatDateTimeMoment());
    }
};

export const RANGE_BOX_REGISTRY = {
    TODAY: () => [
        moment().startOf("day"),
        moment().endOf("day"),
    ],
    LAST_60_DAYS: () => [
        moment().subtract(60, "days").startOf("day"),
        moment().endOf("day"),
    ],
    LAST_7_DAYS_RANGE: () => [
        moment().subtract(7, "days").startOf("day"),
        moment().endOf("day"),
    ],
    LAST_30_DAYS_RANGE: () => [
        moment().subtract(30, "days").startOf("day"),
        moment().endOf("day"),
    ],
    LAST_3_MONTHS_RANGE: () => [
        moment().subtract(3, "months").startOf("day").format(formatDateTimeMoment()),
        moment().endOf("day").format(formatDateTimeMoment()),
    ],
    LAST_1_MONTHS_RANGE: () => [
        moment().startOf("month").format(formatDateTimeMoment()),
        moment().endOf("day").format(formatDateTimeMoment()),
    ],
    LAST_1_MONTHS_RANGE_FULL: () => [
        moment().startOf("month").format(formatDateTimeMoment()),
        moment().endOf("month").format(formatDateTimeMoment()),
    ],
    LAST_3_YEARS_RANGE: () => [
        moment().subtract(2, "years").startOf("day").format(formatDateTimeMoment()),
        moment().endOf("day").format(formatDateTimeMoment()),
    ],
    LAST_4_YEARS_RANGE: () => [
        moment().subtract(3, "years").startOf("day").format(formatDateTimeMoment()),
        moment().endOf("day").format(formatDateTimeMoment()),
    ]
};

export const DEFAULT_VALUE_REGISTRY = {
    ...DATE_BOX_REGISTRY,
    ...RANGE_BOX_REGISTRY
};
export const getItemName = async (itemCd = "") => {
    if (!itemCd) return "";
    const result = await IndexedDBQueryService.getTable("MdmItem");
    const item = result?.find((i) => i.item_code === itemCd);
    return item?.item_name;
};
export const loadMenuFilter = async ({
    menuCd,
    method,
    getValues,
    setVisibleColumn,
    setIsReady,
    setButtons,
    attribute
}) => {
    try {
        // Lấy từ master cache (in-memory)
        let result = getFromTable("MenuFilter").filter((i) => i.MenuCode === menuCd && (!attribute || i.Attribute === attribute));

        // Nếu cache chưa có thì gọi API rồi lưu vào memory
        if (!result || result.length === 0) {
            try {
                const filtering = [
                    {
                        ColumName: "MenuCode",
                        TypeFilter: "IsEqualTo",
                        ValueDefault: menuCd,
                        DataValue: "Text",
                    },
                    {
                        ColumName: "ActiveFlag",
                        TypeFilter: "IsEqualTo",
                        ValueDefault: "1",
                        DataValue: "bool",
                    },
                ];
                if (attribute) {
                    filtering.push({
                        ColumName: "Attribute",
                        TypeFilter: "IsEqualTo",
                        ValueDefault: attribute,
                        DataValue: "Text",
                    })
                }
                const res = await SystemClient.MenuFilterConfig.getData({
                    skip: 0, take: 0,
                    MenuCd: "C009",
                    filtering
                });

                if (res?.status === 200) {
                    const apiData = res?.data?.Data?.List ?? [];
                    result = apiData;

                    // Merge với data đang có trong cache (tránh overwrite menuCd khác)
                    try {
                        const existing = getFromTable("MenuFilter").filter(i => i.MenuCode !== menuCd && (!attribute || i.Attribute !== attribute));
                        loadDataToMemory("MenuFilter", [...existing, ...apiData], "Id");
                    } catch (cacheError) {
                        console.warn("loadMenuFilter: Error saving to cache:", cacheError);
                    }
                }
            } catch (apiError) {
                console.error("loadMenuFilter: API error:", apiError);
                // Return early nếu API fail và cache trống
                setVisibleColumn([]);
                setButtons?.([]);
                setIsReady?.(true);
                return;
            }
        }

        // Xử lý result data
        try {
            const OrganizationCode = localStorage.getItem("OrganizationCode");
            const UserSource = localStorage.getItem("UserSource");

            result?.forEach((i) => {
                try {
                    i.attribute = i.Attribute;
                    i.dataField = i.DataField;
                    i.TypeFilter1 = parseTypeFilter(i.TypeFilter);
                    i.DisplayFormatValue = parseDisplayFormat(i.DisplayFormat);
                    i.dataValue = i?.DataType ? parseTypeData(i?.DataType) : "";

                    if (i.DataField === "SAP_CardCode" && !!OrganizationCode && OrganizationCode !== "undefined") {
                        method.setValue(i.DataField, OrganizationCode);
                        i.Disable = !(UserSource && UserSource === "ISC");
                    }

                    if (i.TypeFilter1) {
                        method.setValue(`${i.DataField}_TypeFilter`, i.TypeFilter1);
                    }

                    if (!i.DataField || !i.DefaultValue) return;

                    // Set default values cho form fields
                    try {
                        if (i.ComponentType === ComponentType.RangBox || i.ComponentType === ComponentType.DateBox) {
                            const defaultValueFn = DEFAULT_VALUE_REGISTRY[i.DefaultValue];
                            if (typeof defaultValueFn === "function") {
                                method.setValue(i.DataField, defaultValueFn());
                            }
                        } else if (i.ComponentType === ComponentType.CheckBox) {
                            method.setValue(i.DataField, i.DefaultValue === "1");
                        } else {
                            method.setValue(i.DataField, i.DefaultValue);
                        }
                    } catch (setValueError) {
                        console.warn(`loadMenuFilter: Error setting value for ${i.DataField}:`, setValueError);
                    }
                } catch (itemError) {
                    console.warn("loadMenuFilter: Error processing filter item:", itemError, i);
                }
            });

            // Build filter object
            try {
                const filter = getValues();
                if (filter) {
                    delete filter["filter"];
                    method.setValue("filter", filter);
                }
            } catch (filterError) {
                console.warn("loadMenuFilter: Error setting filter:", filterError);
            }

            // Separate filters and buttons
            try {
                const filters = (result || []).filter(i => i.ComponentType !== ComponentType.Button);
                const btns = (result || [])
                    .filter(i => i.ComponentType === ComponentType.Button)
                    .map(i => ({
                        text: i.Label,
                        icon: i.Icon,
                        tooltipText: i.TooltipText,
                        position: i.Position ?? "after",
                        sortOrder: i.SortOrder ?? 0,
                        action: i.ActionName,
                        type: i.DataField,
                        attribute: i.Attribute,
                        defaultValue: i.DefaultValue,
                    }));

                setVisibleColumn(filters);
                setButtons?.(btns);
            } catch (buttonError) {
                console.warn("loadMenuFilter: Error processing buttons:", buttonError);
                setVisibleColumn([]);
                setButtons?.([]);
            }
        } catch (processError) {
            console.error("loadMenuFilter: Error processing results:", processError);
            setVisibleColumn([]);
            setButtons?.([]);
        }
    } catch (err) {
        console.error("loadMenuFilter: Unexpected error:", err);
        setVisibleColumn([]);
        setButtons?.([]);
    } finally {
        try {
            setIsReady?.(true);
        } catch (readyError) {
            console.warn("loadMenuFilter: Error calling setIsReady:", readyError);
        }
    }
}
export const clearMenuFilter = async ({
    menuCd,
    method,
    getValues,
    setVisibleColumn,
    setIsReady,
    columnNoResetDefault,
    ComponentType
}) => {
    const result = await IndexedDBQueryService.getFilteredTable(
        "MenuFilter",
        (item) => item.MenuCode === menuCd,
    );

    result?.forEach((i) => {
        if (columnNoResetDefault?.includes(i.DataField)) return;
        i.dataField = i.DataField;
        i.TypeFilter = i.TypeFilter;
        i.dataValue = i?.DataType ? i?.DataType?.toLowerCase() : "";
        if (!i.DataField) return;
        // Date / Range
        if (i.ComponentType === ComponentType.RangBox) {
            method.setValue(i.DataField, [null, null]);
        } else if (i.ComponentType === ComponentType.CheckBox) {
            if (i.DefaultValue)
                method.setValue(i.DataField, null);
            else method.setValue(i.DataField, null);
        }
        // Other components
        else {
            method.setValue(i.DataField, "");
        }

    });
    // Build filter object
    const filter = getValues();
    delete filter["filter"];
    method.setValue("filter", filter);

    setVisibleColumn(result || []);
    setIsReady?.(true);
};


export const formatDate = (date) => {
    const today = new Date(date);

    if (today) {
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        // const day = today.getUTCDate().toString().padStart(2, "0");
        return `${year}-${month.toString().padStart(2, "0")}-${day
            .toString()
            .padStart(2, "0")}`;
    }
};

export const getDateByCondition = (type, date) => {
    switch (type) {
        case ConditionTypeDate.FORMAT_DATE:
            {
                const today = new Date(date);
                return formatDate(today)
            }
        case ConditionTypeDate.DAY:
            {
                const today = new Date();
                return formatDate(today)
            }

        case ConditionTypeDate.NEXT_WEEK:
            {
                const today = new Date();
                const sevenDaysAgo = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
                return formatDate(sevenDaysAgo)
            }
        case ConditionTypeDate.PRE_WEEK:
            {
                const today = new Date();
                const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
                return formatDate(sevenDaysAgo)
            }
        case ConditionTypeDate.PRE_MONTH:
            {
                const today = new Date();
                const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                return formatDate(thirtyDaysAgo);
            }
        case ConditionTypeDate.LAST_MONTH: {
            const lastDayOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)
            return formatDate(lastDayOfMonth)
        }
        case ConditionTypeDate.FIRST_MONTH: {
            const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
            return formatDate(firstDayOfMonth)
        }
        case ConditionTypeDate.DATE_TIME: {
            const _date = date ? new Date(date) : new Date();
            const pad = (n) => String(n).padStart(2, '0');
            const hours = pad(_date.getHours());
            const minutes = pad(_date.getMinutes());
            const seconds = pad(_date.getSeconds());

            return `${formatDate(_date)} ${hours}:${minutes}:${seconds}`
        }

        case ConditionTypeDate.PRE_YEAR:
            {
                const targetDate = new Date(date);
                targetDate.setFullYear(targetDate.getFullYear() - 1);
                return formatDate(targetDate);
            }

        case ConditionTypeDate.NEXT_YEAR:
            {
                const targetDate = new Date(date);
                targetDate.setFullYear(targetDate.getFullYear() + 1);
                return formatDate(targetDate);
            }

    }
}

