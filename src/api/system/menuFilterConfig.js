import APIClient from "api/APIClient";
import { Signature, FunctionCode } from "utils/constant";
export default class MenuFilterConfigClient extends APIClient {
    async getMenuFilterByGrid(filter) {
        const res = await super.post("/System/MenuFilterConfig/GetMenuFilterConfig", {
            ...filter,
            page: (filter?.skip / filter?.take) + 1,
            perPage: filter?.take,
            sortings: []
        });
        return res;
    }
    async getMenuFilterByMenuCd(menuCode) {
        const res = await super.post("/System/GetData", {
            signature: Signature.MenuFilterConfig,
            functionCode: FunctionCode.GETDATA,
            filtering: [{

                ColumName: "MenuCode",
                TypeFilter: "isEqualTo",
                ValueDefault: menuCode,
                DataValue: "Text",

            }],
            page: 1,
            perPage: 0,
            sortings: []
        });
        return res;
    }
    async updateMenuFilter(data, functionCode) {
        const res = await super.post("/System/MenuFilterConfig/Update", {
            data: data,
            signature: Signature.MenuFilterConfig,
            functionCode: functionCode || FunctionCode.RequestAddListAsync,
        });
        return res;
    }

}

