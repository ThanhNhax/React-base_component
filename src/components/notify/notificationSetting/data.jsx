// import CustomStore from "devextreme/data/custom_store";
import {calGetDataParams, filterColumn} from "utils/dxHelper";
import {columnFilter} from "./helper";
import {SystemClient} from "api/system";

export const notifyFunctionDataSource = new CustomStore({
        key: "Id",
        data: [],
        load: async (loadOptions) => {
            let params = {
                signature: 109,
                type: 4,
                ...calGetDataParams(loadOptions, filterColumn(loadOptions, columnFilter), columnFilter),
            };
            return await SystemClient.Notify.getData(params)
                .then((res) => {
                    if (res.status === 200) {
                        notifyFunctionDataSource.data = res.data.Data.List;
                        return {
                            data: res.data.Data.List,
                            totalCount: res.data.Data?.TotalRows,
                        };
                    }
                })
        },
        byKey: async (key) => {
            return new Promise((resolve, reject) => {
                const foundItem = notifyFunctionDataSource.data.find((item) => item.Id === key);
                if (foundItem) resolve(foundItem);
                else reject("Key not found");
            });
        },
    });
