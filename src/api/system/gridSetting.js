import APIClient from "api/APIClient";
import { Signature, FunctionCode } from "utils/constant";

export default class GridSettingClient extends APIClient {
    async getGridSettingByMenuCd(menuCode) {
        const res = await super.post("/System/GridSetting/GetData", {
            signature: Signature.GridColumnSetting,
            functionCode: FunctionCode.GETDATA,
            filtering: [
                {
                    ColumName: "Template_MenuCd",
                    TypeFilter: "isEqualTo",
                    ValueDefault: menuCode,
                    DataValue: "Text",
                },
            ],
            page: 1,
            perPage: 0,
            sortings: [],
        });
        return res;
    }

    async updateGridSetting(data, functionCode) {
        const res = await super.post("/System/GridSetting/Update", {
            data,
            signature: Signature.GridColumnSetting,
            functionCode:
                functionCode || FunctionCode.CREATEORUPDATEGRIDSETTINGCOMMAND,
        });
        return res;
    }

    async removeGridSettings(data) {
        const res = await super.post("/System/GridSetting/Update", {
            data,
            signature: Signature.GridColumnSetting,
            functionCode: FunctionCode.RequestRemoveList,
        });
        return res;
    }
}
