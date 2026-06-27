import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    codeTypes: {},
    groupCodes: {},
    pageData: {}
};
const CommonCodeSlide = createSlice({
    name: "system/common_code/data",
    initialState,
    reducers: {
        reset: (state) => {
            state.codeTypes = initialState.codeTypes;
            state.groupCodes = initialState.groupCodes;
            state.codeTypes = initialState.pageData;
        },
        setCommonCodeGroup: (state, action) => {
            const { groupCode, data } = action.payload;
            if (data?.length > 0) {
                data?.forEach(common => {
                    common.label = common.code_name;
                    common.value = common.code_value;
                });
            }

            state.groupCodes[groupCode] = data;
        },
        setCommonCodeType: (state, action) => {
            const { codeType, data } = action.payload;
            state.codeTypes[codeType] = data;
        },
    },
})
export const {
    reset,
    setCommonCodeGroup,
    setCommonCodeType,
} = CommonCodeSlide.actions;

export default CommonCodeSlide.reducer;