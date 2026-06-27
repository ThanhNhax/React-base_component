import { IndexedDBQueryService } from "@/IndexedDB/IndexedDBQueryService";
import { Signature } from "utils/constant";

const cache = {};
const loaded = {};

export const loadTableToMemory = async (tableName = "", key = "id") => {
    // Chỉ skip nếu đã load VÀ có data thực sự
    if (loaded[tableName] && cache[tableName] && Object.keys(cache[tableName]).length > 0) return true;

    const data = await IndexedDBQueryService.getTable(tableName);

    // Không đánh dấu loaded nếu data rỗng — cho phép retry lần sau
    if (!data || data.length === 0) return false;


    if (tableName !== Signature.CommonCodeDetail) {
        cache[tableName] = [];

        data.forEach((item) => {
            cache[tableName].push(item)
        });
    } else {
        cache[tableName] = {};
        const sortedData = [...data].sort((a, b) => Number(a.Value15 ?? 0) - Number(b.Value15 ?? 0));
        sortedData.forEach((item) => {

            if (item.GroupCode) {
                if (cache[tableName][item.GroupCode]) {
                    cache[tableName][item.GroupCode].push(item);
                } else {
                    cache[tableName][item.GroupCode] = [item];
                }
            } else {
                if (!cache[tableName][item[key]]) {
                    cache[tableName][item[key]] = [];
                }
            }
        });
    }

    loaded[tableName] = true;
    return true;
};

/** Force reload một bảng (dùng khi data thay đổi) */
export const invalidateCache = (tableName = "") => {
    delete loaded[tableName];
    delete cache[tableName];
};

/** Lưu thẳng array vào in-memory cache, không dùng IndexedDB — merge với data đang có */
export const loadDataToMemory = (tableName = "", data = [], key = "id") => {
    if (!cache[tableName]) cache[tableName] = {};

    data.forEach((item) => {
        cache[tableName][item[key]] = item;
    });
    if (!!cache[tableName] && Object.keys(cache[tableName]).length > 0) loaded[tableName] = true;
};

export const getFromCache = (tableName = "", keyValue = "", field = "") => {
    const row = cache[tableName]?.[keyValue];
    return field ? row?.[field] : row;
};

export const getFromCacheCommonCode = (keyValue = "") => {
    // Trigger load if not already loading
    if (!loaded[Signature.CommonCodeDetail] && !cache[Signature.CommonCodeDetail]) {
        loadTableToMemory(Signature.CommonCodeDetail);
    }

    // Return empty array if cache not ready — caller should handle gracefully
    if (!loaded[Signature.CommonCodeDetail] || !cache[Signature.CommonCodeDetail]) {
        return [];
    }
    return cache[Signature.CommonCodeDetail]?.[keyValue]?.filter(i=> i.UseYN) ?? [];
};

export const getFromTable = (tableName = "") => {
    // Trigger load if not already loading
    if (!loaded[tableName] && !cache[tableName]) {
        loadTableToMemory(tableName);
    }

    const table = cache[tableName];
    if (!loaded[tableName]) {
        return [];
    }
    return table ? Object.values(table) : [];
};
