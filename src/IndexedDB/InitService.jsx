import { Signature } from "@/utils/constant";
import { initDB } from "./initDB";

/**
 * InitService load dữ liệu INIT cho các bảng
 * - Kiểm tra version từ API
 * - Nếu version khác hoặc chưa có → fetch lại bảng
 * - Lưu vào IndexedDB
 * - Trả về object { tableName: data }
 */
export const InitService = {
    /**
     * Load tất cả bảng INIT
     * @param {string[]} tables - danh sách bảng INIT
     * @param {function} getVersion - async function trả về object version { tableName: number }
     * @param {function} getTableData - async function nhận tableName, trả về data array
     */
    async loadAllTables(tables, getVersion, getTableData) {
        const results = {};
        const serverVersion = await getVersion(); // { equipmentType: 5, model: 2, ... }
        for (const table of tables) {

            // Những bảng đặc biệt lấy dữ liệu từ MES => Lấy functionCode làm key
            const signature = [Signature.MESMasterData].includes(table?.Signature) ? table?.functionCode : table?.Signature;
            const cache = await initDB.initData.get(signature);
            
            const needFetch = !cache || cache.version !== serverVersion[table?.Signature] || cache.data?.length === 0;

            if (needFetch) {
                const data = await getTableData(table);
                const dataSource = data?.List || data || [];
                await initDB.initData.put({
                    key: signature,
                    version: serverVersion[table?.Signature] || 1,
                    data: dataSource,
                });
                results[signature] = dataSource;
            } else {
                results[signature] = cache.data;
            }
        }

        return results;
    },

    /**
     * Xóa cache bảng INIT
     */
    async clearTable(table) {
        return initDB.initData.delete(table);
    },

    /**
     * Xóa toàn bộ cache INIT
     */
    async clearAll() {
        return initDB.initData.clear();
    },
    // ⭐⭐⭐ Thêm 1 bảng INIT mới ⭐⭐⭐
    async addTable(signature, data) {
        if (!signature) {
            throw new Error("Signature of table is required");
        }
        const dataSource = data?.List || data || [];

        if (dataSource.length > 0) {
            await initDB.initData.put({
                key: signature,
                version: 1,
                data: dataSource,
            });
        }

        return {
            [signature]: dataSource
        };
    }
};
