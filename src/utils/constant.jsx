import { getFromCacheCommonCode } from "@/IndexedDB/masterDataCache";

export const BASE_URL = "https://gwone.thlone.vn";

export const getDownloadUrl = (attachFileId) => {
    return `${BASE_URL}/CondoFeeApp/DownloadFiles?groupId=${attachFileId}`;
};

// export const getFileNameFromAPI = (params) => {
//   const dispositionHeader = params;
//   const dispositionParts = dispositionHeader.split(";");
//   const fileName = dispositionParts[1].split("=")[1];
//   return fileName?.replace(/"/g, "");
// };


export const getFormatToCommon = (Common) => {
    const list = getFromCacheCommonCode(CommonCode.systemFormatCode) || [];
    const obj = list.find((l) => l.value === Common);
    return obj?.Value1;
};

export const getFileNameFromAPI = (contentDisposition) => {
    if (!contentDisposition) return null;

    const utf8FilenameMatch = contentDisposition.match(
        /filename\*\s*=\s*[^']*'[^']*'(.+)/,
    );
    if (utf8FilenameMatch) {
        return decodeURIComponent(utf8FilenameMatch[1]);
    }

    const filenameMatch = contentDisposition.match(
        /filename\s*=\s*"?([^"]+)"?/,
    );
    if (filenameMatch) {
        return filenameMatch[1];
    }

    return null;
};
export const FunctionCode = {
    GETDATASYSTEM: "GETDATA",
    GETDATA: "GETDATABYGRID",
    GetPermissionsByUser: "GetPermissionsByUser",
    GetPermissionsByGroup: "GetPermissionsByGroup",
    GetDataByGrid: "GETDATABYGRID",
    GetDataByGrid_Json: "GETDATABYGRIDJS",
    GetDataByCOL: "GETDATABYCOL",
    GetDataActivity: "ACTIVITY",
    GetDataReport: "GETDATAREPORT",
    GetExcel: "EXPORTEXCEL",
    GetDATABYIDS: "TRYGET",
    GetTrygetMasterDetail: "TRYGETMASTERDETAIL",
    GetMasterDetail: "GETMASTERDETAIL",
    GetListDetail: "GETDETAIL",
    GetDetailByParam: "GETDETAILBYPARAM",
    GetDataCustomize: "GETDATACUSTOMIZE",
    GetDataSAP: "GETDATASAP",
    GetDataBySP: "GetDataBySP",
    AddOrUpdateBySP: "AddOrUpdateBySP",
    CustomFunction: "CUSTOMFUNCTION",
    RequestInitSevice: "INITSEVICE",
    RequestAdd: "ADD",
    RequestUpdate: "UPDATE",
    RequestRemove: "REMOVE",
    RequestRemoveMD: "REMOVEMD",
    RequestAddList: "LISTADD",
    RequestAddListAsync: "LISTADDASYNC",
    RequestUpdateList: "LISTUPDATE",
    RequestRemoveList: "LISTREMOVE",
    RequestRemoveListInfo: "LISTREMOVEINFO",
    RequestCUSTOMFUNCTION: "CUSTOMFUNCTION",
    RequestAddOrUpdate: "ADDORUPDATE",
    RequestAddOrUpdateDic: "ADDORUPDATEFDIC",
    RequestAddOrUpdateList: "ADDORUPDATELIST",
    RequestAddOrUpdateListTran: "ADDORUPDATELISTTRAN",
    RequestValidateAdd: "VALIDATEADD",
    RequestImportData: "IMPORTDATA",
    RequestMDInsertOrUpdate: "ADDORUPDATEMD",
    RequestMDInsertOrUpdateDic: "ADDORUPDATEMDDIC",
    RequestMDInsertOrUpdateDicList: "ADDORUPDATEMDDICLIST",
    SAPBulkInsert: "BULKINSERT",
    SendDataSAP: "SENDDATASAP",
    SendDataSAPJS: "SENDDATASAPJS",
    Start: "START",
    Finish: "FINISH",
    Cancel: "CANCEL",
    Close: "CLOSE",
    Confirm: "CONFIRM",
    RequestAddOrUpdateCustomize: "ADDORUPDATECUSTOMIZE",
    SavePermissionsByGroup: "SavePermissionsByGroup",
    SavePermissionsByUser: "SavePermissionsByUser",
    GetDataRef: "GetDataRef",
    GetModel: "GetModel",
    GETDATADAP: "GETDATADAP",
    TRYGET: "tryget",
    GetDeparment: "GetDeparment",
    GetVendor: "GetVendor",
    GetDefect: "GetDefect",
    REJECT: "REJECT",
    GETPROGRAMMASTERSBYGRIDQUERY: "GETPROGRAMMASTERSBYGRIDQUERY",
    GETPROGRAMMASTERDETAILQUERY: "GETPROGRAMMASTERDETAILQUERY",
    CREATEORUPDATEPROGRAMMASTERCOMMAND: "CREATEORUPDATEPROGRAMMASTERCOMMAND",
    CREATEORUPDATEGRIDSETTINGCOMMAND: "CREATEORUPDATEGRIDSETTINGCOMMAND",
    REMOVEBYIDS: 'REMOVEBYIDS',
    CANCELMAINTAIN: 'CANCELMAINTAIN'
};

export const Signature = {
    UserPermissionAuthorization: "UserPermissionAuthorization",
    User: "Employee",
    SystemUser: "SystemUser",
    Language: "Language",
    ProgramMaster: "ProgramMaster",
    SysFilterConfig: "MenuFilterConfig",
    SysFilterUserConfig: "FilterUserConfig",
    SysMenuMyMenu: "SysMenuMyMenu",
    CommonCodeDetail: "Common",
    MenuFilterConfig: "MenuFilterConfig",
    MenuColumnConfig: "MenuColumnConfig",
    GridColumnSetting: "GridColumnSetting",
    UsrAuthGroup: "AuthGroup",
    UsrAuthGroupDetail: "AuthGroupDetail",
    SysConfigGridConfig: "GridColumnSetting",
    Department: "Department",
    WorkCenter: "WorkCenter",
    ItemGroup: "ItemGroup",
    ItemClass: "ItemClass",
    BusinessPartner: "BusinessPartner",
    BOM: "BOMv2",
    Process: "Process",
    ItemMaster: "Item",
    Currency: "Currency",
    PlantMaster: "Plant",
    DefaultWhs: "Warehouse",
    MESMasterData: "MESMasterData",
    UsrSysMenuDetail: "UsrSysMenuDetail",
    UsrSysFunction: "UsrSysFunction",
    SysTrackInfos: "SysTrackInfos",
    UsrAuthGroupMenu: "UsrAuthGroupMenu",
    UsrAuthUserMenu: "MenuPermission",
    SysLoginConnectionInfo: "SysLoginConnectionInfo",
    SysLog: "SysLog",
    Signature: "Signature",
    SysSignatureFunc: "SignatureFunc",
    OsrcHandover: "OsrcHandover",
    DataUnit_0: "dataWeight",
    DataUnit_1: "dataLength",
    PasswordPolicy: "SystemUserPasswordPolicy",
    PurchaseOrder: "PurchaseOrder",
    RequestPO: "RequestPO",
    ReturnPO: "ReturnPO",
    GoodReceiptPO: "GoodReceiptPO",
    ReturnPORequest: "ReturnPORequest",
    Outsource: "Outsource",
    COMMON_CODE: "COMMON_CODE",
    COMMON_BOOL: "COMMON_BOOL",
    COMMON_BOOL_YN: "COMMON_BOOL_YN",
    COMMON_BOMSTATUS: "COMMON_BOMSTATUS",
    COMMON_MENU_CODE: "COMMON_MENU_CODE",
    COMMON_DATA: "COMMON_DATA",
    COMMON_DATA_ONHAND: "COMMON_DATA_ONHAND",
    Routing: "Routing",
    RoutingType: "BA1019",
    CONSTANTS_CARD_TYPE: "CONSTANTS_CARD_TYPE",
    Report: "Report",
    RemovalStrategy: "RemovalStrategy",
    EquipmentGroup: "EquipmentGroup",
    EquipmentClass: "EquipmentClass",
    EquipmentMaster: "Machine",
    StockTransfer: "StockTranfer",
    Equipment: "Equipment",
    Machine: "Machine",
    Maintenance: "Maintenance",
    MaintenanceSchedule: "MaintenanceSchedule",
    WorkOrder: "WorkOrder",
    GoodsReceipt: "GoodsReceipt",
    GoodsIssue: "GoodsIssue",
    ItemInstock: "ItemInstock",
    StockTranferRequest: "StockTranferRequest",
    StockTranfer: "StockTranfer",
    InventoryCounting: "InventoryCounting",
    InboundRegistration: "InboundRegistration",
    RepairRegistration: "Maintenance",
    MonthlyShotUsed: 'EquipmentReport',
    COMMON_REPAIR_STATUS: "COMMON_REPAIR_STATUS",
    Sale: 'Sale',// 500
    RequestDelivery: "RequestDelivery", //501
    Delivery: 'Delivery',// = 502,
    ReturnDelivery: 'ReturnDelivery', //= 503
    BinLocation: "BinLocation",
    BatchNumber: "BatchMaster",
    InspectionLevel: "InspectionLevel",
    AQL: 'AQL',
    InspectionClass: 'InspectionClass',
    SamplingStandard: 'SamplingISO',
    ItemInstockByWarehouse: 'ItemInstock',
    OtherGoodsReceipt: 'GoodsReceipt',
    ReasonType: 'ReasonType',
    QCSpec: 'QCSpec',
    IQC: 'QC',
    Proccessing: "Proccessing", //401
    Plan: "Plan", // 403
    NCR: "NCR",
    AttachmentFile: "AttachmentFile",
    PostingPeriod: "PostingPeriod",
};

export const PathModule = {
    Menu: "/System/ProgramMaster/GetProgramMastersByGrid",
    System: "/Masterdata/DataService",
    MasterData: "/Masterdata/DataService",
    Scm: "/Scm",
    Mes: "/Mes",
    Production: "/Production/DataService",
    INV: "/Inventory/DataService",
    SystemNew: "/System",
    Equipment: "/Equipment/DataService",
    Purchasing: "/Purchasing/DataService",
    Sales: "/Sale/DataService",
    QC: "/QualityControl/DataService"
};

export const CommonCode = {
    Module: "SYME0001",
    Language: "SYS002",
    DEFECT: "DEFECT",
    UNIT_CODE: "UNIT_CODE",
    CHECK_METHOD: "CHECK_METHOD",
    DATA_TYPE: "MES030",
    TYPE_FILTER: "MES029",
    DATE_FORMAT: "MES028",
    NUMBER_FORMAT: "MES031",
    MODULES: "MODULES",
    ACCESS_LEVEL: "ACCESS_LEVEL",
    LANGUAGE_TYPE: "SYS003",
    PASSWORD_TYPE: "SYS004",
    USER_SOURCE: "USER_SOURCE",
    POSITION: "MES009",
    GENDER: "MES010",
    MATERIALSTATUS: "MES011",
    COUNTRY: "COUNTRY",
    InspectionCategory: "MES013",
    InspectionClass: "MES0024",
    InspectionOption: "MES0026",
    DefectClass: "MES024",
    Dimension: "MES0024001",
    Inspection: "MES0025",
    LineByCommon: "BA1017",
    ItemType: "MES006",
    Seat: "MES0027",
    PriorityCode: "MES002",
    ProductionCategoryCode: "MES007",
    ScaleCode: "MES0029",
    QCType: "MES0028",
    StageSamplingCode: "MES0033",
    WHWriteOff: "WF01",
    ValuationMethodCode: "MES0035",
    EventContextGridMenuCode: "MES032",
    ComponentTypeCode: "MES033",
    GridColumnTypeCode: "MES027",
    positionDataSourceCode: "MES034",
    // common code qc
    InspectionTypeCd: "BA1000",
    DefectTypeCd: "BA1002",
    OperationType: "BA1028",
    DefectClassificationCd: "BA1001",
    TimePQC: "BA1029",
    ZoneCd: "BA1003",
    AQLCd: "BA1004",
    InspectionStrictnessCd: "BA1005",
    ScanTypeCd: "BA1011",
    InspectionLevelCd: "BA1006",
    InspectionMethod: "BA1007",
    PassFailCode: "BA1009",
    BPCategory: "BA1040",
    // PartCode: "BA1014",
    WORank: "BA1026",
    CombineLineCd: "USV013",
    OrderType: "USV008",
    RoutingTypeCd: "BA1019",
    processingCodeBOMMaster: "BA1037",
    inspectionType: "QCGB",

    // common code master
    ModelCode: "BA1032",
    PartCode: "BA1033",
    SizeCode: "BA1035",
    ThicknessCode: "BA1034",
    InventoryUoMCode: "BA1036",
    PlantLocation: "BA1030",
    EquipmentGroupCode: "BA1020",
    DriveTypeCode: "BA1021",
    StitchTypeCode: "BA1022",
    ThreadTypeCode: "BA1024",
    BedTypeCode: "BA1025",
    WCTypeCd: "BA1017",
    BarCode: "MES023",
    PhysicalTypeCode: "MES0036",
    WhsTypeCode: "MES025",
    WhsGroupCode: "MES035",
    WhsMethodCode: "MES0041",
    MaintenanceTypeCode: "MES0037",
    RepairClassification: "USV007",
    MachineTypeCode: "MES0038",
    RepeatTypeCode: "MES0039",
    CostClassification: "MES0044",

    // common code SEWON
    taxCode: "MES003",
    equipmentStatus: "MES014",
    equipmentGroup: "MES015",
    equipmentPrioriy: "MES016",
    equipmentCategory: "MES017",
    equipmentRisk: "MES018",
    shipMode: "MES022",
    packing: "MES021",

    ReasonCode: "DTC001",
    ReasonInspectionCode: "DTC002",

    EquipmentTypeCode: "EPME001",
    EquipmentModelCode: "GC031",
    WO_TYPE: "BA1017",
    PHONE_REGEX: "PRO000",
    //mold
    MoldType: "MES0042",
    MassProduction: "MES0043",
    GateType: "MES0080",
    Material: "MES0081",
    Owner: "MES0082",
    AttachmentType: 'MES0083',

    ItemClass1: 'MES0045',
    ItemClass2: 'MES0046',
    ItemClass3: 'MES0047',
    ItemClass4: 'MES0048',
    ItemClass5: 'MES0049',

    CoatingMethod: 'MES0051',
    GlossMethod: 'MES0052',
    PrintingMethod: 'MES0053',
    ColorCount: 'MES0054',
    DocStatusDeliveryReq: "MES0059",
    DocStatusPR: "MES0055",

    DocStatusTransReq: "MES0062",
    DocTypeTransReq: "MES0063",
    DocTypePR: "MES0056",
    DocStatusPO: "MES0057",
    ReceiptRegistrationPO: "MES0060",
    DocTypePO: "MES0058",
    Country: "COUNTRY",
    systemFormatCode: "SYSTEMFORMAT",
    CardType: 'CardType',
    DimensionCategory: "MES0061",
    DocStatusEquipmentMaintenance: "MES0064",
    IQCStatusCode: "MES0065",
    PRODUCTION_WORK_ORDER_V2_STATUS: "MES0066",
    InspectionScopeCode: "MES0067",
    CheckMethod: "MES0068",
    ProducttionPriority: "MES002",
    PlanningStatus: "MES070",
    DocType_WOBP: "MES0071",
    QC_STATUS: "MES0072",
    POSTING_PERIOD_STATUS: "MES0073",
    TransactionType: "MES0074",
    InOutType: 'MES0075',
    ReturnPO: 'MES0076',
    RootCauseCode: 'MES0077',
    TemporaryActionCode: 'MES0078',
    CorrectiveActionCode: 'MES0079',



};

export const ComponentType = {
    TextBox: "TextBox",
    DateBox: "DateBox",
    RangBox: "RangBox",
    CheckBox: "CheckBox",
    SelectBox: "SelectBox",
    NumberBox: "NumberBox",
    Button: "button",
    ChooseFormList: "CFL",
    TypeFilter: "TypeFilter",
};



let _cachedNumberFmt = null;
export const formatNumber = (value = _FMT_SENTINEL) => {
    if (!_cachedNumberFmt) _cachedNumberFmt = getFormatToCommon("Number") ?? "#0.######";
    if (value === _FMT_SENTINEL) return _cachedNumberFmt;
    return _applyNumberFormat(value, _cachedNumberFmt);
};

let _cachedPercentageFmt = null;
export const formatPercentage = (value = _FMT_SENTINEL) => {
    if (!_cachedPercentageFmt) _cachedPercentageFmt = getFormatToCommon("Percentage") ?? "#0.##%";
    if (value === _FMT_SENTINEL) return _cachedPercentageFmt;
    return _applyNumberFormat(value, _cachedPercentageFmt);
};

const _FMT_SENTINEL = Symbol("fmt");

let _cachedDateFmt = null;
export const formatDate = (value = _FMT_SENTINEL) => {
    if (!_cachedDateFmt) {
        _cachedDateFmt = getFormatToCommon("Date") ?? "yyyy-MM-dd";
    }
    if (value === _FMT_SENTINEL) return _cachedDateFmt;
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return _cachedDateFmt
        .replace("yyyy", String(d.getFullYear()))
        .replace("MM", String(d.getMonth() + 1).padStart(2, "0"))
        .replace("dd", String(d.getDate()).padStart(2, "0"));
};

let _cachedDateMomentFmt = null;
export const formatDateMoment = () => {
    if (!_cachedDateMomentFmt) {
        _cachedDateMomentFmt = getFormatToCommon("DateMoment") ?? "yyyy-MM-DD";
    }
    return _cachedDateMomentFmt;
};

let _cachedDateMonthFmt = null;
export const formatDateMonth = () => {
    if (!_cachedDateMonthFmt) {
        _cachedDateMonthFmt = getFormatToCommon("DateMonth") ?? "yyyy-MM";
    }
    return _cachedDateMonthFmt;
};
let _cachedDateTimeFmt = null;
export const formatDateTime = (value = _FMT_SENTINEL) => {
    if (!_cachedDateTimeFmt) {
        _cachedDateTimeFmt = getFormatToCommon("DateTime") ?? "yyyy-MM-dd HH:mm:ss";
    }
    if (value === _FMT_SENTINEL) return _cachedDateTimeFmt;
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return _cachedDateTimeFmt
        .replace("yyyy", String(d.getFullYear()))
        .replace("MM", String(d.getMonth() + 1).padStart(2, "0"))
        .replace("dd", String(d.getDate()).padStart(2, "0"))
        .replace("HH", String(d.getHours()).padStart(2, "0"))
        .replace("mm", String(d.getMinutes()).padStart(2, "0"))
        .replace("ss", String(d.getSeconds()).padStart(2, "0"));
};

let _cachedDateTimeMomentFmt = null;
export const formatDateTimeMoment = () => {
    if (!_cachedDateTimeMomentFmt) {
        _cachedDateTimeMomentFmt = getFormatToCommon("DateTimeMoment") ?? "yyyy-MM-DD HH:mm:ss";
    }
    return _cachedDateTimeMomentFmt;
};
let _cachedTimeFmt = null;
export const formatTime = (value = _FMT_SENTINEL) => {
    if (!_cachedTimeFmt) {
        _cachedTimeFmt = getFormatToCommon("Time") ?? "HH:mm:ss";
    }
    if (value === _FMT_SENTINEL) return _cachedTimeFmt;
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";
    return _cachedTimeFmt
        .replace("HH", String(d.getHours()).padStart(2, "0"))
        .replace("mm", String(d.getMinutes()).padStart(2, "0"))
        .replace("ss", String(d.getSeconds()).padStart(2, "0"));
};

const _applyNumberFormat = (value, fmt) => {
    if (value === null || value === undefined) return "";
    const num = Number(value);
    if (isNaN(num)) return "";
    const cleanFmt = fmt.replace("%", "");
    const decimalMatch = cleanFmt.match(/#*(\.#+)/);
    const decimals = decimalMatch ? decimalMatch[1].length - 1 : 0;
    let formatted = num.toFixed(decimals).replace(/\.?0+$/, "");
    if (cleanFmt.includes(",")) {
        const [intPart, decPart] = formatted.split(".");
        const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        formatted = decPart ? `${withCommas}.${decPart}` : withCommas;
    }
    if (fmt.includes("%")) formatted += "%";
    return formatted;
};

let _cachedQuantityFmt = null;
export const formatQuantity = (value = _FMT_SENTINEL) => {
    if (!_cachedQuantityFmt) _cachedQuantityFmt = getFormatToCommon("Quantity") ?? ",##0.######";
    if (value === _FMT_SENTINEL) return _cachedQuantityFmt;
    return _applyNumberFormat(value, _cachedQuantityFmt);
};

let _cachedPriceFmt = null;
export const formatPrice = (value = _FMT_SENTINEL) => {
    if (!_cachedPriceFmt) _cachedPriceFmt = getFormatToCommon("Price") ?? ",###.##";
    if (value === _FMT_SENTINEL) return _cachedPriceFmt;
    return _applyNumberFormat(value, _cachedPriceFmt);
};

let _cachedAmountFmt = null;
export const formatAmount = (value = _FMT_SENTINEL) => {
    if (!_cachedAmountFmt) _cachedAmountFmt = getFormatToCommon("Amount") ?? ",##0.##";
    if (value === _FMT_SENTINEL) return _cachedAmountFmt;
    return _applyNumberFormat(value, _cachedAmountFmt);
};

let _cachedWeightFmt = null;
export const formatWeight = (value = _FMT_SENTINEL) => {
    if (!_cachedWeightFmt) _cachedWeightFmt = getFormatToCommon("Weight") ?? "#0.0000";
    if (value === _FMT_SENTINEL) return _cachedWeightFmt;
    return _applyNumberFormat(value, _cachedWeightFmt);
};

export const itemType = {
    Services: "DIEN",
    FinishedProducts: "FERT",
    SemiFinished: "HALB",
    PackagingMaterials: "HAWA",
    RawMaterials: "ROH",
    NonStock: "UNBW",
};

export const modeDesign = {
    view: "V",
    design: "D",
    readOnly: "R",
};

export const modeOptions = [
    { value: modeDesign.view, text: "보기", visible: true },
    { value: modeDesign.design, text: "디자인", visible: true },
    { value: modeDesign.readOnly, text: "읽기 전용", visible: true },
];

export const toolDesign = {
    textbox: "TEXT",
    pen: "PEN",
    signature: "SIGNATURE",
    selectbox: "SELECT",
    selected: "selected",
    number: "NUMBER",
    checkbox: "CHECK",
    button: "BUTTON",
    date: "DAT",
    table: "TABLE",
    image: "IMG",
    eraser: "ERS",
    chart: "Chart",
    // ✅ 신규 특수 컴포넌트 추가
    material_input: "material_input", // 원료투입
    equipment_input: "equipment_input", // 설비투입
    process_inspection: "process_inspection", // 공정검사
};

// 🔹 Danh sách công cụ hiển thị trên UI
export const toolOptions = [
    {
        value: toolDesign.eraser,
        text: "eraser",
        icon: "clearformat",
        visible: true,
    },
    {
        value: toolDesign.signature,
        text: "Signature",
        icon: "/icons/signature.png",
        visible: true,
    },
    { value: toolDesign.pen, text: "Pen", icon: "edit", visible: true },
    {
        value: toolDesign.textbox,
        text: "TextBox",
        icon: "textdocument",
        visible: true,
    },
    {
        value: toolDesign.checkbox,
        text: "CheckBox",
        icon: "selectall",
        visible: true,
    },
    {
        value: toolDesign.selectbox,
        text: "Select Box",
        icon: "orderedlist",
        visible: true,
    },
    { value: toolDesign.date, text: "Date", icon: "event", visible: true },
    {
        value: toolDesign.table,
        text: "Table",
        icon: "tableproperties",
        visible: true,
    },
    { value: toolDesign.image, text: "Image", icon: "image", visible: true },
    { value: toolDesign.button, text: "Button", icon: "image", visible: true },
    {
        value: toolDesign.material_input,
        text: "원료투입",
        icon: "box",
        container: "special", // 특수 컴포넌트 그룹
    },
    {
        value: toolDesign.equipment_input,
        text: "설비투입",
        icon: "preferences",
        container: "special",
    },
    {
        value: toolDesign.process_inspection,
        text: "공정검사",
        icon: "check",
        container: "special",
    },
];

export const ETextAlign = [
    {
        value: "",
        label: "----Select----",
    },
    {
        value: "left",
        label: "Left",
    },
    {
        value: "center",
        label: "Center",
    },
    {
        value: "right",
        label: "Right",
    },
];

export const ETypeText = [
    {
        value: "",
        label: "----Select----",
    },
    {
        value: "text",
        label: "Text",
    },
    {
        value: "number",
        label: "Number",
    },
];
export const ETypeDate = [
    {
        value: "",
        label: "----Select----",
    },
    {
        value: "date",
        label: "Date",
    },
    {
        value: "DateTime",
        label: "DateTime",
    },
    {
        value: "time",
        label: "Time",
    },
];
export const actionType = {
    Add: "ADD",
    Print: "PRINT",
    ExportExcel: "EXPORTEXCEL",
    Remove: "REMOVE",
    Update: "UPDATE",
    Read: "READ",
};
export const FIELD_SPLITTER = "~";
export const TABLE_SPLITTER = "#";

export const MenuCd = {
    CommonCode: "B001",
    WorkCenter: "B004",
    Department: "B008",
    Vendor: "B009",
    BusinessPartner: "B009",
    ItemMaster: "B009",
    BOM: "B011",
    ItemGroup: "B012",
    ItemClass: "B013",
    PlantMaster: "B003",
    Process: "B005",
    Currency: "B009",
    Warehouse: "B099",
    ProgramMaster: "C004",
    Routing: "B006",
    Equiment: "E006",
    EquimentGroup: "E005",
    EquimentMaster: "E007",
    Employee: "C008",
    StockTransfer: "V015",
    StockTransferRequest: "V001",
    Customer: "B010",
    RepairRegistration: 'MM002',
    LangCode: "C007",
    ProductionPlan: "P001",
    WorkOrderV2: "P018",
    WorkOrderByPlan: "P027",
};

export const ENUM_TYPE_DIALOG = {
    REFRESH_TOKEN: "REFRESH_TOKEN",
    LANGUAGE: "LANGUAGE",
    ITEM_DETAIL: "ITEM_DETAIL",
    BATCH_DETAIL: "BATCH_DETAIL",
    IN_OUT_REPORT: "IN_OUT_REPORT",
};

export const languages = [
    {
        id: "en",
        title: "English",
        flag: "us",
    },
    {
        id: "kr",
        title: "Korean",
        flag: "kr",
    },
    {
        id: "vi",
        title: "Vietnamese",
        flag: "vi",
    },
];

export const InspectionScope = [
    {
        value: "ALL",
        label: "ALL",
    },
    {
        value: "SAMPLE",
        label: "SAMPLE",
    },
];

export const DataTypeColumnGrid = {
    Date: "date",
    DateTime: "datetime",
    Number: "number",
    Boolean: "boolean",
    text: "text",
};

export const EnumItemMaster = {
    group: {
        sub: "102",
        sewing: "103",
        cutting: "104",
    },
};

export const EnumInitPopupState = { open: false, type: "", selector: {} };

export const EnumTypeFilter = {
    between: "between",
    contains: "contains",
    doesNotContain: "doesNotContain",
    endsWith: "endsWith",
    greaterOrEqual: "greaterOrEqual",
    greaterThan: "greater",
    isEmpty: "isEmpty",
    isEqualTo: "isEqualTo",
    isNotEmpty: "isNotEmpty",
    isNotEqualTo: "isNotEqualTo",
    isNotNull: "isNotNull",
    isNull: "isNull",
    lessOrEqual: "lessOrEqual",
    lessThan: "lessThan",
    orIsEqualTo: "orIsEqualTo",
    startsWith: "startsWith",
    Equal: 'Equal'
};

// export const EnumTypeValue = {
//     text: "text",
//     date: "date",
//     number: "number",
//     boolean: "boolean",
// };

export const ENumBOM = {
    optsStatus: [
        {
            label: "Draft",
            value: "D",
        },
        {
            label: "Release",
            value: "R",
        },
        {
            label: "Obsolete",
            value: "S",
        },
    ],

    BOMStatus: {
        Draft: "D",
        Release: "R",
        Obsolete: "S",
    },
};

export const CardTypeOpts = [
    {
        label: "Customer",
        value: "C",
    },
    {
        label: "Vendor",
        value: "S",
    },
];
export const EnumDefaultGetValueCFL = {
    B004: {
        code: "WorkCenterCd",
        name: "WorkCenterNm",
    }, //WorkCenter

    B008: {
        code: "DepartmentCode",
        name: "Name",
    }, //Department

    B010: {
        code: "CardCode",
        name: "CardName",
    }, //Vendor

    B009: {
        code: "ItemCode",
        name: "ItemName",
    }, //ItemMaster

    B011: {
        code: "ComponentItem",
        name: "ComponentItemNm",
    }, //BOM

    B003: {
        code: "PlantCd",
        name: "PlantNm",
    }, //PlantMaster

    B005: {
        code: "ProcessCd",
        name: "ProcessNm",
    }, //Process

    B099: {
        code: "WarehouseCode",
        name: "WarehouseName",
    }, //Warehouse

    C004: {}, //ProgramMaster

    C008: {
        code: "EmployeeCode",
        subTitle: "FirstName",
        subTitle1: "LastName",
    }, //Emloyee
    E006: {
        //EquipmentGroup
        code: "EquipmentGroupCd",
        name: "EquipmentGroupNm",
    },
};

export const initState = {
    open: false,
    selector: {},
    type: "",
};

export const EnumEquipmentMaster = {
    equipmentType: {
        machine: "EPME001001",
        MOLD: "EPME001004",

    },
    type: {
        group: "equipment-group",
        class: "equipment-class",
    },
    optsStatus: [
        {
            label: "Running",
            value: "R",
        },
        {
            label: "IDLE",
            value: "I",
        },
        {
            label: "Error",
            value: "E",
        },
    ],
};

export const ConditionTypeDate = {
    FORMAT_DATE: "format-date",
    DAY: "day",
    PRE_WEEK: "pre-week",
    NEXT_WEEK: "next-week",
    PRE_MONTH: "pre_month",
    LAST_MONTH: "last-month",
    FIRST_MONTH: "first-month",
    DATE_TIME: "date-time",
    PRE_YEAR: "pre-year",
    NEXT_YEAR: "next-year",
};

export const phoneRegex = /^\+[1-9]\d{1,14}$/;
export const emailRegex = /^[\d\w._-]+@[\d\w._-]+\.[\w]+$/i;

export const filterUseYN = [
    {
        ColumName: "UseYN",
        TypeFilter: EnumTypeFilter.isEqualTo,
        ValueDefault: "true",
        DataValue: DataTypeColumnGrid.Boolean,
    },
];

export const SORT_DEFAULT = [
    { ColumName: "CreateDate", TypeSorting: "DESC" },
];

export const EnumProductionPlanStatus = {
    Inprocess: "I",
    Assigned: "A",
    Reject: "R",
    Open: "O",
    Close: "L",
    Cancel: "C",
    Completed: 'F',
    Pending: "P"
};

export const EnumWorkOrderStatus = {
    Release: "R",
    Open: "O",
    Close: "L",
    Cancel: "C",
};


export const DEFAULT_FILTER_ITEM_MASTER_SALES_ITEAM = [
    { ColumName: "SalesItem", TypeFilter: "isEqualTo", ValueDefault: "Y", DataValue: "text" }
]