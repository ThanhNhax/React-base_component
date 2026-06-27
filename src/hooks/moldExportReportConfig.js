import moment from "moment";
import { FunctionCode, Signature } from "utils/constant";

export const MOLD_EXPORT_REPORT_KEYS = {
    MONTHLY_SHOT_USED: "monthlyShotUsed",
    MOLD_LIFESPAN_YEAR: "moldLifespanYear",
};

const requireYear = (value, message) => {
    if (!value) {
        throw new Error(message);
    }

    return moment(value).format("YYYY");
};

const requireYearRange = (range, message) => {
    if (!Array.isArray(range) || !range[0] || !range[1]) {
        throw new Error(message);
    }

    return {
        fromYear: moment(range[0]).format("YYYY"),
        toYear: moment(range[1]).format("YYYY"),
    };
};

export const moldExportReportConfig = {
    [MOLD_EXPORT_REPORT_KEYS.MONTHLY_SHOT_USED]: {
        defaultFileName: "MonthlyShotUsedReport.xlsx",
        buildPayload: (params, menuCd) => {
            const isArray = Array.isArray(params);
            const filtering = isArray ? params : params?.filtering || [];
            return {
                FunctionCode: FunctionCode.GetDataCustomize,
                type: 1,
                Columns: "MonthlyShotUsedReport",
                filtering,
                Signature: Signature.MonthlyShotUsed,
                MenuCd: menuCd,
                skip: params?.skip ?? 0,
                take: params?.take ?? 9999,
                page: params?.page ?? 1,
                perPage: params?.perPage ?? 9999,
            }
        },
    },
    [MOLD_EXPORT_REPORT_KEYS.MOLD_LIFESPAN_YEAR]: {
        defaultFileName: "MoldLifespan.xlsx",
        buildPayload: (params, menuCd) => {
            const isArray = Array.isArray(params);
            const filtering = isArray ? params : params?.filtering || [];
            return {
                FunctionCode: FunctionCode.GetDataCustomize,
                type: 2,
                Columns: "MoldLifespan",
                filtering,
                Signature: Signature.MonthlyShotUsed,
                MenuCd: menuCd,
                skip: params?.skip ?? 0,
                take: params?.take ?? 9999,
                page: params?.page ?? 1,
                perPage: params?.perPage ?? 9999,
            };
        },
    },
};
