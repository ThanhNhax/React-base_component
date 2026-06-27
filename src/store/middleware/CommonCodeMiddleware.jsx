import { SystemClient } from "api/system";
import { setCommonCodeGroup, setCommonCodeType } from "store/slice/CommonCodeSlide";
import isEmpty from "lodash/isEmpty";

export const CommonCodeMiddleware = store => next => async action => {
    try {
        switch (action.type) {
            case 'system/common_code/get_codes_by_group_code': {
                const groupCode = action.payload;
                if (groupCode.includes(",")) {
                    const groupCodeArray = groupCode.split(",");
                    const existingGroupCodes = store.getState()["common_code"].groupCodes;
                    let notExistingCodes = groupCodeArray;
                    if(!isEmpty(existingGroupCodes) ){
                        notExistingCodes = groupCodeArray.filter(code =>
                            !(code in existingGroupCodes)
                        );
                    }
                    if(notExistingCodes?.length > 0) {
                        const data = await SystemClient.CommonDetail.getDataByGroupCode(notExistingCodes.join());

                        const arr = groupCodeArray.map(s => s.trim().replace(/'/g, "")); // tách và bỏ khoảng trắng
                        arr.map(item=>{
                            store.dispatch(setCommonCodeGroup({ groupCode: item, data: data.filter(i=> i.CodeIndex === item) }))
                        })
                    }

                }
                else{
                    const isLoaded = groupCode in store.getState()["common_code"].groupCodes;
                    if (!isLoaded) {
                        const data = await SystemClient.CommonDetail.getDataByGroupCode(groupCode);

                            const groupCodeClear = groupCode.replace(/'/g, "")
                            store.dispatch(setCommonCodeGroup({ groupCode: groupCodeClear, data }))
                    }
                }

                break
            }
            case 'system/common_code/update_codes': {
                const commonCode = action.payload;
                const code = commonCode.GroupCode ? commonCode.GroupCode : commonCode.Code;
                const isLoaded = code in store.getState()["common_code"].groupCodes;
                if (isLoaded) {
                    const data = await SystemClient.CommonDetail.getDataByGroupCode(code);
                    store.dispatch(setCommonCodeGroup({ groupCode: code, data }))
                }
                break
            }
            case 'system/common_code/get_codes_type': {
                const codeType = action.payload;
                const isLoaded = codeType in store.getState()["common_code"].codeTypes;
                if (!isLoaded) {
                    const data = await SystemClient.Common.getGroupDataByCodeType(codeType);
                    store.dispatch(setCommonCodeType({ codeType, data: data.data }))
                }
                break
            }
            default:
                break;
        }
    } catch (e) {
        console.error(e.message)
    }
    return next(action);
}