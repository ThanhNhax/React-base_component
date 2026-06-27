import { createSlice } from "@reduxjs/toolkit";

const dialogSlice = createSlice({
  name: "dialog",
  initialState: {
    dialogs: [], // Stack of open dialogs
  },
  reducers: {
    openDialog: (state, action) => {
      state.dialogs.push({
        id: Date.now() + Math.random(),
        type: action.payload.type,
        menuCd: action.payload.menuCd,
        dataStore: {
          languageCode: action.payload.languageCode,
          objectKey: action.payload.objectKey || "",
          objectName: action.payload.objectName || "",
          transType: action.payload.transType || null,
          serialKey: action.payload.serialKey ?? null,
          rowData: action.payload.rowData,
          onSave: action.payload.onSave,
          isDetail: action.payload.isDetail,
          from: action.payload.from,
          dataMain: action.payload.dataMain,
          dataSource: action.payload.dataSource,
        }
      });
    },
    closeDialog: (state, action) => {
      if (action.payload?.id) {
        state.dialogs = state.dialogs.filter(d => d.id !== action.payload.id);
      } else {
        state.dialogs.pop(); // close the top-most dialog
      }
    },
  },
});

export const { openDialog, closeDialog } = dialogSlice.actions;

export default dialogSlice.reducer;
