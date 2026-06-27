import APIClient from "api/APIClient";

export default class MenuColumnConfigClient extends APIClient {
    async getMenuColumnByMenuCd(menuCode) {
        const res = await super.post("/System/MenuColumnConfig/GetMenuColumnConfig", {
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

    async updateMenuColumn(data) {
        const res = await super.post("/System/MenuColumnConfig/CreateOrUpdateMenuColumnConfigRange", {
            MenuColumnConfigs: data,
        });
        return res;
    }
}
