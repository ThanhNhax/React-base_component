import { FunctionCode } from "@/utils/constant";
import APIClient from "api/APIClient";

export default class CommonClient extends APIClient{
    async getGroupDataByCodeType(codeType) {
        try {
            const params = {
                skip: 0,
                take: 0,
                filtering: [
                    {
                        ColumName: "CodeType",
                        TypeFilter: "Equal",
                        ValueDefault: codeType,
                        DataValue: "Text",
                    },
                    {
                        ColumName: "UseYN",
                        TypeFilter: "Equal",
                        ValueDefault: "1",
                        DataValue: "BOOL",
                    },
                ],
                functionCode: FunctionCode.GETDATA
            };
            const response = await super.getData(params);
            return {codeType,success : true, data: response.data.Data};
        } catch (e) {
            return {success: false, message: e.message};
        }
    }
    async getDataByGroupCode(groupCode) {
        try {
            const params = {
                skip: 0,
                take: 0,
                filtering: [
                    {
                        ColumName: "CodeIndex",
                        TypeFilter: "IN",
                        ValueDefault: groupCode,
                        DataValue: "Text",
                    },
                    {
                        ColumName: "IsActive",
                        TypeFilter: "Equal",
                        ValueDefault: "1",
                        DataValue: "BOOL",
                    },
                ],
                functionCode: FunctionCode.GETDATA
            };
            const response = await super.getData(params);
            return response.data.Data;
        } catch (e) {
            return {success: false, message: e.message};
        }
    }
    async getFullChildren(groupCode, depth=0) {
        let params = {
            type:2,
            filtering: [
                {
                    ColumName: "CodeIndex",
                    TypeFilter: "EQUAL",
                    ValueDefault: groupCode,
                    DataValue: "text",
                },
            ],
        };
        const res=await super.getData(params);
        if(res.status===200){
            return res.data?.Data?.map((item) => ({
                ...item,
                IsNew: false,
                Depth: depth + 1,
                GroupNameFake: item.GroupCode,
                CodeFake: item.Code,
            }));
        }
        return [];
    };
}

