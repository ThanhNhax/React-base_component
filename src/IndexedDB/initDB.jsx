import Dexie from "dexie";

export const initDB = new Dexie("MES_INIT_DB");

initDB.version(1).stores({
    initData: "key", // key = tên bảng
});