import {initDB} from "@/IndexedDB/initDB";

export const IndexedDBQueryService = {
    /**
     * Lấy table từ IndexedDB
     */
    async getTable(tableName) {
        const cache = await initDB.initData.get(tableName);
        return cache?.data || [];
    },

    /**
     * Lấy và filter theo điều kiện
     */
    async getFilteredTable(tableName, filterFn) {
        const cache = await initDB.initData.get(tableName);
        const data = cache?.data || [];

        return filterFn ? data.filter(filterFn) : data;
    }
};
