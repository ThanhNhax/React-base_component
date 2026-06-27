import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { SystemClient } from "api/system";
import { FunctionCode, MenuCd, Signature } from "utils/constant";

const initialState = {
  ConlumnsConfig: {},
};

const gridConfigSlice = createSlice({
  name: "gridConfig",
  initialState,
  reducers: {
    setColumnsConfig: (state, action) => {
      const { grid_id, data } = action.payload;
      state.ConlumnsConfig[grid_id] = data;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(SysConfigGridConfig.fulfilled, (state, action) => {
      const { grid_id, data } = action.payload;
      state.ConlumnsConfig[grid_id] = data;
    });
  },
});

export const { setColumnsConfig } = gridConfigSlice.actions;
export default gridConfigSlice.reducer;

export const SysConfigGridConfig = createAsyncThunk(
  "System/SysConfigGridConfig",
  async (params, { getState, rejectWithValue }) => {
    debugger
    const state = getState();
    const { grid_id } = params;
    const existingData = state?.gridConfig?.ConlumnsConfig?.[grid_id]; // ← ĐÃ SỬA: system → gridConfig

    if (existingData && existingData.length > 0) {
      return { grid_id, data: existingData };
    }

    const result = await SystemClient.SysConfigGridConfig.post("/System/GridSetting/GetData", {
      "page": 1,
      "perPage": 999,
      "skip": 0,
      "take": 999,
      MenuCd: params.menuCd,
      functionCode: FunctionCode.GETDATA,
      sortings: [],
      signature: "GridColumnSetting",
      filtering: [
        {
          ColumName: "Template_GridName",
          TypeFilter: "Equals",
          ValueDefault: params.grid_id,
          DataValue: "text",
        },
        {
          ColumName: "Template_MenuCd",
          TypeFilter: "Equals",
          ValueDefault: params.menuCd,
          DataValue: "text",
        },
        {
          ColumName: "Template_UserId",
          TypeFilter: "Equals",
          ValueDefault: params.user_code,
          DataValue: "text",
        },
      ],
    });

    if (result.status === 200) {
      return { grid_id, data: result.data.Data };
    } else {
      return rejectWithValue("Failed to fetch");
    }
  }
);

export const SysConfigGridConfigUpdate = createAsyncThunk(
  "System/SysConfigGridConfigUpdate",
  async (params, { rejectWithValue }) => {
    try {
      const result = await SystemClient.SysConfigGridConfig.post("/System/GridSetting/Update", {
        Data:         params.data.ColumnSettings,
        MenuCd: params.data.menuCd,
        signature: "GridColumnSetting",
        functionCode: "CREATEORUPDATECOLUMNSETTING",

      });

      if (result.status === 200) {
        return { grid_id: params.grid_id, data: result.data.Data };
      } else {
        return rejectWithValue("Failed to update");
      }
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);
