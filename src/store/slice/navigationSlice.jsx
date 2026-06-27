import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentPath: ''
};

const navigationSlice = createSlice({
    name: 'navigation',
    initialState,
    reducers: {
        setNavigationData: (state, action) => {

            state.currentPath = action.payload.currentPath;
        },
    },
});

export const { setNavigationData } = navigationSlice.actions;
export default navigationSlice.reducer;
