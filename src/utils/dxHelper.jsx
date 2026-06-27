import isEmpty from "lodash/isEmpty";
import isArray from "lodash/isArray";
// import { exportDataGrid } from "devextreme/excel_exporter";
// import ExcelJS from "devextreme-exceljs-fork/dist/dx-exceljs-fork.min";
import { saveAs } from "file-saver";
import { exportTreeList } from "utils/exportTreeList";
import {
    ComponentType,
    FIELD_SPLITTER,
    formatDateTimeMoment,
    TABLE_SPLITTER,
} from "utils/constant";
import moment from "moment";
import { getFromCacheCommonCode } from "@/IndexedDB/masterDataCache";
import {
    copyCell,
    copyColumn,
    copyRow,
    copyTable,
    isCheckArrayNotEmpty,
} from "./common";
import { showErrorMsg, showWarningMsg } from "./notification";

const isNotEmpty = (value) =>
    value !== undefined && value !== null && value !== "";

export const calGetDataParams = (options, filter = [], columns = []) => {
    let _options = { filtering: filter, take: 9999, skip: 0 };
    [
        "filter",
        "group",
        "groupSummary",
        "parentIds",
        "requireGroupCount",
        "requireTotalCount",
        "searchExpr",
        "searchOperation",
        "searchValue",
        "select",
        "sort",
        "skip",
        "take",
        "totalSummary",
        "userData",
        "page",
        "size",
    ].forEach(function (i) {
        if (i in options && isNotEmpty(options[i])) {
            if (i === "skip") {
                _options.skip = options[i];
            }
            if (i === "take") {
                _options.take = options[i];
            }
            if (i === "sort") {
                debugger
                _options.sortings = (options[i] || []).map((x) => ({
                    ColumName: typeof (x.selector) === 'function' ? x.selector.context.column.dataField : x.selector,
                    TypeSorting: x.desc ? "DESC" : "ASC",
                }));
            }
            if (i === "filter") {
                // Parse DevExtreme filter to backend format with column type information
                const filtering = parseDevExtremeFilter(options[i], columns);

                // Merge filtering and filter parameter
                // Prioritize filter parameter if same ColumName exists
                const filterMap = new Map(filter.map((f) => [f.ColumName, f]));
                filtering.forEach((f) => {
                    if (!filterMap.has(f.ColumName)) {
                        filterMap.set(f.ColumName, f);
                    }
                });
                _options.filtering = Array.from(filterMap.values());
            }
            // if(i==='sort'){
            //     let sort=[];
            //     options[i].forEach(x=>{
            //         sort.push({columName:x.selector, typeSorting:(x.desc ? "DESC" :"ASC") })
            //     })
            //     _options.sort = sort;
            // }

            if (i === "parentIds" && options[i].length > 0) {
                _options.parentIds = options[i];
            }
        }
    });
    return _options;
};


const LOGICAL_OPERATORS = new Set(["and", "or"]);

// DevExtreme filter tree has two kinds of arrays:
// - leaf condition: ["Field", "=", value]
// - logical group: [condition, "and", condition]
// This helper detects only the leaf condition shape.
const isFilterCondition = (filter) =>
    isArray(filter) &&
    typeof filter[0] === "string" &&
    typeof filter[1] === "string" &&
    filter.length >= 3 &&
    !LOGICAL_OPERATORS.has(filter[0].toLowerCase());

// Flatten nested DevExtreme filter expressions into leaf conditions so mixed
// filters like [[date >= from, "and", date < to], "and", [flag, "=", true]]
// can be parsed consistently.
const collectFilterConditions = (filter, result = []) => {
    if (!isArray(filter)) return result;

    if (isFilterCondition(filter)) {
        result.push(filter);
        return result;
    }

    filter.forEach((item) => {
        if (isArray(item)) collectFilterConditions(item, result);
    });

    return result;
};

// For the compact DevExtreme between shape, ["Field", "between", [from, to]],
// the first value is stored inside index 2.
const getFilterConditionValue = (filter) => {
    if (filter?.[1] === "between" && isArray(filter?.[2])) {
        return filter[2][0];
    }
    return filter?.[2];
};

// Read the second range value only when DevExtreme sends compact between.
// The expanded range shape is handled later by reading the second condition.
const getFilterConditionSecondValue = (filter) => {
    if (filter?.[1] === "between" && isArray(filter?.[2])) {
        return filter[2][1];
    }
    return undefined;
};

const hasFilterValue = (value) =>
    value !== undefined && value !== null && value !== "";

// Convert all conditions for one field into the backend filter metadata shape.
// Multiple conditions for the same field are treated as a range/Between filter.
export const filterColumn = (loadOptions, columns) => {
    const filtering = [];

    return filtering;
};

export const getFilterType = (column) => {
    switch (column.dataValue) {
        case "BOOL":
            return "Equal";
        default:
            return getTypeFilter(column["selectedFilterOperation"]);
    }
};

export const hasRequiredFilters = (filtering, requiredColumns) => {
    if (!requiredColumns?.length) return true;
    // filtering là array of { ColumName, ValueDefault, ... }
    if (Array.isArray(filtering)) {
        return requiredColumns.every((col) => {
            const found = filtering.find((f) => f.ColumName === col);
            return found && found.ValueDefault !== undefined && found.ValueDefault !== null && found.ValueDefault !== "";
        });
    }
    // filtering là plain object { [col]: value }
    return requiredColumns.every((col) => {
        const val = filtering?.[col];
        return val !== undefined && val !== null && val !== "";
    });
};
export const getFilterOperations = (column) => {
    let filterOpts;
    if (column.dataType === "date") {
        filterOpts = ["=", "<>", "between"];
    } else if (column.dataType === "datetime") {
        filterOpts = ["between"];
    } else if (column.dataType === "boolean") {
        filterOpts = ["="];
    } else {
        filterOpts = ["contains", "=", "<>", "notcontains"];
    }
    return filterOpts;
};

export const applyVisibleColumnGridFiltering = (
    columns = [],
    visibleColumn = [],
) => {
    const visibleColumnMap = new Map(
        (visibleColumn ?? []).map((item) => [item?.DataField, item]),
    );

    return (columns ?? []).map((column) => {
        const visibleItem = visibleColumnMap.get(column.dataField);

        if (!visibleItem) return column;

        let filterValue = visibleItem?.DefaultValue;

        if (
            filterValue !== undefined &&
            filterValue !== null &&
            filterValue !== ""
        ) {
            if (column.dataType === "boolean") {
                filterValue = filterValue == 1;
            } else if (column.dataType === "number") {
                filterValue = Number(filterValue);
            }
        }

        return {
            ...column,
            // filterValue: filterValue || null,
        };
    });
};

export const getTypeFilter = (filterOtps) => {
    switch (filterOtps) {
        case "=":
            return "isEqualTo";
        case "contains":
            return "Contains";
        case "<>":
            return "NotEqual";
        case "notcontains":
            return "NotContains";
        case "between":
            return "Between";
        default:
            return "Contains";
    }
};

export const convertHTMLtoString = (html) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText;
};

export const mergedFilter = (filter = [], externalFilter = [], params) => {
    const arrKey = Object.keys(filter);
    arrKey.map((i) => {
        if (!isEmpty(filter[i])) {
            const field = externalFilter.find((c) => c.dataField === i);
            if (field) {
                params.filtering.push({
                    ColumName: field.dataField,
                    TypeFilter: "ISNOTEQUALTO",
                    ValueDefault: filter[i],
                    DataValue: field.dataValue,
                });
            }
        }
    });
};
const getSearchFilter = (searchFilter) => {
    if (!searchFilter) return null;

    const filters = Object.entries(searchFilter)
        .filter(
            ([_, value]) =>
                value !== null && value !== undefined && value !== "",
        )
        .map(([key, value]) => {
            if (typeof value === "number") {
                // số: so sánh bằng
                return [key, "=", value];
            } else if (value instanceof Date) {
                // date: so sánh bằng (có thể tuỳ chỉnh >=, <=)
                return [key, "=", value.toISOString()];
            } else {
                // string: contains
                return [key, "contains", value];
            }
        });

    return filters.length > 1 ? ["and", ...filters] : filters[0] || null;
};

// 날짜를 백엔드 형식으로 변환 (YYYY-MM-DD HH:mm:ss)
const formatDateForAPI = (date) => {
    if (!date) return null;
    if (!(date instanceof Date)) return date;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

export const filterOnSearch = (filter = {}, column = []) => {
    const arrKey = Object.keys(filter);
    const filtering = [];
    arrKey.map((i) => {
        // Skip TypeFilter fields as they are handled with their main field
        if (i.endsWith("_TypeFilter")) return;

        let v = filter[i];

        if (v !== null && v !== undefined && v !== "") {
            // dùng được cho số, kể cả 0
            if (typeof v === "number") v = v + "";
            const field = column.find((c) => c.DataField === i);
            if (field) {
                const dataFields = field.DataField.split(FIELD_SPLITTER);

                let valueDefault = v;
                let valueSecond = null;
                //case dateBox chỉ chọn năm chọn năm
                if (
                    field.ComponentType === ComponentType.DateBox &&
                    field.DisplayFormatValue === "yyyy"
                ) {
                    const yearValue = moment(v).format(
                        field.DisplayFormatValue,
                    );

                    dataFields.forEach((df) => {
                        filtering.push({
                            ColumName: df.replaceAll(TABLE_SPLITTER, "."),
                            TypeFilter: filter[`${i}_TypeFilter`],
                            ValueDefault: yearValue,
                            DataValue: field.dataValue,
                        });
                    });
                    return;
                }

                // RangBox với năm
                if (
                    field.ComponentType === ComponentType.RangBox &&
                    field.DisplayFormatValue === "yyyy"
                ) {
                    if (Array.isArray(filter[i])) {
                        const from = filter[i]?.[0] ?? null;
                        const to = filter[i]?.[1] ?? null;

                        if (!from && !to) return;
                        valueDefault = from ? (parseInt(moment(from).format("yyyy")) + "") : null;
                        valueSecond = to ? (parseInt(moment(to).format("yyyy")) + "") : null;

                        dataFields.forEach((df) => {
                            filtering.push({
                                ColumName: df.replaceAll(TABLE_SPLITTER, "."),
                                TypeFilter: "Between",
                                ValueDefault: valueDefault,
                                ...(hasFilterValue(valueSecond) && {
                                    ValueSecond: valueSecond,
                                }),
                                DataValue: "number",
                            });
                        });
                    }
                    return;
                }

                // 날짜/시간 필드인 경우 형식 변환
                if (
                    field.ComponentType === ComponentType.DateBox ||
                    field.ComponentType === ComponentType.RangBox
                ) {
                    if (Array.isArray(filter[i])) {
                        const from = filter[i]?.[0] ?? null;
                        const to = filter[i]?.[1] ?? null;

                        // ?? ??? ??? item ? ??? ???
                        if (!from && !to) return;
                        valueDefault = from
                            ? moment(from)
                                .startOf("day")
                                .format(formatDateTimeMoment())
                            : null;

                        valueSecond = to
                            ? moment(to)
                                .endOf("day")
                                .format(formatDateTimeMoment())
                            : null;
                    }
                    else {
                        valueDefault = filter[i]
                    }
                }

                // Get TypeFilter from form value or use default
                const typeFilterValue = filter[`${i}_TypeFilter`];
                const typeFilter =
                    typeFilterValue || field.TypeFilter || "Contains";

                dataFields.forEach((df) => {
                    filtering.push({
                        ColumName: df.replaceAll(TABLE_SPLITTER, "."),
                        TypeFilter: typeFilter,
                        ValueDefault: valueDefault,
                        ...(hasFilterValue(valueSecond) && {
                            ValueSecond: valueSecond,
                        }),
                        DataValue: field.dataValue === "Boolean" ? "bool" : field.dataValue,
                    });
                });
            }
        }
    });
    return filtering;
};
export const onExportingExcel = (component, name = "DataGrid.xlsx") => {
    if (!component) return;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");
    exportDataGrid({
        component: component,
        worksheet,
        autoFilterEnabled: true,
        selectedRowsOnly: false,
        customizeCell: ({ gridCell, excelCell }) => {
            // 1. Tùy biến cho Header
            if (gridCell.rowType === "header") {
                excelCell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: { argb: "FF4F81BD" }, // Màu xanh đậm
                };
                excelCell.font = {
                    color: { argb: "FFFFFFFF" },
                    bold: true,
                    size: 12,
                };
                excelCell.alignment = { horizontal: "center" };
            }

            // 2. Tùy biến cho dòng dữ liệu (Data Row) dựa trên điều kiện
            if (gridCell.rowType === "data") {
                if (
                    gridCell.column.dataField === "Status" &&
                    gridCell.value === "Error"
                ) {
                    excelCell.font = {
                        color: { argb: "FFFF0000" },
                        bold: true,
                    }; // Chữ đỏ nếu lỗi
                }
            }
        },
    }).then(() => {
        applyBordersToWorksheet(worksheet);
        workbook.xlsx.writeBuffer().then((buffer) => {
            saveAs(
                new Blob([buffer], { type: "application/octet-stream" }),
                name,
            );
        });
    });
};

const getExcelColumnName = (index) => {
    let dividend = index;
    let columnName = "";

    while (dividend > 0) {
        const modulo = (dividend - 1) % 26;
        columnName = String.fromCharCode(65 + modulo) + columnName;
        dividend = Math.floor((dividend - modulo) / 26);
    }

    return columnName;
};

const styleTreeListWorksheet = (worksheet) => {
    const range = worksheet.dimensions;
    if (!range) return;

    const headerRow = worksheet.getRow(range.top);
    headerRow.eachCell((cell) => {
        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFE0E0E0" },
        };
        cell.font = { bold: true };
        cell.alignment = {
            horizontal: "center",
            vertical: "center",
            wrapText: true,
        };
        cell.border = {
            top: { style: "thin", color: { argb: "FF000000" } },
            left: { style: "thin", color: { argb: "FF000000" } },
            bottom: { style: "thin", color: { argb: "FF000000" } },
            right: { style: "thin", color: { argb: "FF000000" } },
        };
    });

    for (let rowIndex = range.top + 1; rowIndex <= range.bottom; rowIndex++) {
        const row = worksheet.getRow(rowIndex);
        row.eachCell((cell) => {
            cell.alignment = {
                horizontal: "left",
                vertical: "center",
                wrapText: true,
            };
            cell.border = {
                top: { style: "thin", color: { argb: "FF000000" } },
                left: { style: "thin", color: { argb: "FF000000" } },
                bottom: { style: "thin", color: { argb: "FF000000" } },
                right: { style: "thin", color: { argb: "FF000000" } },
            };
        });
    }

    if (worksheet.columns?.length) {
        const lastCol = getExcelColumnName(worksheet.columns.length);
        worksheet.autoFilter = `A1:${lastCol}${range.top}`;
    }
};

export const exportToExcelTreeList = async (
    treeList,
    name = "treelist.xlsx",
) => {
    if (!treeList) return;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Main sheet");

    await exportTreeList({
        component: treeList,
        worksheet,
    });

    styleTreeListWorksheet(worksheet);

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/octet-stream" }), name);
};

export const exportToExcelTreelist = exportToExcelTreeList;

function applyBordersToWorksheet(worksheet) {
    const range = worksheet.dimensions; // lấy vùng dữ liệu
    if (!range) return;

    const { top, left, bottom, right } = range;

    for (let rowIndex = top; rowIndex <= bottom; rowIndex++) {
        const row = worksheet.getRow(rowIndex);
        for (let colIndex = left; colIndex <= right; colIndex++) {
            const cell = row.getCell(colIndex); // ép tạo cell nếu chưa có
            cell.border = {
                top: { style: "thin", color: { argb: "FF000000" } },
                left: { style: "thin", color: { argb: "FF000000" } },
                bottom: { style: "thin", color: { argb: "FF000000" } },
                right: { style: "thin", color: { argb: "FF000000" } },
            };
        }
    }
}

export const printDataGrid = (
    component,
    name = "DataGrid Print",
    landscape = false,
) => {
    const gridElement = component.element();
    const gridHtml = gridElement.querySelector(".dx-datagrid").outerHTML;

    const printHtml = `
    <html>
      <head>
        <title>${name}</title>
        <style>
          @media print {
            @page {
              size: ${landscape ? "A4 landscape" : "A4 portrait"};
              margin: 8mm;
            }

            html, body {
              margin: 0;
              padding: 0;
              font-family: "Malgun Gothic", Arial, sans-serif;
              font-size: 11px;
              color: #000;
            }

            /* Giữ nguyên giao diện DevExtreme */
            .dx-datagrid {
              width: 100%;
              border: 1px solid #000;
            }

            .dx-datagrid-headers {
              background-color: #f5f5f5 !important;
              font-weight: bold;
              -webkit-print-color-adjust: exact !important;
            }

            th, td, .dx-datagrid-text-content {
              border: 1px solid #000 !important;
              padding: 4px 6px !important;
              text-align: center !important;
              vertical-align: middle !important;
              white-space: pre-wrap !important;
              word-wrap: break-word !important;
              font-size: 11px !important;
            }

            /* Ngắt trang mượt */
            .dx-datagrid-rowsview {
              display: block;
              overflow: visible !important;
            }

            .dx-datagrid-table {
              page-break-inside: auto;
            }

            .dx-row {
              page-break-inside: avoid;
              page-break-after: auto;
            }

            /* Ẩn các phần không cần in */
            .dx-toolbar,
            .dx-datagrid-header-panel,
            .dx-datagrid-search-panel,
            .dx-datagrid-filter-panel,
            .dx-datagrid-filter-row {
              display: none !important;
            }

            /* Giữ border khi in nhiều trang */
            table, .dx-datagrid-table {
              border-collapse: collapse !important;
            }

            /* Khi bảng dài quá */
            .print-wrapper {
              transform-origin: top left;
            }
          }
        </style>
      </head>
      <body>
        <div class="print-wrapper">
          ${gridHtml}
        </div>
      </body>
    </html>
  `;

    // Tạo iframe ẩn để in
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printHtml);
    doc.close();

    iframe.contentWindow.focus();
    iframe.contentWindow.print();

    setTimeout(() => document.body.removeChild(iframe), 2000);
};

export const printTreeList = (treeList, { landscape = false } = {}) => {
    const instance = treeList.getVisibleRows();
    const columns = treeList.getVisibleColumns();

    let html = `
    <table>
      <thead>
        <tr>
          ${columns
            .map(
                (c) =>
                    `<th style="border:1px solid #000;padding:6px 8px;text-align:left;">${c.caption}</th>`,
            )
            .join("")}
        </tr>
      </thead>
      <tbody>
        ${instance
            .map((row) => {
                const indent = row.level * 20; // thụt cấp cho tree
                return `
              <tr>
                ${columns
                        .map((c, i) => {
                            let value = row.data[c.dataField];
                            if (value === null || value === undefined) value = "";
                            return `<td style="border:1px solid #000;padding:6px 8px;text-align:left;${i === 0 ? `padding-left:${indent}px;` : ""
                                }">${value}</td>`;
                        })
                        .join("")}
              </tr>`;
            })
            .join("")}
      </tbody>
    </table>
  `;

    const printWindow = window.open("", "_blank", "width=1200,height=800");
    const doc = printWindow.document;

    doc.write(`
    <html>
      <head>
        <title>TreeList Print</title>
        <style>
          @media print {
            @page { size: ${landscape ? "landscape" : "portrait"}; }
            body { margin: 20px; font-family: Arial, sans-serif; }
            table { border-collapse: collapse; width: 100%; }
            th { background: #f0f0f0; font-weight: bold; }
            td, th { word-break: break-word; }
          }
        </style>
      </head>
      <body>${html}</body>
    </html>
  `);

    doc.close();

    printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };
};

/**
 * 공통코드 기반 상태 컬럼 생성 유틸리티
 * - IndexedDB의 공통코드에서 code_name과 display_color를 자동으로 조회하여 표시
 *
 * @param {Object} options - 컬럼 설정 옵션
 * @param {string} options.dataField - 데이터 필드명 (예: "plan_status")
 * @param {string} options.caption - 컬럼 제목 (예: "계획상태")
 * @param {string} options.commonCodeIndex - 공통코드 인덱스 (예: "PLAN_STATUS")
 * @param {string} [options.alignment="left"] - 정렬 방식
 * @param {boolean} [options.allowEditing=false] - 편집 허용 여부
 * @param {string} [options.variant="light"] - 스타일 변형: "light"(밝은 배경) | "solid"(진한 배경, 태블릿용)
 * @returns {Object} DevExtreme 그리드 컬럼 설정 객체
 *
 * @example
 * // 기본 스타일 (light)
 * getCommonCodeStatusColumn({ dataField: "plan_status", caption: "계획상태", commonCodeIndex: "PLAN_STATUS" })
 *
 * @example
 * // 태블릿용 solid 스타일
 * getCommonCodeStatusColumn({ dataField: "weigh_status", caption: "칭량상태", commonCodeIndex: "WEIGH_STATUS", variant: "solid" })
 */
export const getCommonCodeStatusColumn = ({
    dataField,
    caption,
    commonCodeIndex,
    alignment = "left",
    allowEditing = false,
    variant = "light",
}) => {
    return {
        dataField,
        caption,
        alignment,
        allowEditing,
        calculateCellValue: (rowData) => {
            const codeList = getFromCacheCommonCode(commonCodeIndex) || [];
            const codeInfo = codeList.find(
                (item) => item.code_value === rowData[dataField],
            );
            return codeInfo ? codeInfo.code_name : rowData[dataField];
        },
        cellRender: (cellData) => {
            const codeList = getFromCacheCommonCode(commonCodeIndex) || [];
            const codeInfo = codeList.find(
                (item) => item.Value1 === cellData.value,
            );

            if (!codeInfo?.CommonCode) {
                return <span>{cellData.value}</span>;
            }

            // HEX to RGBA 변환 (밝은 배경 생성용)
            const hexToRgba = (hex, alpha = 0.15) => {
                const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(
                    hex,
                );
                if (!result) return `rgba(107, 114, 128, ${alpha})`;
                return `rgba(${parseInt(result[1], 16)}, ${parseInt(
                    result[2],
                    16,
                )}, ${parseInt(result[3], 16)}, ${alpha})`;
            };

            // 스타일 변형에 따른 설정
            const styles =
                variant === "solid"
                    ? {
                        backgroundColor: codeInfo.display_color,
                        color: "white",
                        padding: "6px 12px",
                        borderRadius: "20px",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "inline-block",
                    }
                    : {
                        backgroundColor: hexToRgba(
                            codeInfo.display_color,
                            0.15,
                        ),
                        color: codeInfo.display_color,
                        padding: "4px 12px",
                        borderRadius: "12px",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "inline-block",
                    };

            return <span style={styles}>{cellData.value}</span>;
        },
    };
};

/**
 * 상태 뱃지 컴포넌트 (카드, 라벨 등에서 사용)
 * - 그리드가 아닌 일반 컴포넌트에서 공통코드 기반 상태를 표시할 때 사용
 *
 * @param {Object} props - 컴포넌트 속성
 * @param {string} props.statusCode - 상태 코드 (예: "RECV", "VERF")
 * @param {string} props.commonCodeIndex - 공통코드 인덱스 (예: "PLAN_STATUS")
 * @param {string} [props.variant="light"] - 스타일 변형: "light"(밝은 배경) | "solid"(진한 배경, 태블릿용)
 * @param {Object} [props.style] - 추가 커스텀 스타일
 * @returns {JSX.Element} 상태 뱃지 컴포넌트
 *
 * @example
 * // 기본 스타일 (light)
 * <StatusBadge statusCode={orderData.plan_status} commonCodeIndex="PLAN_STATUS" />
 *
 * @example
 * // 태블릿용 solid 스타일
 * <StatusBadge statusCode="PROG" commonCodeIndex="WORK_STATUS" variant="solid" />
 */
export const StatusBadge = ({
    statusCode,
    commonCodeIndex,
    variant = "light",
    style = {},
}) => {
    const codeList = getFromCacheCommonCode(commonCodeIndex) || [];
    const codeInfo = codeList.find((item) => item.code_value === statusCode);

    if (!codeInfo) {
        return <span>{statusCode}</span>;
    }

    // HEX to RGBA 변환 (밝은 배경 생성용)
    const hexToRgba = (hex, alpha = 0.15) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (!result) return `rgba(107, 114, 128, ${alpha})`;
        return `rgba(${parseInt(result[1], 16)}, ${parseInt(
            result[2],
            16,
        )}, ${parseInt(result[3], 16)}, ${alpha})`;
    };

    // 스타일 변형에 따른 설정
    const defaultStyle =
        variant === "solid"
            ? {
                backgroundColor: codeInfo.display_color,
                color: "white",
                padding: "6px 12px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600",
                display: "inline-block",
                ...style,
            }
            : {
                backgroundColor: hexToRgba(codeInfo.display_color, 0.15),
                color: codeInfo.display_color,
                padding: "4px 12px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: "600",
                display: "inline-block",
                ...style,
            };

    return <span style={defaultStyle}>{codeInfo.code_name}</span>;
};

/**
 * Validate batch editing changes, check duplicates, và focus vào ô lỗi đầu tiên nếu invalid.
 * @param {object} instance - DevExtreme grid/treelist instance
 * @param {string} keyField - tên field key (vd: "Code", "CommonCode")
 * @returns {Promise<{valid: boolean, dataList: any[], duplicates: any[], duplicateRowIndex: number}>}
 *   - valid: false nếu có lỗi validation (đã focus ô lỗi)
 *   - dataList: array data đã merge sẵn để gửi API
 *   - duplicates: array các key bị trùng
 *   - duplicateRowIndex: rowIndex của duplicate đầu tiên (để focus)
 */
export const validateAndCollectChanges = async (instance, keyField) => {
    const changes = instance.option("editing.changes") ?? [];
    if (changes.length === 0) return { valid: true, dataList: [] };

    const isValid = await instance.getController("validating")?.validate(true);
    if (isValid === false) {
        // Tìm row đầu tiên có cell với validationStatus = "invalid"
        const visibleRows = instance.getVisibleRows();
        const firstInvalidRow = visibleRows.find((row) =>
            row.cells?.find((cell) => cell.validationStatus === "invalid"),
        );

        if (firstInvalidRow) {
            const rowIndex = visibleRows.findIndex(
                (r) => r.key === firstInvalidRow.key,
            );
            // Tìm column index của cell invalid
            const invalidColIndex =
                firstInvalidRow.cells?.findIndex(
                    (cell) => cell.validationStatus === "invalid",
                ) ?? 0;

            // Edit cell để hiển thị validation error
            instance.editCell(rowIndex, invalidColIndex);
        }
        return { valid: false, dataList: [] };
    }

    // Build Map key→data và key→rowIndex để lookup O(1)
    const visibleRows = instance.getVisibleRows();
    const rowMap = new Map(visibleRows.map((r) => [r.key, r.data]));
    const rowIndexMap = new Map(visibleRows.map((r, idx) => [r.key, idx]));

    const dataList = changes
        .filter((c) => c.type !== "remove")
        .map((c) => {
            const rowIndex = rowIndexMap.get(c.key);
            return {
                ...(c.type === "insert"
                    ? { key: c.key, ...c.data }
                    : {
                        ...(rowMap.get(c.key) ?? {}),
                        ...c.data,
                        [keyField]: c.key,
                    }),
                _rowIndex: rowIndex,
            };
        });

    // Check duplicates dựa vào keyField trên toàn bộ danh sách (gồm datasource hiện tại + changes)
    const ds = instance.getDataSource();
    const items = ds ? (ds._store?._array || ds.items() || []) : [];
    const changeMap = new Map(changes.map((c) => [c.key, c]));
    const activeRows = [];

    items.forEach((item) => {
        const change = changeMap.get(item.key ?? item[keyField]);
        if (change) {
            if (change.type === "remove") {
                return;
            }
            if (change.type === "update") {
                activeRows.push({
                    ...item,
                    ...change.data,
                });
                return;
            }
        }
        activeRows.push(item);
    });

    changes.forEach((change) => {
        if (change.type === "insert") {
            activeRows.push({
                key: change.key,
                ...change.data,
            });
        }
    });

    const allKeys = activeRows
        .map((x) => x[keyField])
        .filter((k) => k !== undefined && k !== null && k !== "");

    const duplicates = allKeys.filter(
        (item, index) => allKeys.indexOf(item) !== index,
    );

    if (duplicates.length > 0) {
        // Lấy rowIndex của duplicate đầu tiên trong số các thay đổi
        const duplicateItem = dataList.find(
            (item) => item[keyField] === duplicates[0],
        );
        const duplicateRowIndex = duplicateItem?._rowIndex ?? -1;

        if (duplicateRowIndex >= 0) {
            // Tìm column index của keyField
            const cols = instance.getVisibleColumns();
            const keyFieldColumnIndex = cols.findIndex(
                (col) => col.dataField === keyField,
            );

            // Focus vào cell duplicate
            instance.editCell(
                duplicateRowIndex,
                keyFieldColumnIndex >= 0 ? keyFieldColumnIndex : 0,
            );
        }

        // Return valid = false để ngăn save
        return {
            valid: false,
            dataList: [],
            fullList: activeRows,
            duplicates: [...new Set(duplicates)],
            duplicateRowIndex: duplicateRowIndex >= 0 ? duplicateRowIndex : -1,
            hasDuplicates: true,
            responseList: dataList
        };
    }

    return {
        valid: true,
        dataList,
        fullList: activeRows,
        duplicates: [],
        duplicateRowIndex: -1,
        hasDuplicates: false,
        responseList: dataList
    };
};

/**
 * Lấy toàn bộ data của lưới ở chế độ batch sau khi đã merge các thay đổi từ hàng đợi (editing.changes).
 * Xóa hàng đợi edit sau khi lấy dữ liệu.
 */
export const getMergedBatchData = async (instance, currentItems, keyField = "key") => {
    const { valid, dataList } = await validateAndCollectChanges(instance, keyField);
    if (!valid) return { valid: false, data: [] };

    let finalDetails = [];
    if (dataList && dataList.length > 0) {
        finalDetails = currentItems.map(item => {
            const changedItem = dataList.find(d => d[keyField] === item[keyField]);
            return changedItem ? { ...item, ...changedItem } : item;
        });

        const inserts = dataList.filter(d => !currentItems.some(i => i[keyField] === d[keyField]));
        finalDetails = [...finalDetails, ...inserts];
    } else {
        finalDetails = currentItems;
    }

    await instance.cancelEditData();
    return { valid: true, data: JSON.parse(JSON.stringify(finalDetails)) };
};

const expandRow = (component, key) => {
    component.expandRow(key);
};

const collapseRow = (component, key) => {
    component.collapseRow(key);
};

export const getGridCopyHandler = (type, args) => {
    const {
        row: { values = [], key, data } = {},
        columnIndex,
        component,
    } = args;
    const value = values[columnIndex];
    let colList = [];
    let rowValues = [];
    switch (type) {
        case "column":
            return copyColumn(args);
        case "cell":
            return copyCell(value);
        case "row":
            component.getVisibleColumns().forEach((c, idx) => {
                if (c.dataField) rowValues.push(values[idx]);
            });
            return copyRow(rowValues);
        case "table":
            colList =
                component
                    .getVisibleColumns()
                    .filter((c) => !!c.dataField)
                    .map((c) => ({
                        Header: c.caption || c.dataField,
                        dataField: c.dataField,
                        alignment: c.alignment,
                    })) || [];
            return copyTable(args, colList);
        case "expand":
            return expandRow(component, key);
        case "collapse":
            return collapseRow(component, key);
        case "expand_all":
            component.beginUpdate();
            component.forEachNode((node) => {
                component.expandRow(node.key);
            });
            component.endUpdate();
            return;
        case "collapse_all":
            component.beginUpdate();
            {
                const rootNode = component.getRootNode();
                if (rootNode && rootNode.children) {
                    rootNode.children.forEach((node) => {
                        component.collapseRow(node.key);
                    });
                }
            }
            component.endUpdate();
            return;
        default:
            return copyCell(value);
    }
};

export const addMenuItems = (e, t, _eventContextGridMenu) => {
    try {
        if (e.target === "content") {
            const menuItems = _eventContextGridMenu
                .filter((_e) => !!_e.visible)
                .map((_e) => ({
                    text: t(_e.label),
                    onItemClick: () => {
                        if (typeof _e.onItemClick === "function") {
                            _e.onItemClick(e);
                        } else {
                            getGridCopyHandler(_e.type, e);
                        }
                    },
                }));
            e.items = e.items ? [...e.items, ...menuItems] : menuItems;
        }
    } catch (e) {
        console.log(e);
    }
};
export const _onRefreshGrid = (gridRef) => {
    gridRef.current.instance.deselectAll();
    gridRef.current.instance.refresh();
};
export function validateRowSelected(gridRef, callbackFunc, messageEmpty) {
    debugger
    const selected = gridRef?.current?.instance?.getSelectedRowsData() || [];
    if (!isCheckArrayNotEmpty(selected)) {
        return showWarningMsg(messageEmpty);
    }
    callbackFunc();
}

/**
 * Handle post-save record action - close panel for new record or refresh detail for existing record
 * @param {object} data - Saved data object (should have type property)
 * @param {object} gridRef - Reference to DxDataGrid instance
 * @param {object} rightSideRef - Reference to right panel component (should have hideRightSide/refreshDetail methods)
 * @param {string} [keyField="Number"] - Key field name for getting row data (e.g., "Number", "Id")
 * @returns {void}
 *
 * @example
 * // After save, close panel for new record or refresh for existing
 * handlePostSaveRecord(savedData, gridRef, rightPanelRef)
 *
 * @example
 * // Using custom key field
 * handlePostSaveRecord(savedData, gridRef, rightPanelRef, "EquipmentCode")
 */
export const handlePostSaveRecord = (
    data = {},
    gridRef,
    rightSideRef,
    keyField = "Number",
) => {
    if (!data?.type) {
        // New record - close the right side panel
        rightSideRef?.current?.hideRightSide();
    } else {
        // Existing record - refresh detail with new data from server
        setTimeout(() => {
            const rowIndex = gridRef?.current?.instance?.getRowIndexByKey(
                data?.[keyField],
            );
            if (rowIndex !== undefined && rowIndex >= 0) {
                const rowData =
                    gridRef?.current?.instance?.getVisibleRows()[rowIndex]
                        ?.data;
                if (rowData) {
                    rightSideRef?.current?.refreshDetail({
                        ...rowData,
                        type: "update",
                    });
                }
            }
        }, 100);
    }
};
export const onDeleteAndRollbackRecord = (e, _onRowRemoveLocal) => {
    if (typeof "_onRowRemoveLocal" === "function") {
        _onRowRemoveLocal(e);
    }
    if (e.row?.isNewRow) {
        e.component.deleteRow(e.row.rowIndex);
    } else {
        const key = e.component.getKeyByRowIndex(e.row.rowIndex);
        const changes = e.component.option("editing.changes") ?? [];
        e.component.option(
            "editing.changes",
            changes.filter((c) => c.key !== key),
        );
    }
};

export const parseDevExtremeFilter = (filter, columns = []) => {
    const result = [];

    const operatorMap = {
        "=": "Equal",
        "<>": "NotEqual",
        "contains": "Contains",
        "notcontains": "NotContains",
        "startswith": "StartsWith",
        "endswith": "EndsWith",
        ">": "GreaterThan",
        ">=": "GreaterThanOrEqual",
        "<": "LessThan",
        "<=": "LessThanOrEqual",
        "between": "Between",
    };

    const formatDate = (value, endOfDay = false) => {
        if (!value) return value;

        const date = new Date(value);

        if (isNaN(date.getTime())) {
            return value;
        }

        // nếu là ngày kết thúc -> 23:59:59
        if (endOfDay) {
            date.setHours(23, 59, 59, 0);
        }

        const yyyy = date.getFullYear();
        const MM = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");

        const HH = String(date.getHours()).padStart(2, "0");
        const mm = String(date.getMinutes()).padStart(2, "0");
        const ss = String(date.getSeconds()).padStart(2, "0");

        return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`;
    };

    const getDataType = (field) => {
        const col = columns.find((x) => x.dataField === field);

        if (!col) return "TEXT";

        switch ((col.dataType || "").toLowerCase()) {
            case "boolean":
                return "bool";

            case "number":
                return "number";

            case "date":
            case "datetime":
                return "Date";

            default:
                return "TEXT";
        }
    };

    const formatValue = (value, dataType, endOfDay = false) => {
        if (dataType === "Date") {
            return formatDate(value, endOfDay);
        }

        if (typeof value === "boolean" || typeof value === "number") {
            return value.toString();
        }

        return value;
    };

    const addResult = ({
        field,
        operator,
        value,
        valueSecond = null,
        dataType,
    }) => {
        const item = {
            ColumName: field,
            TypeFilter: operatorMap[operator] || operator,
            ValueDefault: formatValue(value, dataType, false),
            DataValue: dataType,
        };

        if (valueSecond !== null && valueSecond !== undefined) {
            item.ValueSecond = formatValue(
                valueSecond,
                dataType,
                true
            );
        }

        result.push(item);
    };

    const isBetweenCondition = (item) => {
        return (
            Array.isArray(item) &&
            item.length === 3 &&
            Array.isArray(item[0]) &&
            item[1] === "and" &&
            Array.isArray(item[2])
        );
    };

    const parseItem = (item) => {
        if (!Array.isArray(item)) return;

        // DEVEXTREME BETWEEN
        // ["Date", "between", [from, to]]
        if (
            item.length === 3 &&
            item[1] === "between" &&
            Array.isArray(item[2])
        ) {
            const [field, operator, values] = item;

            const dataType = getDataType(field);

            addResult({
                field,
                operator,
                value: values[0],
                valueSecond: values[1],
                dataType,
            });

            return;
        }

        // CUSTOM BETWEEN
        // [
        //   ["Date", ">=", from],
        //   "and",
        //   ["Date", "<=", to]
        // ]
        if (isBetweenCondition(item)) {
            const left = item[0];
            const right = item[2];

            const sameField = left[0] === right[0];

            const isBetweenOperators =
                [">", ">="].includes(left[1]) &&
                ["<", "<="].includes(right[1]);

            if (sameField && isBetweenOperators) {
                const field = left[0];

                const dataType = getDataType(field);

                addResult({
                    field,
                    operator: "between",
                    value: left[2],
                    valueSecond: right[2],
                    dataType,
                });

                return;
            }
        }

        // NORMAL
        // ["Name", "contains", "abc"]
        if (
            item.length === 3 &&
            typeof item[0] === "string" &&
            typeof item[1] === "string"
        ) {
            const [field, operator, value] = item;

            const dataType = getDataType(field);

            addResult({
                field,
                operator,
                value,
                dataType,
            });

            return;
        }

        // RECURSIVE
        item.forEach((x) => {
            if (Array.isArray(x)) {
                parseItem(x);
            }
        });
    };

    parseItem(filter);

    return result;
};