// Cấu hình chung
const MIN_COLUMN_WIDTH = 10;
const PIXELS_PER_INDENT = 10;
const PIXELS_PER_EXCEL_WIDTH_UNIT = 8;
const CELL_PADDING = 2;

class TreeListHelpers {
    constructor(component, worksheet) {
        if (!component || !worksheet)
            throw new Error("TreeList hoặc Worksheet không hợp lệ.");

        this.component = component;
        this.worksheet = worksheet;

        this.columns = this.component.getVisibleColumns();
        this.dateColumns = this.columns.filter(
            (column) => column.dataType === 'date' || column.dataType === 'datetime'
        );
        this.lookupColumns = this.columns.filter(
            (column) => column.lookup !== undefined
        );

        this.rootValue = this.component.option('rootValue');
        this.parentIdExpr = this.component.option('parentIdExpr');
        this.keyExpr =
            this.component.option('keyExpr') ||
            this.component.getDataSource().key();
        this.dataStructure = this.component.option('dataStructure');

        // Fix lỗi ExcelJS outline (GitHub issue #1352 & #2218)
        const properties = this.worksheet.properties;
        properties.outlineProperties = {
            summaryBelow: false,
            summaryRight: false,
        };
    }

    async getData() {
        const store = this.component.getDataSource().store();
        const result = await store.load();
        return this.processData(this.normalizeData(result));
    }

    normalizeData(result) {
        if (Array.isArray(result)) return result;
        if (Array.isArray(result?.data)) return result.data;
        if (Array.isArray(result?.items)) return result.items;
        return [];
    }

    processData(data) {
        let rows = data;
        if (this.dataStructure === 'plain')
            rows = this.convertToHierarchical(rows);
        return this.depthDecorator(rows);
    }

    depthDecorator(data, depth = 0) {
        const result = [];
        data.forEach((node) => {
            result.push({
                ...node,
                depth,
                items: this.depthDecorator(node.items || [], depth + 1),
            });
        });
        return result;
    }

    convertToHierarchical(data, id = this.rootValue) {
        const result = [];
        const roots = data.filter((node) => node[this.parentIdExpr] === id);

        roots.forEach((node) => {
            result.push({
                ...node,
                items: this.convertToHierarchical(data, node[this.keyExpr]),
                depth: 0,
            });
        });

        return result;
    }

    exportRows(rows) {
        rows.forEach((row) => {
            this.exportRow(row);
            if (this.hasChildren(row)) {
                this.exportRows(row.items);
            }
        });
    }

    exportRow(row) {
        this.formatDates(row);
        this.assignLookupText(row);

        const insertedRow = this.worksheet.addRow(row);
        insertedRow.outlineLevel = row.depth;
        this.worksheet.getCell(`A${insertedRow.number}`).alignment = {
            indent: row.depth * 2,
        };
    }

    formatDates(row) {
        this.dateColumns.forEach((column) => {
            if (column.dataField && row[column.dataField]) {
                row[column.dataField] = new Date(row[column.dataField]);
            }
        });
    }

    assignLookupText(row) {
        this.lookupColumns.forEach((column) => {
            if (column.dataField && column.lookup?.calculateCellValue) {
                row[column.dataField] = column.lookup.calculateCellValue(
                    row[column.dataField]
                );
            }
        });
    }

    generateColumns() {
        this.worksheet.columns = this.columns.map(({ caption, dataField }) => ({
            header: caption,
            key: dataField,
        }));
    }

    hasChildren(row) {
        return row.items && row.items.length > 0;
    }

    autoFitColumnsWidth() {
        this.worksheet.columns.forEach((column) => {
            let maxLength = MIN_COLUMN_WIDTH;

            // Cột đầu tiên
            if (column.number === 1 && column.eachCell !== undefined) {
                column.eachCell((cell) => {
                    const indent = cell.alignment?.indent
                        ? cell.alignment.indent *
                        (PIXELS_PER_INDENT / PIXELS_PER_EXCEL_WIDTH_UNIT)
                        : 0;

                    const valueLength = this.getValueLength(cell.value);
                    if (indent + valueLength > maxLength)
                        maxLength = indent + valueLength;
                });
            }

            // Các cột khác
            if (column.number !== 1) {
                (column.values || []).forEach((value) => {
                    if (value === null || value === undefined) return;
                    const valueLength = this.getValueLength(value);
                    if (valueLength > maxLength) maxLength = valueLength;
                });
            }

            column.width = maxLength + CELL_PADDING;
        });
    }

    getValueLength(value) {
        let length = 0;

        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            length = value.toString().length;
        }

        if (value instanceof Date) {
            length = value.toLocaleDateString().length;
        }

        return length;
    }

    async export() {
        this.component.beginCustomLoading('Exporting to Excel...');
        try {
            const rows = await this.getData();
            this.generateColumns();
            this.exportRows(rows);
            this.autoFitColumnsWidth();
        } finally {
            this.component.endCustomLoading();
        }
    }
}

export function exportTreeList({ component, worksheet }) {
    const helpers = new TreeListHelpers(component, worksheet);
    return helpers.export();
}
