import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import { SystemClient }  from "api/system";
import { FunctionCode, Signature } from "utils/constant";

const initialState = {
    departmentData: [],
    departmentDataMap:{},
    positionData: [],
    groupCode: {},
    userData: [],
    userDataEmpMap: {},
    employeeDataMap: {},
    employeeData: [],
    menuData: [],
    commonCodeData:{}
};

const systemSlice = createSlice({
    name: "system",
    initialState,
    reducers: {
        setDepartmentData: (state, action) => {
            state.departmentData = action.payload;
            const map = {};
            action.payload.forEach(u => {
                map[u.DeptCode] = u;
            });
            state.departmentDataMap = map;
        },
        setEmployeeData: (state, action) => {
            state.employeeData = action.payload;
            const map = {};
            action.payload.forEach(u => {
                map[u.EmpCode] = u;
            });
            state.employeeDataMap = map;
        },
        setUserData: (state, action) => {
            state.userData = action.payload;
            const map = {};
            action?.payload?.forEach(u => {
                map[u.EmpCode] = u;
            });
            state.userDataEmpMap = map;
        },
        setMenuData: (state, action) => {
            state.menuData = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(getDataPosition.fulfilled, (state, action) => {
                state.positionData = action.payload.Data;
            })
            .addCase(getDataUser.fulfilled, (state, action) => {
                state.userData = action.payload.data;
            })
            .addCase(getDataMenu.fulfilled, (state, action) => {
                state.menuData = action.payload;
            });
    },
});
export const {
    setDepartmentData,
    setEmployeeData,
    setUserData,
    setMenuData,
} = systemSlice.actions;
export default systemSlice.reducer;

export const getDataMenu = createAsyncThunk(
    "system/getDataMenu",
    async (_, {getState, rejectWithValue}) => {

        const res = await SystemClient.Menu.getData({
            skip: 0,take: 500,type: 1,
            functionCode:FunctionCode.GETDATA,
            Signature: Signature.Menu
        })
        if (res.status===200) {
        
            return res.data.Data;
        } else {
            rejectWithValue("Sign-in failed");
        }
    }
);

export const getDataUser = createAsyncThunk(
    "system/getDataUser",
    async (_, {getState, rejectWithValue}) => {
        const state = getState();
        const existingData = state?.system.userData;
        if (existingData.length > 0)  return rejectWithValue("Data already exists");

        const result = await SystemClient.Account.getData({skip: 0,take: 9999,type: 1})
        if (result.status===200) {
            return { data: result.data.Data.List};
        } else {
            return rejectWithValue("Failed to fetch");
        }
    }
);

export const getDataPosition = createAsyncThunk(
    "system/getDataPosition",
    async (_, {getState, rejectWithValue}) => {
        const state = getState();
        const existingData = state?.system.positionData;
        if (existingData.length > 0) {
            return rejectWithValue("Data already exists");
        }
        const res=await SystemClient.Account.getData({type: 15})
        return res.data;
    }
);