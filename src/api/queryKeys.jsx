/**
 * Query keys tập trung — tránh hardcode string rải rác
 * Dùng factory pattern để dễ invalidate theo nhóm
 *
 * Ví dụ:
 *   queryClient.invalidateQueries({ queryKey: queryKeys.delivery.all })
 *   queryClient.invalidateQueries({ queryKey: queryKeys.delivery.list(filter) })
 */
export const queryKeys = {
    // System
    user: { all: ["user"], me: () => ["user", "me"] },
    menu: { all: ["menu"], list: () => ["menu", "list"] },
    programMaster: {
        all: ["programMaster"],
        list: () => ["programMaster", "list"],
        getFunction: ["programMaster", "get-function"],
        userLevels: ["programMaster", "user-levels"],
        userTypes: ["programMaster", "user-types"],
        modules: ["programMaster", "modules"],
    },
    department: { all: ["department"], list: () => ["department", "list"] },
    commonCode: {
        all: ["commonCode"],
        list: (filter) => ["commonCode", "list", filter],
        byGroup: (groupCode) => ["commonCode", groupCode],
    },

    // Production
    delivery: {
        all: ["delivery"],
        list: (filter) => ["delivery", "list", filter],
        detail: (id) => ["delivery", "detail", id],
    },
    handover: {
        all: ["handover"],
        list: (filter) => ["handover", "list", filter],
    },
    poConfirm: {
        all: ["poConfirm"],
        list: (filter) => ["poConfirm", "list", filter],
    },
    production: {
        all: ["production"],
        list: (filter) => ["production", "list", filter],
    },
    workOrder: {
        detail: (id) => ["workOrder", "detail", id],
    },
    workCenter:{
        detail: (params) =>['workCenter',"detail", params],
        list: (params) =>['workCenter',"list", params]
    },
    routing:{
        detail: (routingCd) =>['routing',"detail", routingCd]
    },
    process:{
        detail: (processCd) =>['process',"detail", processCd]
    },
    businessPartner: {
        detail: (cardCode) => ["businessPartner", "detail", cardCode],
    },
    itemMaster:{
        detail: (itemCode) => ["itemMaster", "detail", itemCode]
    },
    itemGroup:{
        detail: (number) => ["itemGroup", "detail", number]
    },
    bom:{
        detail: (bomDetailId) => ["BOMDetail", bomDetailId]
    },
    moldMaster:{
        detail: (itemCode) => ["moldMaster", "detail", itemCode],
        attachment: (docEntry, mediaType, requestId) => ["moldMaster", "attachment", docEntry, mediaType ?? "attachment", requestId ?? ""],
    },
    stockTransfer:{
        detail: (docEntry) => ["stockTransfer", "detail", docEntry]
    },
    stockTransferRequest:{
        list: (filter) => ["stockTransferRequest", "list", filter],
        detail: (docEntry) => ["stockTransferRequest", "detail", docEntry]
    },
    equipmentClass: {
        list: () => ["equipmentClass", "list"],
        detail: (docEntry) => ["equipmentClass", "detail", docEntry],
    },
    machine: {
        detail: (serialNo) => ["machine", "detail", serialNo],
    },

    dashboard: {
        all: ["dashboard"],
        data: ({ fromDate, toDate, menuCd, type }) => ["dashboard", "data", { fromDate, toDate, menuCd, type }],
    },

    // Translation / Language
    language: {
        all: ["language"],
        popup: (screenId, objectKey, lang) => ["language", "popup", screenId, objectKey, lang],
    },

    // Password Policy
    passwordPolicy: {
        all: ["passwordPolicy"],
    },

    // User Group
    userGroup: {
        all: ["userGroup"],
        detail: (id) => ["userGroup", "detail", id],
        systemUserTypes: () => ["userGroup", "systemUserTypes"],
        systemUserLevels: () => ["userGroup", "systemUserLevels"],

    },
    groupAuthorization: {
        all: ["groupAuthorization"],
        userGroups: (menuCd, version) => ["groupAuthorization", "userGroups", menuCd, version],
        menuPolicy: (groupID) => ["groupAuthorization", "menuPolicy", groupID],
    },
    employee:{
        detail:(id)=> ['employee', id]
    },
    otherGoodsReceipt: {
        detail: (id) => ['otherGoodsReceipt', id]
    },
    materialIssue: {
        detail: (id) => ['materialIssue', id]
    }
};
